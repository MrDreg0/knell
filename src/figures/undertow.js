// The Ringer's reflection still holds the piece of rope he let go.
// His head, breastplate and gorget echo the player's original armour.
// Pearl edges, a divided halo and a sounding fork break the silhouette.
import {sculpt,joint,sides,fire,pi,tau} from './forge.js';
import {chime} from './garb.js';

const pearl=0xd9faff, salt=0x8ca5ba, abyss=0x122338;
const {sin,cos}=Math;
const arc=(radius,angle,z=0)=>[sin(angle)*radius,cos(angle)*radius,z];

export function echoMask(f,p){
  const {trim,steel,dark,glow}=p;
  // The visor and crest have been broken by the pressure.
  for(const s of sides){
    f.path([[s*.088,.074,.137,.017],[s*.169,.076,.033,.022],[s*.18,.155,-.126,.039],[s*.179,.297,-.278,.02],[s*.141,.357,-.336,.001]],steel,6);
    f.path([[s*.15,.091,.06,.011],[s*.19,.15,-.124,.016],[s*.19,.22,-.2,.01],[s*.17,.305,-.285,.002]],trim,5);
    f.path([[s*.16,.102,.027,.008],[s*.173,.163,-.105,.01],[s*.179,.208,-.146,.002]],fire(glow),5);
    f.plate([[s*.147,.068,.055],[s*.144,-.03,.031],[s*.164,-.127,-.129],[s*.156,.03,-.205],[s*.163,.12,-.143]],[s*.192,.037,-.074],j=>j===3?steel:dark);
    f.path([[s*.105,.049,.131,.012],[s*.155,.031,.058,.011],[s*.169,-.021,-.036,.008],[s*.166,-.114,-.118,.003]],fire(glow),4);
    for(let i=0;i<3;i++){
      const z=.119-i*.039;
      f.rod([s*(.124+i*.014),.027,z],[s*(.113+i*.014),-.054-i*.022,z-.029],.005,fire(i===0?pearl:glow),.002,4);
    }
  }
  f.path([[0,.039,.222,.012],[-.013,.084,.196,.016],[.031,.125,.167,.009],[-.014,.164,.145,.012],[.022,.217,.059,.002]],fire(pearl),5);
  f.plate([[0,.064,.219],[.031,.156,.183],[0,.249,.127],[-.031,.156,.183]],[0,.166,.211],i=>i%2?trim:steel);
  f.rod([0,.116,.214],[0,.197,.188],.01,fire(glow),.002,5);
}

export function echoShoulder(f,p,s){
  // Back-swept fragments echo a drowned bird's folded wing.
  for(let i=0;i<4;i++){
    const h=.094-i*.058, d=-.076-i*.026, x=.122+i*.014;
    const point=[s*(x+.091+i*.019),h+.21-i*.049,d-.266+i*.028];
    const a=[s*(x-.061),h+.066,.103], b=[s*(x+.043),h-.012,.142];
    const c=[s*(x+.102),h-.073,d*.9];
    const ridge=[s*(x+.089),h+.031,d*.54];
    f.plate([a,b,c,point,[s*(x+.029),h+.112,d-.028]],ridge,j=>j===2?p.trim:j===0?abyss:i%2?p.dark:p.steel);
    f.rod(c,point,.01,p.trim,.001,5);
    f.rod(ridge,point,.007,i%2?fire(p.glow):salt,.001,4);
  }
  f.egg(s*.21,.009,.009,.027,.065,.049,p.trim,7,5);
  f.egg(s*.23,.011,.023,.019,.039,.03,fire(pearl),7,4);
}

export function brokenHalo(body,p){
  const node=joint(body,-.157,.742,-.324), ring=sculpt(node);
  node.name='undertow/fractured-halo';
  // A missing quadrant overhead leaves the two broken ends visible
  // even when the rest of the ring disappears behind the head.
  for(let i=0;i<9;i++){
    const a=.312+i*.647, b=a+.545+.052*sin(i*9);
    const r=.51+.048*sin(i*2.456), z=.025*cos(7*i);
    ring.wheel(0,0,z,r,r,.019,p.trim,7,a,b);
    ring.wheel(0,0,z,r-.04,r-.04,.006,fire(i%3?pearl:p.glow),7,a+.061,b-.072);
    const v=(x,y,h=0)=>arc(r+x,a+(b-a)*y,z+h);
    const tip=v(.083+.089*sin(i*7)**2,.414);
    ring.plate([v(-.018,.35),v(.022,.18),tip,v(.022,.776)],v(.041,.435,.043),j=>j%2?abyss:salt);
    ring.rod(v(.035,.438,.045),tip,.01,fire(p.glow),.001,4);
    for(const f of [0,1])ring.rod(v(-.035,f),v(.027,f),.011,p.steel,.017,5);
  }
  return node;
}

// Phase two. Ten separate teeth travel in the opposite direction from
// the fractured dial. Each one resembles a tiny two-tined resonator.
export function tenthPeal(body,p){
  const q=joint(body,-.171,.739,-.344), f=sculpt(q);
  q.name='undertow/ten-voices';
  for(let i=0;i<10;i++){
    const a=tau*i/10;
    const v=(r,k=0,z=0)=>arc(r,a+k,z);
    const reach=i%2?.676:.751;
    for(const s of sides){
      f.path([[...v(.524),.023],[...v(.579,.047*s),.021],[...v(reach,.063*s),.002]],p.trim,5);
      f.rod(v(.583,.046*s,.022),v(reach,.063*s,.002),.009,fire(pearl),.002,4);
    }
    f.rod(v(.567),v(.641),.015,fire(p.glow),.001,5);
    f.wheel(0,0,0,.558,.558,.007,fire(p.glow),6,a+.103,a+tau/10-.111);
  }
  return (time,phase,charge,twist,dead)=>{
    q.visible=!!phase&&dead<.908;
    if(!q.visible)return;
    q.scale.setScalar((.977+.021*sin(3.64*time)+.055*charge)*(1-dead));
    q.rotation.set(.128*cos(.409*time),.845+sin(.721*time)*.123-twist,-.252*time,'YXZ');
  };
}

