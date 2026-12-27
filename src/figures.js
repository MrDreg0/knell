// KNELL — articulated figures. Local +Z is forward. All rigid submeshes
// are baked once per joint, while cloth is a small moving triangular grid.
import * as T from 'three';
import {joint,bake,sides,pi} from './figures/forge.js';
import {keeperLook,keepsakeMotion} from './figures/keepers.js';
import {haunt,tenthPeal} from './figures/undertow.js';
import {heavyWeapon} from './figures/mace.js';
import {walkCycle,footing} from './figures/stride.js';
import {armament,limitPitch} from './figures/arms.js';
import {looks,veil,torso,girdle} from './figures/garb.js';
import {patina,embers} from './figures/finish.js';
import {keepsakes,wrath} from './figures/insignia.js';
import {oathStyle} from './figures/oaths.js';
import {head,aureole} from './figures/faces.js';
import {shoulder,upperArm,forearm,hand,leg} from './figures/limbs.js';

const down = new T.Vector3(0,-1,0);
const V = () => new T.Vector3();
const mix=(a,b,t)=>a+(b-a)*t;
function ramp(lo,hi,t) {
  const x=Math.max(0,Math.min(1,(t-lo)/(hi-lo)));
  return x*x*(3-2*x);
}
const {sin,cos,max}=Math;

// Analytic two-bone IK keeps the foot on the ground and the gauntlet on
// the weapon. The hints are directions toward the elbow or knee bend.
function twoBones(a,b,l1,l2) {
  const axis=V(),tangent=V(),aim=V();
  return (target,x,y,z,pole=0)=>{
    axis.subVectors(target,a.position);
    const length=Math.max(.0001,axis.length());
    axis.multiplyScalar(1/length);
    const reach=Math.min(length,l1+l2-.0001);
    const along=(reach*reach+l1*l1-l2*l2)/(2*reach);
    const high=Math.sqrt(Math.max(0,l1*l1-along*along));
    tangent.set(x,y,z);
    tangent.addScaledVector(axis,-axis.dot(tangent)).normalize();
    if(pole)tangent.applyAxisAngle(axis,pole);
    b.position.copy(a.position).addScaledVector(axis,along).addScaledVector(tangent,high);
    a.quaternion.setFromUnitVectors(down,aim.subVectors(b.position,a.position).normalize());
    b.quaternion.setFromUnitVectors(down,aim.subVectors(target,b.position).normalize());
    b.scale.y=Math.min(1.23,target.distanceTo(b.position)/l2);
  };
}

// Wrist centres are in the shoulder rig's space. The angle is measured
// from a vertical weapon, positive toward the enemy.
const stances={
  echo:   [.388,.116,.336,1.934,.034],
  hero:   [.348,.031,.327,2.056,-.084],
  husk:   [.389,.046,.352,1.109,.145],
  hart:   [.434,.091,.351,1.434,.271],
  cantor: [.312,.168,.48,.239,-.047],
  abbess: [.398,.108,.328,2.06,.059]
};

// [hand height, forward reach, pitch, lunge]. The stage itself takes
// a step on contact, and the leading edge should meet (not overshoot) it.
const impacts={
  echo:   [.248,.434,1.502,.095],
  hero:   [.326,.465,1.578,.105],
  husk:   [.314,.568,1.482,.188],
  warden: [.317,.571,1.676,.178],
  hart:   [.244,.492,1.498,.097],
  cantor: [.308,.586,1.762,.168],
  abbess: [.249,.525,1.928,.189],
  bell:   [.301,.393,1.737,.088]
};
const secondSword=[.443,.061,.357,.391,.391];

