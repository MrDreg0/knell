import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {Game,emptyProfile,HZ,SAVE,LEGACY,VERSION,PERFECT,INTRO,WAVE,FALL,marks,totalHP,windowTicks,isRunning} from '../src/game.js'
import {LAWS,ENDINGS,OATHS} from '../src/content.js'
import {basicLights,lightMask,WINDOWS} from '../src/lights.js'
import {STORIES,PATHS,NAMES,pathOpen,namesOf,defaultKit,hallCount} from '../src/memories.js'
import {parseSave,loadState,saveState,catchUp} from '../src/save.js'
const text=n=>readFileSync('tests/fixtures/'+n,'utf8')
const again=p=>parseSave(JSON.stringify(p))
const veteran=()=>parseSave(text('v1-return.json'))
const ready=path=>{
 const p=veteran()
 if(path==='deep')for(const name of NAMES){
  Object.assign(p.tales[name],{wins:1,attempts:1,depth:1,fastest:4230});p.runs++
 }
 p.lights=basicLights(p)
 return p
}
function fight(path='reed',p=ready(path)){
 p.settings.auto=false
 const g=new Game(p)
 assert.ok(g.start(path));g.advance(INTRO)
 return g
}
function play(g,precision=true,verify=false){
 const r=g.r
 let ticks=0,prev=''
 while(isRunning(r)&&ticks++<180000){
  if(verify&&(r.mode!==prev||ticks%71===0)){
   assert.deepEqual(again(g.p),JSON.parse(JSON.stringify(g.p)))
   prev=r.mode
  }
  if(r.mode==='loot'){assert.ok(g.choose(r.autoPick));continue}
  if(r.mode==='fight'&&r.foe.in===(precision?PERFECT:windowTicks(r)-1)){
   const dodge=r.foe.move==='v'||r.path==='thorn'&&r.gauge>=2&&!r.dodgeCD
   if(r.foe.move==='v'&&r.path==='deep')assert.ok(!r.dodgeCD,'unreachable dodge')
   g.defend(dodge?'dodge':'parry')
  }
  if(r.mode==='fight'&&r.hp<totalHP(g.p,r)*.4)g.useFlask()
  g.advance(1)
 }
 assert.ok(ticks<180000)
 return r.mode
}

