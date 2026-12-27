import * as T from 'three';
import { Batch, π, τ, sin, cos, dice, tint, orbit } from './masons.js';
import { sides, gold, bronze, iron, field, lightPool, tideMark } from './atelier.js';
import { chain } from './relics.js';

const cinder=0x241d25,coal=0x1c2228,slag=0x48353b,hot=0xff7f19,white=0xffe081,cyan=0x67eaff;

function annulus(b,c,inner,outer,depth,z,n=48) {
  const p=(j,r,d)=>orbit(0,0,z+d,r,τ*j/n);
  for(let i=0;i<n;i++){
    b.face(c,p(i,inner,depth),p(i,outer,depth),p(i+1,outer,depth),p(i+1,inner,depth));
    b.face(tint(c,.51),p(i,inner,-depth),p(i+1,inner,-depth),p(i+1,inner,depth),p(i,inner,depth));
    b.face(tint(c,.68),p(i,outer,depth),p(i+1,outer,depth),p(i+1,outer,-depth),p(i,outer,-depth));
  }
}
function gear(parent,mat,x,y,z,r,reverse=false){
  const gear=new T.Group(),b=new Batch(),teeth=new Batch();
  annulus(b,iron,.73,.91,.128,.0);
  annulus(b,bronze,.74,.78,.13,.009);
  annulus(b,bronze,.884,.899,.13,.009);
  annulus(b,0x614142,.14,.22,.17,.017,16);
  annulus(teeth,reverse?0xff8e29:0x61dcf2,.697,.705,.075,.009);
  for(let i=0;i<24;i++){
    const a=i*τ/24;
    const p=(r,off,d)=>orbit(0,0,d,r,a+off);
    b.face(0x382f34,p(.88,-.084,.118),p(1.,-.059,.118),p(1.,.059,.118),p(.88,.084,.118));
    for(const side of sides)b.face(cinder,p(.88,side*.084,-.11),p(1,side*.059,-.11),p(1,side*.059,.118),p(.88,side*.084,.118));
    b.face(0x463a39,p(1.,-.059,.118),p(1.,.059,.118),p(1.,.059,-.11),p(1.,-.059,-.11));
    const q=p(.84,0,.135);
    b.line(0xa2734e,q,p(.84,0,.156),.026,.013,5);
    if(i%3===0){
      const k=reverse?-.19:.19;
      b.face(iron,p(.18,-.22,0),p(.77,k-.042,0),p(.77,k+.042,0),p(.18,.22,0));
      b.line(bronze,p(.16,.099,.017),p(.74,k,.017),.024,.019,4);
      teeth.line(reverse?0xffae40:0x64cde7,p(.58,k*.66,.049),p(.71,k,.049),.015,.009,4);
    }
  }
  gear.add(b.mesh(mat.brass,'Ratchet and pawls'),teeth.mesh(mat.light,'Machinist marks'));
  gear.name='Escapement';
  gear.position.set(x,y,z);gear.scale.setScalar(r);
  parent.add(gear);
  return t=>{gear.rotation.z=(reverse?-1:1)*(.083*t-.011*sin(4.38*t));};
}

// The crucible is suspended on a horizontal trunnion. The narrow channel
// on its right lip is modelled in the same coordinates as the poured stream.
function ladle(ironwork,heat,x,y,z,s=1,spout=false){
  const shell=(col,profile)=>ironwork.turn(col,x,z,profile.map(([h,r,c])=>[y+h*s,r*s,c]),12,π/12);
  shell(0x594034,[[-.82,.03],[-.74,.34],[-.71,.42,bronze],[-.63,.46],[-.59,.431,0x261d22],
    [-.29,.52,0x7e3d27],[-.22,.55,bronze],[-.17,.54,0x2d2626],[.09,.603],[.16,.64,bronze],[.19,.604,slag],
    [.44,.682,0x7b3521],[.48,.711,bronze],[.53,.704,gold],[.53,.61,0x34242a],[.31,.59,0x431c16]]);
  for(const v of [-.58,-.43,-.31,.253,.315,.411]){
    const r=.438+(v+.58)*.23;
    heat.turn(v<0?0xf7792c:0xff9240,x,z,[[y+v*s,r*s],[y+(v+.025)*s,(r+.0055)*s]],12,π/12);
  }
  heat.turn(0xff7c27,x,z,[[y+.455*s,.647*s],[y+.48*s,.51*s,white],[y+.467*s,0,hot]],16);
  for(let j=0;j<12;j++){
    const a=(j+.5)*τ/12;
    const pt=(h,r)=>[x+sin(a)*r*s,y+h*s,z+cos(a)*r*s];
    ironwork.line(cinder,pt(-.71,.39),pt(.49,.708),.047*s,.057*s,5);
    ironwork.line(0x92633b,pt(-.04,.56),pt(-.04,.637),.037*s,.027*s,6);
    heat.line(0xfc5c1a,pt(-.55,.464),pt(-.31,.51),.014*s,.019*s,4);
  }
  for(const sign of sides){
    const p=(r)=>[x,y,z+s*sign*r];
    ironwork.line(0x322b32,p(.46),p(.78),s*.236,s*.233,10);
    ironwork.line(gold,p(.778),p(.835),s*.184,s*.138,10);
    ironwork.line(0x493c41,p(.83),p(.904),s*.11,s*.095,8);
    heat.line(cyan,p(.9),p(.921),.064*s,.049*s,8);
  }
  if(spout)for(const side of sides){
    // Right cheek and lining of the lip.
    ironwork.face(0x572c1e,[.54,.53,.17*side],[.891,.48,.117*side],[.851,.339,.074*side],[.51,.26,.17*side]);
    heat.face(0xffbf54,[.49,.481,.169*side],[.886,.45,.089*side],[.886,.45,0],[.49,.481,0]);
    ironwork.line(0xb88458,[.584,.523,.164*side],[.88,.5,.113*side],.03,.02);
  }
}