export function createFigure(kind='hero',oath='bell',memory='') {
  const p=kind==='hero'?oathStyle(looks.hero,oath):keeperLook(kind,looks[kind],memory);
  if(!p) throw new RangeError('Unknown figure '+kind);
  const hero=kind==='hero', drowned=kind==='husk', mage=!!p.flying;
  const queen=kind==='abbess',king=kind==='bell',stag=kind==='hart';
  const echo=kind==='echo';
  const boss=queen||king||stag||echo;
  const paired=king||kind==='warden';
  const frost=p.oath==='frost',cinder=p.oath==='cinder';
  const near=hero?-1:1, root=new T.Group();
  root.name='knell/'+kind;
  const base=joint(root);
  base.scale.setScalar(p.size);
  const grain=patina();
  const mat=new T.MeshStandardMaterial({
    map:grain,roughnessMap:grain,color:new T.Color().setScalar(1.143),
    vertexColors:true,flatShading:true,side:T.DoubleSide,
    metalness:mage?.125:.225,roughness:mage?.76:.551
  });
  const fire=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  const cloth=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.94});
  const inner=cinder?new T.MeshStandardMaterial({vertexColors:true,side:T.FrontSide,roughness:.82,flatShading:true}):null;
  if(inner) cloth.side=T.BackSide;
  const body=joint(base),hips=joint(base),chest=joint(body);
  body.name='spine';
  hips.name='pelvis';
  hips.scale.x=chest.scale.x=p.width;
  const face=joint(body,0,.754,.041);
  const ring=boss?aureole(body,kind,p):null;
  const armor=[], legs=[], cloths=[];
  torso(chest,kind,p);
  girdle(hips,kind,p);
  head(face,kind,p);
  const tokens=keepsakes(kind,p,body,hips,face);
  const fury=echo?tenthPeal(body,p):boss?wrath(body,kind,p):null;

  if(hero||boss||mage) {
    const mount=joint(body,0,.591,-.189);
    cloths.push(veil(mount,cloth,p,{width:p.width*.276,length:echo?1.627:mage?1.531:1.443,flare:echo?.471:mage?.544:.289,trail:echo?.714:hero?.666:.49,fold:cinder?.111:.075,gold:queen||king||frost||echo,fray:echo?1.71:1,inner}));
    if(hero) {
      cloths.push(veil(joint(body,-.202,.579,-.096),cloth,p,{width:.065,length:1.21,flare:.064,trail:.924,fold:.024,phase:1.23,color:frost?0x63d6ef:cinder?0x383441:0xe23834,lining:frost?0x123d7e:cinder?0x301826:0x821526,inner}));
    }
    if(echo)for(const s of sides)cloths.push(veil(joint(body,s*.236,.562,-.091),cloth,p,{width:.059,length:s>0?1.39:1.13,flare:.037,trail:s>0?.987:.759,fold:.027,fray:1.25,phase:s>0?2.27:1.16,color:s>0?0x368e97:0x526798,lining:0x163e55}));
    if(mage) for(const s of sides){
      cloths.push(veil(joint(body,s*.254,.578,-.084),cloth,p,{width:.101,length:1.31,flare:.125,trail:.657,fold:.042,phase:2.33+s,gold:true}));
    }
  }
  for(const s of sides) {
    const primary=s===near,held=primary||queen;
    const weapon=held?armament(body,kind,p):null;
    const upper=joint(body,s*(p.width*.267+.017),.531,0);
    const pad=joint(body); pad.position.copy(upper.position);
    const lower=joint(body), palm=joint(body);
    upper.name='shoulder/'+s;
    lower.name='elbow/'+s;
    palm.name='hand/'+s;
    if(weapon) {
      weapon.root.name='weapon/'+s;
      weapon.tip.name='tip/'+s;
    }
    upperArm(upper,kind,p);
    shoulder(pad,kind,p,s);
    forearm(lower,kind,p,s);
    hand(palm,kind,p,s,held||paired||echo);
    armor.push({s,primary,weapon,upper,lower,palm,pad,solve:twoBones(upper,lower,.339,.331)});
    if(!mage){
      const thigh=joint(base),shin=joint(base),foot=joint(base);
      thigh.name='hip/'+s;
      shin.name='knee/'+s;
      foot.name='ankle/'+s;
      leg(thigh,shin,foot,kind,p,s);
      legs.push({s,primary,thigh,shin,foot,solve:twoBones(thigh,shin,.45,.45)});
    }
  }
  const main=armor.find(a=>a.primary),tip=main.weapon.tip;
  const twoHands=paired?heavyWeapon(kind,main.weapon.root,armor):null;
  const undertow=echo?haunt(body,armor.find(a=>!a.primary).palm,main.weapon.root,p):null;
  const memoryMotion=keepsakeMotion(p,body,hips,face,ring,armor,main.weapon.root);
  bake(root,mat,fire);
  const glow=embers(kind,p,face,body,main.weapon.root);
  const hot=new T.Color(p.glow),flash=new T.Color(0xffdcc4);
  const rotation=new T.Quaternion(), euler=new T.Euler();
  const bodyInv=new T.Quaternion(),up=V(),counterGrip=V();
  const rest=stances[kind], [contactY,reach,contactPitch,lunge]=impacts[kind];

  function pose({time=0,action='idle',progress=0,hit=0,charge=0,phase=0,move='',travel=hero?.94:-.92,anchor=null}={}) {
    const t=time,u=progress;
    const walking=action==='walk';
    const gait=walking?walkCycle(u,travel,root.rotation.y,p,near):null;
    const walk=gait?.effort??0, fly=gait?.air??0, sweep=gait?.arm??0;
    const slash=action==='attack'||action==='heavy';
    const spell=move==='v';
    const heavy=move?move==='h':action==='heavy';
    if(action!=='idle'&&!slash) charge=0;
    const guard=action==='guard'?sin(pi*ramp(-.19,1.19,u)):0;
    const dodge=action==='dodge'?sin(pi*ramp(-.03,1.03,u)):0;
    const hurt=max(hit,action==='hurt'?sin(pi*Math.pow(u,.54)):0);
    const dead=action==='death'?ramp(0,.89,u):0;
    const kneel=action==='kneel'?ramp(0,.74,u):dead;
    const win=action==='victory'?ramp(.03,.555,u):0;
    const salute=hero?win:0;
    const prep=max(ramp(0,1,charge),slash?ramp(.012,.273,u):0);
    const swing=slash?ramp(.302,.52,u):0;
    const finish=slash?ramp(.52,.677,u):0;
    const recover=slash?ramp(.677,1,u):0;
    // Blend between four authored keys. Contact is deliberately at .52.
    const key=(a,b,c,d)=>mix(mix(mix(mix(a,b,prep),c,swing),d,finish),a,recover);
    const wind=prep*(1-swing);
    const strike=swing*(1-recover);
    const breath=sin(t*(hero?2.12:1.702)+near*1.57);
    const push=slash?ramp(.23,.52,u)*(1-ramp(.61,.98,u)):0;
    const float=mage?.155+.045*sin(t*1.86):0;
    const crouch=(mage?.41:1)*(.057*wind+.087*strike+.12*dodge+.055*guard+.301*kneel+(king?0:.021)*dead);
    const y=.935+float+.009*breath+(gait?.dip??0)-crouch;
    const z=key(0,spell?-.138:-.067,lunge/p.size,lunge*.78/p.size)-.307*dodge/p.size-.07*hurt-.061*kneel;
    const pitch=(drowned?.24:stag?.203:king?.106:mage?-.052:.085)+.011*breath;
    const lean=key(pitch,paired?-.045:heavy?-.226:spell?-.151:-.097,.264,.341)+.111*guard-.233*hurt-.225*dodge+.12*kneel+.66*dead-.179*win+(gait?.lean??0);
    const twist=key(near*.124,near*(spell||paired?.171:.411),-near*.318,-near*.413)+(gait?.twist??0);
    body.position.set(near*(-.031*wind+.051*strike+.201*dodge)+(gait?.sway??0),y,z);
    body.rotation.set(lean,twist,(gait?.roll??0)+near*(-.074*hurt+.143*dead-.185*dodge),'YXZ');
    bodyInv.copy(body.quaternion).invert();
    up.set(0,1,0).applyQuaternion(bodyInv);
    hips.position.copy(body.position);
    hips.rotation.set(.18*lean+.349*fly,.45*twist+(gait?.hips??0),.024*(gait?.weight??0),'YXZ');
    if(mage) hips.scale.y=Math.min(1,(y-.047)/.945);
    face.rotation.set(-lean*.58+.046+.014*sin(t*1.97)+.117*wind+.206*kneel+.153*dead-.218*win,-twist*.86+.026*sin(t*1.051)+near*.126,near*.035*breath);
    tokens(t,wind,strike,lean);
    if(ring) {
      fury(t,phase,charge,twist,dead);
      ring.rotation.z=near*time*.126;
      ring.rotation.y=echo?.918+.136*sin(time*.8)-twist:p.memory==='thorn'?.814+.16*sin(time*.8)-twist:.329*sin(time*.8)-.73*twist;
      ring.scale.setScalar((.877+.099*phase+.025*breath+.105*charge)*(1-.95*dead));
    }
    // The rear foot pushes into the swing. The forward foot steps through the arc.
    for(const limb of legs) {
      const {s,primary,thigh,foot,solve}=limb;
      const forward=primary?-1:1;
      const stanceX=s*p.width*.186, stanceZ=forward*.201+.023;
      const step=gait?.step(primary,stanceX,stanceZ);
      thigh.position.set(body.position.x+s*p.width*.119,y-.013,z);
      footing(foot,stanceX,stanceZ,s,primary,step,root,p.size,anchor,push,dodge,kneel,stag);
      solve(foot.position,s*.211,0,1);
    }
    if(paired)twoHands({key,bodyInv,up,breath,sweep,settle:gait?.settle??0,y,t,spell,heavy,guard,dodge,hurt,kneel,win});
    for(const limb of armor) {
      const {s,primary,weapon,palm,pad,upper,solve}=limb;
      if(!paired&&weapon) {
        const h=weapon.root;
        const stance=primary?rest:secondSword;
        const [x0,y0,z0,a0,b0]=stance;
        // Physical blows draw back over the shoulder. For a curse, a
        // bright point hangs in front of the face and the free palm opens.
        const raise=echo?(spell?.412:heavy?.66:.414):spell?.306:heavy?.853:.706;
        const reachBack=spell?.466:heavy?(echo?.094:.045):.136;
        const ready=echo?(spell?.923:heavy?-1.19:-.928):spell?.647:heavy?-1.493:-1.089;
        const scissor=queen&&!primary;
        const x=key(x0,(spell?.476:echo?.458:.396)*p.width,.179*p.width,.193)-(hero?.265:.076)*guard+.016*breath+.06*win;
        const hy=key(y0,raise,contactY+(scissor?.21:0),scissor?.429:.094)+breath*.013+(hero?.262:.175)*guard+.044*(gait?.swing??0)+(queen?.185:-.044)*fly+.063*dodge+.739*salute+.332*kneel-.167*dead;
        const hz=key(z0,reachBack,reach,.453)+(hero?.097:.157)*guard+(mage?(scissor?.092:.021):-.079)*sweep+.128*salute+(mage?.028:.146)*kneel;
        h.position.set(s*x,hy,hz);
        let angle=key(a0,scissor?.956:ready,contactPitch-(scissor?.198:0),scissor?.53:hero?2.19:2.143);
        angle=mix(angle,hero?.281:.128,guard);
        angle=mix(angle,.512,salute);
        angle=mix(angle,mage?.742:2.107,kneel);
        angle=mix(angle,1.802,dead);
        angle+=.035*sin(t*2.044)+(mage?(queen&&!scissor?-.356:.236):.084)*sweep-(hero?.19:.419)*hurt+.095*dodge;
        const yaw=s*key(b0,spell?.085:.161,-.019,-.485);
        const tilt=echo?(spell?.284:heavy?.463:-.913):spell?.163:.242;
        const roll=s*key(.032,tilt,.056,.233);
        const handHeight=y+up.dot(h.position);
        if(handHeight<.284) h.position.addScaledVector(up,.284-handHeight);
        angle=limitPitch(kind,angle,roll,Math.max(.284,handHeight));
        rotation.setFromEuler(euler.set(angle,yaw,roll,'YXZ'));
        h.quaternion.copy(bodyInv).multiply(rotation);
        // In a frontal victory shot the blade would otherwise be edge-on.
        if(hero&&salute) h.rotateY(salute*Math.max(0,1.28-Math.abs(root.rotation.y)));
        palm.position.copy(h.position);
        palm.quaternion.copy(h.quaternion);
      } else if(echo) {
        // Pull the rope before the fork moves. Both the cord and the
        // closing fingers share the same axis even during the recoil.
        palm.position.set(
          s*key(.321,.349,.567,.475),
          key(.152,spell?.528:.298,.24,.147)+.021*breath+.092*kneel,
          key(.421,spell?.568:.493,.278,.333)+.054*sweep
        );
        palm.quaternion.copy(bodyInv);
        palm.rotateX(.141*sin(3*t)+.275*wind-.275*strike);
        palm.rotateZ(.137*cos(2*t)+.092*wind);
      } else if(!paired) {
        palm.position.set(
          s*(.282*p.width+.088*wind+.19*strike+.218*(mage?1:0)-.168*guard),
          -.026+(spell?.591:.121)*wind+.139*strike+.311*guard+.15*kneel+.21*(mage?1:0)+.019*breath+.31*fly+.036*sweep,
          .262+(spell?.264:.131)*wind-.359*strike+.314*guard+.082*sweep+.054*hurt+.124*kneel
        );
        palm.rotation.set(-.631-.646*guard-(spell?1.381:0)*wind,.27*s,.129*s+.63*fly*s);
        if(hero&&guard>0) {
          const grip=main.weapon.root;
          counterGrip.set(0,-.119,0).applyQuaternion(grip.quaternion).add(grip.position);
          palm.position.lerp(counterGrip,guard);
          palm.quaternion.slerp(grip.quaternion,guard);
        }
      }
      // Sweep the elbow outward as the blade drops. The gauntlet can
      // turn around the grip to meet the forearm without moving the blade.
      let pole=0;
      if(paired) pole=primary?0:-1.37;
      else if(primary){
        const carry=queen?1.238:hero||echo?1.12:.143;
        pole=s*key(carry,spell?.57:.114,.938,1.182);
      }else if(queen) pole=s*key(.082,spell?.54:.113,.97,.218);
      if(weapon&&!paired) pole=mix(pole,s*1.223,kneel);
      solve(palm.position,s*.761,-.497,-.913,pole);
      if(weapon||echo||paired){
        counterGrip.subVectors(palm.position,limb.lower.position)
          .applyQuaternion(rotation.copy(palm.quaternion).invert());
        palm.rotateY(Math.atan2(counterGrip.x,counterGrip.z));
      }
      pad.quaternion.identity().slerp(upper.quaternion,.39);
    }
    for(const wave of cloths) wave(t,walk*.589+.43*fly+strike*.941+wind*.195+dodge*.411,kneel,up,y);
    undertow?.(t,wind,phase,dead);
    memoryMotion?.(t,wind,phase,dead,strike,walk);
    glow.update(t,wind,phase,dead);
    mat.emissive.copy(hot).multiplyScalar(.029*charge+.014*phase+.004).lerp(flash,.58*hit);
    cloth.emissive.copy(flash).multiplyScalar(.268*hit);
    if(inner) inner.emissive.copy(flash).multiplyScalar(.268*hit);
    fire.color.setScalar((1+.18*sin(t*3.81)+charge*1.31+phase*.411)*(1-dead*.984));
  }

  function dispose(){
    root.removeFromParent();
    const geometries=new Set();
    root.traverse(n=>{ if(n.isMesh) geometries.add(n.geometry); });
    geometries.forEach(g=>g.dispose());
    inner?.dispose();
    grain.dispose();
    glow.dispose();
    mat.dispose();
    fire.dispose();
    cloth.dispose();
  }
  pose();
  return {root,height:p.height,tip,pose,dispose};
}
