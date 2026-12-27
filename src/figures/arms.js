import {paddle} from './keepers.js';
import {fork} from './undertow.js';
import {oathSword} from './oaths.js';
import {joint,sculpt,fire,sides,tau} from './forge.js';
import {chime} from './garb.js';

function blade(f,rows,steel,edge,shadow) {
  for (const s of sides) {
    let prev;
    for(const [y,z,l,r,d] of rows) {
      const line=[[0,y,z-l],[s*d*.48,y,z-l*.69],[s*d,y,z],[s*d*.47,y,z+r*.72],[0,y,z+r]];
      if(prev) for (let i=0;i<4;i++) f.face([prev[i],line[i],line[i+1],prev[i+1]],i===0||i===3?edge:i===2?steel:shadow);
      prev=line;
    }
  }
}
function hilt(f,look,low,high,r=.027) {
  const {leather,trim,dark}=look;
  f.rod([0,low,0],[0,high,0],r,leather,r,8);
  const n=Math.min(15,Math.ceil((high-low)/.037));
  for(let i=0;i<n;i++) {
    const y=low+(high-low)*i/n;
    f.rod([0,y,0],[0,y+.011,0],r+.002,i===0||i===n-1?trim:dark,r+.001,8);
  }
}
function sword(f,look) {
  if(look.oath) return oathSword(f,look,blade,hilt);
  const {trim,leather,dark,glow}=look;
  hilt(f,look,-.229,.153);
  f.shell([[-.318,.008],[-.271,.058],[-.236,.049],[-.212,.027]],trim,7);
  for (const s of sides) {
    f.path([[0,.152,0,.043],[0,.156,s*.136,.025],[0,.199,s*.222,.032],[0,.25,s*.286,.002]],trim,6);
    f.path([[0,.13,s*.098,.016],[0,.105,s*.149,.014],[0,.087,s*.185,.003]],leather,5);
  }
  blade(f,[[.158,0,.082,.082,.027],[.267,0,.079,.079,.03],[.285,0,.053,.078,.03],[.323,0,.067,.072,.027],[.524,0,.063,.069,.025],[.562,0,.063,.044,.025],[.601,0,.062,.064,.024],[.906,0,.056,.059,.022],[.946,0,.041,.057,.022],[.96,0,.055,.058,.021],[1.137,0,.05,.052,.019],[1.171,0,.05,.032,.019],[1.19,0,.049,.052,.019],[1.328,0,.041,.038,.016],[1.503,0,0,0,.001]],0xc5dcf0,0xf6f3ed,0x788fa0);
  for(const s of sides) {
    f.plate([[s*.029,.087,0],[s*.023,.165,-.086],[s*.027,.33,0],[s*.023,.165,.086]],[s*.056,.173,0],trim);
    f.egg(s*.055,.176,0,.015,.039,.025,fire(glow),6,4);
    f.rod([s*.028,.29,0],[s*.018,1.247,0],.012,dark,.002,4);
    f.rod([s*.036,.302,0],[s*.025,.769,0],.006,fire(glow),.001,4);
    for(let i=0;i<3;i++){
      const y=.352+i*.067;
      f.rod([s*.026,y,-.031],[s*.03,y+.037,0],.004,fire(glow),.004,4);
      f.rod([s*.026,y,.031],[s*.03,y+.037,0],.004,fire(glow),.004,4);
    }
  }
  return [0,1.5,0];
}

function axe(f,look) {
  const {steel,trim,dark,leather,glow}=look;
  f.path([[0,-.398,-.051,.044],[0,-.228,-.018,.035],[0,.067,0,.037],[0,.393,0,.039],[0,.831,.023,.05],[0,1.123,.066,.044]],leather,8);
  hilt(f,look,-.214,.18,.037);
  for (const y of [-.383,.31,.63,.7,.744,.788,1.052]) {
    const z= y<0?-.047:y>.72?.038:0;
    f.rod([0,y,z],[0,y+.034,z],.055,trim,.053,8);
  }
  // The fluke of a wreck, beaten into an axe.
  f.path([[0,.956,.064,.109],[0,1.028,-.151,.067],[0,.891,-.284,.003]],dark,7);
  const edge=[[.72,.024],[.633,.16],[.491,.286],[.357,.304],[.58,.414],[.816,.467],[1.138,.418],[1.32,.339],[1.086,.195],[1.122,.043]];
  for (const s of sides) {
    const ridge=edge.map(([y,z])=>[s*.049,.907+(y-.907)*.82,.052+z*.76]);
    f.plate(ridge,[s*.09,.903,.124],i=>i<3||i>7?dark:steel);
    for(let i=0;i<edge.length;i++) {
      const j=(i+1)%edge.length;
      f.face([[0,...edge[i]],ridge[i],ridge[j],[0,...edge[j]]],i>=3&&i<=6?0xb5c6b9:dark);
    }
    f.path([[s*.058,.691,.254,.009],[s*.078,.814,.181,.008],[s*.067,.981,.251,.007],[s*.054,1.042,.29,.001]],fire(glow),4);
    f.egg(s*.072,.924,.053,.03,.058,.06,trim,7,4);
  }
  return [0,1.22,.39];
}

