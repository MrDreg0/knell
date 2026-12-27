import * as T from 'three';
import { Batch, π, τ, sin, cos, tint, dice, orbit } from './masons.js';
import { gold, bronze, iron, sides, step, lantern } from './atelier.js';
import { keeper } from './keeper.js';

const alabaster=0xf2e0bd, honey=0xffdb83, slate=0x333343, copper=0xba7746;
const depth=.836, z0=-3.367, rise=.096;
const zAt=i=>z0-depth*i;
const yAt=i=>.045+rise*Math.min(i,5);

function quay(parent,mat,lights){
  const stone=new Batch(),glass=new Batch(),rand=dice(310);
  const port=new T.Group();
  port.name='Houses of the living';
  for(const s of sides){
    // Long shadows behind a broken row of dormer windows, then tall narrow
    // houses down by the quay. Their tiled roofs catch the first sunlight.
    for(let row=0;row<=1;row++)for(let i=0;i<10;i++){
      const rear=row===0,w=1.14+rand()*.42;
      const x=s*((rear?1.79:2.46)+1.43*i+.09*rand());
      const y=1.76+rand()*.79+Math.min(i*.62,1.93)*(.47+.43*rand())+(rear ? .27+rand()*.79:0);
      const z=(rear?-17.64:-13.54)-rand()*(rear ? .49:1.28);
      const c=tint(rear?slate:0x694847,.86+.45*rand()), peak=y+.13+w*(.47+.43*rand());
      const point=[x,peak,z+w*.458];
      stone.box(c,x,(y-.54)*.5,z,w,y+.54,w*.84);
      stone.box(0x332637,x,y-.086,z,w*1.09,.115,w*.92);
      stone.box(copper,x,y-.014,z,w*1.03,.043,w*.958);
      const foot=k=>[x+k*.545*w,y-.046,z+w*.451];
      stone.face(c,foot(-1),foot(1),point);
      for(const k of sides){
        const eave=[x+k*.55*w,y-.062,z+w*.48];
        stone.face(0x483543,eave,point,[x,peak,z-w*.433],[eave[0],y-.062,z-w*.42]);
        stone.line(0x2d2232,eave,point,.059,.052,4);
        stone.line(0xa37757,[eave[0],eave[1],eave[2]+.067],[x,peak,point[2]+.054],.023,.022,4);
        stone.line(0x432e36,[x+k*.469*w,y-.028,z+w*.429],[x+k*.469*w,.21,z+w*.429],.054,.079,4);
        stone.line(0x886253,[x+k*.436*w,y-.028,z+w*.437],[x+k*.436*w,.21,z+w*.437],.022,.044,4);
      }
      if(i%3===2||i===0){
        stone.line(slate,point,[x,peak+.61,z+w*.46],.032,.017,5);
        stone.face(0x953634,[x,peak+.6,z+w*.465],[x+s*.48,peak+.49,z+w*.481],[x,peak+.356,z+w*.471]);
        glass.line(honey,[x,peak+.6,z+w*.46],[x,peak+.74,z+w*.46],.032,0,4);
      }
      // Turn a few chimneys into slender bell towers with ridged copper caps.
      if(rear&&i%3===1) {
        const xx=x+s*w*.311,yy=peak+.38,zz=z-w*.06;
        stone.turn(0x523b43,xx,zz,[[y,.417],[yy,.332],[yy+.11,.443,copper],
          [yy+.21,.429,0x815149],[yy+.214,.533],[yy+.71,.208,0x525667],[yy+2,.01,copper]],8,π/8);
        for(const k of [-1,0,1]){
          const f=zz+(k===0 ? .324:.274);
          glass.box(honey,xx+k*.187,yy-.274,f,.073,.406,.043);
        }
        glass.line(honey,[xx,yy+1.97,zz],[xx,yy+2.14,zz],.034,.002,6);
      }
      for(let level=0;level<4;level++)for(let j=-1;j<=1;j++){
        if(y-.808*level<1.34)continue;
        const u=x+j*.273*w,v=y-.801*level-.544,f=z+w*.436;
        const c=rand()<.58?honey:0xe58d46;
        const dark=rand()<.26,b=dark?stone:glass, shade=dark?iron:c;
        stone.box(iron,u,v,f,.157*w,.489,.049);
        stone.box(0x906252,u,v-.214,f+.026,.194*w,.067,.076);
        b.box(shade,u,v,f+.03,w*.107,.382,.008);
        b.face(shade,[u-w*.056,v+.183,f+.035],[u+w*.056,v+.183,f+.035],[u,v+.315,f+.035]);
        stone.box(0x312838,u,v+.067,f+.041,.12*w,.022,.024);
        if(!dark&&!rear&&level===0)lights.push([u,v,f+.06,.62,5.43+rand()*.44]);
      }
      const port=y+.264;
      for(let j=0;j<12;j++){
        const a=j*τ/12,b=(j+1)*τ/12;
        stone.face(0xc49063,orbit(x,port,point[2]+.02,.14,a),orbit(x,port,point[2]+.02,.14,b),
          orbit(x,port,point[2]+.02,.09,b),orbit(x,port,point[2]+.02,.09,a));
      }
    }
    // A walk of small arches leads back into the streets.
    for(let i=0;i<8;i++){
      const x=s*(.759+1.51*i),z=-11.774;
      stone.box(slate,x,.14,z-1.18,1.524,.75,2.31);
      stone.box(copper,x,.499,z-.58,1.524,.047,1.23);
      if(i===0)continue;
      for(const k of sides){
        stone.turn(0x70504b,x+k*.755,z,[[.31,.182],[.584,.16],[.62,.11,copper],[1.41,.09],[1.48,.14,copper],[1.77,.15]],7);
        glass.line(honey,[x+.755*k,1.37,z+.08],[x+.755*k,1.464,z+.122],.053,.018,5);
      }
      for(let j=0;j<14;j++){
        const a=j*π/14-π/2,b=a+π/14;
        const at=(u,r)=>orbit(x,1.52,z+.09,r,u);
        stone.face(j%2?0x70504b:0x916554,at(a,.688),at(a,.858),at(b,.858),at(b,.688));
        stone.line(0xd8924e,at(a,.689),at(b,.689),.018,.018,4);
      }
      stone.box(0x473244,x,2.36,z-.14,1.514,.123,.43);
      stone.box(copper,x,2.463,z-.14,1.52,.048,.48);
      glass.line(honey,[x,2.419,z],[x,2.609,z],.069,.014,5);
    }
  }
  port.add(stone.mesh(mat.stone,'Gables and quays'),glass.mesh(mat.light,'Doors flung open'));
  parent.add(port);
  return film=>{
    const raised=step(1.84,5.54,film);
    port.visible=raised>0;
    port.position.y=-8.38*(1-raised);
  };
}

