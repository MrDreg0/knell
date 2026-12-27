import {badge} from './oaths.js';
// Small objects from the epitaphs. Their hinge points stay on the bones
// they are fastened to, with a little lag during a swing.
import {sculpt,joint,fire,sides,pi,tau} from './forge.js';
import {chime} from './garb.js';

function keys(node,p) {
  const f=sculpt(node);
  f.wheel(0,-.047,0,.051,.055,.009,p.trim,14);
  for(let i=0;i<3;i++) {
    const x=(i-1)*.037,z=(i-1)*.014;
    const end=(i-1)*.091, y=-.324+i*.045;
    const metal=i===1?p.steel:p.trim;
    f.wheel(x,-.112,z,.024,.026,.007,metal,8);
    f.rod([x,-.136,z],[end,y,z],.009,metal,.012,5);
    f.rod([end,y+.029,z],[end+.041,y+.032,z],.013,metal,.016,5);
    f.rod([end+.029,y+.032,z],[end+.031,y+.015,z],.011,metal,.011,5);
  }
}
function nest(node,p,s) {
  const f=sculpt(node);
  // A wreath of twigs and the coin once left inside it.
  for(let i=0;i<3;i++){
    const loop=[];
    for(let k=0;k<=8;k++){
      const a=tau*k/8+.231*i,r=.083-.014*i;
      loop.push([r*Math.cos(a),.013*i+.017*Math.sin(3*a+i),r*Math.sin(a),.008]);
    }
    f.path(loop,i===2?p.trim:p.leather,4);
  }
  f.rod([0,.012,0],[-.034,.067,-.137],.012,p.leather,.003,4);
  f.rod([-.027,.025,-.068],[-.064,.109,-.097],.007,p.leather,.001,4);
  f.rod([0,.03,0],[0,.076,.037],.008,p.trim,.003,4);
  f.path([[s*.037,.009,.012,.006],[s*.079,-.057,.018,.006],[s*.083,-.147,.034,.005]],0xbd844a,5);
  const x=s*.083;
  f.rod([x-s*.011,-.165,.034],[x+s*.009,-.165,.034],.051,0x9f532e,.05,11);
  f.rod([x+s*.009,-.165,.034],[x+s*.014,-.165,.034],.038,0xf6a454,.035,11);
  f.rod([x+s*.017,-.14,.034],[x+s*.017,-.19,.034],.006,p.leather,.006,4);
  f.rod([x+s*.017,-.16,.018],[x+s*.017,-.16,.05],.005,p.leather,.005,4);
}
function rope(node,p) {
  const f=sculpt(node);
  f.path([[0,0,0,.017],[.086,-.083,.016,.014],[.078,-.191,.034,.017],[.044,-.257,.062,.013],[-.031,-.231,.047,.014],[-.035,-.085,.028,.011],[0,-.022,.041,.012]],p.trim,6);
  for(let j=0;j<3;j++) {
    const x=j*.028-.018;
    f.path([[x,-.005,.027,.012],[x+.034,-.16,.064,.013],[x+.004,-.283,.085,.008],[x+.055,-.51+.074*j,.07,.001]],j===1?p.dark:0x456548,4);
  }
}
function rosary(node,p) {
  const f=sculpt(node);
  for(let j=0;j<8;j++){
    const y=-.029*j;
    f.egg(0,y,0,.016,.019,.016,j%2?p.trim:p.steel,5,3);
  }
  chime(f,0,-.236,0,.047,p.dark,p.trim,fire(p.glow));
}
function chain(node,p) {
  const f=sculpt(node);
  for(let j=0;j<7;j++){
    const y=-.055*j;
    if(j%2) f.wheel(0,y,0,.024,.041,.009,p.trim,8);
    else {
      const arc=[];
      for(let k=0;k<=8;k++) {
        const a=k*tau/8;
        arc.push([0,y+.044*Math.cos(a),.023*Math.sin(a),.011]);
      }
      f.path(arc,p.dark,5);
    }
  }
  chime(f,0,-.397,0,.073,p.steel,p.trim,fire(p.glow));
}

