// A detail from each witness's story is fitted to the existing skeleton.
// These pieces share vertex batches with the host, except for the few with
// their own movement. No memories change scale, hit markers or reach.
import * as T from 'three';
import {sculpt,joint,fire,sides,pi,tau} from './forge.js';

const {sin,cos}=Math;
const liveries={
  hart:{memory:'reed',steel:0xeee3bb,dark:0x274743,trim:0xd7a151,leather:0x58331f,cloth:0x437c70,lining:0x153f43,glow:0xffb142},
  abbess:{memory:'thorn',steel:0xf7ebe3,dark:0x392947,trim:0xe8b18c,leather:0x392330,cloth:0xada2cb,lining:0x5b366d,glow:0xe08dff},
  bell:{memory:'forge',steel:0xdc6937,dark:0x51262c,trim:0xffb171,leather:0x2f2435,cloth:0x284575,lining:0x180e28,glow:0x44bcff}
};
export function keeperLook(kind,base,memory) {
  const paint=liveries[kind];
  return paint&&memory===paint.memory?{...base,...paint}:base;
}

function lamp(parent,p,s){
  // The near lantern hangs lower. Both must remain legible from the
  // three-quarter duel camera when the two antlers overlap in projection.
  const node=joint(parent,s*.49,.453,-.447), f=sculpt(node);
  node.name='reed/lamp/'+s;
  const y=s>0?-.327:-.19;
  f.rod([0,.023,0],[0,y+.087,0],.009,p.trim,.009,5);
  f.wheel(0,y+.129,0,.03,.041,.009,p.leather,9);
  f.shell([[y-.112,.023],[y-.087,.08],[y-.071,.084],[y-.064,.071],[y+.067,.081],[y+.082,.103],[y+.102,.055],[y+.116,.028]],
    (i,j)=>j===3?fire(i%2?0xff9c29:0xffdb6f):j%2?p.trim:p.leather,6);
  for(let i=0;i<6;i++){
    const a=tau*i/6;
    f.rod([.074*sin(a),y-.07,.074*cos(a)],[.083*sin(a),y+.075,.083*cos(a)],.009,p.dark,.008,5);
  }
  f.rod([0,y-.094,0],[0,y-.181,0],.026,p.trim,.001,5);
  return node;
}

function reedBank(body,face,p){
  const lamps=sides.map(s=>lamp(face,p,s));
  const f=sculpt(body);
  for(const s of sides){
    // The remains of a little clinker-built stern across the shoulders.
    const v=(x,y,z)=>[s*x,y,z];
    const stem=v(0,.749,-.596);
    for(let i=0;i<4;i++){
      const y=.334+i*.061,x=.125+i*.042,z=-.329-i*.048;
      const rib=[v(.104,y,-.123),v(x,y+.025,z+.049),v(x*.65,y+.052,z-.056),v(0,y+.124,z-.095)];
      const edge=rib.map(([a,b,c],k)=>[a*1.17,b+.074,c-(k?.036:0)]);
      for(let j=0;j<3;j++){
        f.face([rib[j],rib[j+1],edge[j+1],edge[j]],i%2?0x72442b:0x9d6638);
        f.rod(edge[j],edge[j+1],.012,i===3?p.trim:p.leather,.011,5);
      }
      f.egg(...edge[1],.017,.017,.017,p.trim,5,3);
    }
    if(s>0) f.rod(v(0,.386,-.36),stem,.029,p.leather,.047,7);
    // Broken stems and ochre seed heads project in profile past the cape.
    for(let j=0;j<5;j++) {
      const x=.157+j*.074;
      const k=.022*sin(j*4+s);
      const start=v(x*.75,.41+k,-.203);
      const bend=v(x,.566+k,-.429);
      const tip=v(x+.108,.816+k+.177*sin(1.6*j+s),-.671-.066*j);
      const end=v(x+.14,tip[1]+.112,tip[2]-.119);
      f.path([[...start,.013],[...bend,.011],[...tip,.008],[...end,.001]],j%2?0xb89138:0x73913f,5);
      if(j%2===0){
        f.rod(tip,end,.025,0xb76a24,.023,6);
        f.rod(end,v(x+.149,end[1]+.054,end[2]-.054),.006,p.trim,.001,4);
      }
      const leaf=v(x+.17,.648+k+.117*cos(j),-.74-.021*j);
      f.plate([start,v(x+.023,.525+k,-.489),leaf,v(x-.022,.616+k,-.433)],bend,i=>i%2?0x91a441:0x457241);
    }
  }
  const spin=new T.Quaternion();
  return (time,wind,phase,dead,strike,walk)=>{
    spin.copy(body.quaternion).multiply(face.quaternion).invert();
    for(const [i,l] of lamps.entries()){
      l.quaternion.copy(spin);
      l.rotateX(.116*sin(2.83*time+i)+.432*wind-.326*strike+.27*walk);
      l.rotateZ(.074*sin(2.23*time+i*3)-.162*wind+.131*strike);
    }
  };
}

