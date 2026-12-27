// Exercise every hall and three epilogues without a browser or network.
// From the project root run node tools/abbey-check.mjs.
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAbbey} from '../src/abbey.js';
import {LAWS} from '../src/content.js';

const hall=createAbbey(), scene=new T.Scene();
scene.add(hall.root);
const geometries=new Set(),materials=new Set();
let bytes=0;
const named = label => hall.root.getObjectByName(label);

function inspect(label) {
  let draws=0,triangles=0,lights=0;
  hall.root.updateMatrixWorld(true);
  hall.root.traverseVisible(o=>{
    assert(o.matrixWorld.elements.every(Number.isFinite),'Invalid transform for '+o.name);
    if(o.isLight) {
      assert(Number.isFinite(o.intensity));
      lights++;
    }
    if(!o.geometry) return;
    const g=o.geometry;
    assert(o.material);
    draws++;
    triangles+=Math.min(g.drawRange.count,g.index.count)/3;
    materials.add(o.material);
    if(geometries.has(g))return;
    geometries.add(g);
    const n=g.attributes.position.count;
    assert(n>0 && g.index.count%3===0);
    assert(g.index.array.every(k=>k>=0 && k<n),'Bad face index for '+o.name);
    for(const attr of Object.values(g.attributes)) {
      assert.equal(attr.count,n,'Bad attribute size for '+o.name);
      assert(attr.array.every(Number.isFinite),'Invalid vertex data for '+o.name);
      bytes+=attr.array.byteLength;
    }
    bytes+=g.index.array.byteLength;
  });
  assert.equal(lights,2);
  assert(triangles<110000,'Excessive triangle count for '+label);
  assert(draws<120,'Excessive draw calls for '+label);
  if(label) console.log(label,draws+' mesh draws, '+triangles+' triangles');
}


// Probe several camera orbits through the torso, head and gap between
// fighters. Physical props and solid walls must be behind all these points.
function clearance(label){
  const opaque=[];
  hall.root.updateMatrixWorld(true);
  hall.root.traverseVisible(o=>{
    if(o.isMesh&&!o.material.transparent&&!o.material.isShaderMaterial)opaque.push(o);
  });
  const probes=[[-1.21,.13,1.92],[0,0,1.56],[1.33,-.12,2.21]];
  const ray=new T.Raycaster();
  for(const x of [-.76,0,.76]){
    const origin=new T.Vector3(x,2.53,6.03);
    for(const [u,z,h] of probes)for(const y of [.23,h*.58,h]){
      const end=new T.Vector3(u,y,z);
      ray.far=origin.distanceTo(end)-.08;
      ray.set(origin,end.sub(origin).normalize());
      const hit=ray.intersectObjects(opaque,false)[0];
      assert(!hit,'Occluded '+label+' at '+u+', '+y+' by '+hit?.object.name);
    }
  }
}

let lit=0;
for(let zone=0;zone<3;zone++) {
  for(const progress of [0,.5,1]) {
    hall.update({zone,time:11.44,progress,pulse:.33});
    inspect(progress===1?'Hall '+(zone+1):null);
    if(progress===1)clearance('Hall '+(zone+1));
    const count=named('Toll counter').geometry.drawRange.count;
    assert(count>lit);
    lit=count;
  }
}
for(const {id} of LAWS)for(let zone=0;zone<3;zone++) {
  hall.update({law:id,zone,time:12.5});
  inspect(null);
  const sky=hall.root.getObjectByName(['The Drowned Cloister','The Thorn Ossuary','The Furnace Belfry'][zone]).getObjectByName('Crypt sky');
  const u=sky.material.uniforms;
  assert.equal(u.rite.value,LAWS.findIndex(l=>l.id===id));
  for(const k of ['mainColour','horizon','rim']) assert(u[k].value.toArray().every(Number.isFinite));
}
console.log('Six laws × three floors verified.');
for(const ending of [0,1]) {
  for(let n=0;n<=65;n++) {
    hall.update({zone:2,ending,endingTime:n/10,time:6+n/10});
    inspect(n===65?'Ending '+ending:null);
  }
  assert.equal(named('The city at dawn')?.visible||false,ending===0);
  assert.equal(named('The silent crossing')?.visible||false,ending===1);
  assert.equal(named('Fissure').visible,ending===0);
  // Rewind during replay and restore the unbroken hall.
  hall.update({zone:2,ending,endingTime:0,time:17});
  assert(!named('The city at dawn')?.visible && !named('The silent crossing')?.visible);
  assert(named('Split bronze • west').rotation.z===0);
  hall.update({zone:2,ending,endingTime:0,reduced:true,time:35});
  const stable=named('Split bronze • east').rotation.z;
  hall.update({zone:2,ending,endingTime:1,reduced:true,time:70,pulse:1});
  assert.equal(named('Split bronze • east').rotation.z,stable);
}
hall.update({zone:0,time:194});
hall.update({zone:2,time:203});
assert(!named('The silent crossing').visible && !named('The city at dawn').visible);
assert(named('Fissure').visible);

