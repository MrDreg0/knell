// Worn metal and candle bloom are generated once per model. No DOM,
// textures on disk or shader patches are required.
import * as T from 'three';
import {sides} from './forge.js';

export function patina() {
  const n=128, data=new Uint8Array(4*n*n);
  let seed=49733;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const paint=(x,y,g)=>{
    const at=(((Math.round(y)&127)*n)+(Math.round(x)&127))*4;
    data[at]=data[at+1]=data[at+2]=Math.min(255,Math.max(0,g));
    data[at+3]=255;
  };
  for(let j=0;j<n;j++) {
    const band=(random()-.5)*8;
    for(let i=0;i<n;i++) {
      const warp=7*Math.sin(.098175*(2*i-j))+4*Math.cos(.14726*(i+j));
      const stipple=random()>.981?-32:0;
      paint(i,j,222+(random()-.5)*22+warp+stipple+band);
    }
  }
  for(let i=0;i<107;i++){
    const x=random()*n,y=random()*n,angle=random()*Math.PI;
    const length=1+Math.pow(random(),3)*19;
    for(let j=0;j<length;j++){
      const xx=x+j*Math.cos(angle),yy=y+j*Math.sin(angle);
      paint(xx,yy,177+random()*32);
      paint(xx,yy+1,230+random()*23);
    }
  }
  const map=new T.DataTexture(data,n,n);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=map.needsUpdate=true;
  return map;
}

function wick() {
  const n=48, data=new Uint8Array(4*n*n);
  for(let j=0;j<n;j++) for(let i=0;i<n;i++){
    const r=Math.hypot(i-(n-1)/2,j-(n-1)/2)*2/n;
    const at=(j*n+i)*4;
    data[at]=data[at+1]=data[at+2]=255;
    data[at+3]=Math.round(Math.pow(Math.max(0,1-r),2.8)*236);
  }
  const light=new T.DataTexture(data,n,n);
  light.minFilter=light.magFilter=T.LinearFilter;
  light.needsUpdate=true;
  return light;
}

// Keep light confined to slits and jewels. The stage handles all hit flashes.
export function embers(kind,p,face,body,weapon) {
  const map=wick();
  const mat=new T.SpriteMaterial({map,color:p.glow,transparent:true,depthWrite:false,
    blending:T.AdditiveBlending,toneMapped:false,fog:false});
  function drop(at,x,y,z,w,h=w) {
    const mote=new T.Sprite(mat);
    mote.position.set(x,y,z);
    mote.scale.set(w,h,1);
    at.add(mote);
  }
  for(const s of sides) {
    if(kind==='hero'||kind==='echo') drop(face,s*.103,.043,.158,.341,.137);
    if(kind==='husk') drop(face,s*.072,.044,.192,.23,.139);
    if(kind==='warden') drop(face,s*.12,.053,.157,.311,.131);
    if(kind==='cantor'||kind==='abbess') drop(face,s*.051,.017,.174,.203,.147);
    if(kind==='hart') drop(face,s*.2,.028,.205,.267);
    if(kind==='bell') drop(face,s*.159,.041,.159,.388,.178);
  }
  if(kind==='hero'){
    drop(body,0,.451,.263,.179);
    drop(weapon,-.072,.173,.009,.211);
    drop(weapon,.072,.173,.009,.211);
    if(p.oath) {
      drop(face,0,.144,.22,.178);
      for(const s of sides) drop(weapon,s*.049,.558,.001,.22,.33);
    }
  } else if(kind==='echo'){
    drop(body,0,.39,.24,.193);
    drop(weapon,.047,1.05,.016,.621,.47);
    for(const s of sides)drop(weapon,0,1.27,s*.191,.201,.23);
  } else if(kind==='cantor') {
    drop(weapon,.113,.963,0,.658,.844);
    drop(body,0,.421,.204,.233);
  } else if(kind==='hart') drop(body,0,.407,.201,.261);
  else if(kind==='warden') drop(weapon,.193,.931,.001,.413);
  else if(kind==='bell') {
    drop(face,0,-.106,.268,.216,.438);
    drop(body,0,.393,.238,.319);
  }
  if(p.memory==='reed') for(const s of sides) {
    drop(face.getObjectByName('reed/lamp/'+s),0,s>0?-.327:-.19,.058,.52);
  }
  if(p.memory==='forge')for(const s of [0,...sides]) {
    drop(body.getObjectByName('forge/flame/'+s),.083,.156,-.035,.49,.615);
  }
  return {
    update(t,wind,phase,dead) {
      mat.opacity=(.553+.065*Math.sin(5.3*t)+.017*Math.sin(19*t)+.25*wind+.11*phase)*(1-dead);
      mat.color.setHex(p.glow).multiplyScalar(1.16+.36*wind);
    },
    dispose(){
      mat.dispose();
      map.dispose();
    }
  };
}
