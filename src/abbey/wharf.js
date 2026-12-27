import * as T from 'three';
import { Batch, π, sin, cos, dice, mix, tint } from './masons.js';
import { sides, bronze, gold, umber, blade, wind, lantern, lightPool, cord, field, tideMark } from './atelier.js';

const cedar=0x563324, tar=0x1e2325, flax=0xb8915c;

// A little lateen-rigged ferry with a cut in the main sail. Hull, spars and
// lamp ride the same local frame. The rope remains attached as she rises.
function wherry(parent,mat){
  const boat=new T.Group();
  boat.name='The empty wherry';
  const timber=new Batch(), bright=new Batch(), cloth=new Batch();
  const rand=dice(209);
  const rail=(t,j,s)=>{
    const arch=(t*2-1)**2;
    return [-1.43+2.86*t+arch*(j-2)*.025*(t*2-1),-.26+.111*j+arch*(.17+.047*j),s*(1-arch)*(.19+.053*j)];
  };
  for(const s of sides) {
    for(let k=0;k<20;k++){
      const a=k/20,b=(k+1)/20;
      for(let j=0;j<5;j++)timber.face(tint([tar,cedar,0x663f2e,0x343731,0x244040][j],.88+rand()*.2),
        rail(a,j,s),rail(b,j,s),rail(b,j+1,s),rail(a,j+1,s));
      for(const j of [2,4,5])timber.line(j===5?gold:bronze,rail(a,j,s),rail(b,j,s),j===5 ? .028:.015);
      if(k%2===1)timber.line(tar,rail(a,2,s),rail(a,5,s),.018,.023,4);
    }
    const end=[s*1.51,.69,0];
    timber.line(umber,[s*1.31,.18,0],end,.084,.043,7);
    timber.line(flax,end,[s*1.42,.84,0],.041,.007);
    timber.box(cedar,.51*s,.24,0,.24,.073,.63);
  }
  timber.box(umber,0,.145,0,1.86,.097,.52);
  // Nine brass scores on the near gunwale echo the cuts in Mira's oar.
  for(let i=0;i<9;i++) {
    const f=.295+i*.051;
    const a=rail(f,2,1),b=rail(f+.016,4,1);
    a[2]+=.014;b[2]+=.018;
    timber.line(i%3===1?0xeebd73:0xc18d54,a,b,.016,.008,4);
  }
  timber.line(cedar,[.29,.04,0],[.29,2.87,0],.057,.031,7);
  timber.line(gold,[.29,2.83,0],[.29,3.03,0],.046,.002);
  const yard=[[-1.15,1.04,0],[.63,2.89,0]];
  timber.line(tar,...yard,.043,.035);
  for(let i=0;i<4;i++){
    const knot=2.49+i*.057;
    timber.line(flax,[.29,knot,0],[.29,knot+.034,0],.052);
  }
  cord(timber,[.29,2.69,-.04],[1.44,.65,0],.046,.011,cedar);
  cord(timber,[.29,2.56,-.04],[-1.47,.68,0],.045,.014,cedar);
  const canvas=(s,t)=>{
    const start=mix(...yard,s*.82+.042);
    const lean=.29*sin(π*s)*sin(π*t);
    return [start[0]+.14*t+.055*t*s,start[1]*(1-t)+t*(.63+.16*s+.037*cos(44*s)),.044+.12*sin(π*s)+lean+.023*sin(36*s)];
  };
  for(let i=0;i<22;i++){
    const a=i/22,b=(i+1)/22,cut=i===6 ? .35:i===7 ? .12:i===15 ? .22:.05*rand();
    for(let j=0;j<9;j++){
      const c=j/9,d=Math.min((j+1)/9,1-cut);
      if(c>=d)continue;
      const hem=i===0||i===21||j===8;
      const shade=hem?0xd6964e:i%5===0?0x32443e:i%3===0?0x416858:0x315649;
      cloth.face(tint(shade,.84+.24*rand()),canvas(a,c),canvas(b,c),canvas(b,d),canvas(a,d));
    }
  }
  // The bell ringer's old ferry token sewn into the dark canvas.
  const pin=(s,t)=>{const q=canvas(s,t);q[2]+=.016;return q;};
  const mark=[[.61,.27],[.76,.41],[.63,.67],[.44,.41],[.61,.27]];
  cloth.trace(flax,mark.map(([a,b])=>pin(a,b)),.015,4);
  cloth.line(gold,pin(.61,.32),pin(.63,.56),.021,.008,4);
  for(let k=0;k<7;k++){
    const p=canvas(k/6,.01);
    timber.line(flax,p,[p[0]-.018,p[1]+.038,-.068],.013,.011,4);
  }
  for(let k=0;k<2;k++){
    const tail=(t,g)=>[.29+(.81-.12*k)*t,2.82-k*.1-.146*t+.054*sin(t*7)-.086*g*(1-t),.016+.137*t];
    for(let j=0;j<11;j++)cloth.face(k?0xe0a75d:0xab3b37,tail(j/11,0),tail(j/11,1),tail((j+1)/11,1),tail((j+1)/11,0));
  }
  const lx=.92;
  timber.line(tar,[1.23,.35,0],[1.23,1.34,0],.032,.023,4);
  timber.line(bronze,[1.27,1.32,0],[lx-.05,1.32,0],.024,.018);
  timber.line(gold,[lx,1.31,0],[lx,1.195,0],.012,.01);
  lantern(timber,bright,lx,.876,0,1.05);
  const flame=lightPool(boat,lx,.875,.074,.93,0xff932f,.74);
  boat.add(timber.mesh(mat.stone,'Ferry planks and yard'),bright.mesh(mat.light,'Ferryman’s lamp'));
  const moveSail=wind(boat,cloth,'Lateen sail',(x,y)=>y>2.65 ? .072*Math.max(0,x-.3):.029*Math.max(0,1.17-y));
  parent.add(boat);
  const hawser=new Batch();
  hawser.line(0x7b5335,[0,0,0],[0,1,0],.012);
  const cordage=hawser.mesh(mat.stone,'Bow line');
  parent.add(cordage);
  const eye=new T.Vector3(1.17,.68,-4.93);
  const tug=new T.Vector3(),axis=new T.Vector3(0,1,0);
  return t=>{
    boat.position.set(.06+.18*sin(t*.44),-.238+.038*sin(t*1.53),-6.49+.065*cos(t*.7));
    boat.rotation.set(.035*cos(t*1.66),-.18+.054*sin(t*.74),.023*sin(t*1.26));
    boat.updateMatrix();
    cordage.position.set(1.44,.656,0).applyMatrix4(boat.matrix);
    tug.subVectors(eye,cordage.position);
    cordage.scale.y=tug.length();
    cordage.quaternion.setFromUnitVectors(axis,tug.normalize());
    moveSail(t*2.6);
    flame.material.uniforms.brightness.value=.71+.092*sin(t*5.64);
  };
}