test('all original 1.0 saves migrate additively, preserving the in-flight RNG, timer, poses, choices and endings',()=>{
 const files=readdirSync('tests/fixtures').filter(n=>/^v1-.*\.json$/.test(n))
 assert.equal(files.length,8)
 for(const name of files){
  const raw=text(name),old=JSON.parse(raw),p=parseSave(raw)
  assert.equal(old.version,1);assert.equal(p.version,VERSION)
  assert.deepEqual(again(p),p)
  for(const k of ['last','run'])if(old[k]){
   assert.equal(p[k].path,'');assert.equal(p[k].score.perfect,0)
   for(const [field,v] of Object.entries(old[k])){
    if(['foe','score'].includes(field))for(const [n,x] of Object.entries(v))assert.deepEqual(p[k][field][n],x)
    else assert.deepEqual(p[k][field],v)
   }
  }
  for(const field of Object.keys(old))if(!['version','last','run'].includes(field))assert.deepEqual(p[field],old[field])
  if(old.run&&isRunning(old.run)){
   p.paused=false
   const g=new Game(p)
   assert.ok(['rescued','dead','ending'].includes(play(g,true,true)))
  }
 }
})
test('storage prefers v2, leaves v1 exactly intact and quarantines an unreadable v2 payload',()=>{
 const raw=text('v1-browser.json'),store=new Map([[LEGACY,raw]])
 const old=globalThis.localStorage
 try{
  globalThis.localStorage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)}
  const next=loadState();assert.ok(next.upgraded)
  next.profile.settings.lang='en'
  assert.ok(saveState(next.profile,1337));assert.equal(store.get(LEGACY),raw)
  assert.deepEqual(loadState().profile,next.profile)
  store.set(SAVE,'not JSON')
  assert.ok(loadState().warn);assert.equal(store.get(SAVE+'.unreadable'),'not JSON')
  assert.equal(store.get(LEGACY),raw)
 }finally{if(old===undefined)delete globalThis.localStorage;else globalThis.localStorage=old}
})
test('bilingual stories, hall labels, gates, unspoiled ending and original nine halls',()=>{
 for(const key of PATHS){
  const s=STORIES[key]
  for(const str of [s.title,s.name,s.hook,s.rule,s.hint,...s.story,...(key==='deep'?[]:[s.trade,s.epithet,s.gift])]){
   assert.match(str.ru,/[а-яё]/i);assert.match(str.en,/[A-Za-z]/);assert.doesNotMatch(str.en,/[а-яё]/i)
  }
  assert.equal(s.hp.length,hallCount({path:key}));assert.equal(s.hp.length,s.power.length)
 }
 assert.equal(ENDINGS.length,3)
 const g=new Game(emptyProfile(3700))
 for(const name of [...PATHS,'bad','__proto__'])assert.ok(!g.start(name))
 assert.ok(g.start());assert.equal(hallCount(g.r),9);g.die();g.advance(FALL);g.returnHome()
 for(const key of NAMES)assert.ok(pathOpen(g.p,key))
 assert.ok(!g.start('deep'));assert.ok(!g.summon('reed'));assert.ok(!g.equip(['wall','blade','spur']))
})
test('a full three-memory arc unlocks a single reflected duel, a persistent loadout and the third ending',()=>{
 const p=veteran(),g=new Game(p)
 p.settings.auto=false
 const initial=p.bank,classicWins=p.wins,best=p.bestDepth
 for(const [i,k] of NAMES.entries()){
  assert.ok(!g.start('deep'));assert.equal(namesOf(p).length,i)
  assert.ok(g.start(k));assert.ok(!g.summon(''))
  assert.equal(play(g,true,true),'rescued')
  assert.equal(p.guide,k);assert.equal(p.tales[k].wins,1)
  assert.equal(p.tales[k].fastest,g.r.ticks);assert.equal(p.tales[k].precise,g.r.score.perfect)
  assert.equal(g.r.foe.kind,STORIES[k].foe);assert.ok(!g.end(0))
  assert.ok(g.returnHome());assert.equal(again(p).last.path,k)
 }
 assert.ok(p.bank>=initial+30);assert.equal(p.wins,classicWins);assert.equal(p.bestDepth,best)
 assert.ok(pathOpen(p,'deep'))
 const kit=defaultKit(p);assert.equal(kit.length,3)
 for(const k of [[],kit.slice(0,2),[...kit,'blade'],[kit[0],kit[0],kit[2]],['__proto__',...kit.slice(1)]])assert.ok(!g.equip(k))
 assert.ok(g.equip(kit));assert.ok(g.summon('thorn'));assert.ok(g.start('deep'))
 assert.deepEqual(g.r.items,kit);assert.ok(!g.equip(kit));assert.equal(g.r.guide,'thorn')
 assert.equal(play(g,true,true),'ending');assert.ok(!g.end(0));assert.ok(!g.end(1));assert.ok(g.end(2))
 assert.equal(again(p).run.ending,2)
 assert.ok(g.returnHome());assert.deepEqual(again(p).endings,[0,2]);assert.deepEqual(again(p).kit,kit)
 assert.ok(g.start());assert.equal(g.r.guide,'thorn');assert.deepEqual(g.r.items,[])
 assert.equal(play(g,true,true),'ending');assert.ok(!g.end(2));assert.ok(g.end(1))
 assert.deepEqual(again(p).endings,[0,2,1])
})
test('dead memories and the basilica each keep their own lost echoes',()=>{
 const p=veteran();p.grave={value:12,index:2}
 const g=fight('reed',p)
 while(g.r.mode!=='loot')g.advance(1)
 g.choose(0);g.die();g.advance(FALL);g.returnHome()
 assert.deepEqual(p.tales.reed.grave,{value:1,index:1})
 assert.ok(g.start('thorn'));g.die();g.advance(FALL);g.returnHome()
 assert.deepEqual(p.grave,{value:12,index:2})
 assert.ok(g.start('reed'));while(g.r.mode!=='loot')g.advance(1)
 const before=p.bank;g.choose(0)
 assert.equal(p.bank,before+1);assert.equal(g.r.retrieved,1)
 assert.equal(p.tales.reed.grave,null);assert.deepEqual(p.grave,{value:12,index:2});again(p)
})
test('perfect timing gives an extra mark only for hand defense. Autoplay can be preempted',()=>{
 for(const [timing,auto,manual,expected,perfect] of [[PERFECT+1,false,true,2,0],[PERFECT,false,true,3,1],[12,true,true,3,1],[12,true,false,2,0]]){
  const g=fight('reed'),r=g.r
  r.charge=0;r.swing=50;r.foe.in=timing;g.p.settings.auto=auto
  if(manual)assert.ok(g.defend('parry'))
  g.advance(timing)
  assert.equal(r.score.guards,1);assert.equal(r.score.manual,+manual)
  assert.equal(r.score.perfect,perfect);assert.equal(r.charge,expected)
 }
})
test('the jetty wave is absorbed by ward, broken by a parry and stopped on pause',()=>{
 const g=fight(),r=g.r
 r.gauge=WAVE-1;r.ward=12;const hp=r.hp
 g.p.paused=true;g.advance(1);assert.equal(r.gauge,WAVE-1)
 g.p.paused=false;g.advance(1);assert.equal(r.hp,hp-6);assert.equal(r.ward,0);assert.equal(r.gauge,0)
 r.gauge=WAVE-1;r.foe.in=1;assert.ok(g.defend('dodge'));g.advance(1)
 assert.equal(r.hp,hp-6);assert.equal(r.foe.hp,r.foe.max-12);assert.equal(r.gauge,1)
})
test('the garden is a real tradeoff between parry and harvesting. Matvey adds his own heal and counter',()=>{
 for(const dodge of [true,false]){
  const p=ready('deep');p.guide='thorn'
  const g=fight('thorn',p),r=g.r
  r.hp-=50;r.ward=0;r.foe.in=1;r.gauge=3
  const hp=r.hp;assert.ok(g.defend(dodge?'dodge':'parry'));g.advance(1)
  assert.equal(r.hp,hp+(dodge?31:-24));assert.equal(r.gauge,0)
  if(dodge)assert.equal(r.foe.hp,r.foe.max-12)
 }
})
test('the fifth foundry hit burns, thunder cools, Ruta strengthens thunder, Mira grants ward',()=>{
 const p=ready('deep');p.oath='bell';p.guide='reed'
 const g=fight('forge',p),r=g.r
 assert.equal(r.ward,12)
 r.gauge=4;r.ward=0;r.contact=1;r.move='attack'
 const hp=r.hp;g.advance(1);assert.equal(r.hp,hp-18);assert.equal(r.gauge,0)
 const damage=[]
 for(const guide of ['','forge']){
  const q=ready('deep');q.guide=guide
  const a=fight('forge',q),b=a.r
  b.gauge=4;b.charge=marks(b);b.move='heavy';b.contact=1;a.advance(1)
  assert.equal(b.charge,0);assert.equal(b.gauge,0);damage.push(b.score.damage)
 }
 assert.equal(damage[1]-damage[0],18)
})
test('the echo replies exactly once per base swing, with dodge after parry and slash after dodge',()=>{
 for(const [choice,answer] of [['parry','v'],['dodge','s']]){
  const g=fight('deep'),r=g.r,e=r.foe
  e.phase=1;e.hp=Math.floor(e.max*.43);e.in=1
  assert.ok(g.defend(choice));g.advance(1);assert.equal(e.move,answer)
  assert.ok(e.reply);assert.equal(e.in,84);again(g.p)
  g.advance(e.in);assert.ok(!e.reply);assert.equal(e.attacks,2)
 }
})
test('background progress is deterministic, preserves death or rescue, and never chooses an ending',()=>{
 const results=new Set()
 for(const key of PATHS){
  for(let i=1;i<=14;i++){
   const p=ready(key)
   p.seed=(i*123457)>>>0;p.savedAt=1000;p.settings.auto=true
   if(i%2)p.ups={body:5,steel:5,grace:4}
   const real=new Game(p);real.start(key);const away=new Game(again(p))
   real.advance(3600*HZ)
   const report=catchUp(away,1000+3600*1000)
   results.add(real.r.mode)
   assert.ok(report);assert.equal(report.wins,real.r.score.kills)
   assert.deepEqual(again(away.p).run,again(p).run);assert.ok(!isRunning(away.r))
   assert.equal(catchUp(away,1e9),null)
  }
 }
 assert.deepEqual([...results].sort(),['dead','ending','rescued'])
 const g=fight('reed');g.p.savedAt=1000;assert.equal(catchUp(g,500000),null)
 g.p.settings.auto=true;g.p.paused=true;assert.equal(catchUp(g,500000),null)
})
test('all six laws, three oaths and four routes are winnable with active play',()=>{
 for(const path of PATHS)for(const law of LAWS)for(const oath of Object.keys(OATHS)){
  const p=ready(path);p.oath=oath;p.settings.auto=false;p.guide=path==='deep'?'forge':''
  const g=new Game(p);g.law=()=>law;g.start(path)
  assert.equal(play(g),path==='deep'?'ending':'rescued',[path,law.id,oath].join(' '))
 }
})
test('malformed path, timer, guide, kit and reply data cannot be restored',()=>{
 const a=fight('deep'),b=fight('reed')
 for(const [g,changes] of [[a,[p=>p.kit.pop(),p=>p.run.foe.kind='husk',p=>p.run.items[0]='missing',p=>p.tales.forge.wins=0,p=>p.run.path='__proto__',p=>p.run.score.perfect=9,p=>p.run.foe.reply='yes']],
 [b,[p=>p.run.gauge=WAVE,p=>p.run.guide='forge',p=>p.run.foe.reply=true,p=>p.run.ticks=-50,p=>p.guide='toString',p=>p.tales.reed.grave={value:1,index:4}]]]){
  for(const fn of changes){const p=structuredClone(g.p);fn(p);assert.throws(()=>again(p))}
 }
})

test('ten homes can be reopened, including the solo autoplay and second-cycle goals, without altering the core ending',async()=>{
 const {bringHome}=await import('../tools/lightkeeper.mjs')
 const {p,report}=bringHome()
 assert.equal(p.lights.length,10)
 assert.deepEqual(new Set(p.lights),new Set(WINDOWS.map(w=>w.key)))
 assert.equal(lightMask(p),1023)
 assert.equal(report.find(r=>r.new.includes('trust')).style,'idle')
 assert.equal(report.find(r=>r.new.includes('crossing')).cycle,1)
 assert.equal(report.find(r=>r.new.includes('ear')).route,'forge')
 assert.equal(report.find(r=>r.route==='deep').total<10,true)
 assert.deepEqual(again(p).lights,p.lights)
 const g=new Game(p)
 g.start('reed');play(g);assert.deepEqual(g.r.lit,[]);assert.equal(again(p).lights.length,10)
 p.lights[2]=p.lights[1];assert.throws(()=>again(p))
})