export function keepsakes(kind,p,body,hips,face) {
  const hooks=[];
  const hang=(node,angle,spring)=>{
    node.rotation.y=angle;
    hooks.push({node,spring});
    return node;
  };
  if(kind==='warden') keys(hang(joint(hips,.268,-.024,.153),1.14,1),p);
  if(kind==='hart'&&p.memory!=='reed') for(const s of sides) {
    nest(hang(joint(face,s*.407,.456,-.352),0,.42),p,s);
  }
  if(kind==='husk') rope(hang(joint(body,.289,.56,-.111),1.46,.72),p);
  if(kind==='cantor') rosary(hang(joint(body,.154,.451,.16),.41,.8),p);
  if(kind==='hero') {
    // A honey-amber brooch and a little bell on the belt identify the ringer.
    rosary(hang(joint(hips,-.182,.009,.159),-.476,.69),p);
    const f=sculpt(body);
    for(let i=0;i<11;i++) {
      const k=i/10,z=.173+.037*Math.sin(pi*k);
      f.egg(-.174+.351*k,.571-.064*Math.sin(pi*k),z,.009,.009,.01,p.trim,5,3);
    }
    const b=sculpt(hips);
    if(p.oath) badge(b,p,0,-.209,.265,.087);
    else for(const s of sides) {
      b.path([[s*.018,-.115,.215,.006],[s*.076,-.169,.249,.007],[s*.043,-.224,.259,.005],[0,-.287,.26,.002]],p.trim,4);
      b.rod([0,-.108,.221],[s*.033,-.193,.264],.009,p.trim,.003,4);
    }
    if(!p.oath) b.rod([0,-.135,.243],[0,-.329,.262],.008,p.trim,.001,4);
  }
  if(kind==='bell') {
    chain(hang(joint(body,.412,.472,.115),1.29,.88),p);
    chain(hang(joint(body,-.418,.477,.122),-1.31,.93),p);
  }
  if(kind==='abbess') {
    // A thorned circlet cuts through the polished prongs of the crown.
    const f=sculpt(face);
    const thorn=[];
    for(let j=0;j<=17;j++){
      const a=tau*j/17,x=Math.sin(a),z=Math.cos(a),y=.17+.026*Math.cos(7*a);
      thorn.push([x*.191,y,z*.199,.012]);
      f.rod([x*.19,y,z*.2],[x*.243,y+.042,z*.267],.013,p.dark,.001,5);
    }
    f.path(thorn,p.dark,5);
    for(const s of sides) rosary(hang(joint(hips,s*.198,.016,.141),s*1.095,.82),p);
  }
  return (time,wind,strike,lean)=>{
    for (const {node,spring} of hooks) {
      node.rotation.x=spring*(.113*Math.sin(time*2.6+.31*spring)-.58*lean+.36*strike);
      node.rotation.z=spring*(.078*Math.cos(time*2.97)+.32*wind-.183*strike);
    }
  };
}

// A broken outer nimbus emerges at half health. The original ring keeps
// rotating independently when the boss changes phase.
export function wrath(body,kind,p) {
  const root=joint(body,0,.774,-.243),f=sculpt(root);
  const n=kind==='hart'?10:kind==='abbess'?12:9;
  const r=kind==='hart'?.566:kind==='abbess'?.544:.498;
  for(let j=0;j<n;j++){
    const a=tau*j/n;
    const v=(w,k=0,z=0)=>[Math.sin(a+k)*w,Math.cos(a+k)*w,z];
    const mid=r+.033;
    f.plate([v(mid-.032),v(mid,-.063),v(mid+.132),v(mid,.063)],v(mid+.026,0,.037),i=>i%2?p.dark:p.trim);
    f.rod(v(mid,0,.04),v(mid+.112,0,.009),.009,fire(p.glow),.003,4);
    f.wheel(0,0,0,r,r,.006,fire(p.glow),6,a+.06,a+tau/n-.06);
  }
  return (time,phase,charge,twist,dead)=>{
    root.visible=!!phase&&dead<.881;
    if(!root.visible) return;
    root.scale.setScalar((1+.04*Math.sin(3*time)+charge*.094)*(1-dead));
    root.rotation.y=.44*Math.sin(.973*time)-.96*twist+.28;
    root.rotation.z=-time*.298;
  };
}