function stave(f,look) {
  const {dark,trim,steel,glow}=look;
  hilt(f,look,-.14,.175);
  f.rod([0,-.948,0],[0,.756,0],.026,dark,.037,9);
  for(const y of [-.886,-.737,-.17,.161,.452,.52,.594,.73]){
    f.rod([0,y,0],[0,y+.035,0],.042,trim,.035);
  }
  f.rod([0,-.879,0],[0,-1.045,0],.057,steel,.002,6);
  for(const s of sides) {
    f.path([[0,.504,0,.029],[0,.693,s*.093,.032],[0,.86,s*.159,.028],[0,1.102,s*.17,.021],[0,1.262,s*.098,.007],[0,1.324,0,.002]],trim,6);
    f.path([[0,.636,0,.023],[0,.717,s*.17,.027],[0,.805,s*.25,.022],[0,1.16,s*.24,.01],[0,1.223,s*.276,.002]],dark,6);
    f.rod([0,.802,s*.178],[0,.693,s*.241],.012,steel,.004);
    chime(f,0,.621,s*.237,.061,dark,trim,fire(glow));
  }
  f.shell([[.736,.004],[.899,.053],[.974,.099],[1.048,.06],[1.226,.003]],fire(glow),7);
  f.shell([[.697,.058],[.734,.075],[.803,.03],[.929,.012]],steel,7);
  return [0,1.321,0];
}

function mace(f,look,isKing) {
  const {dark,trim,steel,glow,leather}=look;
  const r=isKing?.05:.04;
  f.rod([0,-.288,0],[0,1.09,0],r,leather,r+.005,9);
  hilt(f,look,-.28,.374,r+.003);
  for(const y of [.391,.506,.58,.653,.736]) {
    f.rod([0,y,0],[0,y+.045,0],r+.021,trim,r+.01,9);
  }
  // A short end cap clears the breastplate as the low fist slides back.
  f.shell([[-.318,r*.71],[-.31,r+.008],[-.291,r+.013],[-.278,r+.003]],
    (i,j)=>j===1?trim:dark,9);
  if(isKing) {
    f.shell([[.594,.06],[.77,.142],[.808,.118],[.997,.162],[1.107,.223],[1.196,.271],[1.278,.282],[1.318,.236],[1.352,.07],[1.566,.004]],(i,j)=>[0,3,6,8].includes(j)?trim:j===5?fire(glow):steel,10);
    for(let i=0;i<10;i++) {
      const a=tau*i/10,x=Math.sin(a),z=Math.cos(a);
      const v=(w,y)=>[x*w,y,z*w];
      f.plate([v(.127,.705),[Math.sin(a-.22)*.26,1.19,Math.cos(a-.22)*.26],v(.239,1.393),[Math.sin(a+.22)*.26,1.19,Math.cos(a+.22)*.26]],v(.421,1.27),j=>j%2?steel:dark);
      f.rod(v(.241,1.338),v(.42,1.276),.018,trim,.003,4);
      f.rod(v(.155,.85),v(.26,1.002),.016,fire(glow),.005,4);
    }
    return [0,1.38,.26];
  }
  f.shell([[.685,.077],[.732,.119],[.839,.108],[1.024,.144],[1.083,.101],[1.263,.006]],(i,j)=>j===1||j===3?trim:steel,8);
  for(const s of sides) {
    const rows=[[0,.116],[.145,.129],[.18,.151],[.211,.124],[.287,.153],[.321,.163],[.341,.136]];
    let prev;
    for(let j=0;j<rows.length;j++){
      const [z,w]=rows[j];
      const ring=[[-.76,-1],[.76,-1],[1,-.76],[1,.76],[.76,1],[-.76,1],[-1,.76],[-1,-.76]].map(([x,y])=>[x*w,.918+y*w,s*z]);
      if(prev) for(let i=0;i<8;i++){
        const h=(i+1)%8;
        f.face([prev[i],ring[i],ring[h],prev[h]],j===5?trim:j===3?fire(glow):j===4?dark:i%2?steel:dark);
      }
      prev=ring;
    }
    f.plate(prev,[0,.918,s*.365],steel);
    for (const p of sides) {
      f.rod([p*.121,.783,s*.351],[p*.129,.779,s*.429],.03,dark,.001);
      f.rod([p*.121,1.053,s*.351],[p*.129,1.057,s*.429],.03,dark,.001);
    }
    f.egg(s*.14,.924,0,.027,.083,.073,trim,8,4);
    f.egg(s*.16,.924,0,.015,.052,.041,fire(glow),7,4);
  }
  return [0,1.061,.417];
}

