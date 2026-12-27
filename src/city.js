// The waterfront is a miniature, orthographic diorama. It uses the same
// renderer as the abbey, and only allocates its geometry on the first visit.
import * as T from 'three'
import {Batch,dice,tint,orbit,τ} from './abbey/masons.js'
import {WINDOWS} from './lights.js'
import {STORIES} from './memories.js'

const skyVertex=`varying vec2 p;
void main(){vec4 w=modelMatrix*vec4(position,1.); p=w.xy; gl_Position=projectionMatrix*viewMatrix*w;}`
const skyPixel=`
varying vec2 p;
uniform float t;
uniform float dawn;
uniform float wind;
uniform vec3 homes[10];
float hash(vec2 p){
 vec3 a=fract(p.xyx*vec3(.11369,.13787,.0911));
 a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
}
float noise(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);
}
void main(){
 vec2 q=p;
 float v=abs(q.y);
 float mist=noise(vec2(q.x*.24-.016*t,v*.61))*.52+noise(vec2(q.x*.38+.018*t,v*1.28))*.34+noise(vec2(q.x*.88+.062*t,v*3.21))*.14;
 vec2 m=vec2(.06,4.11);
 float moon=distance(vec2(q.x,v),m);
 vec3 midnight=mix(vec3(.018,.043,.098),vec3(.121,.32,.421),exp(-v*.28));
 midnight+=vec3(.126,.231,.254)*exp(-moon*.36);
 vec3 morning=mix(vec3(.065,.12,.253),vec3(.89,.385,.193),exp(-max(0.,v-2.8)*.43));
 vec3 color=mix(midnight,morning,dawn)*(.68+.67*mist);
 vec3 sun=mix(vec3(.78,.917,.96),vec3(1.,.902,.551),dawn);
 color+=sun*(.52*exp(-moon*.53)+.65*exp(-moon*1.2));
 float halo=abs(fract(moon*.89-.022)-.48);
 color+=sun*.22*exp(-halo*170.)*exp(-moon*.31);
 float disc=1.-smoothstep(1.22,1.255,moon);
 float marble=.5*noise(q*3.)+.5*noise(q*11.);
 color=mix(color,sun*(.84+.35*marble),disc);
 color=mix(color,color*.29+vec3(.044,.061,.079),smoothstep(.56,.84,mist));
 vec2 cell=q*3.19;
 color+=vec3(.75,.84,.96)*smoothstep(.96,1.,hash(floor(cell)))*
  (1.-smoothstep(.004,.05,length(fract(cell)-.5)))*(.83+.15*sin(t*2.+q.x))*(1.-disc);
 if(q.y<0.){
  float ripple=noise(vec2(q.x*2.43+v,v*24.-t*.81));
  float glint=noise(vec2(q.x*5.8-.29*t,v*57.2+t));
  float x=q.x+(ripple-.5)*(.21+.14*v)+(glint-.5)*.24;
  color=mix(vec3(.009,.022,.03),color*.32,ripple)*(.65+.81*glint);
  color+=sun*(.1+.35*glint)*exp(-abs(x-.16)*2.4)*smoothstep(.38,.83,ripple);
  for(int j=0;j<10;j++){
    vec3 h=homes[j]; float d=abs(x-h.x);
    float gleam=exp(-d*5.)*smoothstep(.22,.76,glint)*exp(-v*.69);
    color+=vec3(1.,.49,.13)*gleam*h.z*(.45+1.14*ripple);
  }
  color*=exp(-v*.33);
 }
 color*=1.-smoothstep(6.,22.,abs(q.x))*.77;
 color+=vec3(hash(gl_FragCoord.xy)-.5)*.009;
 gl_FragColor=vec4(color,1.);
 #include <colorspace_fragment>
}`
const soot=0x172330,tile=0x233447,brass=0xcf9450,iron=0x293038,beam=0x573f34
const V=(...a)=>new T.Vector3(...a)
const stoneMat=()=>new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.86})
const enamel=()=>new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})
function row(s){
 const rand=dice(7812)
 const stone=new Batch(),metal=new Batch()
 for(let i=-28;i<=28;i++){
  const x=i*.85+rand()*.31,far=i%2===0,w=.53+rand()*.69
  const z=-4-rand()*.98,y=.76+rand()*2.23+Math.min(2,Math.abs(x)*.21)
  const c=tint(far?0x405772:0x274058,.75+.41*rand()),h=.61+rand()*(Math.abs(x)>3?1.53:.79)
  stone.box(c,x,y*.5,z,w,y,.76)
  stone.box(tile,x,y-.04,z,w+.11,.12,.85)
  stone.face(c,[x-w*.54,y,z+.39],[x+w*.54,y,z+.39],[x,y+h,z+.39])
  if(i%4===1||i%5===0)stone.line(iron,[x,y+h,z],[x,y+h+.6,z],.026,.008,4)
  if(i%6===0){
   stone.turn(tile,x,z,[[y-.11,w*.6],[y+.1,w*.52],[y+h*1.8+.21,.01]],7)
   metal.turn(brass,x,z,[[y+h*1.8+.19,.047],[y+h*1.8+.45,0]],5)
  }
  for(let j=0;j<2;j++)for(let k=0;k<5;k++)if(rand()<.85){
   const u=x+(j-.5)*w*.38,b=y-.33-k*.54
   if(b<.12)continue
   stone.box(rand()>.84?0x878377:0x162636,u,b,z+.39,.083,.24,.04)
  }
 }
 s.add(stone.mesh(enamel(),'Bell towers on the hill'),metal.mesh(enamel(),'Distant copper'))
}
function terrace(scene,glow){
 const rand=dice(1991),stone=new Batch(),trim=new Batch(),anchors=[],glass=[]
 const windows=new T.InstancedMesh(new T.BoxGeometry(.383,.62,.041),new T.MeshBasicMaterial(),10)
 const matrix=new T.Matrix4()
 windows.instanceMatrix.setUsage(T.StaticDrawUsage)
 for(let i=0;i<10;i++){
  const x=(i-4.5)*1.44,z=-.3+rand()*.43
  const h=[1.62,2.22,1.86,2.34,1.43,1.51,2.16,1.67,2.41,1.79][i]
  const top=h+(i%3===1?1.21:.93)+.27*rand(),w=.7
  const shade=tint([0x9d7460,0x665455,0x597182,0x82736a][i%4],.83+.26*rand())
  const roof=[0x2d4052,0x502e2e,0x2a4a52,0x303f5c][i%4]
  const front=z+.79,roofTip=[x,top,front+.027]
  stone.box(shade,x,h*.5+.09,z,1.38,h,1.52)
  stone.face(shade,[x-w,h,front],[x+w,h,front],roofTip)
  for(const sign of [-1,1]){
   const side=x+sign*w
   stone.box(soot,side,h*.5,z+.78,.072,h+.22,.09)
   stone.box(beam,x+sign*.45,h*.54+.14,front,.045,h-.12,.055)
   stone.box(beam,x+sign*.245,h-.486,front+.012,.065,.86,.045)
   stone.face(roof,[x,top,z-.85],roofTip,[side+.08*sign,h,front+.012],[side+.08*sign,h,z-.85])
   stone.line(soot,roofTip,[side+.09*sign,h-.03,front+.086],.067,.068,4)
   trim.line(brass,roofTip,[side+.09*sign,h-.03,front+.133],.016,.01,4)
   stone.line(beam,[x+sign*.38,h+.03,front],[x+sign*.062,h+.48,front],.031,.034)
   stone.line(iron,[x+sign*.236,h-.166,front+.051],[x,h+.04,front+.051],.048,.039)
   for(let j=0;j<3;j++)stone.box(roof,x+sign*.346,h-.228-j*.18,front+.054,.134,.165,.066)
  }
  stone.box(soot,x,h+.014,front,1.57,.077,.1)
  stone.box(beam,x,h-.93,front+.036,1.43,.121,.115)
  stone.box(iron,x,h-.89,front+.13,.79,.076,.25)
  stone.box(soot,x,.31,front+.01,.346,.55,.094)
  if(i!==8)stone.box(iron,x+.459,h+.45,z-.17,.192,.806,.21)
  if(i!==8)trim.box(brass,x+.459,h+.86,z-.17,.221,.057,.25)
  stone.line(soot,roofTip,[x,top+.18,front],.052,.021)
  trim.line(brass,[x,top+.17,front],[x,top+.27,front],.044,.002)
  trim.line(brass,[x-.14,h+.32,front+.08],[x+.14,h+.32,front+.08],.019)
  trim.line(brass,[x,h+.19,front+.08],[x,h+.49,front+.08],.019)
  const a=V(x,h-.506,front+.062)
  windows.setMatrixAt(i,matrix.makeTranslation(a.x,a.y,a.z))
  stone.box(iron,x,a.y,a.z+.036,.038,.66,.04)
  stone.box(iron,x,a.y+.084,a.z+.037,.4,.04,.04)
  const sprite=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffb248,transparent:true,opacity:.87,blending:T.AdditiveBlending,depthWrite:false}))
  sprite.position.copy(a);sprite.position.z+=.23
  glass.push(sprite);scene.add(sprite)
  anchors.push({a,top})
 }
 stone.box(0x32404e,0,.123,.964,15.36,.33,.78)
 for(let i=0;i<38;i++){
  stone.box(tint(0x937462,.59+rand()*.42),-7.4+i*.4,.264,1.23,.386,.097,.55)
  if(i%4===0){
   const x=-7.4+i*.4
   stone.box(beam,x,.247,1.66,.124,.689,.15)
   trim.box(brass,x,.56,1.66,.139,.063,.169)
   if(i<36)stone.trace(beam,Array.from({length:9},(_,k)=>[x+k*.2,.444-.18*Math.sin(k*Math.PI/8),1.62]),.021)
  }
 }
 scene.add(windows,stone.mesh(stoneMat(),'Ten houses on the waterfront'),trim.mesh(enamel(),'Weather vanes'))
 return {windows,glass,anchors}
}
function punt(scene){
 const hull=new Batch(),oar=new Batch(),boat=new T.Group()
 hull.face(0x412e2d,[-1.25,.26,0],[-.86,-.09,0],[.87,-.09,0],[1.11,.21,0])
 hull.line(0x957351,[-1.25,.25,0],[1.13,.2,0],.029,.023)
 hull.box(beam,0,.064,0,.076,.092,.84)
 for(let i=0;i<9;i++)hull.line(0x956642,[-.96+i*.22,.229,.015],[-.74+i*.22,.01,.015],.014,.021)
 oar.line(beam,[-.61,.36,.04],[.76,-.23,.21],.031,.047)
 oar.line(brass,[.54,-.12,.18],[.86,-.29,.21],.097,.034,4)
 boat.add(hull.mesh(stoneMat(),'Mira’s last boat'),oar.mesh(enamel(),'Her oar'))
 scene.add(boat);return boat
}
export function waterfront(glow){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-9,9,5,-5,.1,90)
 const hemi=new T.HemisphereLight(0xaccfe8,0x715477,.95),sun=new T.DirectionalLight(0xffdbad,1.93)
 sun.position.set(-7,5,3);scene.add(hemi,sun)
 const uniform={t:{value:0},dawn:{value:0},wind:{value:0},homes:{value:[]}}
 const bg=new T.Mesh(new T.PlaneGeometry(210,112),new T.ShaderMaterial({vertexShader:skyVertex,fragmentShader:skyPixel,uniforms:uniform,depthWrite:false}))
 bg.position.z=-12;scene.add(bg)
 row(scene)
 const {windows,glass,anchors}=terrace(scene,glow)
 const boat=punt(scene)
 const each=new Batch()
 each.trace(0xffca6f,Array.from({length:5},(_,n)=>orbit(0,0,.018,.188,τ*n/4)),.026,6)
 each.face(0xfff0a9,[-.083,0,0],[0,-.09,0],[.083,0,0],[0,.09,0])
 each.line(0xffda92,[0,-.25,0],[0,-.56,0],.018,.005)
 const beacon=each.mesh(enamel(),'Current home');scene.add(beacon)
 const dust=new T.BufferGeometry(),n=149,pos=new T.Float32BufferAttribute(new Float32Array(3*n),3)
 dust.setAttribute('position',pos)
 const motes=new T.Points(dust,new T.PointsMaterial({color:0xffd687,size:2.3,opacity:.59,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 motes.frustumCulled=false;scene.add(motes)
 const cold=new T.Color(0x1a242f),warm=new T.Color(0xffe2a1)
 let mask=-1,clock=0
 const spots=anchors.map(({a})=>a.clone())
 uniform.homes.value=anchors.map(({a})=>V(a.x,a.y,0))
 return {
  nearest(x,y){
   const u=spots.reduce((i,v,j)=>Math.abs(v.x-x)<Math.abs(spots[i].x-x)?j:i,0)
   return Math.abs(spots[u].x-x)<innerWidth*.055&&Math.abs(spots[u].y-y)<innerHeight*.235?u:null
  },
  draw(renderer,q,elapsed,reduced,rect){
   clock+=elapsed
   const tm=reduced?0:clock,{index}=q
   if(q.mask!==mask){
    mask=q.mask;const dawn=mask===1023
    uniform.dawn.value=+dawn;hemi.intensity=dawn?1.79:.78;sun.intensity=dawn?2.4:1.1
    for(let i=0;i<10;i++){
     const lit=!!(mask&1<<i)
     windows.setColorAt(i,lit?warm:cold)
     uniform.homes.value[i].z=+lit
     glass[i].visible=lit
    }
    windows.instanceColor.needsUpdate=true
   }
   uniform.t.value=tm
   const w=innerWidth,h=innerHeight,aside=rect.left>w*.4&&!matchMedia('(max-aspect-ratio:1.18/1)').matches
   const zoneW=aside?rect.left:w,zoneH=aside?h:Math.max(120,rect.top)
   const unit=Math.min(zoneW/15.94,zoneH/7.52)
   camera.left=-w*.5/unit;camera.right=-camera.left
   camera.top=h*.5/unit;camera.bottom=-camera.top
   const x=(w-zoneW)/2/unit,y=2.01-(h-zoneH)/2/unit
   camera.position.set(x,y+.43,16);camera.lookAt(x,y,0)
   camera.updateProjectionMatrix();camera.updateMatrixWorld()
   for(const [j,{a}] of anchors.entries()){
    const p=spots[j].copy(a).project(camera)
    p.set((p.x+1)*w*.5,(1-p.y)*h*.5,0)
    const selected=index===j
    glass[j].scale.setScalar((selected?2.42:1.62)+.085*Math.sin(tm*3+j))
    glass[j].material.opacity=selected?1:.7+.09*Math.sin(j*3+tm*4)
   }
   const target=anchors[index]
   beacon.position.set(target.a.x,target.top+.95+.08*Math.sin(3*tm),1.1)
   const hue=STORIES[WINDOWS[index].path].light
   beacon.material.color.setHex(hue).lerp(warm,.55)
   boat.position.set(-3.21+1.04*Math.sin(tm*.24),-.48+.054*Math.sin(tm*1.72),2.04)
   boat.rotation.z=-.024+.026*Math.sin(tm*1.74)
   for(let j=0;j<n;j++){
    const age=(j*.773+tm*(.022+.007*(j%4)))%1
    pos.setXYZ(j,((j*.4171)%1-.5)*18+.17*Math.sin(j+.64*tm),age*(2+4*(j%7)/7)-.89,1.3+j%3)
   }
   pos.needsUpdate=true
   renderer.render(scene,camera)
  }
 }
}

