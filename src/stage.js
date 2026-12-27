import * as T from 'three'
import {createAbbey} from './abbey.js'
import {waterfront} from './city.js'
import {companion} from './lantern.js'
import {STORIES} from './memories.js'
import {createFigure} from './figures.js'
import {HZ,INTRO,LEADS,DURATIONS,bossOf,zoneOf,clamp,approach,WAVE} from './game.js'

const {sin,cos,PI,min,max,pow}=Math
const mix=(a,b,t)=>a+(b-a)*t
const sat=x=>clamp(x,0,1)
const ease=t=>{t=sat(t);return t*t*(3-2*t)}
const V=(...a)=>new T.Vector3(...a)
const fog=[0x223a48,0x382a46,0x4d2a27]
const shades={reed:[0x173935,0x83ffd4],thorn:[0x332345,0xefadff],forge:[0x36232c,0x8fcfff],deep:[0x13263b,0x89efff]}
const amber=0xffc16a,rose=0xff5336,ice=0x8eeeff

function radial(stops){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,63)
 for(const [p,a] of stops)g.addColorStop(p,`rgba(255,255,255,${a})`)
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return new T.CanvasTexture(c)
}
function shadow(scene,map){
 const mesh=new T.Mesh(new T.PlaneGeometry(1.9,1.2),new T.MeshBasicMaterial({color:0x020408,map,transparent:true,opacity:.96,depthWrite:false}))
 mesh.rotation.x=-PI/2;scene.add(mesh);return mesh
}

// A fading ribbon swept by the actual world-space weapon tip.
class Trail{
 constructor(scene,color){
  this.points=[]
  const g=new T.BufferGeometry(),index=[]
  this.xyz=new T.Float32BufferAttribute(new Float32Array(18*2*3),3).setUsage(T.DynamicDrawUsage)
  this.rgb=new T.Float32BufferAttribute(new Float32Array(18*2*3),3).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',this.xyz);g.setAttribute('color',this.rgb)
  for(let j=0;j<34;j+=2)index.push(j,j+1,j+2,j+2,j+1,j+3)
  g.setIndex(index)
  const m=new T.MeshBasicMaterial({color,side:T.DoubleSide,vertexColors:true,transparent:true,opacity:.57,blending:T.AdditiveBlending,depthWrite:false})
  this.mesh=new T.Mesh(g,m);this.mesh.frustumCulled=false;scene.add(this.mesh)
 }
 update(f,a,time,boost){
  const pts=this.points
  while(pts.length&&(time-pts[0].time>.15||pts.length>16))pts.shift()
  if((a.action==='heavy'||a.action==='attack')&&a.progress>.275&&a.progress<.73){
   const tip=f.tip.getWorldPosition(V()),base=f.root.position.clone()
   base.y=f.height*.47;base.lerp(tip,.76)
   if(pts.length===0||time>pts.at(-1).time)pts.push({tip,base,time})
  }
  this.mesh.visible=pts.length>1
  if(!this.mesh.visible)return
  pts.forEach(({tip,base,time:t},i)=>{
   const f=pow(sat(1-(time-t)/.15),1.55)*(boost?1.48:.83)
   this.xyz.setXYZ(i*2,...tip);this.xyz.setXYZ(i*2+1,...base)
   this.rgb.setXYZ(i*2,f,f,f);this.rgb.setXYZ(i*2+1,.001,.001,.001)
  })
  this.xyz.needsUpdate=this.rgb.needsUpdate=true
  this.mesh.geometry.setDrawRange(0,(pts.length-1)*6)
 }
}
class Sparks{
 constructor(scene){
  const n=240,geometry=new T.BufferGeometry()
  this.particles=[];this.pos=new T.BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage)
  this.col=new T.BufferAttribute(new Float32Array(n*6),3).setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position',this.pos);geometry.setAttribute('color',this.col)
  this.mesh=new T.LineSegments(geometry,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  this.mesh.frustumCulled=false;scene.add(this.mesh)
 }
 spray(x,y,color,n=32,heal=false){
  const c=new T.Color(color)
  for(let i=0;i<n;i++){
   const angle=Math.random()*PI*2,speed=.4+Math.random()*3.9
   const vel=V(cos(angle)*speed,sin(angle)*speed*.87+.65,(Math.random()-.5)*speed)
   const p=V(x,y,.16)
   if(heal){p.set(x+cos(angle)*.56,.22+Math.random()*.49,sin(angle)*.48);vel.set(.04,1.7+Math.random()*2,0)}
   this.particles.push({p,vel,c,age:0,life:.21+Math.random()*(heal?.55:.35),heal})
  }
  if(this.particles.length>240)this.particles.splice(0,this.particles.length-240)
 }
 update(dt){
  const list=this.particles
  for(let i=list.length-1;i>=0;i--){
   const a=list[i];a.age+=dt
   if(a.age>a.life||a.p.y<0){list.splice(i,1);continue}
   if(!a.heal)a.vel.y-=8*dt
   a.p.addScaledVector(a.vel,dt)
  }
  for(let i=0;i<list.length;i++){
   const {p,vel,age,life,c}=list[i],f=1-age/life,j=i*2
   this.pos.setXYZ(j,...p)
   this.pos.setXYZ(j+1,p.x-vel.x*.038*f,p.y-vel.y*.038*f,p.z-vel.z*.038*f)
   this.col.setXYZ(j,c.r*3*f,c.g*3*f,c.b*3*f)
   this.col.setXYZ(j+1,c.r*.18*f,c.g*.18*f,c.b*.18*f)
  }
  this.mesh.geometry.setDrawRange(0,list.length*2)
  this.pos.needsUpdate=this.col.needsUpdate=true
 }
}

