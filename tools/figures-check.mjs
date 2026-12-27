// Run from the project root with node tools/figures-check.mjs.
// This is a contract check for the rigs. Use figures-preview.mjs for art review.
import assert from 'node:assert/strict';
import * as T from 'three';
import {createFigure} from '../src/figures.js';

const actions=['idle','walk','attack','heavy','dodge','guard','hurt','kneel','victory','death'];
const kinds=['hero','husk','cantor','warden','hart','abbess','bell','echo'];
const models=[...kinds.map(k=>[k,'bell']),['hero','frost'],['hero','cinder'],
  ['hart','bell','reed'],['abbess','bell','thorn'],['bell','bell','forge']];
const samples=new Map(kinds.map(k=>[k,[]]));
let poses=0;
for (const [k,oath,memory=''] of models) {
  const fig=createFigure(k,oath,memory);
  const probes=samples.get(k);
  let sample=0;
  let tri=0,calls=0;
  const materials=new Set(),geometries=new Set(),textures=new Set();
  fig.root.traverse(m=>{
    if(!m.isMesh&&!m.isSprite)return;
    calls++;
    materials.add(m.material);
    if(m.material.map) textures.add(m.material.map);
    if(m.isSprite)return;
    const geom=m.geometry;
    geometries.add(geom);
    tri+=(geom.index?.count||geom.attributes.position.count)/3;
    for(const a of Object.values(geom.attributes)) assert(a.array.every(Number.isFinite),k+' has invalid geometry');
  });
  assert(calls<90);
  assert(fig.root instanceof T.Group);
  const world=new T.Scene(),probe=new T.Vector3(),palm=new T.Vector3(),wrist=new T.Vector3();
  world.add(fig.root);
  fig.root.position.set(.37,0,.11);
  const yaw=k==='hero'?1.27:-1.31;
  fig.root.rotation.y=yaw;
  const joints=name=>fig.root.getObjectByName(name);
  const marker={reed:'reed/lamp/1',thorn:'thorn/unmarked-tag',forge:'forge/flame/0'};
  if(memory)assert(joints(marker[memory]),memory+' lost its ornament');
  const halo=joints('undertow/fractured-halo'),voices=joints('undertow/ten-voices');
  const limbs=[-1,1].map(s=>[joints('elbow/'+s),joints('hand/'+s),joints('weapon/'+s)]);
  const direction=new T.Vector3(),forearm=new T.Vector3();
  let worstAlignment=0;
  let low=Infinity,maxGap=0;
  function check(args) {
    fig.pose(args);
    poses++;
    if(k==='echo'&&args.action==='idle'){
      assert.equal(voices.visible,!!args.phase);
      if(args.phase)assert(halo.rotation.z*voices.rotation.z<0,'The two rings must counter-rotate');
    }
    assert.equal(fig.root.position.x,.37);
    assert.equal(fig.root.rotation.y,yaw);
    fig.root.updateMatrixWorld();
    const b=new T.Box3().setFromObject(fig.root,true);
    low=Math.min(low,b.min.y);
    fig.tip.getWorldPosition(probe);
    if(oath==='bell'&&!memory) probes.push(probe.clone());
    else assert(probes[sample].distanceTo(probe)<.000001,(memory||oath)+' altered combat reach');
    sample++;
    assert([low,b.max.y,...probe.toArray()].every(Number.isFinite));
    for(const [elbow,hand,weapon] of limbs){
      if(weapon||k==='echo'){
        direction.set(0,1,0).applyQuaternion(hand.quaternion);
        forearm.subVectors(hand.position,elbow.position).normalize();
        worstAlignment=Math.max(worstAlignment,Math.abs(forearm.dot(direction)));
        if(weapon){
          const axis=wrist.set(0,1,0).applyQuaternion(weapon.quaternion);
          assert(axis.distanceTo(direction)<1e-6,k+' grip turned across handle');
        }
      }
      const gap=elbow.localToWorld(wrist.set(0,-.331,0)).distanceTo(hand.getWorldPosition(palm));
      if (gap>maxGap) maxGap=gap;
    }
  }
  for(const action of actions) for(let i=0;i<=20;i++){
    const u=i/20;
    check({time:2.34+i*.19,action,progress:u,hit:action==='hurt'?1-u:0,charge:0,phase:i<10?0:1});
  }
  // The pose at the top of the wind-up must match the first attack frame.
  for(const move of ['s','h','v']){
    const action=move==='s'?'attack':'heavy';
    const wind={time:1.6,action:'idle',progress:0,hit:0,phase:1,charge:1,move};
    check(wind);
    const start=probe.clone();
    check({...wind,action});
    assert(start.distanceTo(probe)<.00001,k+' discontinuity at '+move);
    for(let i=0;i<=20;i++){
      const u=i/20;
      check({...wind,time:1.6+u,action,progress:u,charge:T.MathUtils.clamp((.52-u)/.27,0,1)});
    }
  }
  assert(low>-.01,k+' crossed the floor by '+-low+' m');
  assert(maxGap<1e-6,k+' has a disconnected wrist: '+maxGap);
  assert(worstAlignment<.976,k+' haft runs through the elbow: '+worstAlignment);
  fig.root.position.set(0,0,0);
  fig.root.rotation.y=0;
  fig.pose({time:1.4,action:'attack',progress:.52});
  const tip=fig.tip.getWorldPosition(probe);
  assert(Math.abs(tip.x)<.26&&tip.z>1.92&&tip.z<2.65&&tip.y>.4&&tip.y<1.65,k+' contact was out of range');
  const pending=new Set([...geometries,...materials,...textures]);
  pending.forEach(item=>item.addEventListener('dispose',()=>pending.delete(item)));
  fig.dispose();
  assert.equal(world.children.length,0);
  assert.equal(pending.size,0,k+' leaked resources');
  console.log(k==='hero'?k+'/'+oath:memory?k+'/'+memory:k,calls+' drawables',tri+' triangles','tip '+tip.toArray().map(v=>v.toFixed(2)).join(', '));
}
console.log(poses+' poses passed across '+kinds.length+' figures, 3 oaths and 3 keeper variants');