function stream(parent,mat,lights,rand) {
  const crucible=new T.Group(),metal=new Batch(),fire=new Batch();
  const X=-1.86,Y=2.43,Z=-6.64;
  crucible.name='Casting bucket';crucible.position.set(X,Y,Z);
  ladle(metal,fire,0,0,0,1,true);
  crucible.add(metal.mesh(mat.stone,'Copper jacket'),fire.mesh(mat.light,'White-hot casting'));
  const glint=lightPool(crucible,0,.57,.11,1.31,0xff6d18,.68);
  const mounts=new Batch();
  for(const s of sides) {
    mounts.line(iron,[X,Y,Z+s*.76],[X,Y+1.22,Z+s*.93],.081,.065,6);
    mounts.line(bronze,[X,Y+1.21,Z+s*.93],[X,Y+1.45,Z],.095,.086,6);
    mounts.line(iron,[X,Y+1.47,Z],[X,Y+1.47,Z+s*.24],.18,.14,7);
    chain(mounts,[X,Y+1.43,Z+s*.16],[X+s*1.55,5.62,Z+s*.43],.091,.019,coal);
  }
  parent.add(crucible,mounts.mesh(mat.brass,'Trunnion and hoist'));
  const trough=new Batch(),spill=new Batch();
  const tx=X+1.245;
  trough.turn(0x572d2a,tx,Z,[[-.44,1.18],[-.121,1.09],[-.08,.97,bronze],[-.073,.66,iron],[-.025,.587]]);
  spill.turn(0xdb5928,tx,Z,[[-.16,1.104],[-.128,1.103]],12);
  trough.turn(slag,tx,Z,[[-.49,.63],[-.12,.57],[.018,.48],[.098,.6,bronze],[.171,.64],[.514,.92,0x46282e],[.569,.94,bronze],[.61,.921,gold],[.61,.79,iron],[.458,.71]],14);
  spill.turn(0xffb04c,tx,Z,[[.545,.798],[.54,.628,0xff6923],[.55,.16,white],[.553,0]],18);
  for(let i=0;i<14;i++){
    const a=i*τ/14;
    trough.line(iron,[tx+.49*sin(a),-.18,Z+.49*cos(a)],[tx+.91*sin(a),.51,Z+.91*cos(a)],.049,.035);
    spill.line(0xff5b14,[tx+.618*sin(a),.161,Z+.618*cos(a)],[tx+.759*sin(a),.334,Z+.759*cos(a)],.027,.012,4);
  }
  // Ruta left her palm in the casting. Its five channels shine through
  // the copper plate before the trough overflows into the cooling pool.
  const py=.349,pz=Z+.857;
  trough.box(iron,tx,py,pz,.324,.371,.074);
  trough.box(0x6a412e,tx,py,pz+.04,.291,.332,.026);
  spill.box(hot,tx,py-.022,pz+.065,.135,.104,.021);
  for(let j=0;j<4;j++){
    const x=tx+(j-1.5)*.035;
    spill.line(white,[x,py-.02,pz+.076],[x+(j-1)*.013,py+.096+.024*sin(j*1.3),pz+.076],.013,.011,4);
  }
  spill.line(hot,[tx-.055,py-.061,pz+.074],[tx-.111,py+.011,pz+.074],.019,.013,4);
  parent.add(trough.mesh(mat.stone,'Casting basin'),spill.mesh(mat.light,'Molten pool'));
  lights.push([tx,.72,Z+.31,1.61,1.48,0xff7118,.64],[tx,.73,Z+.81,.98,.46,0xff812f,.46]);
  const uniforms={time:{value:0},mouth:{value:new T.Vector3(X,Y,Z)}};
  // Lit streamlets and the sparks below both read this trajectory. Spout
  // offset is evaluated at the time the liquid left it, before free fall.
  const motion=`
    uniform float time;
    uniform vec3 mouth;
    float tilt(float t){return -.76-.113*sin(t*.811)-.024*cos(t*1.91);}
    vec3 pour(float y){
      float t=time-.57*y;
      float a=tilt(t),c=cos(a),s=sin(a);
      vec3 lip=mouth+vec3(.885*c-.448*s,.885*s+.448*c,0.);
      float u=y*(.22+.78*y);
      return vec3(lip.x+.312*y+.021*sin(27.*t)*y,mix(lip.y,.49,u),lip.z+.048*sin(4.31*t)*y);
    }
  `;
  const lines=[],index=[];
  for(let row=0;row<=22;row++)for(let j=0;j<=9;j++){
    lines.push(row/22,τ*j/9,0);
    if(j&&row){
      const k=row*10+j;
      index.push(k-11,k-1,k,k-11,k,k-10);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(lines,3));g.setIndex(index);
  const liquid=new T.Mesh(g,new T.ShaderMaterial({side:T.DoubleSide,uniforms,
    vertexShader:motion+`
      varying float heat;
      void main(){
        float u=position.x, a=position.y;
        float streak=sin(a*3.+u*11.-time*9.);
        float width=(.112-.058*sqrt(u))*(1.+.14*streak+.12*cos(a+u*16.-time*14.));
        vec3 world=pour(u)+vec3(width*cos(a),.036*cos(a)*(1.-u),width*sin(a));
        heat=.54+.43*streak+.26*sin(a);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
      }`,fragmentShader:`
      varying float heat;
      void main(){
        gl_FragColor=vec4(mix(vec3(1.,.38,.07),vec3(1.,1.,.77),clamp(heat,0.,1.)),1.);
      }`}));
  liquid.name='River of bronze';liquid.frustumCulled=false;
  parent.add(liquid);
  field(parent,'Quenching sparks',178,rand,uniforms,motion+`
    varying vec2 p;varying float alpha;
    void main(){
      float a=seed.z*6.28319;
      float u=fract(time*(.69+.61*seed.y)+seed.x);
      float radius=u*(.37+1.08*seed.w);
      float h=.071+u*(1.-u)*(2.+4.5*seed.w);
      vec3 pos=pour(1.)+vec3(radius*sin(a),h,radius*cos(a));
      vec4 eye=modelViewMatrix*vec4(pos,1.);
      vec2 v=normalize(vec2(sin(a),4.-8.*u));
      eye.xy+=vec2(-v.y,v.x)*uv.x*.015+v*uv.y*(.031+.055*seed.w);
      gl_Position=projectionMatrix*eye;
      alpha=(.43+.57*seed.x)*(1.-smoothstep(.44,1.,u));p=uv;
    }`,`varying vec2 p;varying float alpha;
    void main(){
      float k=1.-smoothstep(.02,1.,length(p));
      gl_FragColor=vec4(1.,.38+.49*alpha,.092,alpha*k);
    }`);
  return (t,gauge)=>{
    uniforms.time.value=t;
    crucible.rotation.z=-.76-.113*sin(t*.811)-.024*cos(t*1.91);
    glint.material.uniforms.brightness.value=.51+gauge*.53+.12*sin(4*t);
  };
}

function blueFires(parent,rand){
  const sources=[];
  for(const s of sides)for(const p of [[s*2.61,1.21,-2.19,.67],[s*3.39,.53,1.21,.43],[s*1.19,.57,-4.97,.38]])sources.push(new T.Vector4(...p));
  const uniforms={clock:{value:0},base:{value:sources}};
  field(parent,'Blue furnace tongues',144,rand,uniforms,`
    uniform vec4 base[6];uniform float clock;
    varying vec2 p;varying vec3 tint;varying float alpha;
    void main(){
      vec4 stand=base[int(mod(position.x,6.))];
      float u=fract(seed.x+clock*(.64+.77*seed.y));
      float phi=seed.w*6.2832;
      float r=(.06+.23*seed.z)*(1.-u);
      float wind=.082*sin(6.*clock+u*7.+phi)*sqrt(u);
      vec3 pos=stand.xyz+stand.w*vec3(r*sin(phi)+wind,.74*u+.27*u*seed.z,r*cos(phi));
      vec4 eye=modelViewMatrix*vec4(pos,1.);
      eye.xy+=uv*stand.w*vec2(.07+.09*seed.y,.26)*(1.21-u);
      p=uv;alpha=.91*(1.-smoothstep(.21,1.,u));
      tint=mix(vec3(.51,.97,1.),vec3(.06,.32,1.),u);
      gl_Position=projectionMatrix*eye;
    }`,`varying vec2 p;varying vec3 tint;varying float alpha;
      void main(){
        vec2 q=vec2(p.x*(1.+.68*p.y)+p.y*.16,p.y);
        float k=1.-smoothstep(.02,1.,length(q));
        gl_FragColor=vec4(tint,k*alpha);
      }`);
  return t=>{uniforms.clock.value=t;};
}

export function foundry(parent,mat,lights) {
  const stone=new Batch(),bands=new Batch(),embers=new Batch(),rand=dice(8497);
  const motions=[stream(parent,mat,lights,rand),blueFires(parent,rand),gear(parent,mat,.066,1.77,-10.04,2.78)];
  for(const s of sides){
    for(const [x,y,z,r] of [[2.61,1.21,-2.19,.31],[3.39,.53,1.21,.36],[1.19,.57,-4.97,.23]]){
      const X=x*s;
      stone.turn(coal,X,z,[[.11,r],[.17,r*.98,bronze],[.21,r*.74],[.21+.29*(y-.21),r*.54,slag],[y-.22,r*.64],[y-.114,r*.91,iron],[y-.06,r,bronze],[y,r],[y,r*.86]],9);
      embers.turn(cyan,X,z,[[y-.06,.86*r],[y,.86*r],[y,0]],9);
      for(let j=0;j<9;j++){
        const a=τ*j/9;
        const at=(d,t)=>[X+d*r*sin(a),t,z+d*r*cos(a)];
        bands.line(bronze,at(.67,y-.19),at(1.11,y+.19),.028,.003,4);
        embers.line(0x65c4ef,at(.67,y-.21),at(1.01,y-.037),.009,.013,4);
      }
      lights.push([X,y+.21,z+.08,r*2.4,r*2.9,0x39aeff,.72],[X,y+.15,z+.18,r*3.1,r*3.,0x2d57fa,.14]);
    }
    for(let i=0;i<3;i++){
      const x=s*(1.73+i*.21);
      bands.line(coal,[x,-.32,-7.68],[x,4.42,-7.68],.094,.094,7);
      for(let j=0;j<6;j++)bands.line(bronze,[x,.13+j*.83,-7.68],[x,.204+j*.83,-7.68],.12,.12,8);
      embers.line(0xd86929,[x-.034*s,-.12,-7.594],[x-.034*s,4.15,-7.594],.017,.009,4);
    }
    for(let i=0;i<7;i++){
      const X=s*(2.84+i*1.57),z=-11.81-rand()*2.4,top=2.2+rand()*4.67;
      const c=tint(0x372e36,.61+rand()*.53);
      stone.turn(c,X,z,[[-.5,.91],[.11,.81],[1.23,.61],[1.35,.68,bronze],[1.41,.59],[top,.44],[top+.03,.51,bronze],[top+.16,.49],[top+.19,.32]],9);
      for(let k=0;k<3;k++){
        const h=.47+k*.2;
        embers.box(i%3===1?cyan:hot,X,h,z+.73,.391,.1,.026);
      }
      stone.line(slag,[X,1.15,z],[X-s*1.41,1.13,z],.29,.3,9);
      embers.turn(0xff641f,X,z,[[top+.13,.41],[top+.24,.44],[top+.26,.04]],9);
      lights.push([X,top+.3,z,1.1,1.71,0xff7d36,.46]);
    }
    // Empty moulds on the outer rails and paired flywheels over the chain shafts.
    const x=s*4.94;
    bands.line(coal,[x-1.47,3.01,-5.02],[x+1.47,3.01,-5.02],.136,.136,6);
    for(const d of sides)chain(bands,[x+d*.48,.94,-4.86],[x+d*.61,3.06,-5.02],.077,.011,coal);
    ladle(stone,embers,x,.79,-4.88,.9);
    motions.push(gear(parent,mat,3.01*s,2.58,-3.28,.734,true));
    motions.push(gear(parent,mat,3.37*s,1.78,-3.38,.392));
  }
  stone.box(iron,0,.04,-8.27,4.05,.37,.61);
  bands.line(bronze,[-2.,.23,-7.94],[2.,.23,-7.94],.071,.074);
  parent.add(stone.mesh(mat.stone,'Casting yards'),bands.mesh(mat.brass,'Ironwork of the forge'),embers.mesh(mat.light,'Buried coals'));
  const warning=tideMark(parent,true);
  return (t,pulse,elapsed,progress,gauge,max,fury,reduced)=>{
    const heat=warning(t,gauge,max||5,reduced);
    for(const update of motions)update(t,heat);
  };
}