export class Stage{
 constructor(canvas,settings){
  this.settings=settings
  this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  this.renderer.shadowMap.enabled=true
  this.renderer.shadowMap.type=T.PCFSoftShadowMap
  const scene=this.scene=new T.Scene()
  scene.background=new T.Color(0x152231)
  scene.fog=new T.FogExp2(fog[0],.052)
  this.camera=new T.PerspectiveCamera(40,1,.05,95)
  this.hemi=new T.HemisphereLight(0xc7dbf9,0x7d5560,1.3)
  this.key=new T.DirectionalLight(0xffdbab,2.07);this.key.position.set(-3,5,4)
  this.key.castShadow=true
  Object.assign(this.key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:.1,far:15})
  this.key.shadow.mapSize.set(1024,1024);this.key.shadow.bias=-.00025;this.key.shadow.normalBias=.016
  this.rim=new T.DirectionalLight(0x91c8ff,3);this.rim.position.set(1,4,-3)
  this.flash=new T.PointLight(amber,0,3.75)
  scene.add(this.hemi,this.key,this.rim,this.flash)
  this.hall=createAbbey();scene.add(this.hall.root)
  this.floor=new T.Mesh(new T.CircleGeometry(3.15,72),new T.ShadowMaterial({opacity:.46,depthWrite:false}))
  this.floor.receiveShadow=true;this.floor.rotation.x=-PI/2;this.floor.position.y=.009;scene.add(this.floor)
  const sh=radial([[0,.98],[.32,.82],[.67,.29],[1,0]])
  this.glow=sh
  this.guide=companion(scene,sh);this.selectedGuide=""
  this.left=shadow(scene,sh);this.right=shadow(scene,sh)
  this.sparks=new Sparks(scene);this.heroTrail=new Trail(scene,0xffcf80);this.foeTrail=new Trail(scene,0xff553b)
  this.aura=new T.Sprite(new T.SpriteMaterial({map:radial([[0,1],[.13,.7],[.36,.19],[.75,.028],[1,0]]),transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
  this.aura.scale.setScalar(1.2);scene.add(this.aura)
  this.rings=Array.from({length:4},()=>{
   const obj=new T.Mesh(new T.RingGeometry(.988,1,112),new T.MeshBasicMaterial({transparent:true,opacity:0,color:amber,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false}))
   obj.visible=false;scene.add(obj);return obj
  })
  this.figures={};this.hero=this.figure('hero');this.foe=null
  this.hero.root.visible=true
  this.world=0;this.ambient=0;this.moves={};this.leftHit=0;this.rightHit=0
  this.pulse=0;this.shake=0;this.zoom=0;this.cursor=0;this.pointer=0;this.orbit=0;this.phase=0;this.film=6
  this.quality=1;this.factor=1;this.sample=0;this.count=0;this.resize()
 }
 figure(kind,oath='bell',memory=''){
  if(!memory||kind!==STORIES[memory]?.foe||kind==='echo')memory=''
  const name=kind==='hero'?'hero-'+oath:kind+memory
  let f=this.figures[name]
  if(!f){
   f=this.figures[name]=createFigure(kind,oath,memory)
   f.root.traverse(o=>{if(o.isMesh)o.castShadow=true})
   f.root.visible=false;this.scene.add(f.root)
  }
  return f
 }
 resize(){
  const w=innerWidth,h=innerHeight,quality=this.settings.quality
  const pixels=(quality==='high'?3900:quality==='low'?1040:1840)*1000
  const dpr=min(devicePixelRatio||1,Math.sqrt(pixels/(w*h)))*(quality==='auto'?this.factor:1)
  this.renderer.setPixelRatio(max(.45,dpr))
  this.renderer.setSize(w,h,false)
  this.floor.visible=this.key.castShadow=quality!=='low'&&!(quality==='auto'&&this.factor<.73)
  this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
 }
 sampleFPS(dt){
  if(this.settings.quality!=='auto'||dt>.25||dt<=0||this.factor<=.62)return
  this.count++;this.sample+=dt
  if(this.sample>2.7){
   if(this.count/this.sample<32){this.factor=max(.62,this.factor*.82);this.resize()}
   this.sample=0;this.count=0
  }
 }
 reset(){
  this.moves={};this.shake=this.zoom=this.leftHit=this.rightHit=0
  this.heroTrail.points=[];this.foeTrail.points=[];this.sparks.particles.length=0
  this.rings.forEach(o=>o.visible=false)
 }
 play(side,action,duration){this.moves[side]={action,duration,start:this.world}}
 ring(x,y,color,upright=false,radius=2.8){
  const o=this.rings.find(o=>!o.visible)||this.rings[0]
  o.visible=true;o.position.set(x,y,.05);o.rotation.x=upright?0:-PI/2
  o.material.color.setHex(color);o.userData={radius,age:0}
 }
 burst(x,y,color,big=false){
  this.flash.position.set(x,y,.75);this.flash.color.setHex(color);this.flash.intensity=big?7:3.5
  if(!this.settings.reduced)this.sparks.spray(x,y,color,big?78:33)
  this.shake=big?.083:.036
  if(big){this.zoom=.18;this.pulse=1;this.ring(x,.042,color,false,2.1)}
 }
 react(k,d,r){
  const grand=d.kind==='thunder'||d.kind==='critical'
  switch(k){
   case 'mode':
    if(['enter','home'].includes(d.mode)){this.reset();this.pulse=.54}
    if(d.mode==='clear'||d.mode==='fall'){this.pulse=1;this.ring(0,.036,d.mode==='clear'?amber:rose)}
    break
   case 'swing':this.play('hero',d.thunder?'heavy':'attack',d.thunder?.78:.51);break
   case 'strike':this.swingMove=d.move;this.play('foe',d.move==='s'?'attack':'heavy',DURATIONS[d.move]/HZ);break
   case 'ready':this.play('hero',d.type==='dodge'?'dodge':'guard',max(.44,r.foe.in/HZ+.25));break
   case 'miss':this.play('hero',d.type==='dodge'?'dodge':'guard',.46);break
   case 'guide':this.guide.shine();break
   case 'reply':this.ring(1.31,1.32,0x91dcff,true,.92);break
   case 'ritual':{
    const color=STORIES[r.path].light
    if(['drain','bloom','cool'].includes(d.id)){
     if(!this.settings.reduced)this.sparks.spray(-1.23,.7,color,18,true)
     this.ring(-1.23,.041,color,false,1.08)
    }
    break
   }
   case 'guard':
    if(d.precise){
     this.ring(-.68,.049,0xffeed3,false,1.62)
     if(!this.settings.reduced)this.sparks.spray(-.63,1.19,0xffdc8f,45,true)
    }
    if(d.type==='parry'){this.burst(-.44,1.3,ice,true);this.ring(-.57,1.2,ice,true,.82)}
    else this.sparks.spray(-1.33,.23,ice,12,true)
    break
   case 'hit':
    this.rightHit=1
    if(d.kind!=='parry')this.burst(.94,1.05,grand?0xffc052:amber,grand)
    break
   case 'wound':this.leftHit=1;this.burst(-.97,1.08,d.value?rose:ice,d.move==='h');break
   case 'flask':case 'rebirth':this.sparks.spray(-1.23,.4,0x66ffbe,52,true);this.ring(-1.23,.04,0x66ffc4,false,.91);break
   case 'fury':this.ring(1.26,.05,rose,false,2.38);this.pulse=1;break
  }
 }
 animated(side){
  const m=this.moves[side]
  if(!m||this.world-m.start>=m.duration)return {action:'idle',progress:0}
  return {action:m.action,progress:sat((this.world-m.start)/m.duration)}
 }
 point(x,y,z=.15){
  const v=V(x,y,z).project(this.camera)
  return [(v.x+1)*.5*innerWidth,(1-v.y)*.5*innerHeight]
 }
 draw(r,dt,elapsed,paused=false,oath='bell',preview=false){
  if(this.quay){
   this.city??=waterfront(this.glow)
   const panel=document.querySelector('#dialog .pane')
   if(panel){this.city.draw(this.renderer,this.quay,elapsed,this.settings.reduced,panel.getBoundingClientRect());return}
  }
  if(this.oath!==oath){
   this.hero.root.visible=false;this.hero=this.figure('hero',oath);this.hero.root.visible=true
   this.heroTrail.mesh.material.color.setHex(oath==='frost'?0x87ebff:oath==='cinder'?0xff7131:0xffcf80)
   this.oath=oath
  }
  const reduced=this.settings.reduced
  const mot=reduced?0:1
  this.world+=dt;this.ambient+=elapsed*(paused?.08:1)
  const time=this.ambient,frame=paused?0:Math.min(dt,.12)
  this.shake*=Math.exp(-frame*14);this.zoom*=Math.exp(-frame*5);this.pulse*=Math.exp(-frame*2.1)
  this.leftHit*=Math.exp(-frame*15);this.rightHit*=Math.exp(-frame*15)
  this.flash.intensity*=Math.exp(-frame*17)
  this.cursor=mix(this.cursor,this.pointer,1-Math.exp(-elapsed*2.7))
  const mode=r?.mode||'home',title=mode==='home',duel=mode==='fight',zone=r?zoneOf(r):0
  const walking=mode==='enter',p=walking?sat(r.t/INTRO):1
  // Smooth only the first and last eighth. The same distance drives feet,
  // hips, camera and the character root. The foe begins a fraction later.
  const hu=approach(p),eu=approach(p,true)
  const intro=1-ease(p)
  const death=['dead','fall'].includes(mode),ending=['ending','won'].includes(mode)
  const finished=['clear','loot','ending','won','rescued'].includes(mode)
  const boss=r&&bossOf(r),width=this.camera.aspect,portrait=width<=1
  const cam=this.camera
  const a=this.animated('hero'),b=this.animated('foe')
  const e=r?.foe
  const pressing=a.action==='attack'||a.action==='heavy'
  const striking=b.action==='attack'||b.action==='heavy'
  const weight=k=>ease((k.progress-.23)/.29)*(1-ease((k.progress-.61)/.37))
  const charge=duel?sat((LEADS[e.move]-e.in)/(LEADS[e.move]-Math.round(DURATIONS[e.move]*.52))):0
  const wind=striking?sat(1-(b.progress-.25)/.27):charge
  if(title){
   a.action='idle';a.progress=0
  }else if(death){
   a.action='death';a.progress=mode==='dead'?1:sat(r.t/74)
   b.action='victory';b.progress=mode==='dead'?1:sat(r.t/88)
  }else if(finished){
   a.action=ending&&r.ending===0?'kneel':'victory';a.progress=mode==='clear'?sat(r.t/88):1
   b.action='death';b.progress=mode==='clear'?sat(r.t/70):1
  }else if(walking){
   a.action='walk';a.progress=hu;a.travel=.94
   b.action='walk';b.progress=eu;b.travel=-.92
  }else if(r.intent){
   a.action=r.intent==='parry'?'guard':'dodge'
   a.progress=.48
  }
  const shift=pressing?weight(a):0,attack=striking?weight(b):0
  this.hero.root.visible=true
  const hx=title?(portrait?.45:1.03):-1.21-.94*(1-hu)+.46*shift-.11*this.leftHit
  const ex=1.21+(boss?.12:0)+.92*(1-eu)-(boss?.31:.47)*attack+.13*this.rightHit
  const hz=title?.56:.13-.13*shift,ez=-.12+.17*attack
  this.hero.root.position.set(hx,0,hz)
  this.hero.root.rotation.y=title?-.69+.07*mot*sin(time*.4):ending?mix(.27,2.94,mode==='won'?ease(this.film/1.4):0):1.27+shift*.32
  if(!title&&!ending)a.anchor={x:-1.21,z:.13,yaw:1.27}
  this.hero.pose({...a,time:reduced?this.world:time,hit:this.leftHit*.64,charge:0,phase:0})
  this.left.position.set(hx,.017,hz)
  this.left.scale.set(death?1.36:1,1,1)
  if(this.foe)this.foe.root.visible=false
  this.right.visible=!title&&!ending
  if(!title&&!ending){
   this.foe=this.figure(e.kind,'bell',r.path)
   const foe=this.foe
   foe.root.visible=true
   foe.root.position.set(ex,0,ez)
   foe.root.rotation.y=-1.31-.28*attack
   b.anchor={x:1.21+(boss?.12:0),z:-.12,yaw:-1.31}
   foe.pose({...b,time:reduced?this.world:time,hit:this.rightHit*.58,charge:wind,phase:e.phase,move:striking?this.swingMove:e.move})
   this.right.position.set(ex,.017,ez);this.right.scale.setScalar(boss?1.34:1)
   this.aura.visible=duel&&(charge>.02||striking&&wind>.2)
   if(this.aura.visible){
    foe.tip.getWorldPosition(this.aura.position)
    this.aura.material.color.setHex(e.move==='v'?0xca7fff:0xff5819)
    this.aura.material.opacity=min(1,(charge+wind)*.66)
    this.aura.scale.setScalar(.5+wind*1.1)
   }
   this.foeTrail.mesh.material.color.setHex(e.move==='v'?0xbf6aff:0xff5336)
   this.foeTrail.update(foe,b,this.world,e.move!=='s')
  }else{
   this.aura.visible=this.foeTrail.mesh.visible=false
  }
  this.heroTrail.update(this.hero,a,this.world,a.action==='heavy')
  this.sparks.update(frame)
  for(const o of this.rings)if(o.visible){
   o.userData.age+=frame
   const t=sat(o.userData.age/.57)
   o.visible=t<1;o.material.opacity=(1-t)*.95;o.scale.setScalar(.12+o.userData.radius*(1-(1-t)**2))
  }
  this.guide.tick(!ending&&!death?(r?r.guide:this.selectedGuide):'',
   title?(portrait?hx-.72:hx+min(.83,.49*width)):hx-.62,title?(portrait?1.31:1.05):1.31,title?(portrait?1:.38):.14,time,frame,reduced,!title)
  this.hall.update({memory:r?.path||'',gauge:r?.gauge??0,gaugeMax:r?.path==='reed'?WAVE:r?.path==='thorn'?4:5,fury:r?.foe?.phase===1,time,zone,law:r?.law||this.homeLaw,progress:r?(r.index%3)/2:0,pulse:this.pulse,reduced,ending:mode==='won'?r.ending:null,endingTime:this.film})
  const shadesFor=shades[r?.path]
  this.scene.fog.color.setHex(shadesFor?.[0]??fog[zone])
  this.rim.color.setHex(shadesFor?.[1]??[0x91c8ff,0xc9aaff,0x8ebfff][zone])
  this.rim.intensity=title?3.8:3.04
  const pan=mot*(.15*sin(time*.28)+this.cursor*.23)
  const shake=mot*this.shake
  if(title){
   // A slow portrait of the ringer on the right of the start screen.
   const x=portrait?0:-.02
   cam.position.set(x+pan,1.52+.045*mot*sin(time*.54),portrait?4.6:3.92+.09*mot*cos(time*.33))
   cam.fov=portrait?43:36
   const tx=portrait?.16:1.03-width*.41
   cam.lookAt(tx,portrait?(preview?(innerHeight<640?.57:.76):1.22):1.16,0)
  }else{
   const z=5.74+(boss?.65:0)+.48*intro
   const y=2.44+.22*intro+(boss?.21:0)
   const end=ending||mode==='loot'||mode==='dead'
   const moving=(pan+sin(time*.42)*.24*mot)+this.orbit
   const fov=max(39,Math.atan((boss?2.59:2.4)/(width*z))*360/PI)
   cam.fov=min(97,fov)
   cam.position.set(moving+shake*sin(time*126.2),y+mot*.09*sin(time*.67)+shake*cos(time*115.3),z-(end?.5:0)-mot*this.zoom)
   const u=mode==='won'?(reduced?1:ease(this.film/2.7)):0
   if(u>0){
    cam.position.lerp(V(0,1.8,clamp(1-(width-1.95)*.76,.26,1)),u)
    this.hero.root.visible=u<.972
    cam.fov=mix(cam.fov,max(40,Math.atan(4/(width*10.1))*360/PI),u)
   }
   cam.lookAt(.05*moving*(1-u),mix(1.14+(boss?.19:0)+.04*intro,1.83,u),-9*u)
  }
  cam.updateProjectionMatrix()
  this.renderer.render(this.scene,cam)
 }
}