export function fork(f,p,hilt) {
  const {trim,dark,steel,glow}=p;
  hilt(f,p,-.166,.161,.029);
  f.shell([[-.239,.005],[-.192,.051],[-.161,.043],[-.146,.028]],trim,8);
  f.shell([[.129,.027],[.221,.06],[.302,.04],[.414,.052],[.497,.087],[.538,.063]],(i,j)=>j===1?fire(glow):j===3?trim:dark,8);
  for(const s of sides){
    f.path([[0,.186,0,.037],[0,.231,s*.087,.029],[0,.181,s*.177,.022],[0,.046,s*.22,.002]],trim,6);
    f.path([[0,.474,0,.048],[0,.511,s*.125,.068],[0,.606,s*.19,.056],[0,.78,s*.192,.049],[0,1.267,s*.192,.04],[0,1.316,s*.193,.044],[0,1.436,s*.193,.001]],(i,j)=>j===0||j===4?trim:j===1?steel:dark,8);
    for(const q of sides){
      const corner=(x,y,z)=>[q*x,y,s*z];
      const plate=[corner(.033,.55,.131),corner(.033,.657,.149),corner(.024,1.293,.157),corner(.001,1.436,.193),corner(.029,1.281,.223),corner(.03,.716,.23)];
      f.plate(plate,corner(.066,.744,.19),j=>j===1?trim:j===2||j===3?pearl:steel);
      f.path([[...corner(.044,.557,.1),.011],[...corner(.049,.642,.145),.01],[...corner(.036,1.213,.153),.007],[...corner(.029,1.284,.157),.004]],fire(glow),5);
      f.rod(corner(.035,.712,.235),corner(.032,1.287,.223),.011,trim,.005,5);
      f.rod(corner(.037,.231,0),corner(.039,.457,0),.012,fire(glow),.004,5);
      f.egg(q*.059,.502,0,.031,.046,.041,trim,6,4);
      f.egg(q*.084,.502,0,.013,.033,.024,fire(pearl),6,4);
    }
    f.path([[0,.564,s*.16,.021],[0,.646,s*.278,.019],[0,.812,s*.322,.002]],trim,6);
    f.path([[0,.506,s*.066,.014],[0,.682,s*.074,.011],[0,.793,s*.054,.002]],fire(glow),5);
  }
  return [0,1.436,.193];
}

export function haunt(body,arm,weapon,p){
  const rope=joint(arm),cord=sculpt(rope);
  rope.name='undertow/last-rope';
  const silver=p.trim,hemp=0x9a7055;
  cord.rod([0,.184,0],[0,-.311,0],.028,hemp,.027,7);
  for(let i=0;i<15;i++){
    const y=.18-.032*i;
    cord.rod([-.006,y,.002],[.005,y-.018,0],.029,i%2?p.dark:hemp,.029,7);
  }
  for(let i=0;i<4;i++){
    const x=.029*cos(1.57*i),z=.039*sin(1.57*i);
    cord.path([[0,.167,0,.012],[x,.199,z,.01],[x*1.43,.236+.014*i,z*1.72,.001]],i%2?hemp:silver,5);
  }
  chime(cord,0,-.322,0,.083,p.dark,silver,fire(pearl));
  const gem=joint(weapon,0,1,0),diamond=sculpt(gem);
  gem.name='undertow/tuning-crystal';
  diamond.shell([[-.178,.001],[0,.073],[.163,.002]],(i,j)=>(i+j)%3===0?fire(pearl):fire(p.glow),6);
  for(const s of sides)diamond.wheel(0,0,0,.093,.207,.008,silver,7,s>0?.23:pi+.23,s>0?pi-.23:tau-.23);
  const bowl=joint(weapon,0,.986,0),wave=sculpt(bowl);
  bowl.name='undertow/overtones';
  for(let i=0;i<4;i++)wave.wheel(0,0,0,.342,.391,.008,fire(i%2?pearl:p.glow),9,i*pi*.5+.218,(i+1)*pi*.5-.213);
  const plate=sculpt(body);
  for(const s of sides){
    for(let i=0;i<4;i++){
      const x=s*(.091+i*.047),y=.574-.037*i;
      plate.path([[x,y,.136,.011],[s*.14,y-.114,.174,.009],[s*.059,y-.183,.208,.003]],i%2?p.trim:fire(p.glow),5);
    }
    plate.path([[s*.018,.181,.173,.01],[s*.066,.231,.165,.009],[s*.086,.287,.168,.002]],silver,4);
    plate.rod([s*.154,.608,.087],[s*.177,.653,.159],.014,p.steel,.002,4);
  }
  return (t,wind,phase,dead)=>{
    rope.scale.y=1-.242*dead;
    gem.rotation.y=1.727*t;
    gem.position.y=1.001+.047*sin(t*2.738)-.139*wind;
    bowl.visible=(!!phase||wind>.32)&&dead<.91;
    bowl.rotation.set(0,.48*t,.65*t);
    bowl.scale.setScalar((.84+.137*wind+.086*sin(1.43*t))*(1-dead));
  };
}

