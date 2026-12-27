import * as T from 'three';
import { Batch, π, τ, sin, cos, dice, tint, orbit } from './masons.js';
import { sides, step, field, cord } from './atelier.js';
import { bridge } from './bridge.js';

const jet=0x0b1625, basanite=0x192e3b, pewter=0x3c5c69, ore=0x426375, teal=0x51ddea, pearl=0xbcfff9;

// Long needles point down at their own reflection. Each roof is a separate
// cruciform profile, with slate eaves kept dark against the sky.
function spire(body,window,x,y,z,w,seed,large=false){
  const h=w*1.67;
  const c=tint(basanite,.58+.69*seed());
  const pt=(u,v,d)=>[x+w*u,y+h*v,z+w*d];
  const course=(shade,f,width,thick)=>body.box(shade,x,y+h*f,z,w*width,w*thick,w*width);
  const shade=seed()>.33?0x4286a1:0x3b638c;
  const at=(a,b,d)=>body.line(ore,a,b,d*w,.72*d*w,4);
  // A windowed spire reversed, like looking up at a city underwater.
  body.turn(c,x,z,[[y,.009],[y+.55*h,.30*w],[y+.84*h,.359*w,pewter],[y+1*h,.49*w,jet],
    [y+1.02*h,.56*w,ore],[y+1.052*h,.49*w],[y+1.21*h,.47*w]],4,π/4);
  body.box(c,x,y+h*2.66,z,w*.66,h*3.06,w*.66);
  course(c,1.09,.84,.13);course(jet,1.28,.76,.096);
  for(const s of sides){
    body.line(ore,pt(0,.057,0),pt(s*.31,.981,.31),w*.018,w*.024,4);
    body.line(jet,pt(s*.34,1.11,.34),pt(s*.34,2.91,.34),w*.042,w*.041,5);
    const p=pt(s*.156,1.36,.331), q=pt(s*.156,1.84,.331);
    window.box(shade,p[0],(p[1]+q[1])*.5,p[2],.103*w,q[1]-p[1],.014*w);
    window.face(shade,pt(s*.156,1.29,.333),pt(s*.156-.052,1.36,.333),pt(s*.156+.052,1.36,.333));
    if(!large)continue;
    for(let i=0;i<3;i++){
      const level=1.28+i*.69;
      course(c,level,.77,.074);
      body.line(tint(pewter,1.26),pt(s*.31,level+.06,.319),pt(s*.31,level+.57,.319),w*.026,w*.022,5);
      for(const k of sides){
        const fat=.039;
        window.face(i===0?0x84e8f0:0x4abecb,pt(s*.15+k*fat,level+.116,.35),
          pt(s*.15,level+.048,.35),pt(s*.15,level+.53,.35),pt(s*.15+k*fat,level+.53,.35));
      }
    }
    const a=pt(s*.31,.86,.32),b=pt(s*.49,.51,.32);
    body.line(jet,a,b,w*.081,.003,5);
    body.line(jet,a,pt(s*.35,1.38,.33),w*.071,w*.054,5);
    body.line(ore,a,pt(s*.37,.916,.24),w*.041,w*.051,4);
    // The roof crest is visible from below, including a small ribbed blind arch.
    for(let i=0;i<10;i++){
      const o=i/10, r=(i+1)/10;
      const v=u=>pt(s*.31*(1-u),1.018-.32*Math.sqrt(1-(1-u)**2),.321);
      at(v(o),v(r),.013);
    }
  }
  if(large){
    window.line(pearl,pt(0,.04,0),pt(0,.51,.201),w*.004,w*.007,4);
    body.line(pewter,pt(0,-.083,0),pt(0,.06,0),w*.009,w*.036,6);
    window.line(teal,pt(0,-.106,0),pt(0,-.076,0),w*.005,w*.012,5);
  }
}