// Mira's oar has nine incisions. The first eight are dark. The last one
// catches light. The paddle rises to the same point as the original lance.
export function paddle(f,p){
  const outline=[[.429,.001],[.594,-.082],[.857,-.142],[1.219,-.163],[1.405,-.087],[1.468,.036],
    [1.407,.112],[1.248,.206],[.833,.178],[.574,.105]];
  for(const q of sides){
    const v=(x,y,z)=>[q*x,y,z];
    const edge=outline.map(([y,z])=>v(.012,y,z));
    const middle=v(.069,.947,.036);
    f.plate(edge,middle,i=>[1,4,7,9].includes(i)?0xb6804a:0x956133);
    for(let i=0;i<edge.length;i++){
      const next=(i+1)%edge.length;
      f.rod(edge[i],edge[next],.012,p.trim,.012,5);
      if(q>0){
        const [a,b]=[outline[i],outline[next]];
        f.face([v(.012,...a),v(-.012,...a),v(-.012,...b),v(.012,...b)],p.leather);
      }
    }
    f.path([[...v(.039,.445,.01),.016],[...v(.079,.942,.023),.013],[...v(.018,1.399,.036),.004]],p.dark,5);
    for(let i=0;i<9;i++){
      const y=.72+.068*i+(i>3?.028:0);
      const r=.058-.041*Math.abs(1-y);
      f.rod(v(r,y,.068),v(.029,y+.048,.147),.012,i===8?fire(p.glow):p.leather,.007,4);
    }
  }
}

function blossom(f,x,y,z,r,angle,seed) {
  // Five cupped petals. The partial luminous edges repeat the colour
  // of petals drifting past the arena in the White Garden.
  const v=(a,u,w,h)=>[
    x+r*(cos(angle)*(sin(a)*u+cos(a)*w)+sin(angle)*h),
    y+r*(cos(a)*u-sin(a)*w),
    z+r*(-sin(angle)*(sin(a)*u+cos(a)*w)+cos(angle)*h)
  ];
  for(let i=0;i<5;i++) {
    const a=seed+i*tau/5;
    f.plate([v(a,.06,0,0),v(a,.57,-.377,.051),v(a,.95,-.181,.268),v(a,.92,.014,.246),
      v(a,.977,.178,.27),v(a,.582,.392,.047)],v(a,.508,0,.119),
      j=>j===2||j===3?fire(0xffe4f4):j===4||j===1?0xfff5f3:0xf5c7dc);
  }
  f.egg(...v(0,0,0,.193),r*.212,r*.196,r*.22,fire(0xffbf78),6,3);
}

function garden(body,hips,face,ring,p){
  const h=sculpt(face),c=sculpt(body),f=sculpt(ring);
  const bark=0x602d4a,leaf=0x58726a;
  for(const s of sides){
    h.path([[s*.141,-.106,-.039,.023],[s*.196,.113,.063,.027],[s*.211,.225,.098,.015],[s*.221,.433,-.118,.002]],bark,5);
    blossom(h,s*.218,.179,.119,.112,s*.982,s*1.4);
    blossom(h,s*.218,.286,.039,.066,s*1.242,s*.67);
    blossom(h,s*.228,.361,-.083,.061,s*1.411,.6);
    h.rod([s*.186,.24,.096],[s*.239,.323,.169],.018,leaf,.001,5);
    c.path([[s*.136,.391,.118,.017],[s*.237,.504,.129,.024],[s*.31,.605,.041,.016],[s*.393,.74,-.155,.002]],bark,5);
    blossom(c,s*.241,.513,.172,.089,s*.471,.37);
    blossom(c,s*.319,.63,.039,.113,s*1.29,s*.934);
    c.rod([s*.236,.512,.15],[s*.291,.616,.194],.019,leaf,.001,6);
  }
  // A flowering branch folded around the inner nimbus. Use clusters
  // with open air between them so its silhouette stays clear at phone size.
  for(let i=0;i<4;i++){
    const a=(i+.281)*pi*.5;
    const v=(r,b=0,z=.022)=>[r*sin(a+b),r*cos(a+b),z];
    f.path([[...v(.446,-.38),.007],[...v(.51,-.141),.026],[...v(.539,.113),.018],[...v(.634,.319),.006]],bark,6);
    f.rod(v(.541,.11),v(.519,.364,.087),.019,leaf,.001,6);
    blossom(f,...v(.518,-.152,.061),.091,.379,.45+i);
    blossom(f,...v(.561,.107,.061),.127,.58,.635+i);
    blossom(f,...v(.628,.305,.046),.071,-.142,.72+i);
  }
  const tag=joint(hips,.194,-.042,.145), t=sculpt(tag);
  tag.name='thorn/unmarked-tag';
  t.path([[0,0,0,.011],[.104,-.149,.023,.009],[.141,-.211,.039,.009],[.13,-.271,.033,.006]],p.trim,5);
  t.wheel(.131,-.281,.033,.022,.027,.008,bark,7);
  t.rod([.131,-.366,.018],[.131,-.366,.048],.084,0xce733b,.084,10);
  t.rod([.131,-.366,.048],[.131,-.366,.061],.067,0xefad6d,.063,10);
  return (time,wind,phase,dead,strike,walk)=>{
    tag.rotation.set(.126*sin(2*time)+.21*walk-.27*strike,.33+.142*sin(1.83*time),.13*sin(2.57*time)+.116*wind);
  };
}

