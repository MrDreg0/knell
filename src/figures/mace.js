// A two-handed weapon with a sliding forward grip. The two gauntlets
// share a shaft but each elbow is solved separately against its own wrist.
import * as T from 'three';
import {limitPitch} from './arms.js';

const blend=(a,b,t)=>a+(b-a)*t;
const {sin}=Math;

export function heavyWeapon(kind, h, arms){
  const king=kind==='bell';
  const centre=new T.Vector3(),along=new T.Vector3(),rotation=new T.Quaternion(),angles=new T.Euler();
  const lead=arms.find(a=>a.primary).palm, rear=arms.find(a=>!a.primary).palm;
  // The king carries a tall sceptre, the gaoler a low square hammer.
  return ({key,bodyInv,up,breath,sweep,settle,y,t,spell,heavy,guard,dodge,hurt,kneel,win})=>{
    const wind=spell?.314:heavy?(king?.392:.5):.352;
    const cx=key(.053,heavy?.058:.043,-.082,.012)+.024*sweep+.012*breath;
    const cy=key(king?.26:.226,wind,king?.322:.301,.227)+.015*breath+.134*guard-.033*dodge
      +.057*win+.043*kneel-.021*settle;
    const cz=key(king?.413:.422,heavy&&!spell?.407:.417,king?.376:.373,.372)+.029*guard-.024*sweep-.033*dodge;
    const balance=king?(spell?-.087:heavy?-.028:-.04):spell?-.078:-.064;
    const handle=key(king?-.061:-.059,balance,-.097,-.099)-.024*kneel-.027*dodge;
    const spacing=key(.339,.321,king?.244:.269,.278);
    centre.set(cx,cy,cz);
    let pitch=key(king?.891:.996,spell?1.111:heavy?(king?.643:.379):(king?.792:.822),king?1.686:1.514,1.972)
      +.021*sin(1.752*t)+.08*sweep-.194*hurt-.09*guard+.117*dodge;
    pitch=blend(pitch,1.229,kneel);
    const roll=key(-.414,spell?-.459:heavy?(king?-.623:-.54):-.692,king?-.216:-.145,-.28);
    // The hands are authored in shoulder coordinates. The heavy head,
    // however, follows a gravity-referenced arc instead of torso twist.
    rotation.setFromEuler(angles.set(pitch,0,roll,'YXZ'));
    h.quaternion.copy(bodyInv).multiply(rotation);
    along.set(0,1,0).applyQuaternion(h.quaternion);
    h.position.copy(centre).addScaledVector(along,-handle);
    const altitude=y+up.dot(h.position);
    const safe=limitPitch(kind,pitch,roll,altitude);
    if(safe<pitch){
      rotation.setFromEuler(angles.set(safe,0,roll,'YXZ'));
      h.quaternion.copy(bodyInv).multiply(rotation);
      along.set(0,1,0).applyQuaternion(h.quaternion);
      h.position.copy(centre).addScaledVector(along,-handle);
    }
    lead.position.copy(centre).addScaledVector(along,spacing*.5);
    rear.position.copy(centre).addScaledVector(along,-spacing*.5);
    lead.quaternion.copy(h.quaternion);
    rear.quaternion.copy(h.quaternion);
  };
}

