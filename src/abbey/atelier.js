import * as T from 'three';
import { τ, sin, cos, mix, orbit } from './masons.js';

export const sides=[-1,1];
export const gold=0xc49154, bronze=0x8a6045, umber=0x492f2b, iron=0x272632;
export function step(a,b,t){
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
}

// A directional light would need a separate shadow pass. A pair of small
// emissive meshes and one lens on the carrier keep the lantern portable.
export function lantern(body,glass,x,y,z,s=1,colour=0xffd174) {
  const r=.128*s;
  const ring=[[-1.82,.07],[-1.38,.7],[-1.34,1.06,bronze],[-1.12,1.02,gold],[-.97,.95],[.91,.95],[1.03,1.16,bronze],[1.21,1.15,gold],[1.49,.56,bronze],[1.84,.29,gold],[1.86,0]];
  // Split open the middle course for the luminous glass.
  const rows=ring.map(([a,b,c])=>[y+a*r,b*r,c]);
  body.turn(iron,x,z,rows.slice(0,5),6);
  body.turn(iron,x,z,rows.slice(5),6);
  glass.turn(colour,x,z,[[y-r,.919*r],[y+.47*r,.946*r],[y+r,.9*r,0xffe0a8]],6);
  for(let i=0;i<6;i++){
    const a=i*τ/6, u=x+r*sin(a), w=z+r*cos(a);
    body.line(bronze,[u,y-r,w],[u,y+.96*r,w],.067*r,.066*r,4);
  }
  body.trace(gold,Array.from({length:9},(_,j)=>orbit(x,y+2.11*r,z,.38*r,τ*j/8)),.075*r,4);
}

export function lightPool(parent,x,y,z,r,col=0xfd9138,gain=.76){
  const lens=new T.Mesh(new T.PlaneGeometry(r*2,r*2),
    new T.ShaderMaterial({
      uniforms:{lamp:{value:new T.Color(col)},brightness:{value:gain}},
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:`varying vec2 q;
        void main(){
          q=uv*2.-1.;
          vec4 origin=modelViewMatrix*vec4(vec3(0.),1.);
          origin.xy+=position.xy;
          gl_Position=projectionMatrix*origin;
        }`,
      fragmentShader:`
        uniform vec3 lamp;
        uniform float brightness;
        varying vec2 q;
        void main(){
          float g=max(0.,1.-length(q));
          gl_FragColor=vec4(lamp,(.32*g*g+.68*g*g*g*g)*brightness);
        }`
    }));
  lens.position.set(x,y,z);
  lens.renderOrder=3;
  lens.name='Carried light';
  parent.add(lens);
  return lens;
}

export function cord(b,a,z,sag,radius=.013,shade=umber,ties=0) {
  const at=t=>{
    const pos=mix(a,z,t);
    pos[1]-=4*sag*t*(1-t);
    return pos;
  };
  b.trace(shade,Array.from({length:13},(_,j)=>at(j/12)),radius,4);
  for(let j=1;j<=ties;j++){
    const p=at(j/(ties+1));
    b.line(bronze,p,[p[0],p[1]-.053,p[2]],radius*1.44,radius*1.3,5);
  }
  return at;
}