function district(parent,mat) {
  const stone=new Batch(),glass=new Batch(),distant=new Batch(),rafters=new Batch(),rand=dice(7489);
  const city=new T.Group();
  city.name='The skyward street';
  for(const s of sides){
    const skew=s===1 ? .33:0;
    const rows=[[3.24,1.27,-.73,1.38],[2.68,.31,-3.68,1.19],[3.72,1.04,-4.91,1.41],
      [4.72,.27,-5.92,1.73],[2.13,1.3,-7.03,.82],[1.68,3.43,-8.86,.65],[2.62,.49,-9.55,1.17],
      [6.89,.12,-3.01,1.93],[7.34,2.11,-6.4,1.75],[8.6,.86,-6.41,2.32]];
    for(const [j,[x,y,z,w]] of rows.entries()){
      spire(stone,glass,x*s,y+skew*rand(),z,w,rand,true);
      const side=Math.sign(j%2-.5);
      spire(stone,glass,(x+w*.52*side)*s,y+1.02+rand()*.74,z+.04,w*.51,rand);
    }
    for(let i=0;i<39;i++){
      const x=1.65+i*.43+rand()*.39, z=-12.81-rand()*4.66;
      const y=1.18+rand()*3.47+(x<3.1?2.2:0);
      const w=.71+rand()*.84;
      spire(stone,glass,s*x,y,z,w,rand);
      if(i>1){
        const y2=.43+rand()**2*1.68;
        distant.turn(tint(jet,.6+.62*rand()),x*s,z,[[-.32,w*.45],[.21,w*.39],[y2,.01]],4,π/4);
      }
    }
    // Ribbed bridges hanging in the vault instead of resting on the water.
    for(const [x,y,z,w] of [[3.6,4.1,-4.2,1.92],[4.03,3.54,-9.28,2.3],[6.51,4.51,-5.66,3.61]]){
      const at=(a,r,b=0)=>[s*(x+r*sin(a)),y-r*.87*cos(a),z+b];
      for(let i=0;i<24;i++){
        const a=i*π/24-π/2,b=(i+1)*π/24-π/2;
        rafters.face(basanite,at(a,w),at(a,w-.32),at(b,w-.32),at(b,w));
        rafters.face(jet,at(a,w),at(a,w,-.39),at(b,w,-.39),at(b,w));
        rafters.line(ore,at(a,w,.03),at(b,w,.03),.036,.036,4);
        if(i%3===1)rafters.line(pewter,at(a,w,.07),at(a,w+.39,.07),.056,.001,6);
      }
    }
    for(let i=0;i<6;i++){
      const w=1.7+.32*i;
      cord(rafters,[s*w,2.44+rand(),-7.54],[s*(w+1.34),4.44+rand(),-3.11],1.74,.012,ore,6);
    }
  }
  // Distant inverted transept crossing above the central aperture.
  stone.box(jet,0,8.53,-10.52,6.14,3.18,1.84);
  // A drowned rose sits high over the aisle in tall and wide-open views.
  const pane=(a,r,d=0)=>orbit(0,8.63,-9.53+d,r,a);
  for(let j=0;j<50;j++){
    const a=j*τ/50,b=(j+1)*τ/50;
    stone.face(ore,pane(a,1.13),pane(a,1.19),pane(b,1.19),pane(b,1.13));
    stone.line(jet,pane(a,1.04),pane(b,1.04),.062,.062,4);
    glass.line(0x316678,pane(a,.951),pane(b,.951),.022,.022,4);
    if(j%5!==0)continue;
    for(const k of sides){
      glass.face(k===1?0x22475b:0x306980,pane(a,.16),pane(a+.19*k,.62),pane(a,.86));
      stone.line(ore,pane(a,.22,.02),pane(a+.19*k,.621,.02),.016,.017,4);
      glass.line(0x7296a8,pane(a,.39,.019),pane(a,.77,.02),.019,.001,4);
    }
  }
  for(const s of sides)for(let i=0;i<=2;i++){
    const x=s*(1.64+i*.352);
    stone.line(basanite,[x,7.11,-9.53],[x,9.89,-9.53],.132,.108,6);
    glass.line(0x306486,[x,7.69,-9.37],[x,9.39,-9.37],.036,.047,4);
  }
  for(let i=0;i<9;i++) {
    const x=(i-4)*.53;
    spire(stone,glass,x,5.29+.64*rand()-.16*Math.abs(x),-9.87,.56+.24*rand(),rand);
  }
  city.add(stone.mesh(mat.stone,'Hanging steeples'),rafters.mesh(mat.brass,'Inverted flying buttresses'),glass.mesh(mat.light,'The drowned windows'));
  const shore=distant.mesh(mat.stone,'Far shore');
  parent.add(city,shore);
  return (t,film)=>{
    const lift=step(.46,4.32,film);
    city.position.y=.064*sin(t*.68)+lift*10.91;
    shore.position.y=-2.73*step(.41,2.53,film);
    shore.visible=film<2.53;
    city.rotation.z=.011*sin(t*.33);
  };
}

