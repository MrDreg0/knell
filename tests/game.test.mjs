import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,emptyProfile,HZ,LEADS,DURATIONS,marks,totalHP,windowTicks,isRunning,INTRO,CHOICE,FALL,flaskHeal} from '../src/game.js'
import {LAWS,ENEMIES,RELICS,UPGRADES,OATHS} from '../src/content.js'
import {parseSave,catchUp} from '../src/save.js'
const clone=p=>parseSave(JSON.stringify(p))
function build(seed=119,auto=true){
 const p=emptyProfile(seed),g=new Game(p)
 p.settings.auto=auto
 g.start()
 return g
}
function step(g){
 const r=g.r
 if(r.mode==='loot')g.choose(r.autoPick)
 if(r.mode==='fight'&&r.foe.in===windowTicks(r)-2)g.defend(r.foe.move==='v'?'dodge':'parry')
 g.advance(1)
}
function advanceUntil(g,predicate,player=step){
 for(let i=0;i<120000&&!predicate(g.r);i++)player(g)
 assert.ok(predicate(g.r),'expected state not reached')
}
test('all eight models have a playable move schedule and bilingual labels',()=>{
 assert.equal(Object.keys(ENEMIES).length,7)
 for(const [id,e] of Object.entries(ENEMIES)){
  assert.ok(e.moves?.length)
  assert.ok(e.name.en&&e.name.ru&&e.lore.en&&e.lore.ru)
  for(const m of e.moves+(e.fury||''))assert.ok(LEADS[m]>DURATIONS[m],id+' '+m)
 }
 assert.equal(new Set(RELICS.map(x=>x.id)).size,18)
 for(const item of [...LAWS,...RELICS,...UPGRADES,...Object.values(OATHS)]){
  assert.ok(item.name.ru&&item.name.en&&item.desc.ru&&item.desc.en)
 }
})
test('each law preview is accurate and consecutive descents always differ',()=>{
 const p=emptyProfile(723),g=new Game(p),seen=new Set()
 for(let i=0;i<150;i++){
  const next=g.law().id
  assert.notEqual(next,p.lastLaw)
  assert.ok(g.start());assert.equal(g.r.law,next);seen.add(next)
  assert.equal(g.start(),false)
  g.die();g.advance(FALL);assert.ok(g.returnHome())
 }
 assert.equal(seen.size,6)
})
test('correct window parries or dodges, a rushed parry locks, veil cannot be parried',()=>{
 const g=build(72,false);g.advance(INTRO)
 assert.equal(g.defend('parry'),false)
 assert.ok(g.r.guard>0)
 g.advance(111-windowTicks(g.r))
 assert.equal(g.defend('parry'),true)
 assert.equal(g.defend('parry'),false)
 g.advance(windowTicks(g.r));assert.equal(g.r.hp,120);assert.equal(g.r.score.manual,1)
 const r=g.r
 g.advance(50);r.foe.move='v';r.foe.in=3
 assert.equal(g.defend('parry'),false);g.advance(3)
 assert.ok(r.hp<120)
 r.guard=0;r.foe.move='v';r.foe.in=3
 assert.ok(g.defend('dodge'));const before=r.hp
 g.advance(3);assert.equal(r.hp,before);assert.ok(r.dodgeCD>0)
})
test('flask charges, cooldown and cap are consistent',()=>{
 const g=build(6,false);g.advance(INTRO)
 assert.equal(g.useFlask(),false)
 g.r.hp=1
 assert.ok(g.useFlask());assert.equal(g.r.hp,1+flaskHeal(g.p,g.r))
 assert.equal(g.useFlask(),false)
 g.advance(92);assert.ok(g.useFlask())
 assert.equal(g.r.flasks,0)
})
test('manual choice waits, a reward applies only once and enemy matches the preview',()=>{
 const g=build(185,false)
 advanceUntil(g,r=>r.mode==='loot')
 const initial=JSON.stringify(g.r)
 g.advance(50000);assert.equal(JSON.stringify(g.r),initial)
 const offer=g.r.offers[1]
 assert.ok(g.choose(1));assert.equal(g.choose(1),false)
 assert.equal(g.r.items[0],offer.id);assert.equal(g.r.foe.kind,offer.foe)
 assert.deepEqual(g.p.collection,[offer.id])
})
test('pause, offline and manual do not grant free resources or duplicate auto-picks',()=>{
 const g=build(),p=g.p;p.savedAt=10000;p.paused=true
 assert.equal(catchUp(g,250000),null);assert.equal(g.r.ticks,0)
 p.paused=false;p.settings.auto=false
 assert.equal(catchUp(g,250000),null);assert.equal(g.r.ticks,0)
 p.settings.auto=true;p.settings.speed=2
 const other=new Game(clone(p));other.advance(180*HZ*2)
 const summary=catchUp(g,190000)
 assert.equal(summary.wins,g.r.score.kills);assert.deepEqual(g.r,other.r)
 const stamp=JSON.stringify(g.r);catchUp(g,190000);assert.equal(JSON.stringify(g.r),stamp)
 assert.ok(['ending','dead'].includes(g.r.mode))
})
test('a drop can be recovered once only, and is correctly replaced after a second death',()=>{
 const g=build()
 advanceUntil(g,r=>r.index===2)
 assert.equal(g.r.purse,4)
 g.die();assert.deepEqual(g.p.grave,{index:2,value:2});assert.equal(g.p.bank,2)
 g.advance(FALL);g.returnHome();g.start()
 advanceUntil(g,r=>r.index===2)
 assert.equal(g.p.grave,null);assert.equal(g.p.bank,4);assert.equal(g.r.retrieved,2)
 const current=clone(g.p)
 new Game(current).advance(80);assert.equal(current.bank,4)
 g.die();g.advance(FALL);g.returnHome();g.start();g.die()
 assert.equal(g.p.grave,null)
})
test('vows unlock after the first attempt and skills obey costs and caps',()=>{
 const p=emptyProfile(715),g=new Game(p)
 assert.equal(g.vow('cinder'),false)
 g.start();assert.equal(g.vow('frost'),false);assert.equal(g.buy('body'),false)
 g.die();g.advance(FALL);g.returnHome()
 assert.equal(g.buy('body'),false);assert.equal(g.vow('unknown'),false)
 assert.ok(g.vow('frost'));g.start();assert.equal(g.r.ward,22);assert.equal(windowTicks(g.r),32)
 g.die();g.advance(FALL);g.returnHome()
 assert.ok(g.vow('cinder'));g.start();assert.equal(g.r.hp,88);assert.ok(g.attackPower()>10)
 g.die();g.advance(FALL);g.returnHome();p.bank=500
 for(const u of UPGRADES){
  for(let n=0;n<u.max;n++)assert.ok(g.buy(u.id))
  assert.equal(g.buy(u.id),false)
 }
 assert.equal(p.bank,500-107*2-62)
})
test('every law, oath and ending winnable by legitimate defense with no permanent levels',()=>{
 for(const {id} of LAWS)for(const oath of Object.keys(OATHS))for(const ending of [0,1]){
  const p=emptyProfile(93512),g=new Game(p),keepers=new Set()
  p.settings.auto=false;p.oath=oath
  g.law=()=>LAWS.find(l=>l.id===id)
  g.emit=(k,d)=>{if(k==='fury')keepers.add(d.kind)}
  g.start()
  advanceUntil(g,r=>!isRunning(r))
  assert.equal(g.r.mode,'ending',id+' '+oath)
  assert.equal(g.r.items.length,8);assert.equal(new Set(g.r.items).size,8)
  assert.deepEqual([...keepers],['hart','abbess','bell'])
  assert.equal(g.r.score.kills,9)
  const bank=p.bank;g.advance(1e6);assert.equal(p.bank,bank)
  assert.equal(g.end(2),false);assert.equal(g.end(ending),true);assert.equal(g.end(ending),false)
  assert.deepEqual(p.endings,[ending]);assert.equal(p.bestDepth,1)
  assert.ok(g.returnHome());assert.equal(g.returnHome(),false)
  assert.equal(clone(p).last.ending,ending)
 }
})
test('on each tick resources stay bounded, reloads preserve identical outcomes',()=>{
 for(let i=0;i<70;i++){
  const g=build(30017*i+91)
  const a=new Game(clone(g.p))
  while(isRunning(g.r)){
   g.advance(37);a.advance(37)
   const r=g.r
   assert.ok(Number.isFinite(r.foe.in)&&r.foe.in>=0&&r.hp>=0&&r.hp<=totalHP(g.p,r))
   assert.ok(r.charge>=0&&r.charge<=marks(r))
   assert.ok(r.foe.hp>=0&&r.foe.hp<=r.foe.max)
   if(r.ticks%7===0)a.p=clone(a.p)
  }
  assert.deepEqual(g.p,a.p)
 }
})
test('invalid imports are rejected before displayed values enter the UI',()=>{
 const p=build().p;const changes=[
  v=>v.settings.sfx=-10,v=>v.bank='invalid',v=>v.run.foe.move='bad',v=>v.ups.body='1',
  v=>v.grave={index:10,value:0},v=>v.run.score.guards=null,v=>v.run.charge=30,
  v=>v.settings.lang='unknown',v=>v.run.foe.kind='nonexistent',v=>v.run.oath=23,
  v=>v.run.items.push('missing'),v=>v.run.offers=[{}],v=>v.run.mode='undefined'
 ]
 for(const mutate of changes){const v=structuredClone(p);mutate(v);assert.throws(()=>parseSave(JSON.stringify(v)))}
 assert.deepEqual(clone(p),p)
})


