import * as T from 'three';
import { Batch, π, τ, dice, tint, sin, cos, mix, orbit } from './masons.js';
import { sides, bronze, gold, blade, wind, field, lightPool } from './atelier.js';

const bark=0x3b283e, thorn=0x692e52, elder=0x211b2c;

function blossom(petals,pollen,x,y,z,r,tilt,angle,rand){
  const centre=[x,y,z],light=z<-5 ? .68:z>0 ? .78:.92;
  const pearl=tint(0xffe5f4,light*(.76+rand()*.24));
  const cream=tint(0xfff9ef,light),mauve=tint(0xbaa4d6,light), blush=tint(0xd091bc,light);
  const cant=tilt-.56+.74*sin(angle+2*y);
  for(let i=0;i<5;i++){
    const a=angle+τ*i/5,h=.77+rand()*.33;
    const at=(k,s,f)=>{
      const b=a+s,dx=r*k*sin(b),dy=r*k*cos(b),dz=r*f;
      return [x+dx,y+dy*cos(cant)-dz*sin(cant),z+dz*cos(cant)+dy*sin(cant)];
    };
    const mid=at(h,0,.38),l=at(h*.82,-.4,.43),p=at(h*.86,.46,.47);
    const u=at(.37,-.51,.05),v=at(.42,.52,.074),base=at(.53,-.04,.018);
    petals.face(blush,centre,u,base,v);
    petals.face(i%2?cream:pearl,u,l,mid,base);
    petals.face(i%2?mauve:pearl,v,base,mid,p);
  }
  const q=z+r*.12;
  pollen.face(0xffb958,[x-r*.23,y,q],[x,y+r*.23,q],[x+r*.23,y,q],[x,y-r*.23,q]);
}

// A tapering cane is grown at irregular intervals. The two thinner shoots
// intertwine with it in three dimensions, meeting again at the branch joints.
function cane(wood,leaves,flowers,heart,points,radius,rand,clusters=3){
  const pt=(t,phase)=>{
    const s=Math.max(0,Math.min(points.length-1,t*(points.length-1)));
    const i=Math.min(points.length-2,Math.floor(s));
    const point=mix(points[i],points[i+1],s-i);
    const f=radius*(1-t)*1.12;
    if(phase!=null){
      point[0]+=f*sin(18*t+phase);
      point[1]+=.48*f*cos(17*t+phase);
      point[2]+=f*cos(18*t+phase);
    }
    return point;
  };
  const n=points.length*3;
  const thick=radius>.085;
  for(let i=0;i<n;i++){
    const t=i/n,u=(i+1)/n,a=pt(t),b=pt(u),r=radius*(1-t);
    wood.line(tint(bark,.7+.36*rand()),a,b,r,radius*(1-u)+.012,6);
    if(thick)for(const phase of [0,π]){
      wood.line(phase?thorn:0x593349,pt(t,phase),pt(u,phase),r*.39,r*.35,4);
    }
    if(i>0&&i%2===0){
      const s=i%4===0?-1:1;
      const spine=[a[0]+s*(.07+1.35*r),a[1]+.08+.14*rand(),a[2]+1.32*r];
      wood.line(0x7e5361,a,spine,.033,.001,4);
    }
    if(t>.21&&rand()<.58){
      const side=rand()>.5?-1:1;
      const d=rand()*.29+.087;
      const tip=[a[0]+side*d,a[1]+.16*rand()+.013,a[2]+.094];
      blade(leaves,a,tip,.031+.087*rand(),0x5e567e,0x275260,.027);
    }
  }
  for(let j=0;j<clusters;j++){
    const anchor=pt(1-.83*j/clusters);
    const z=anchor[2]+.077+radius;
    const f=2+Math.floor(rand()*3);
    const size=(radius>.07 ? .131:.082)*(.86+.42*rand());
    for(let i=0;i<f;i++){
      const a=i*2.399,jitter=i?(.54+.71*rand()):0;
      const x=anchor[0]+size*sin(a)*jitter*1.28,y=anchor[1]+size*cos(a)*jitter;
      const b=[x,y,z-.034];
      wood.line(0x5a6352,anchor,b,.013,.006,3);
      blossom(flowers,heart,x,y,z+.012*i,i?size*(.4+.29*rand()):size,.55*rand()-.09,a,rand);
      if(i>0){
        const tip=[x+size*sin(a)*1.61,y+.08+size*cos(a),z-.027];
        blade(leaves,b,tip,.03+.035*rand(),0x365557,0x2b4851,.025);
      }
    }
  }
}

