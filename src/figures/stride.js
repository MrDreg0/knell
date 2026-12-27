// All measurements below are local to the rig *before* the uniform model
// scale. The stage translates along world X and may turn the actor toward
// the camera. A planted foot therefore needs an inverse rotated trajectory.
const {sin, cos, PI, max, min} = Math;
const clamp = n => min(1, max(0, n));
const smooth = n => n*n*(3-2*n);
const bell = n => 16*n*n*(1-n)*(1-n);
const pulse = (u,a,b) => bell(clamp((u-a)/(b-a)));

export function walkCycle(u, travel, yaw, p, near) {
  const first=clamp((u-.024)/.436), second=clamp((u-.497)/.413);
  const lead=smooth(first), follow=smooth(second);
  const swing=lead-follow;
  const lift=bell(first)+bell(second);
  const settle=pulse(u,.366,.586)+.86*pulse(u,.825,1);
  const weight=near*(bell(second)-bell(first));
  const air=p.flying?(pulse(u,.082,.888)-.164*pulse(u,0,.222)-.196*pulse(u,.725,.995)):0;
  const effort=bell(u);
  return {
    weight,air,effort,
    roll:p.flying?.098*air:-.049*weight,
    sway:p.flying?.043*near*air:.053*weight,
    dip:p.flying?.221*air:.012*lift-.027*settle-.016*effort,
    lean:p.flying?.112*air:.054*effort+.028*settle,
    twist:near*(p.flying?-.231*air:.208*swing+.035*(bell(second)-bell(first))),
    hips:near*(p.flying?.222*air:-.184*swing),
    arm:p.flying?air:swing,
    swing:lift, settle,
    step(primary,stanceX,stanceZ) {
      const q=primary?first:second;
      const dx=(smooth(q)-u)*travel/p.size;
      const phase=bell(q);
      const height=(p.size>1.24?.111:.138)*phase;
      return {
        x:stanceX+dx*cos(yaw)+(primary?near:-near)*.04*phase,
        z:stanceZ+dx*sin(yaw),
        lift:height,
        pitch:.221*sin(PI*2*q)*sin(PI*q),
      };
    }
  };
}


// Counter-rotate into the moving local frame. Only the advancing foot
// should leave the stone during a lunge. The other foot rolls up onto
// the front edge of the sole, like a fencer pushing off a back leg.
export function footing(foot, stanceX, stanceZ, s, primary, step, root, scale, anchor, push, dodge, kneel, hoof) {
  const toe=hoof?.221:.273, sole=hoof?.102:.105;
  const lift=step?.lift??((primary?0:.083)*sin(PI*push)+.067*sin(PI*dodge));
  let x=step?.x??stanceX, z=step?.z??stanceZ;
  let yaw=s*(primary?.37:.097);
  let pitch=step?.pitch??(-lift*1.77+(primary?.75*kneel:0));
  let y=sole+lift;
  if(!step && anchor && (primary||push<=0)) {
    const turn=anchor.yaw-root.rotation.y;
    const vx=(anchor.x-root.position.x)/scale, vz=(anchor.z-root.position.z)/scale;
    x=cos(turn)*stanceX+sin(turn)*stanceZ+vx*cos(root.rotation.y)-vz*sin(root.rotation.y);
    z=-sin(turn)*stanceX+cos(turn)*stanceZ+vx*sin(root.rotation.y)+vz*cos(root.rotation.y);
    yaw+=turn;
    if(primary && push>0) {
      pitch=.87*push;
      const pivot=toe*(1-cos(pitch))+sole*sin(pitch);
      x+=pivot*sin(yaw);
      z+=pivot*cos(yaw);
    }
  } else if(!step) {
    z+=(primary?-.221:.119)*push;
    if(primary)pitch+=.174*push;
  }
  if(pitch>0&&!step) y=sole*cos(pitch)+toe*sin(pitch);
  const slide=(primary?.157:.085)*dodge;
  x+=s*(primary?slide:-slide);
  z-=(primary?.278:.149)*dodge;
  z+=(primary?-.199:.232)*kneel;
  foot.position.set(x,y,z);
  foot.rotation.set(pitch,yaw,0,'YXZ');
}
