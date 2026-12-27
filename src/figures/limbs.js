import {echoShoulder} from './undertow.js';
import {oathShoulder} from './oaths.js';
import {sculpt,fire,tau,pi,sides} from './forge.js';
import {chime} from './garb.js';

export function shoulder(node,kind,p,s) {
  const {steel,dark,trim,cloth,lining,glow,leather}=p;
  const f=sculpt(node);
  if (kind==='husk') {
    f.egg(0,-.025,0,.116,.129,.126,steel);
    for(let j=0;j<3;j++) {
      const h=.095-.032*j;
      f.path([[-.083*s,h,-.135,.018],[s*.046,h+.047,-.097,.02],[s*.085,h,.059,.016],[s*.051,h-.118,.134,.016]],j===1?leather:trim);
    }
    if(s===1) f.rod([.027,.085,-.122],[.163,.239,-.199],.032,dark,.006);
    return;
  }
  if (kind==='hart') {
    f.egg(0,0,0,.158,.116,.148,dark);
    for(let j=0;j<4;j++){
      const z=-.139+j*.087;
      f.path([[-s*.022,.054,z,.048],[s*.118,.023,z-.02,.054],[s*.196,-.129,z-.03,.021],[s*.167,-.193,z-.052,.002]],steel);
    }
    return;
  }
  if(p.flying){
    for(let j=0;j<2;j++){
      const h=-.097+j*.057;
      f.shell([[h,.148,.16,0,s*.03,.014],[h+.021,.154,.164,0,s*.03,.018],[h+.139,.093,.108,0,-s*.033]],(i,k)=>k===0?trim:cloth,10);
    }
    for(let j=0;j<3;j++){
      const z=-.11+j*.1;
      f.rod([s*.006,.054,z],[s*(.399-j*.065),.143-j*.048,z-.131],.035,trim,.001,5);
    }
    return;
  }
  const large=kind==='bell'||kind==='warden', k=large?1.17:1;
  for(let j=0;j<3;j++){
    const y=-.176+j*.081, w=(.124+.023*j)*k;
    const row=(h,ww)=>(a)=>[Math.sin(a)*ww+s*.016,y+h+.045*Math.cos(a*2)-s*.026*Math.sin(a),Math.cos(a)*ww*1.16];
    f.shell([row(0,w),row(.018,w+.003),row(.109,w-.029)],(i,l)=>l===0?trim:j===1?dark:steel,12);
  }
  f.shell([[.018,.166*k,.196*k,0,s*.012],[.087,.157*k,.158*k,0,s*.006],[.137,.077*k,.109*k,0,-s*.013],[.158,.018,.05]],steel,12);
  if(large) {
    for(let j=0;j<4;j++){
      const z=-.153+j*.094;
      f.path([[s*.068,.071,z,.043],[s*.193,.133,z-.022,.042],[s*.294,.262-j*.048,z-.067,.003]],j===0?trim:dark);
    }
    f.egg(s*.205,.01,.032,.023,.057,.047,trim,8,4);
    f.egg(s*.224,.011,.032,.013,.031,.027,fire(glow),7,4);
    if(kind==='bell') {
      f.rod([s*.173,.043,.094],[s*.214,-.181,.131],.009,dark);
      chime(f,s*.214,-.181,.131,.054,steel,trim,fire(glow));
    }
  } else if(kind==='echo') {
    echoShoulder(f,p,s);
  } else if(p.oath) {
    oathShoulder(f,p,s);
  } else {
    // Repoussé feathers set into the pilgrim's pauldrons.
    for(let j=0;j<3;j++) {
      const y=.059-j*.054;
      f.plate([[s*.103,y,.147],[s*.169,y-.072,.004],[s*.185,y+.018,-.161],[s*.166,y+.143,-.24],[s*.124,y+.066,-.061]],[s*.192,y+.016,-.054],i=>i===2||i===4?trim:j===1?dark:steel);
    }
    for(let i=0;i<4;i++){
      const a=i*.45;
      f.egg(s*(.021+.166*Math.sin(a)),.02+.036*Math.cos(a*2),.194*Math.cos(a),.013,.013,.013,trim,5,3);
    }
  }
}