function petals(parent,rand){
  // The flat petals tilt around two axes, so the edge occasionally goes dark.
  const uniforms={time:{value:0}};
  field(parent,'Falling corollas',136,rand,uniforms,`
    uniform float time;
    varying vec2 q;
    varying vec4 tint;
    void main(){
      float phi=seed.x*6.2832;
      float t=time*(.61+.26*seed.y)+phi;
      float h=mod(5.9*seed.y-.31*t,5.9)-.14;
      float x=(seed.z-.5)*9.4+.43*sin(t)+.28*cos(2.3*t);
      float z=seed.w*6.2-5.7+.29*sin(1.48*t);
      vec3 pos=vec3(x,h,z);
      float size=.021+.036*seed.y*seed.y;
      float a=2.31*t, b=phi+1.73*t;
      vec3 u=vec3(cos(a),sin(a),0.);
      vec3 v=vec3(-sin(a)*cos(b),cos(a)*cos(b),sin(b));
      pos+=u*(uv.x*.58*size)+v*(uv.y*size);
      float opacity=(.55+.29*abs(cos(b)))*smoothstep(.03,.32,h)*(1.-smoothstep(4.5,5.72,h));
      tint=vec4(mix(vec3(.78,.56,.89),vec3(1.,.96,.91),seed.x),opacity);
      q=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
    }`,`
    varying vec2 q;
    varying vec4 tint;
    void main(){
      float h=length(q*vec2(1.-.31*q.y,1.));
      float edge=1.-smoothstep(.67,1.,h);
      gl_FragColor=vec4(tint.rgb,tint.a*edge);
    }`,false);
  return t=>{uniforms.time.value=t;};
}

function fountain(parent,mat,lights) {
  const stone=new Batch(),inlay=new Batch(),glass=new Batch();
  const z=-6.87;
  stone.turn(0x49465e,0,z,[[-.5,.81],[.04,.74],[.14,.56],[.16,.6,bronze],[.22,.57],
    [.24,.31],[.34,.24],[.51,.19,0x352a4a],[.61,.25],[.68,.51,0x42324a],[.79,.68],[.84,.69,bronze],[.85,.51,gold],[.74,.28]],12,π/12);
  glass.turn(0xffcefb,0,z,[[.821,.623],[.821,0]],20);
  for(let i=0;i<12;i++){
    const a=τ*i/12;
    const outer=(r,y,d=0)=>[r*sin(a+d),y,z+r*cos(a+d)];
    inlay.line(gold,outer(.29,.23),outer(.2,.5),.023,.012);
    for(const s of sides)inlay.line(gold,outer(.2,.5),outer(.692,.818,.178*s),.017,.012);
    inlay.line(0xc09db2,outer(.655,.78),outer(.75,1.01),.043,.007);
    glass.line(0xffddbc,outer(.704,.959),outer(.766,1.058),.029,.003);
  }
  // Delicate brass antenna over the bowl, with three points of light reflected below.
  const gems=[];
  for(const side of [0,-1,1]){
    const x=side*.31,y=side?1.25:1.56,scale=side ? .61:1;
    const gem=new T.Group(),golden=new Batch(),core=new Batch();
    for(const k of sides){
      const arc=[[0,.36],[.09,.18],[.153,.04],[.12,-.082],[0,-.21]].map(([u,v])=>[u*k,v,0]);
      golden.trace(gold,arc,.014,5);
    }
    core.turn(0xffd9f5,0,0,[[-.151,0],[-.028,.086],[.045,.068,0xfffefe],[.227,0,0xffd179]],7);
    const lens=lightPool(gem,0,.018,.084,.61,0xff72be,.5);
    gem.add(golden.mesh(mat.brass,'Gilded calyx'),core.mesh(mat.light,'Garden bud'));
    gem.position.set(x,y,z);gem.scale.setScalar(scale);
    gem.name='Remembrance bud '+(side+2);
    parent.add(gem);gems.push({gem,y,lens});
  }
  lights.push([0,.89,z,.85,.23,0xe385fa,.49],[0,1.47,z,1.61,1.75,0xc774ee,.18]);
  parent.add(stone.mesh(mat.stone,'The violet spring'),inlay.mesh(mat.brass,'Ribs of the spring'),glass.mesh(mat.light,'Lilac water'));
  return (t,pulse,buds)=>gems.forEach(({gem,y,lens},i)=>{
    gem.visible=buds>i;
    gem.position.y=y+.063*sin(1.66*t+i);
    gem.rotation.y=.44*sin(1.13*t+i);
    lens.material.uniforms.brightness.value=.63+.073*sin(3*t+i)+pulse*.58;
  });
}