const paths=['reed','thorn','forge','deep'];
const zones=[0,1,2,2],sensor=[300,4,5,0];
const skyIndex=()=>{
  const skies=[];
  hall.root.traverseVisible(o=>{if(o.name==='Tide sky'||o.name==='Crypt sky')skies.push(o)});
  assert.equal(skies.length,1,'More than one hall visible');
  return skies[0].material.uniforms;
};
const inFrame=label=>{
  let seen=false;
  hall.root.traverseVisible(o=>{if(o.name===label)seen=true});
  return seen;
};
const snapshot=()=>{
  const data=[];
  hall.root.updateMatrixWorld(true);
  hall.root.traverseVisible(o=>{
    const uniforms=o.material?.uniforms;
    const params=uniforms&&Object.entries(uniforms).filter(([k])=>k!=='grain').map(([k,v])=>[k,v.value]);
    data.push([o.name,o.matrixWorld.elements,params,o.intensity,o.material?.opacity,o.geometry?.drawRange.count]);
  });
  return JSON.stringify(data);
};
for(const [i,path] of paths.entries()){
  const state={memory:path,zone:zones[i],progress:1,gauge:sensor[i]-1,gaugeMax:sensor[i],fury:path==='deep'};
  for(const {id} of LAWS) {
    hall.update({...state,law:id,time:12.5});
    inspect(id==='tide'?'Memory '+path:null);
    const u=skyIndex();
    assert.equal(u.sceneKind.value,i+1);
    assert.equal(u.zone.value,zones[i]);
    assert.equal(u.rite.value,LAWS.findIndex(l=>l.id===id));
    assert.equal(u.rising.value,0);
    assert(!inFrame('A bridge of lights')&&!inFrame('The silent crossing')&&!inFrame('The city at dawn'));
  }
  clearance(path);
  // The full frame in reduced motion is deterministic, including all
  // transforms, intensity, luminous materials and shader input values.
  hall.update({...state,reduced:true,time:3.8,pulse:1});
  const quiet=snapshot();
  hall.update({...state,reduced:true,time:47.3,pulse:.41});
  assert(snapshot()===quiet,'Unexpected animation for reduced motion in '+path);
  hall.update({...state,time:7.75});
  const live=snapshot();
  hall.update({...state,time:8.75});
  assert(snapshot()!==live,'Missing animation in '+path);
  hall.update({zone:state.zone});
  assert.equal(skyIndex().sceneKind.value,0,'Reusing a zone must not leave memory art in the main game');
}
for(const gaugeMax of [300,500]){
  hall.update({memory:'reed',gauge:.7*gaugeMax,gaugeMax});
  assert.equal(named('Incoming tide').material.uniforms.level.value,.7);
  hall.update({memory:'reed',gauge:0,gaugeMax});
  assert(!inFrame('Incoming tide'));
}
for(let gauge=0;gauge<=4;gauge++){
  hall.update({memory:'thorn',gauge,gaugeMax:4});
  const active=[1,2,3].filter(i=>inFrame('Remembrance bud '+i));
  assert.equal(active.length,Math.min(gauge,3));
  hall.update({memory:'forge',gauge,gaugeMax:5});
  assert.equal(named('Heat rings').material.uniforms.level.value,gauge/4);
  assert.equal(inFrame('Heat rings'),gauge!==0);
}
for(const fury of [false,true,false]){
  hall.update({memory:'deep',fury,time:12.1});
  assert.equal(inFrame('Double toll'),fury);
  assert(!inFrame('Two thousand and forty-eight names'));
}
for(const ending of [0,1]) {
  hall.update({zone:2,memory:'deep',ending,endingTime:6.5});
  assert(!inFrame('A bridge of lights')&&!inFrame('The silent crossing')&&!inFrame('The city at dawn'));
}
for(let n=0;n<=65;n++) {
  hall.update({zone:2,memory:'deep',fury:true,ending:2,endingTime:n/10,time:8+n/10});
  inspect(n===65?'Ending 2':null);
  assert(!inFrame('Double toll')&&!inFrame('The silent crossing')&&!inFrame('The city at dawn'));
  assert.equal(inFrame('The waiting sister'),n>=25);
}
assert.equal(skyIndex().rising.value,1);
assert.equal(named('Two thousand and forty-eight names').geometry.attributes.position.count,2048*4);
for(let i=1;i<=10;i++){
  const label='Bridge stone '+i;
  assert(inFrame(label));
  assert(named(label).position.y>0);
}
// Direct entry through a save, skipping, replay and leaving the hall.
hall.update({zone:2,ending:2,endingTime:0,reduced:true,time:0});
const still=snapshot();
hall.update({memory:'deep',ending:2,endingTime:5,reduced:true,time:13,pulse:1});
assert(snapshot()===still,'Reduced-motion ending changed while idle');
hall.update({memory:'deep',ending:2,endingTime:0,time:20});
assert(!inFrame('A bridge of lights')&&!inFrame('Two thousand and forty-eight names'));
assert.equal(skyIndex().rising.value,0);
hall.update({zone:2,ending:1,endingTime:6.5,time:31});
assert(inFrame('The silent crossing')&&!inFrame('A bridge of lights'));
hall.update({zone:2,ending:0,endingTime:6.5,time:37});
assert(inFrame('The city at dawn')&&!inFrame('The silent crossing')&&!inFrame('A bridge of lights'));
console.log('Four memories × six laws, gauges, transitions and reduced motion verified.');

assert(bytes<24*1048576,'Abbey geometry exceeded the regression budget');
const memory=bytes;
for(let i=0;i<120;i++){
  hall.update({zone:i%3,memory:i%7<4?paths[i%7]:'',time:i*.01});
  assert.equal(skyIndex().sceneKind.value,i%7<4?1+i%7:0);
  inspect(null);
}
assert.equal(bytes,memory,'New geometry on recycled visits');
const freed=new Set(), resources=[...geometries,...materials];
resources.forEach(obj=>obj.addEventListener('dispose',()=>freed.add(obj)));
hall.dispose();
assert.equal(scene.children.length,0);
assert.equal(hall.root.children.length,0);
assert.equal(freed.size,resources.length);
console.log('Lifetime OK, '+(memory/1048576).toFixed(2)+' MiB geometry after visiting all variants.');



