import * as T from 'three';
import { limestone, masonry, enamel, kilnGlass } from './abbey/masons.js';
import { dais } from './abbey/dais.js';
import { cloister, sideGlass } from './abbey/cloister.js';
import { weather, haloes } from './abbey/air.js';
import { deeps } from './abbey/deeps.js';
import { foundry } from './abbey/foundry.js';
import { orchard } from './abbey/orchard.js';
import { wharf } from './abbey/wharf.js';
import { visions } from './abbey/waterlight.js';
import { votives, drowned, sepulchre, furnace } from './abbey/relics.js';

// The law visible at the altar also colours the light and weather in the halls.
const laws = Object.fromEntries([
 ['tide',0xb6f8ef,0xff892e],['glass',0xbdd5ff,0x8badff],
 ['eclipse',0xe87787,0xfd5b43],['rush',0x83e1ff,0x81ccff],
 ['debt',0xffd176,0xffc34d],['vigil',0xff8750,0xff7225]
].map(([id,sky,lamp],index)=>[id,{index,sky:new T.Color(sky),lamp:new T.Color(lamp)}]));
// Three consecutive chapels of a drowned cathedral, all authored in metres.
// Shared masonry is immutable. Each wing builds on first visit, then sleeps.
export function createAbbey() {
  const root = new T.Group();
  root.name = 'Basilica of the Ninth Toll';
  const grain = limestone();
  const light = { shrine:{value:new T.Color()},radiance:{value:1} };
  const quiet = {value:0};
  const mat = {
    stone: masonry(grain,light),
    brass: masonry(grain,light,0x5d4937,25,.68),
    light: enamel(false),
    glass: kilnGlass(grain,quiet),
    enamel: enamel()
  };
  const scenes = new Map();
  const lamps = [];
  let current=null, lastEnding=null, choiceAt=0;
  const sun = new T.Color(0xffdc82), shade = new T.Color(0x78fff3), ember = new T.Color(0xff8744);
  const dial = dais(root,mat);
  const arcade=new T.Group(), candles=new T.Group();
  root.add(arcade,candles);
  cloister(arcade,mat);
  const fixed = votives(candles,mat);
  for (const side of [-1,1]) {
    const lamp = new T.PointLight(0xff892e,3.4,3.44,2);
    lamp.position.set(2.6*side,1.56,-1.86);
    lamps.push(lamp);
    root.add(lamp);
  }
  function make(zone,vision) {
    const hall = new T.Group(), lights = vision ? [] : [...fixed];
    hall.name = vision?.name ?? ['The Drowned Cloister','The Thorn Ossuary','The Furnace Belfry'][zone];
    if(!vision || vision.id!==4) sideGlass(hall,mat,zone);
    const animate = vision ? [wharf,orchard,foundry,deeps][vision.id-1](hall,mat,lights) : [drowned,sepulchre,furnace][zone](hall,mat,lights);
    const sky = weather(hall,grain,zone,vision), fire = haloes(hall,lights,zone,vision);
    root.add(hall);
    return {hall,sky,fire,animate};
  }
  // The same zone may be revisited with or without a memory. Keep just
  // one set active, and build its geometry only on the first visit.
  function update({time=0,zone=0,progress=0,pulse=0,reduced=false,ending=null,endingTime,law='tide',memory='',
                   gauge=0,gaugeMax=0,fury=false}={}) {
    const t = reduced ? 0 : time;
    const flash = reduced ? 0 : pulse;
    if(!memory&&ending===2)memory='deep';
    const vision=Object.hasOwn(visions,memory)?visions[memory]:null;
    if(vision)zone=vision.zone;
    const key=vision?memory:zone;
    if(!scenes.has(key))scenes.set(key,make(zone,vision));
    const env=scenes.get(key);
    if(current!==env){
      if(current)current.hall.visible=false;
      current=env;
      env.hall.visible=true;
      arcade.visible=memory!=='deep';
      candles.visible=!vision;
      lastEnding=null;
    }
    const finale=vision?(memory==='deep'&&ending===2?2:null):zone===2?ending:null;
    const rite=finale==null?(laws[law]||laws.tide):laws.tide;
    if (finale!==lastEnding) {lastEnding=finale; choiceAt=time;}
    const elapsed = reduced ? 6.5 : (endingTime ?? (time-choiceAt));
    const u = Math.max(0,Math.min(1,(elapsed-.28)/(finale===0 ? 3.62 : finale===2 ? 4.91 : 2.78)));
    const eased = u*u*(3-2*u);
    const dawn=finale===0 ? eased : 0, freed=finale===1 ? eased : 0, rising=finale===2?eased:0;
    quiet.value = freed;
    if(vision)light.shrine.value.setHex(vision.light).lerp(sun,rising);
    else if(zone===2) light.shrine.value.copy(ember).lerp(sun,dawn).lerp(shade,freed);
    else light.shrine.value.setHex(zone===0?0x6ecfd6:0xd77ac5);
    if(rite.index) light.shrine.value.lerp(rite.sky,vision ? .18:.42);
    light.radiance.value = .91 + .06*Math.sin(.87*t)+.43*flash;
    dial(zone,progress,t,flash);
    env.sky(t,flash,dawn,freed,rite,rising);
    env.fire(t,flash,dawn,freed,rite);
    if(vision)env.animate?.(t,flash,finale===2?elapsed:0,progress,gauge,gaugeMax,fury&&finale==null,reduced);
    else env.animate?.(t,flash,dawn,freed);
    lamps.forEach((l,i) => {
      if(vision)l.color.setHex(vision.lamp).lerp(rite.lamp,rite.index ? .18:0).lerp(sun,rising);
      else l.color.copy(rite.lamp);
      l.intensity = 3.07 + .42*progress + .19*Math.sin(t*5.3+i) + .16*Math.sin(t*8.4+i*4) + .56*flash;
    });
  }
  function dispose() {
    const materials = new Set(Object.values(mat)), geometries=new Set();
    root.traverse(o=>{
      if(o.geometry) geometries.add(o.geometry);
      if (o.material) materials.add(o.material);
    });
    materials.forEach(m=>m.dispose());
    geometries.forEach(g=>g.dispose());
    grain.dispose();
    root.clear();
    root.removeFromParent();
    scenes.clear();current=null;lamps.length=0;
  }
  update();
  return {root,update,dispose};
}