function antler(f,look) {
  const {steel,trim,dark,glow}=look;
  f.path([[0,-.496,-.082,.004],[0,-.344,.015,.043],[0,.099,0,.034],[0,.523,.021,.035],[0,.84,.031,.065],[0,1.073,.09,.022],[0,1.286,.149,.003]],dark,7);
  hilt(f,look,-.239,.226,.032);
  if(look.memory==='reed'){
    paddle(f,look);
    return [0,1.468,.036];
  }
  blade(f,[[.614,0,.051,.04,.029],[.764,.042,.138,.132,.034],[.88,.053,.092,.157,.036],[.967,.063,.056,.129,.032],[1.113,.115,.09,.07,.024],[1.269,.105,.041,.043,.014],[1.468,.036,0,0,.003]],steel,0xffecca,dark);
  for(const s of sides){
    f.path([[s*.016,.55,0,.05],[s*.052,.768,s*.155,.04],[s*.044,.91,s*.267,.027],[s*.017,1.149,s*.307,.002]],steel,7);
    f.path([[s*.041,.801,s*.215,.025],[s*.032,.848,s*.344,.017],[s*.017,.981,s*.377,.002]],trim,5);
    f.rod([s*.037,.696,.099],[s*.023,1.163,.132],.014,fire(glow),.004);
  }
  return [0,1.468,.036];
}

function sabre(f,look) {
  const {steel,trim,dark,glow}=look;
  hilt(f,look,-.137,.087);
  blade(f,[[.084,0,.041,.04,.02],[.244,.01,.048,.069,.028],[.581,-.025,.042,.089,.03],[.739,-.087,.047,.096,.026],[.92,-.185,.036,.067,.021],[1.107,-.339,0,0,.002]],steel,fire(glow),trim);
  for (const s of sides) {
    f.path([[0,.081,0,.034],[0,.109,s*.119,.017],[0,.2,s*.173,.019],[0,.299,s*.156,.001]],trim);
    f.path([[s*.027,.186,.003,.011],[s*.031,.5,-.009,.009],[s*.028,.732,-.081,.008],[s*.021,.93,-.19,.001]],dark,4);
  }
  f.egg(0,-.156,0,.043,.064,.043,trim,6,4);
  return [0,1.107,-.339];
}

export function armament(body,kind,look) {
  const root=joint(body),f=sculpt(root);
  const v=kind==='echo'?fork(f,look,hilt):kind==='hero'?sword(f,look):kind==='husk'?axe(f,look):kind==='cantor'?stave(f,look):kind==='hart'?antler(f,look):kind==='abbess'?sabre(f,look):mace(f,look,kind==='bell');
  return {root,tip:joint(root,...v)};
}

// Critical extrema in each weapon's profile, as [length, forward, half-width].
// Rotate a low sweep back just enough to keep the cutting edge above stone.
const edges={
  echo:[[1.436,.193,.01],[1.316,.232,.058],[.812,.322,.025]],
  hero:[[1.503,0,0],[.25,.291,0]],
  husk:[[1.32,.339,.008],[1.138,.418,.008],[.816,.467,.008],[.58,.414,.008]],
  warden:[[1.064,.44,.146],[1.263,0,.006],[1.08,.351,.149]],
  cantor:[[1.324,0,.008],[1.223,.276,.01],[.621,.302,.008]],
  hart:[[1.468,.036,0],[1.149,.309,.018],[.981,.381,.02]],
  abbess:[[1.107,-.339,.01],[.739,.009,.017],[.299,.172,0]],
  bell:[[1.566,0,.005],[1.276,.422,.071],[1.196,.288,.104],[1.383,.26,.103]]
};
export function limitPitch(kind,angle,roll,height){
  if(angle<1.31) return angle;
  const ca=Math.cos(roll),sa=Math.abs(Math.sin(roll));
  for(const [y,z,x] of edges[kind]) {
    const radiusY=ca*y+sa*x;
    const r=Math.sqrt(radiusY*radiusY+z*z);
    if(height<r+.013) angle=Math.min(angle,Math.acos((.013-height)/r)-Math.atan2(z,radiusY));
  }
  return angle;
}