function dial(parent,mat) {
  const frame=new T.Group(),pins=new Batch(),arc=new Batch(),twin=new Batch();
  frame.name='Star clock';
  const pt=(a,r,z=0)=>orbit(0,0,z,r,a);
  // Ten pieces of a broken escapement. The second strike lights an extra ring.
  for(let i=0;i<10;i++){
    const start=i*τ/10;
    for(let j=0;j<12;j++){
      const a=start+.036+j*.046,b=a+.046;
      pins.face(0xabc3cb,pt(a,1.79),pt(a,1.84),pt(b,1.84),pt(b,1.79));
      arc.face(0x629aae,pt(a,1.82,.011),pt(a,1.836,.011),pt(b,1.836,.011),pt(b,1.82,.011));
      twin.face(0xeda682,pt(a,2.41,.013),pt(a,2.44,.013),pt(b,2.44,.013),pt(b,2.41,.013));
      if(j%3===0)pins.line(0xcfe4e6,pt(a,1.75),pt(a,1.92),.016,.011);
    }
    pins.line(0xe7ecea,pt(start,1.52),pt(start,2.33),.075,.001,6);
    arc.face(0x98f6ff,pt(start,1.44,.093),pt(start-.021,1.74,.093),pt(start,2.18,.093),pt(start+.021,1.74,.093));
    for(const s of sides){
      const a=start+π/10;
      pins.trace(0xcde2ea,[pt(a,2.43),pt(a+.095*s,2.11),pt(a+.24*s,1.93)],.019,4);
      twin.line(0xffc076,pt(a,2.12),pt(a+s*.16,2.47),.022,.005,4);
    }
  }
  const second=twin.mesh(mat.light,'Double toll');
  const tracery=mat.light.clone(),staves=mat.light.clone();
  staves.color.set(0x243347);
  const ringStart=staves.color.clone(),ringEnd=new T.Color(0xffbc58);
  // Backlit copper at the close. No new lights or environment maps.
  const watch=pins.mesh(staves,'Silver watch'),hand=arc.mesh(tracery,'Ten needles');
  frame.add(hand,watch);
  frame.position.set(0,1.98,-10.68);
  second.position.copy(frame.position);
  parent.add(frame,second);
  return (t,film,fury)=>{
    const u=step(.12,3.3,film);
    const settle=step(2.39,5.64,film);
    frame.scale.setScalar(1+u*.52-settle*.804);
    staves.color.copy(ringStart).lerp(ringEnd,settle);
    tracery.color.setRGB(1+settle*.69,1-.24*settle,1-.72*settle);
    frame.rotation.z=.052*t+u*1.46+settle*1.14;
    frame.position.y=1.98+u*.634+settle*.302;
    second.visible=fury&&film===0;
    second.rotation.z=-.108*t-.149*sin(1.7*t);
  };
}