function rushes(b,rand,x,y,z,h,count){
  for(let i=0;i<count;i++){
    const s=rand()-.5, k=x+.64*s,d=z+.34*rand()-.17;
    const p=[k,y,d], tip=[k+.42*s+.28*(rand()-.5),y+h*(.21+.84*rand()),d+.076*rand()];
    const shade=tint(rand()<.44?0x64934c:0x46865b,.44+rand()*.83);
    blade(b,p,tip,.026+.019*rand(),shade,tint(shade,.46),h*.12);
    if(i%4===0){
      const low=[k+.21*s,y+.66*h,d-.06];
      const high=[k+.27*s,y+h*(.84+.23*rand()),d-.08];
      b.line(0x6f8144,p,low,.009,.008,3);
      b.line(rand()<.48?0xa9783b:0x865342,low,high,.028,.018,5);
      b.line(flax,high,[high[0]+.09*s,high[1]+.073,high[2]],.012,.001,4);
    }
  }
}

export function wharf(parent,mat,lights) {
  const jetty=new Batch(), grass=new Batch(), windows=new Batch(),rand=dice(8139);
  for(const s of sides) {
    // Posts are on two sides of a once-working landing. A submerged plank
    // walkway recedes into the nave, leaving the original circle untouched.
    let previous;
    for(let i=0;i<5;i++) {
      const f=i/4,x=s*(2.64-1.43*f),z=-2.18-2.77*f;
      const y=.105,h=i===0?1.42:i===4 ? .79:.29+rand()*.32;
      const w=i===0 ? .135:.096;
      jetty.turn(tint(cedar,.94+rand()*.53),x,z,[[-.38,w*1.22],[.23,w*1.17],[h,w],[h+.035,w*.94,bronze],[h+.035,0,0x7a5638]],8,π/8);
      for(let j=0;j<4;j++)jetty.turn(j%2?0xa4844a:0x795437,x,z,[[h-.154+.032*j,w+.016],[h-.123+.032*j,w+.016]],8);
      if(previous)cord(jetty,previous,[x,h-.1,z],.083,.026,0x805b3f);
      previous=[x,h-.1,z];
      if(i===0||i===4){
        const ly=h+(i===0 ? .254:.19);
        lantern(jetty,windows,x,ly,z,i===0?1.21:.84);
        lights.push([x,ly,z+.15,.71,.8,0xff8126,.73],[x,ly,z+.15,1.36,1.81,0xff9b29,.07]);
      }
      if(i<4)rushes(grass,rand,x+.29*s,y-.07,z+.083,.38+.57*rand(),19);
    }
    for(let i=0;i<15;i++){
      const x=s*(2.84-.111*i),z=-2.05-i*.224;
      jetty.box(tint(0x684633,.57+rand()*.52),x,.034+rand()*.019,z,.72+.24*rand(),.117,.201,-s*.415);
    }
    for(const [x,y,z,h,n] of [[3.32,.08,1.28,1.07,32],[3.41,.07,.87,.6,23],[1.69,-.09,-4.37,.66,17],[2.18,-.11,-7.66,.96,36],[3.81,.06,-1.49,1.34,28],[2.97,.12,-3.55,1.41,21],[2.31,-.13,-8.92,1.47,28],[4.61,-.18,-4.24,2.45,28]])rushes(grass,rand,s*x,y,z,h,n);
    // A second line of paper lamps silhouetted under the arch.
    const rope=cord(jetty,[s*2.89,4.6,-4.02],[s*.86,1.84,-10.43],.46,.018,umber,8);
    for(let i=0;i<5;i++){
      const [x,y,z]=rope((i+.52)/5);
      const drop=.22+rand()*.31;
      const h=.53+.28*rand();
      jetty.line(bronze,[x,y,z],[x,y-drop,z],.009,.009,4);
      lantern(jetty,windows,x,y-drop-.3*h,z,h);
      lights.push([x,y-drop-.3*h,z+.09,.55,.71,0xff8b23,.72]);
    }
    jetty.line(tar,[s*.86,-.27,-10.43],[s*.86,1.93,-10.43],.086,.054,6);
    // Distant human-scale lights on funeral poles along the edge of the lake.
    for(let j=0;j<25;j++){
      const x=s*(1.78+rand()*8.83), y=.21+rand()**1.2*3.1,z=-13.57+rand()*3.4;
      jetty.line(0x192728,[x,-.31,z],[x,y+.27,z],.056,.028,5);
      jetty.line(0x382e28,[x-.21,y,z],[x+.21,y,z],.022,.022,4);
      if(rand()>.27){
        windows.box(0xf5a85a,x+s*.14,y-.08,z,.067,.113,.067);
        lights.push([x+s*.14,y-.08,z,.38,.42,0xffad46,.41]);
      }
    }
    // Two broken skiffs, seen through the side aisle windows.
    for (let k=0;k<6;k++){
      const a=s*(4.4+k*1.48),b=-8.5-rand()*6.91;
      jetty.box(tar,a,.013,b,.52,.53,1.32,.32);
      jetty.line(cedar,[a,.04,b],[a-.29,2.6,b],.042,.02);
      jetty.face(0x37524c,[a,.57,b],[a-.21,2.4,b],[a+1.04,.31,b-.1]);
    }
  }
  const fireflies=field(parent,'Fireflies among the reeds',81,rand,{clock:{value:0}},`
    uniform float clock;
    varying vec2 p;
    varying float lum;
    void main(){
      float phi=seed.y*6.283;
      float t=clock*(.42+seed.z*.39)+phi;
      vec3 origin=vec3((1.27+2.46*seed.x)*sign(seed.w-.5),.23+.66*seed.y,-4.73+4.66*seed.z);
      origin+=vec3(.34*cos(t)+.13*sin(3.*t),.21*sin(t*1.8)+.13*cos(2.8*t),.41*sin(t));
      vec4 eye=modelViewMatrix*vec4(origin,1.);
      lum=.15+.85*pow(.5+.5*cos(t*2.3+phi),2.);
      eye.xy+=uv*(.042+.02*seed.y);p=uv;
      gl_Position=projectionMatrix*eye;
    }`,`
    varying vec2 p;
    varying float lum;
    void main(){
      float d=length(p);
      float a=.4*pow(max(0.,1.-d),2.)+.9*(1.-smoothstep(.08,.34,d));
      gl_FragColor=vec4(1.,.825,.29,lum*a);
    }`);
  parent.add(jetty.mesh(mat.stone,'Flooded landing and passage lights'),windows.mesh(mat.light,'Wicks in the rigging'));
  const reedWind=wind(parent,grass,'Moving reed beds',(x,y,z)=>.14*Math.max(0,y-.09)**1.4);
  const boat=wherry(parent,mat), warning=tideMark(parent);
  return (t,pulse,elapsed,progress,gauge,max,fury,reduced)=>{
    warning(t,gauge,max||300,reduced);
    boat(t);reedWind(t*1.71);fireflies.material.uniforms.clock.value=t;
  };
}