// Ten courses of the bridge surface in the order of the ten tolls. Each
// section carries its own capstones, fire cups and inset gold runes.
function course(parent,mat,i,lights){
  const b=new Batch(),g=new Batch(),arch=new T.Group();
  arch.name='Bridge stone '+(i+1);
  arch.position.z=zAt(i);
  b.box(slate,0,-.325,0,2.437,.434,depth);
  b.box(bronze,0,-.118,0,2.47,.072,depth);
  b.box(alabaster,0,-.068,0,2.48,.081,depth);
  for(let j=-2;j<=2;j++) {
    const c=tint(alabaster,.7+.12*cos(j+i*3.47));
    b.box(c,j*.44,-.017,0,.432,.034,depth-.015);
  }
  b.ring(bronze,0,.002,0,.311,.018,32);
  b.ring(gold,0,.003,0,.27,.013,24);
  const r=.228;
  for(const s of sides){
    for(const k of sides){
      const a=[0,.005,0],end=[r*s,.005,r*k];
      b.stroke(bronze,a,end,.07,.011);
      g.stroke(honey,[0,.008,0],[.192*s,.008,.192*k],.035,.001);
      b.stroke(gold,[s*.415,.003,k*.06],[s*.64,.003,k*.341],.036,.001);
    }
    b.stroke(gold,[0,.004,0],[0,.004,.398*s],.067,.013);
    g.stroke(0xffecac,[0,.005,0],[0,.005,.39*s],.031,.005);
    const x=s*1.146;
    b.box(gold,.861*s,.001,0,.073,.015,depth);
    g.box(honey,.861*s,.011,0,.019,.012,depth);
    b.box(0x96744e,x,.026,0,.235,.164,depth-.011);
    b.box(0xe5c286,x,.11,0,.252,.058,depth-.013);
    g.box(honey,x-.124*s,.083,0,.014,.042,depth-.007);
    const tall=i===0||i===5;
    const height=tall ? .927:.454;
    b.turn(slate,x,0,[[.112,.146],[.173,.139,bronze],[.218,.085,gold],[height-.08,.058],
      [height-.037,.091,copper],[height,.14,gold],[height+.036,.122,bronze],[height+.036,.001]],6);
    if(tall)lantern(b,g,x,height+.254,0,.993);
    else {
      g.turn(honey,x,0,[[height+.02,.07],[height+.069,.087],[height+.133,.044],[height+.167,0]],6);
      b.line(iron,[x,height+.158,0],[x,height+.24,0],.045,.001,5);
    }
    lights.push([x,yAt(i)+height+(tall ? .254:.076),zAt(i)+.17,tall ? .77:.366,1.61+i*.205]);
    if(i!==9){
      const slope=yAt(i+1)-yAt(i);
      b.line(gold,[x,.349,0],[x,.349+slope,-depth],.021,.021,5);
      b.line(iron,[x,.284,0],[x,.284+slope,-depth],.016,.016,5);
    }
  }
  arch.add(b.mesh(mat.stone,'Pale flagstones'),g.mesh(mat.light,'Guiding fire'));
  parent.add(arch);
  return film=>{
    const lift=step(.58+i*.205,1.72+i*.205,film);
    arch.visible=lift>0;
    arch.position.y=yAt(i)-2.14*(1-lift);
  };
}