export function orchard(parent,mat,lights){
  const rand=dice(6344),wood=new Batch(),leaves=new Batch(),flowers=new Batch(),heart=new Batch();
  const pot=new Batch(),far=new Batch(),ground=new Batch();
  const grow=(pts,r,clusters)=>cane(wood,leaves,flowers,heart,pts,r,rand,clusters);
  for(const s of sides){
    // Two trees make a second, living lancet. Their crowns almost meet.
    const side=points=>points.map(([x,y,z])=>[x*s,y,z]);
    const lift=s===1 ? .46:0;
    grow(side([[2.37,-.33,-7.43],[1.98,.39,-7.17],[2.14,1.22,-7.06],[1.8,2.02,-7.23],[1.92,2.74,-7.28],[1.43,3.31,-7.31],[.76,3.58+lift,-7.32],[.32,4.26+lift,-7.09]]),.28,7);
    grow(side([[2.1,1.19,-7.06],[1.57,1.6,-6.98],[1.42,2.07,-6.96],[1.03,2.44+lift,-6.86],[.71,2.58+lift,-6.91]]),.112,4);
    grow(side([[1.86,2.76,-7.27],[1.52,2.88,-7.18],[1.25,3.51,-7.07],[.74,3.37+lift,-6.94],[.24,3.68+lift,-7]]),.104,5);
    grow(side([[2.17,.21,-7.29],[1.73,.66,-7.29],[1.37,.79,-7.31],[1.14,1.21,-7.2]]),.098,3);
    for(let i=0;i<5;i++){
      const x=s*(2.17+rand()*.52);
      const y=.31+rand()*.71,z=-7.42-rand()*.26;
      grow([[x,y,z],[x+.09,.11,z+.34],[x+.54*s,-.26,z+.79]],.082,1);
    }
    // Matvey's copper tags. The single unmarked one waits on a young twig.
    for(const [k,[x,y,z,len,r]] of [[.71,2.58+lift,-6.91,.356,.096],[1.92,3.26,-3.41,.483,.081],[2.99,.91,.53,.308,.075]].entries()){
      const xx=x*s,yy=y-len,zz=z+.061;
      pot.line(0xb28353,[xx,y,z],[xx,yy+r,zz],.011,.007,4);
      for(let j=0;j<10;j++){
        const a=τ*j/10,b=τ*(j+1)/10;
        const at=(angle,size,depth)=>orbit(xx,yy,zz+depth,r*size,angle);
        pot.face(0xa9683e,at(a,1,0),at(b,1,0),[xx,yy,zz]);
        pot.line(0xe6be6c,at(a,1,0),at(b,1,0),.008,.008,4);
        if(j===3||j===4)heart.line(0xf7c271,at(a,1,.008),at(b,1,.008),.006,.005,4);
      }
      if(k!==0||s!==-1) {
        pot.line(0x391d1c,[xx,yy-r*.72,zz+.004],[xx,yy+r*.72,zz+.004],.009,.008,4);
        pot.line(0x391d1c,[xx-r*.45,yy+r*.42,zz+.004],[xx+r*.41,yy,zz+.004],.008,.008,4);
      }
    }
    // Bronze planters at the edges of the combat circle.
    for(const [x,z,h,w] of [[2.62,-2.21,.56,.35],[1.22,-4.96,.33,.24],[3.35,1.2,.31,.46]]){
      const u=x*s;
      pot.turn(0x4e3645,u,z,[[.105,w*.7],[.14,w*.76,gold],[.19,w*.49],[.11+h*.8,w*.69],[.07+h,w,bronze],[.11+h,w,gold],[.11+h,0,elder]],9);
      for(let i=0;i<5;i++){
        const x0=u+.42*w*sin(i*τ/5),z0=z+.42*w*cos(i*τ/5);
        const tilt=(i-2)*w*.63,top=.21+h+rand()*h*1.6;
        const stem=[x0+tilt,top,z0];
        const start=[u,.09+h,z],mid=[x0+.7*tilt,(top+h)*.5,z0+.071];
        wood.trace(0x354041,[start,mid,stem],.018,4);
        for(let j=0;j<3;j++){
          const side=(j%2===0?-1:1)*s;
          const a=mix(start,mid,j/3),b=[a[0]+side*w*.81,a[1]+w*.72,a[2]+w*.41];
          blade(leaves,a,b,w*.21,0x3b5f69,0x233542,.054);
        }
        const radius=w*(.32+rand()*.25);
        blossom(flowers,heart,...stem,radius,-.17+rand()*.37,rand()*1.91,rand);
        lights.push([stem[0],stem[1],stem[2]+.04,.48,.46,0xe785f0,.15]);
      }
      const a=[x*s,.11+h,z],b=[(x+.51)*s,h+1.1,z-.11];
      grow([a,[(x+.43)*s,h+.48,z-.08],b,[(x+.33)*s,h+1.3,z-.07]],.051,2);
    }
    // Creepers on the nearer piers and broken trellises.
    grow(side([[3.22,.05,.79],[2.99,.91,.53],[3.11,1.61,.39],[2.98,2.48,.43],[3.11,2.91,.39],[2.9,3.71,.22],[2.51,4.37,-.46]]),.145,8);
    grow(side([[2.68,.07,-3.68],[2.81,1.46,-3.46],[2.51,2.03,-3.43],[2.09,2.66,-3.42],[1.92,3.26,-3.41],[1.23,3.74,-3.32],[.99,4.31,-3.33]]),.125,8);
    grow(side([[2.57,2.02,-3.45],[2.74,2.39,-3.3],[2.36,3.23,-3.12],[1.69,3.38,-3.03],[1.52,3.14,-3.11]]),.069,6);
    for(let i=0;i<12;i++){
      const x=s*(1.44+rand()*3.2),z=-10.38-rand()*6;
      let a=[x,-.33,z];
      const h=.31+rand()*1.63;
      for(let k=0;k<4;k++){
        const b=[x+(rand()-.5)*.5,h*(k+1)/4,z+rand()*.2];
        far.line(0x36263d,a,b,.076-.013*k,.061-.014*k,4);
        far.line(0x42304a,a,[a[0]+.3*s,a[1]+.26,a[2]],.035,.008,4);
        a=b;
      }
    }
    for(let i=0;i<74;i++){
      const a=rand()*π,r=2.1+.99*rand();
      const x=r*sin(a)*s,z=r*cos(a),w=.018+.033*rand();
      ground.face(tint(rand()>.6?0xf6dfed:0xdbaae0,.39+.52*rand()),[x-w,.001,z],[x,.001,z-w*.61],[x+w,.001,z],[x+.013,.001,z+w*.59]);
    }
  }
  parent.add(wood.mesh(mat.stone,'Flowering boughs'),heart.mesh(mat.light,'Golden anthers'),pot.mesh(mat.brass,'Bronze flower bowls'),
    far.mesh(mat.enamel,'Sunken orchard'),ground.mesh(mat.stone,'Ivory petals on slate'));
  // Only the foliage sways. Flowers stay attached to the woody stems.
  const f=flowers.mesh(mat.light,'Apple blossom');
  parent.add(f);
  const leafWind=wind(parent,leaves,'Orchard leaves',(x,y,z)=>.026*Math.min(1,y+.22));
  const petalsFall=petals(parent,rand), bloom=fountain(parent,mat,lights);
  return (t,flash,elapsed,progress,gauge)=>{
    leafWind(t*1.2);petalsFall(t);bloom(t,flash,gauge);
  };
}