test('all 162 combinations of cycle, law and vow can be cleared with skilled defense',()=>{
 let cases=0
 for(const law of LAWS)for(const oath of Object.keys(OATHS))for(let depth=0;depth<=8;depth++){
  const p=emptyProfile(21966+depth*715911)
  p.settings.auto=false
  p.ups={body:5,steel:5,grace:4}
  p.depth=p.bestDepth=depth;p.oath=oath
  const g=new Game(p)
  g.law=()=>law
  g.start()
  const r=g.r
  // Press in the valid window as soon as the appropriate action is available.
  while(isRunning(r)&&r.ticks<100000){
   if(r.mode==='loot')g.choose(r.autoPick)
   if(r.mode==='fight'&&r.foe.in<=windowTicks(r)-2&&!r.guard&&!r.intent)
    g.defend(r.foe.move==='v'?'dodge':'parry')
   g.advance(1)
  }
  assert.equal(r.mode,'ending',[depth+1,law.id,oath].join(' / '))
  assert.equal(r.score.kills,9)
  assert.equal(clone(p).bank,p.bank)
  assert.ok(p.bank>=(depth+1)*30)
  cases++
 }
 assert.equal(cases,162)
})

test('pause and import do not spend an additional flask or resurrect twice',()=>{
 const g=build(228,false)
 g.advance(INTRO)
 const r=g.r
 r.items=['ash'];r.index=1;r.foes.push(r.foe.kind)
 r.hp=1;r.foe.in=1
 g.advance(1)
 assert.equal(r.mode,'fight');assert.ok(r.spent)
 assert.equal(r.hp,Math.ceil(totalHP(g.p,r)*.45))
 g.p.paused=true
 const other=new Game(clone(g.p))
 assert.equal(other.useFlask(),false)
 other.p.paused=false
 other.r.hp=1;other.r.foe.in=1
 other.advance(1)
 assert.equal(other.r.mode,'fall')
 assert.equal(other.r.score.flasks,0)
})