// Light cups and windows breathe in a single draw. Delays are measured in
// film time, so jumping ahead or replaying leaves the same lights switched on.
function illumination(parent,lights){
  const p=[],uv=[],data=[],idx=[];
  for(const [i,[x,y,z,size,at]] of lights.entries()) {
    const n=i*4;
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      p.push(x,y,z);uv.push(u,v);data.push(size,at,4.59*i);
    }
    idx.push(n,n+1,n+2,n,n+2,n+3);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setAttribute('cup',new T.Float32BufferAttribute(data,3));
  geom.setIndex(idx);
  const elapsed={value:0},time={value:0};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{elapsed,time},
    vertexShader:`uniform float elapsed,time;
      attribute vec3 cup;
      varying vec2 point;
      varying float glow;
      void main(){
        point=uv;
        float born=smoothstep(cup.y,cup.y+.59,elapsed);
        vec4 pos=modelViewMatrix*vec4(position,1.);
        pos.xy+=point*(cup.x+.025*sin(4.33*time+cup.z));
        glow=born*(.92+.08*cos(time*2.4+cup.z));
        gl_Position=projectionMatrix*pos;
      }`,
    fragmentShader:`varying vec2 point;
      varying float glow;
      void main(){
        float d=length(point);
        float w=max(0.,1.-d);
        float pin=exp(-abs(point.y)*36.)*exp(-abs(point.x)*2.41);
        gl_FragColor=vec4(1.,.48,.12,(.38*w*w*w+.21*pin)*glow);
      }`
  });
  const mesh=new T.Mesh(geom,material);
  mesh.name='Hearths';
  mesh.renderOrder=3;
  parent.add(mesh);
  return (t,film)=>{elapsed.value=film;time.value=t;};
}

export function bridge(parent,mat){
  const group=new T.Group(), station=3;
  group.name='A bridge of lights';
  const lights=[],lift=quay(group,mat,lights);
  const road=Array.from({length:10},(_,i)=>course(group,mat,i,lights));
  const light=illumination(group,lights);
  const post=new T.Group();
  post.position.set(-.059,yAt(station)+.004,zAt(station));
  post.scale.setScalar(1.11);
  const greet=keeper(post,mat);
  group.add(post);
  parent.add(group);
  return (time,film)=>{
    group.visible=film>.58;
    if(!group.visible)return;
    lift(film);light(time,film);
    for(const raise of road)raise(film);
    greet(time,film);
  };
}