// Rigid stem bases, wind-bent leaves. Per-vertex weighting keeps the
// endpoints of neighbouring faces coincident without any JS vertex work.
export function wind(parent,batch,name,weight) {
  const control={value:0};
  const material=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:9,specular:0x172632});
  material.customProgramCacheKey=()=> 'knell-abbey-wind-1';
  material.onBeforeCompile=s=>{
    s.uniforms.drift=control;
    s.vertexShader='uniform float drift;attribute float sway;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float t=drift+.61*position.z+.84*position.x;
      transformed.x+=sway*(.64*sin(t)+.19*sin(t*2.4)+.17*sin(.81*position.z+t*1.3));
      transformed.z+=sway*.28*cos(1.32*t+.66);
    `);
  };
  const obj=batch.mesh(material,name);
  const p=obj.geometry.attributes.position, w=new Float32Array(p.count);
  for(let i=0;i<w.length;i++)w[i]=weight(p.getX(i),p.getY(i),p.getZ(i));
  obj.geometry.setAttribute('sway',new T.BufferAttribute(w,1));
  parent.add(obj);
  return t=>{control.value=t;};
}

// Thin faceted leaves along the bend of a bough. Centre ribs catch pale light.
export function blade(b,base,tip,w,shade,edge,curl=0){
  const mid=mix(base,tip,.55);
  mid[1]+=curl;
  const d=Math.hypot(tip[0]-base[0],tip[1]-base[1])||1;
  const x=(tip[1]-base[1])*w/d, y=(base[0]-tip[0])*w/d;
  const ridge=[mid[0],mid[1],mid[2]+.38*w];
  for(const s of sides) b.face(s>0?shade:edge,base,[mid[0]+s*x,mid[1]+s*y,mid[2]],tip,ridge);
}

// One indexed geometry for all particles of a type. Local displacement,
// apparent size and rotation are shader-controlled and repeatable on replay.
export function field(parent,name,count,random,uniforms,vertexShader,fragmentShader,additive=true) {
  const p=[],uv=[],seed=[],idx=[];
  for(let i=0;i<count;i++){
    const v=i*4, d=[random(),random(),random(),random()];
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      p.push(i,0,0);
      uv.push(x,y);
      seed.push(...d);
    }
    idx.push(v,v+1,v+2,v,v+2,v+3);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setAttribute('seed',new T.Float32BufferAttribute(seed,4));
  geom.setIndex(idx);
  const mat=new T.ShaderMaterial({
    uniforms,vertexShader:'attribute vec4 seed;\n'+vertexShader,fragmentShader,
    side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    blending:additive?T.AdditiveBlending:T.NormalBlending
  });
  const mesh=new T.Mesh(geom,mat);
  mesh.name=name;
  mesh.frustumCulled=false;
  mesh.renderOrder=2;
  parent.add(mesh);
  return mesh;
}


// A low layer over the old inlay. It uses the simulation's actual gauge,
// so a guard, a thunder strike or an imported save all reset it exactly.
export function tideMark(parent,forge=false){
  const uniforms={level:{value:0},clock:{value:0},heat:{value:forge?1:0}};
  const mat=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 place;
      void main(){
        place=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 place;
      uniform float level,clock,heat;
      void main(){
        float angle=atan(place.y,place.x+.001);
        float q=length(place);
        float ripple=sin(11.*angle+1.2*clock)+.33*cos(21.*angle+2.4*clock);
        float d=q-3.11+level*(1.01+.037*ripple);
        float foam=(.54+.37*cos(22.*d+1.3*ripple+clock))*(1.-smoothstep(.01,.21,abs(d)));
        float drop=1.-smoothstep(.0,.023,abs(d+.017*sin(72.*angle+.31*clock)));
        float wash=smoothstep(-.17,.13,d)*(.16+.083*sin(51.*q+ripple));
        float rings=0.;
        for(int i=0;i<4;i++) {
          float r=3.14-.22*float(i);
          float band=1.-smoothstep(.008,.11,abs(q-r+.006*ripple));
          if(level+.001>=.25*float(i+1)) rings+=band;
        }
        vec3 c=mix(vec3(.08,.69,.71),vec3(.26,1.,.86),level);
        float strength=(.31*foam+.37*drop+wash)*(.27+.73*level);
        if(heat>.5){
          c=vec3(1.,.31+.09*ripple,.06);
          strength=rings*(.21+.25*level)*(.81+.15*cos(18.*angle));
        }
        gl_FragColor=vec4(c,strength*(1.-smoothstep(3.12,3.2,q)));
      }`
  });
  const mark=new T.Mesh(new T.RingGeometry(1.87,3.22,96),mat);
  mark.name=forge?'Heat rings':'Incoming tide';
  mark.position.y=.008;mark.rotation.x=-Math.PI/2;
  mark.renderOrder=-1;
  parent.add(mark);
  return (time,gauge,max,reduced)=>{
    const fraction=Math.max(0,Math.min(1,gauge/Math.max(1,max-(forge?1:0))));
    mark.visible=fraction>0;
    uniforms.level.value=reduced&&!forge?Math.floor(fraction*6)/6:fraction;
    uniforms.clock.value=time;
    return fraction;
  };
}