export function upperArm(node,kind,p) {
  const f=sculpt(node);
  const w=p.flying?.074:kind==='bell'?.123:.094;
  f.shell([[-.357,w*.76,w*.72],[-.24,w*.9,w],[-.122,w,w*1.085],[-.03,w*.93,w]],kind==='husk'?p.steel:p.flying?p.cloth:p.dark,9);
  f.egg(0,-.337,0,w*.95,w*.93,w,p.leather,8,4);
  if(p.flying) {
    f.shell([[-.39,.128,.14],[-.362,.13,.142],[-.232,.111,.109],[-.042,.089,.096]],(i,j)=>j===0?p.trim:i%2?p.lining:p.cloth,10);
  } else {
    for(let j=0;j<2;j++){
      const y=-.276+j*.089;
      f.shell([[y,w+.009,w+.01],[y+.019,w+.012,w+.011],[y+.089,w,w]],(i,k)=>k===0?p.trim:kind==='husk'?p.leather:p.steel,9);
    }
  }
}
export function forearm(node,kind,p,s) {
  const {steel,dark,trim,leather,glow}=p;
  const f=sculpt(node), k=kind==='bell'?1.25:p.flying?.78:1;
  f.shell([[-.305,.051*k,.062*k],[-.265,.067*k,.071*k],[-.088,.091*k,.092*k],[-.031,.1*k,.094*k],[.003,.084*k,.082*k]],(i,j)=>j===0||j===3?trim:j===1?steel:dark,9);
  if(kind==='husk'||kind==='hart') {
    for(let j=0;j<4;j++){
      const y=-.224+j*.054;
      const w=.08+j*.006;
      f.shell([[y,w,w,0,0,.016],[y+.023,w,w,0,0,.019]],j===2?trim:leather,9);
    }
  } else {
    f.plate([[s*.051*k,-.293,0],[s*.056*k,-.153,.071*k],[s*.073*k,-.016,.069*k],[s*.096*k,.071,.009],[s*.083*k,.013,-.075*k],[s*.061*k,-.18,-.063*k]],[s*.127*k,-.102,0],i=>i===1||i===3?trim:steel);
    f.rod([s*.116*k,-.129,0],[s*.078*k,-.263,0],.012,trim,.005);
    if(kind==='hero'||kind==='bell') f.egg(s*.127*k,-.086,0,.011,.031,.023,fire(glow),6,4);
  }
}

export function hand(node,kind,p,s,holding) {
  const f=sculpt(node),c=kind==='husk'||p.flying||kind==='hart'?p.steel:p.dark;
  if(kind==='bell'||kind==='warden'){
    const k=kind==='bell'?1:.894;
    // Wrap four individual fingers and the thumb around the thicker haft.
    f.egg(s*.023,0,-.028,.073*k,.091*k,.064*k,p.leather,9,5);
    for(let j=0;j<4;j++){
      const y=(j-1.5)*.039*k;
      const pt=(x,z,w)=>[s*x*k,y,z*k,w*k];
      f.path([pt(.062,-.044,.027),pt(.075,.014,.027),pt(.053,.055,.024),pt(.008,.072,.021),pt(-.035,.059,.019),pt(-.061,.028,.014)],j===3?p.trim:p.steel,7);
      f.rod([s*.068*k,y,-.051*k],[s*.078*k,y,.007*k],.014*k,p.trim,.017*k,5);
    }
    f.path([[s*.027*k,.053*k,-.061*k,.036*k],[-s*.032*k,.048*k,-.071*k,.028*k],[-s*.071*k,.034*k,-.029*k,.025*k],[-s*.065*k,.021*k,.023*k,.017*k]],p.steel,6);
    f.plate([[s*.083*k,-.077*k,-.015*k],[s*.084*k,-.043*k,-.076*k],[s*.083*k,.073*k,-.058*k],[s*.081*k,.082*k,.007*k]],[s*.099*k,.002*k,-.027*k],i=>i===0?p.trim:p.dark);
    return;
  }
  f.egg(0,0,0,.059,.077,.068,c,8,5);
  for(let j=0;j<4;j++) {
    if(holding) {
      const y=-.045+j*.031;
      f.path([[s*.04,y,.002,.019],[s*.033,y,.051,.018],[-s*.016,y,.057,.014],[-s*.043,y,.033,.013]],p.steel,5);
    } else {
      const z=(j-1.5)*.03,h=.13-.024*Math.abs(j-1.4);
      f.path([[s*.013,-.034,z,.018],[s*.002,-h,z*1.3,.016],[-s*.051,-h-.018,z*1.22,.004]],p.steel,5);
    }
  }
  f.rod([-s*.041,.031,.012],[-s*.024,holding?.033:-.047,.079],.026,p.steel,.016,5);
}