function crucible(face,arms,weapon,p){
  const flames=[];
  const azure=fire(0x176cfe),core=fire(0x8cf2ff),hot=fire(0xff6128);
  function plume(mount,x,y,z,s,k){
    const w=joint(mount,x,y,z), f=sculpt(w);
    w.name='forge/flame/'+s;
    for(let j=0;j<5;j++){
      const a=tau*j/5,h=(.203+.088*cos(1+j*5))*k;
      const v=(x,y,z)=>[x*k,y,z*k];
      const tx=.077*sin(a),tz=.057*cos(a);
      const tip=v(tx*1.692+s*.029,h,-.111+tz*1.85);
      const root=v(tx*.74,-.017,tz*.86);
      const mid=v(tx+.01,.366*h,tz-.027);
      f.path([[...root,.047*k],[...mid,.056*k],[...v(tx*1.319,.749*h,-.036+tz*1.087),.025*k],[...tip,.002]],j%2?azure:fire(p.glow),5);
      f.rod(v(tx*1.31,.004,tz*1.31),v(tx*1.85,.55*h,tz*1.41-.025),.026*k,core,.001,5);
    }
    flames.push(w);
  }
  const h=sculpt(face);
  h.shell([[.175,.165,.144,-.024],[.239,.128,.12,-.04],[.269,.153,.148,-.06],[.281,.148,.133,-.06]],
    (i,j)=>j===0?p.dark:j===1?p.trim:hot,10);
  plume(face,0,.26,-.066,0,1.343);
  for(const {s,pad} of arms){
    const f=sculpt(pad),x=s*.146,z=-.097;
    f.shell([[.06,.119,.135,z,x],[.134,.142,.139,z,x],[.201,.124,.128,z,x],[.223,.143,.141,z,x],[.244,.14,.139,z,x]],
      (i,j)=>j===1?p.dark:j===2?p.trim:j===3?hot:p.steel,10);
    for(let j=0;j<10;j++){
      const a=j*tau/10,dx=sin(a),dz=cos(a);
      f.rod([x+dx*.143,.13,z+dz*.142],[x+dx*.129,.191,z+dz*.132],.014,fire(p.glow),.012,5);
    }
    plume(pad,x,.245,z,s,1.14);
  }
  const f=sculpt(weapon);
  for(let i=0;i<10;i++){
    const a=tau*i/10;
    const v=(r,y,offset=0)=>[sin(a+offset)*r,y,cos(a+offset)*r];
    // Emboss each of the ten ridges, keeping the copper in contact with
    // the bell even when a flange is seen exactly edge-on.
    for(const s of sides){
      f.plate([v(.11,.698),v(.263,1.103,s*.231),v(.269,1.246,s*.198),
        v(.24,1.394),v(.423,1.269)],v(.361,1.183,s*.073),j=>j===2?p.trim:s>0?p.steel:p.dark);
    }
    // Ten copper veins in the striking bell.
    f.path([[...v(.109,.714),.008],[...v(.238,.954),.013],[...v(.427,1.268),.017],[...v(.226,1.399),.007]],hot,5);
    f.rod(v(.131,.79),v(.224,1.018),.014,core,.005,5);
  }
  return (time,wind,phase,dead,strike)=>{
    for(const [i,w] of flames.entries()){
      const pulse=time*7.9+i*4;
      w.rotation.set(-.072+.114*sin(pulse)-.32*strike,.394*sin(.9*pulse),.149*cos(1.42*pulse));
      w.scale.y=(1+.138*cos(pulse)+.164*sin(1.54*pulse)+.461*wind+.118*phase)*(1-.996*dead);
    }
  };
}

export function keepsakeMotion(p,body,hips,face,ring,arms,weapon) {
  switch(p.memory){
    case 'reed': return reedBank(body,face,p);
    case 'thorn': return garden(body,hips,face,ring,p);
    case 'forge': return crucible(face,arms,weapon,p);
  }
}
