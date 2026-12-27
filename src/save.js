import {SAVE,LEGACY,VERSION,HZ,WAVE,emptyProfile,isRunning,totalHP,marks,LEADS} from './game.js'
import {BY_ID,ENEMIES,LAWS,OATHS,UPGRADES} from './content.js'

import {validLights,newRites,basicLights,WINDOWS} from './lights.js'
import {newTales,PATHS,NAMES,isMemory,hallCount,isFinal,pathOpen} from './memories.js'
const modes=['enter','fight','clear','loot','fall','dead','ending','won','rescued']
const check=v=>{if(!v)throw Error('Invalid KNELL save')}
const num=(n,max=Number.MAX_SAFE_INTEGER,min=0)=>Number.isSafeInteger(n)&&n>=min&&n<=max
const bool=x=>typeof x==='boolean'
const has=(set,key)=>typeof key==='string'&&Object.hasOwn(set,key)
const sequence=(xs,max,valid)=>Array.isArray(xs)&&xs.length<=max&&xs.every(valid)
const relic=id=>has(BY_ID,id),monster=id=>has(ENEMIES,id),law=id=>LAWS.some(l=>id===l.id)
const unique=xs=>new Set(xs).size===xs.length

function migrate(p){
 if(p.version!==1)return
 // Only the additive fields have defaults. Keep the law, RNG cursor, in-flight
 // windup, loot choices and the original elapsed clock intact.
 p.version=VERSION;p.tales=newTales();p.guide='';p.kit=[]
 for(const rec of [p.last,p.run])if(rec){
  rec.path='';rec.guide='';rec.score.perfect=0
 }
 if(p.run){
  p.run.gauge=0;p.run.precise=false;p.run.foe.reply=false
 }
}
const isGuide=(p,id)=>id===''||(NAMES.includes(id)&&p.tales[id].wins>0)
function record(r,p){
 check((r.path===''||PATHS.includes(r.path))&&isGuide(p,r.guide))
 if(r.path)check(pathOpen(p,r.path)&&p.tales[r.path].attempts>0)
 if(r.mode==='rescued')check(isMemory(r)&&p.tales[r.path].wins)
 if(['won','ending'].includes(r.mode))check(!isMemory(r))
 check(modes.includes(r.mode)&&law(r.law)&&num(r.depth,8)&&num(r.ticks,10000000))
 check(sequence(r.items,8,relic)&&unique(r.items)&&sequence(r.foes,9,monster))
 check(r.score&&['kills','swings','guards','manual','damage','flasks','recovered'].every(k=>num(r.score[k])))
 check(r.score.kills<=hallCount(r)&&r.score.manual<=r.score.guards&&num(r.score.perfect,r.score.manual))
 if(r.mode==='won')check(r.path==='deep'?r.ending===2:num(r.ending,1))
 r.oath??='bell'
 check(has(OATHS,r.oath))
}
// Saves may have been imported from outside the browser. Check every value
// used by the UI as well as counters that can affect the simulation clock.
export function parseSave(str){
 check(typeof str==='string'&&str.length<=262144)
 const p=JSON.parse(str)
 check(p&&typeof p==='object');migrate(p)
 check(p&&p.version===VERSION&&num(p.seed,4294967295,1)&&num(p.bank)&&num(p.runs)&&num(p.wins,p.runs))
 check(num(p.best,9)&&num(p.bestDepth,9)&&num(p.depth,Math.min(8,p.bestDepth))&&num(p.savedAt)&&bool(p.paused))
 check(sequence(p.collection,18,relic)&&unique(p.collection)&&sequence(p.seen,7,monster)&&unique(p.seen))
 check(sequence(p.endings,3,x=>num(x,2))&&unique(p.endings))
 check(p.ups&&UPGRADES.every(u=>num(p.ups[u.id],u.max)))
 check(law(p.lastLaw)||p.lastLaw==='')
 if(p.grave!==null)check(p.grave&&num(p.grave.index,8)&&num(p.grave.value))
 check(p.tales&&PATHS.every(id=>{
  const m=p.tales[id]
  return m&&num(m.attempts,p.runs)&&num(m.wins,m.attempts)&&num(m.depth,9)&&num(m.fastest,10000000)&&
   num(m.precise)&&(!m.wins||m.depth>0)&&(m.grave===null||(m.grave&&num(m.grave.index,id==='deep'?0:2)&&num(m.grave.value)))
 }))
 if(p.lights===undefined)p.lights=basicLights(p)
 check(validLights(p.lights)&&basicLights(p).every(k=>p.lights.includes(k))&&WINDOWS.every(w=>!p.lights.includes(w.key)||p.tales[w.path].wins))
 check(isGuide(p,p.guide)&&sequence(p.kit,3,id=>relic(id)&&p.collection.includes(id))&&unique(p.kit)&&[0,3].includes(p.kit.length))
 if(p.last!==null){check(p.last&&['won','dead','rescued'].includes(p.last.mode));record(p.last,p)}
 p.oath??='bell'
 check(has(OATHS,p.oath))
 const s=p.settings
 check(s&&['en','ru'].includes(s.lang)&&[1,2,3].includes(s.speed)&&bool(s.sound)&&bool(s.auto)&&bool(s.reduced))
 check(num(s.music,100)&&num(s.sfx,100)&&['auto','high','low'].includes(s.quality))
 const r=p.run
 if(r===null)return p
 if(r&&r.rites===undefined){r.rites=newRites();r.lit=[]}
 check(r&&r.rites&&num(r.rites.buds,3)&&num(r.rites.burns,100000)&&num(r.rites.surges,100000))
 check(validLights(r.lit)&&r.lit.every(k=>p.lights.includes(k)&&WINDOWS.some(w=>w.key===k&&w.path===r.path)))
 check(r&&r.foe&&r.depth===p.depth&&p.runs>0);record(r,p)
 check(r.oath===p.oath&&r.law===p.lastLaw&&num(r.index,hallCount(r)-1)&&r.items.length===(r.path==='deep'?3:r.index)&&r.foes.length===r.index+1)
 check(num(r.gauge,({reed:WAVE-1,thorn:3,forge:4})[r.path]||0)&&bool(r.precise)&&bool(r.foe.reply))
 if(r.path==='deep')check(r.items.every(id=>p.kit.includes(id))&&r.foe.kind==='echo')
 else check(r.foe.kind!=='echo'&&!r.foe.reply)
 check(num(r.seed,4294967295,1)&&num(r.hp,totalHP(p,r))&&num(r.charge,marks(r)))
 check(num(r.flasks,6)&&bool(r.spent)&&num(r.autoPick,2))
 check(['t','purse','echoes','guard','ward','flaskCD','dodgeCD','age','swingCount','contact','retrieved'].every(k=>num(r[k],10000000)))
 check(num(r.swing,128,1)&&['','attack','heavy'].includes(r.move)&&['','dodge','parry'].includes(r.intent))
 check(r.manual===undefined||bool(r.manual))
 check(sequence(r.offers,3,o=>o&&relic(o.id)&&monster(o.foe)&&!r.items.includes(o.id)))
 if(r.mode==='loot')check(r.offers.length===3&&!isFinal(r))
 if(['clear','loot','ending','won','rescued'].includes(r.mode))check(num(r.reward)&&num(r.rest))
 if(['ending','won','rescued'].includes(r.mode))check(isFinal(r))
 if(['fall','dead'].includes(r.mode))check(r.fallen&&num(r.fallen.lost)&&num(r.fallen.kept))
 const e=r.foe
 check(monster(e.kind)&&e.kind===r.foes.at(-1)&&num(e.phase,1)&&(!e.phase||ENEMIES[e.kind].fury))
 check(num(e.max,100000,1)&&num(e.hp,e.max)&&num(e.attacks,100000)&&num(e.pattern,100000,-1))
 check(Number.isFinite(e.base)&&e.base>0&&e.base<=500&&has(LEADS,e.move)&&num(e.in,500))
 return p
}
export function loadState(){
 const first=emptyProfile()
 if(typeof location!=='undefined'){
  const lang=location.hash.slice(1)
  first.settings.lang=['ru','en'].includes(lang)?lang:
   (globalThis.navigator?.language?.startsWith('ru')||location.protocol==='file:'?'ru':'en')
 }
 first.settings.reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false
 try{
  const str=localStorage.getItem(SAVE)
  if(str)return {profile:parseSave(str)}
  const old=localStorage.getItem(LEGACY)
  if(old)return {profile:parseSave(old),upgraded:true}
 }catch{
  try{let old=localStorage.getItem(SAVE);if(old)localStorage.setItem(SAVE+'.unreadable',old)}catch{}
  return {profile:first,warn:true}
 }
 return {profile:first}
}
export function saveState(p,now=Date.now()){
 p.savedAt=now
 try{localStorage.setItem(SAVE,JSON.stringify(p));return true}catch{return false}
}
// A full run is finite. Cap elapsed real time so a changed system clock is harmless.
export function catchUp(game,now=Date.now()){
 const p=game.p,r=game.r
 if(!p.savedAt||!isRunning(r)||p.paused||!game.auto)return null
 const seconds=Math.min(3600,Math.max(0,(now-p.savedAt)/1000))
 const from=r.score.kills,before=r.ticks,earned=r.echoes
 game.advance(Math.floor(seconds*HZ*p.settings.speed),true)
 p.savedAt=now
 return seconds>=8&&r.ticks>before?{wins:r.score.kills-from,echoes:r.echoes-earned,seconds:Math.round(seconds)}:null
}