export function leg(thigh,shin,foot,kind,p,s) {
  const {dark,steel,trim,leather}=p;
  const t=sculpt(thigh),b=sculpt(shin),f=sculpt(foot);
  const k=kind==='bell'?1.22:kind==='warden'?1.07:1;
  const rag=kind==='husk'||kind==='hart';
  t.shell([[-.455,.084*k,.082*k],[-.32,.101*k,.114*k],[-.116,.12*k,.124*k],[-.007,.109*k,.115*k]],rag?leather:dark,10);
  t.shell([[-.377,.101*k,.109*k],[-.354,.105*k,.111*k],[-.18,.121*k,.123*k]],(i,j)=>j===0?trim:rag?leather:steel,10,-1.89,1.89,false);
  b.egg(0,-.007,0,.105*k,.102,.109*k,dark,9,5);
  b.plate([[0,.135,.087*k],[s*.091,.042,.084*k],[s*.083,-.069,.086*k],[0,-.144,.097*k],[-s*.078,-.064,.091*k],[-s*.076,.058,.087*k]],[0,.005,.169*k],i=>i===0||i===5?trim:steel);
  b.shell([[-.464,.067*k,.074*k],[-.357,.074*k,.082*k],[-.23,.088*k,.096*k,-.015],[-.149,.093*k,.101*k,-.012],[-.056,.083*k,.093*k]],(i,j)=>j===0?leather:j===3?trim:rag?dark:steel,10);
  if(rag) {
    for(let j=0;j<4;j++){
      const y=-.39+j*.065,w=.08+j*.008;
      b.shell([[y,w,w,0,0,.028],[y+.029,w+.001,w+.012,0,0,.023]],j===1?trim:leather,8);
    }
  } else {
    b.rod([0,-.078,.109*k],[0,-.399,.082*k],.015,trim,.004,5);
    for(let j=0;j<2;j++){
      const y=-.331+j*.173,w=(.083+j*.018)*k;
      b.shell([[y,w,w,-.009],[y+.022,w+.004,w+.005,-.009]],dark,9);
    }
  }
  if(kind==='hart') {
    for(const q of sides){
      f.shell([[-.102,.061,.153,.068,q*.057],[-.067,.057,.148,.057,q*.051],[.035,.041,.075,.01,q*.035]],(i,j)=>j?dark:trim,7);
    }
  } else {
    f.shell([[-.105,.101*k,.191,.082],[-.071,.104*k,.19,.081],[-.014,.094*k,.173,.073,0,.04],[.052,.073*k,.099,-.014]],(i,j)=>j===0?0x1c1920:rag?leather:dark,10);
    for(let j=0;j<3;j++){
      const z=.056+j*.063,h=.03-j*.027;
      f.shell([[h-.055,.099*k,.088,z,0,.019],[h-.042,.099*k,.086,z,0,.018],[h,.074*k,.085,z,0,.024]],(i,k)=>k===0?trim:rag?leather:steel,9,-2,2,false);
    }
  }
}