// A counter-rotating vortex of pinpoints. It starts in the sunken water,
// winds round the ten needles and breaks into the windows of the high city.
function chorus(parent){
  const time={value:0},film={value:0};
  const names=field(parent,'Two thousand and forty-eight names',2048,dice(9942),{time,film},`
    uniform float time,film;
    varying vec2 q;
    varying vec3 light;
    varying float strength;
    void main(){
      float u=smoothstep(.21,4.9,film);
      float fade=smoothstep(.39,1.78,film-1.4*seed.y);
      float scatter=smoothstep(3.16,6.3,film);
      float ring=seed.x*6.2831853;
      float strand=floor(3.*seed.w);
      float theta=ring+.094*time+smoothstep(.83,5.08,film)*7.36+.43*seed.y+.033*strand;
      float radius=1.32+strand*.59+seed.z*.23+.17*sin(ring*3.+time*.58);
      float dx=cos(theta)*radius;
      float dy=sin(theta)*radius;
      vec3 start=vec3((seed.x-.5)*15.,-.34,-4.07-8.3*seed.z);
      vec3 whirl=vec3(1.16*dx,2.14+dy,-7.17+dy*.29-1.9*seed.y);
      vec3 end=vec3(sign(seed.w-.5)*(.72+5.44*seed.y),.18+seed.w*4.96,-10.34-seed.z*5.52);
      end.y=mod(end.y+.64*sin(3.3*seed.x),5.08);
      vec3 target=mix(start,whirl,smoothstep(.31,3.04,film-1.3*seed.y));
      target=mix(target,end,scatter*seed.x);
      target+=vec3(.048*cos(19.*seed.y+time),.091*sin(21.*seed.w+1.7*time),0.);
      vec4 eye=modelViewMatrix*vec4(target,1.);
      float size=.019+.044*pow(seed.y,3.);
      vec2 tangent=vec2(-sin(theta),cos(theta));
      eye.xy+=size*(uv.x*vec2(tangent.y,-tangent.x)+uv.y*tangent*(1.+.96*fade*(1.-scatter)));
      q=uv;
      strength=fade*(.45+.47*seed.z)*(.74+.26*sin(time*1.83+20.*seed.w));
      light=mix(vec3(.42,.95,1.),vec3(1.,.69,.21),smoothstep(.08,.86,seed.w+u*.23));
      gl_Position=projectionMatrix*eye;
    }`,`
    varying vec2 q;
    varying vec3 light;
    varying float strength;
    void main(){
      float d=length(q);
      float k=1.-smoothstep(.06,.57,d)+.18*(1.-smoothstep(.04,1.,d));
      gl_FragColor=vec4(light,strength*k);
    }`);
  return (t,elapsed)=>{time.value=t;film.value=elapsed;names.visible=elapsed>.39;};
}


// Three remembered voices call the others up. The colours match the three
// lanterns carried into battle. Each tail follows an earlier point on the
// same orbit, with no accumulated simulation state to rewind.
function witnesses(parent){
  const elapsed={value:0};
  const mesh=field(parent,'Three voices',3*41,dice(2318),{elapsed},`
    uniform float elapsed;
    varying vec2 q;
    varying float force;
    varying vec3 light;
    void main(){
      float j=floor(position.x/41.);
      float t=mod(position.x,41.)/40.;
      float k=elapsed-.39*t;
      float a=6.283185*(j/3.+.92*smoothstep(.41,4.41,k))-.23;
      float rise=smoothstep(.19+.13*j,1.98+.14*j,k);
      float come=smoothstep(3.48,4.97+.19*j,k);
      vec3 bank=vec3((j-1.)*1.98,-.44,-3.97);
      vec3 circle=vec3(1.81*cos(a),2.08+1.31*sin(a),-7.18+.8*cos(a));
      vec3 home=vec3(.56,1.92,-5.41);
      vec3 p=mix(mix(bank,circle,rise),home,come);
      vec4 eye=modelViewMatrix*vec4(p,1.);
      q=uv;
      float head=1.-step(.01,t);
      float radius=.29*head+.09-.052*t;
      eye.xy+=radius*q;
      gl_Position=projectionMatrix*eye;
      light=j<.5?vec3(1.,.64,.11):j<1.5?vec3(1.,.39,.92):vec3(1.,.17,.03);
      force=smoothstep(.02,.38,rise)*(1.-smoothstep(.88,1.,come))*(.21+.82*head)*(1.-t);
    }`,`
    varying vec3 light;
    varying vec2 q;
    varying float force;
    void main(){
      float d=length(q);
      float glow=pow(max(0.,1.-d),2.);
      float star=exp(-abs(q.x*q.y)*180.)*glow;
      gl_FragColor=vec4(mix(light,vec3(1.),glow*.8),(glow+.42*star)*force);
    }`);
  return film=>{mesh.visible=film>.19&&film<5.77;elapsed.value=film;};
}

export function deeps(parent,mat) {
  const falling=district(parent,mat),hour=dial(parent,mat),song=chorus(parent),voices=witnesses(parent);
  let crossing;
  return (time,pulse,film,progress,gauge,max,fury)=>{
    falling(time,film);hour(time,film,fury);song(time,film);voices(film);
    if(film>.58&&!crossing)crossing=bridge(parent,mat);
    crossing?.(time,film);
  };
}

