import {kindle,newRites} from './lights.js'
import {STORIES,NAMES,newTales,pathOpen,graveFor,defaultKit,isFinal,isMemory} from './memories.js'
import {LAWS,ENEMIES,RELICS,BY_ID,UPGRADES,OATHS} from './content.js'

// All simulation, including resuming while away, advances on the same 50 Hz clock.
export const HZ=50, CHOICE=8*HZ, INTRO=83, CLEAR=98, FALL=117
// Write to a fresh slot. Never overwrite an original 1.0 save during upgrade.
export const VERSION=2, SAVE='knell.ninth-toll.v2', LEGACY='knell.ninth-toll.v1'
export const PERFECT=13, WAVE=6*HZ
// A sole meets the stone at 46% and 91% of the world-space approach.
export const approach=(t,foe=false)=>{
 const p=clamp(foe?(t-.055)/.945:t*1.07,0,1)
 return p<.125?4*p*p/.875:p>.875?1-4*(1-p)**2/.875:(p-.0625)/.875
}
export const dodgeFirst=r=>r.foe.move==='v'||(r.path==='thorn'&&r.gauge>0&&r.dodgeCD<=Math.max(0,r.foe.in-9))
const HP=[91,129,265,191,249,437,300,367,635]
const POWER=[13,15,19,21,23,27,29,31,36]
const ROOMS=['husk','cantor','warden']
const BOSSES=['hart','abbess','bell']
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
export const zoneOf=r=>r.path?STORIES[r.path].zone:Math.floor(r.index/3)
export const bossOf=r=>r.path==='deep'||r.index%3===2
export const bag=(r,k)=>r.items.includes(k)
export const totalHP=(p,r)=>120+p.ups.body*12-(r.oath==='cinder'?32:0)+(bag(r,'heart')?36:0)
export const marks=r=>bag(r,'chime')?4:6
export const windowTicks=r=>27+(r.oath==='frost'?5:0)+(bag(r,'wax')?9:0)
export const cost=(p,id)=>[5,10,18,29,45][p.ups[id]]
export const baseAttack=(p,r)=>(10+p.ups.steel)*(r.oath==='cinder'?1.27:r.oath==='frost'?.88:1)*(bag(r,'fang')?1.25:1)*(r.law==='glass'?1.35:1)*(bag(r,'crown')?1.4:1)
export const swordTime=r=>Math.round(64/(r.law==='rush'?1.3:1)/(bag(r,'thread')?1.24:1))
export const flaskHeal=(p,r)=>Math.round((42+6*p.ups.grace+(bag(r,'vessel')?12:0))*(r.law==='eclipse'?.5:1))
export const DURATIONS={s:34,h:46,v:42}
export const LEADS={s:61,h:83,v:72}
export const isRunning=r=>r&&['enter','fight','clear','loot','fall'].includes(r.mode)
export const emptyProfile=(seed=Date.now()>>>0)=>({
 version:VERSION, seed:seed||1, bank:0, runs:0, wins:0, best:0, bestDepth:0, depth:0,oath:'bell',
 tales:newTales(),guide:'',kit:[],lights:[],
 ups:{body:0,steel:0,grace:0},grave:null,lastLaw:'',seen:[],collection:[],endings:[],last:null,
 settings:{lang:'ru',auto:true,sound:true,music:50,sfx:75,speed:1,reduced:false,quality:'auto'},
 run:null,paused:false,savedAt:0
})
function roll(r){
 let x=r.seed|0
 x^=x<<13;x^=x>>>17;x^=x<<5
 r.seed=x>>>0||7
 return r.seed/4294967296
}
const draw=(r,pool)=>pool[Math.floor(roll(r)*pool.length)]
const note=(list,id)=>{if(!list.includes(id))list.push(id)}
const silent=()=>{}

export class Game{
 constructor(profile=emptyProfile(),emit=silent){ this.p=profile;this.emit=emit }
 get r(){return this.p.run}
 get auto(){return this.p.settings.auto}
 law(){
  if(!this.p.runs)return LAWS[0]
  const cp={seed:this.p.seed}
  return draw(cp,LAWS.filter(l=>l.id!==this.p.lastLaw))
 }
 vow(oath){
  if(this.r||!this.p.runs||!Object.hasOwn(OATHS,oath))return false
  this.p.oath=oath;this.emit('vow',{oath});return true
 }
 buy(id){
  const p=this.p,u=UPGRADES.find(u=>u.id===id)
  if(!u||p.run||p.ups[id]>=u.max||p.bank<cost(p,id))return false
  p.bank-=cost(p,id);p.ups[id]++
  this.emit('upgrade',{id})
  return true
 }
 summon(id){
  const p=this.p
  if(p.run||!(id===''||(NAMES.includes(id)&&p.tales[id].wins)))return false
  p.guide=id;this.emit('summon',{id});return true
 }
 loadout(){
  return this.p.kit.length===3?this.p.kit:defaultKit(this.p)
 }
 equip(ids){
  const p=this.p
  if(p.run||!pathOpen(p,'deep')||!Array.isArray(ids)||ids.length!==3||new Set(ids).size!==3||
   !ids.every(id=>p.collection.includes(id)))return false
  p.kit=[...ids];this.emit('take',{});return true
 }
 start(path=''){
  const p=this.p
  if(p.run||!pathOpen(p,path))return false
  const tale=STORIES[path],deep=path==='deep'
  const items=deep?[...this.loadout()]:[]
  if(deep)p.kit=[...items]
  if(tale)p.tales[path].attempts++
  const law=this.law().id
  roll(p);roll(p)
  p.paused=false;p.runs++;p.lastLaw=law
  const r=p.run={
   path,guide:p.guide,lit:[],rites:newRites(),precise:false,gauge:0,law,seed:p.seed,depth:p.depth,oath:p.oath||'bell',index:0,ticks:0,t:0,mode:'enter',items,hp:0,charge:0,
   flasks:(law==='vigil'?0:2)+(items.includes('vessel')?2:0),purse:0,echoes:0,guard:0,ward:0,flaskCD:0,dodgeCD:0,spent:false,
   foes:[],offers:[],score:{kills:0,swings:0,guards:0,manual:0,perfect:0,damage:0,flasks:0,recovered:0},
   fallen:null,autoPick:0
  }
  r.hp=totalHP(p,r)
  this.enter(tale?tale.first:p.runs===1?'husk':draw(r,ROOMS))
  return true
 }
 mode(to){this.r.mode=to;this.r.t=0;this.emit('mode',{mode:to})}
 enter(kind){
  const p=this.p,r=this.r
  const e=ENEMIES[kind],k=r.index,tale=STORIES[r.path]
  const max=Math.round((tale?.hp||HP)[k]*e.armor*(1+.30*r.depth)*(r.law==='debt'?1.2:1))
  r.foes.push(kind)
  r.foe={kind,hp:max,max,reply:false,base:(tale?.power||POWER)[k]*e.power*(1+.23*r.depth),phase:0,attacks:0,pattern:0,move:e.moves[0],in:111}
  r.precise=false;r.gauge=r.path==='thorn'?1:0
  r.guard=0;r.flaskCD=0;r.dodgeCD=0;r.intent='';r.swing=34;r.move='';r.age=0;r.stagger=0;r.swingCount=0;r.contact=0
  r.ward=(r.guide==='reed'?12:0)+(bag(r,'shell')?16:0)+(r.oath==='frost'?22+4*r.depth:0)
  r.charge=r.law==='debt'?marks(r):Math.min(marks(r),r.charge+(bag(r,'key')?2:0))
  r.offers=[]
  r.retrieved=0
  // The echo in the basilica survives a detour into a different memory.
  const grave=graveFor(p,r.path)
  if(grave&&grave.index===k){
   r.retrieved=grave.value;r.score.recovered+=grave.value
   p.bank+=grave.value
   if(tale)p.tales[r.path].grave=null
   else p.grave=null
  }
  if(bag(r,'key'))r.hp=Math.min(totalHP(p,r),r.hp+14)
  note(p.seen,kind)
  this.mode('enter')
 }
 advance(n,offline=false){
  if(!(n>0)||!this.r||this.p.paused)return
  if(offline&&!this.auto)return
  const original=this.emit
  if(offline)this.emit=silent
  try{for(let i=0;i<n&&isRunning(this.r);i++){
    if(this.r.mode==='loot'&&!this.auto)break
    this.tick()
  }}finally{this.emit=original}
 }
 tick(){
  const r=this.r
  r.t++;r.ticks++
  switch(r.mode){
   case 'enter':
    for(const foe of [false,true]){
     const fly=foe&&['abbess','cantor'].includes(r.foe.kind)
     const u=approach(r.t/INTRO,foe),prev=approach((r.t-1)/INTRO,foe)
     if(fly?prev<.32&&u>=.32:(prev<.46&&u>=.46)||(prev<.91&&u>=.91))
      this.emit('step',{foe,fly,heavy:foe&&(bossOf(r)||r.foe.kind==='warden')})
    }
    if(r.t>=INTRO)this.mode('fight')
    break
   case 'fight':this.duel();break
   case 'clear':if(r.t>=CLEAR){
     if(isFinal(r))this.mode(isMemory(r)?'rescued':'ending')
     else this.offer()
    }break
   case 'loot':if(this.auto&&r.t>=CHOICE)this.choose(r.autoPick);break
   case 'fall':if(r.t>=FALL)this.mode('dead');break
  }
 }
 attackPower(){
  const r=this.r
  return baseAttack(this.p,r)*(bag(r,'wrath')&&r.hp<totalHP(this.p,r)/2?1.65:1)
 }
 heal(amount,source){
  const r=this.r,value=Math.min(amount,totalHP(this.p,r)-r.hp)
  if(value>0){r.hp+=value;this.emit('heal',{value,source})}
 }
 charge(n){this.r.charge=Math.min(marks(this.r),this.r.charge+n)}
 useFlask(automatic=false){
  const r=this.r
  if(!r||r.mode!=='fight'||this.p.paused||!r.flasks||r.flaskCD>0||r.hp>=totalHP(this.p,r))return false
  r.flasks--;r.flaskCD=90;r.score.flasks++
  this.heal(flaskHeal(this.p,r),'flask')
  this.emit('flask',{automatic});return true
 }
 defend(type,automatic=false){
  const r=this.r
  if(!r||r.mode!=='fight'||this.p.paused||r.intent||r.guard>0||!['parry','dodge'].includes(type))return false
  if(type==='dodge'&&r.dodgeCD>0)return false
  if(type==='dodge')r.dodgeCD=120
  const early=r.foe.in>windowTicks(r),wrong=type==='parry'&&r.foe.move==='v'
  r.guard=45
  if(early||wrong){
   this.emit('miss',{reason:early?'early':'veil',type})
   return false
  }
  r.intent=type;r.manual=!automatic;r.precise=!automatic&&r.foe.in<=PERFECT
  this.emit('ready',{type,automatic,precise:r.precise});return true
 }
 duel(){
  const p=this.p,r=this.r,e=r.foe
  r.age++
  for(const k of ['guard','flaskCD','dodgeCD','stagger'])if(r[k]>0)r[k]--
  if(this.auto&&r.hp<=Math.ceil(totalHP(p,r)*.37))this.useFlask(true)
  if(--r.swing===0){
   const thunder=r.charge>=marks(r)
   r.move=thunder?'heavy':'attack'
   this.emit('swing',{thunder})
   r.swing=swordTime(r);r.contact=thunder?21:14
  }
  if(r.contact>0&&--r.contact===0){
   const thunder=r.move==='heavy'
   r.score.swings++;r.swingCount++
   const critical=bag(r,'shard')&&r.swingCount%4===0
   const heat=r.path==='forge'?1+.10*r.gauge:1
   const value=Math.round(this.attackPower()*(thunder?(bag(r,'blade')?5:2.5):1)*(critical?3:1)*heat)
    +(thunder&&r.guide==='forge'?18:0)
   if(thunder&&r.guide==='forge')this.emit('guide',{id:r.guide})
   if(thunder){r.charge=0;this.heal(5+(r.law==='eclipse'?9:0)+(bag(r,'mercy')?10:0),'thunder')}
   else this.charge(1)
   if(r.law==='tide'&&r.swingCount%3===0)this.heal(4,'tide')
   if(bag(r,'ember'))this.heal(2,'ember')
   this.hit(value,thunder?'thunder':critical?'critical':'blade')
   if(r.mode!=='fight')return
   if(r.path==='forge'){
    if(thunder){if(r.gauge>=2)this.emit('ritual',{id:'cool'});r.gauge=0}
    else if(++r.gauge===5)this.hazard(18)
    if(r.mode!=='fight')return
   }
  }
  e.in--
  if(e.in===LEADS[e.move])this.emit('warn',{move:e.move})
  if(e.in===windowTicks(r))this.emit('window',{move:e.move})
  if(e.in===Math.round(DURATIONS[e.move]*.52))this.emit('strike',{move:e.move})
  // Autopilot covers a predictable part of the pattern. A human may pre-empt it.
  if(this.auto&&e.in===9&&e.attacks%3===0)this.defend(dodgeFirst(r)?'dodge':'parry',true)
  if(e.in<=0)this.impact()
  if(r.mode==='fight'&&r.path==='reed'&&++r.gauge===WAVE)this.hazard(18)
 }
 hazard(amount){
  this.r.gauge=0
  if(this.r.path==='reed')this.r.rites.surges++
  if(this.r.path==='forge')this.r.rites.burns++
  this.emit('ritual',{id:this.r.path})
  this.hurt(amount,'hazard')
 }
 hurt(damage,move){
  const p=this.p,r=this.r
  const absorbed=Math.min(r.ward,damage),value=damage-absorbed
  r.ward-=absorbed;r.hp=Math.max(0,r.hp-value)
  this.emit('wound',{value,absorbed,move})
  if(!r.hp){
   if(bag(r,'ash')&&!r.spent){r.spent=true;this.heal(Math.ceil(totalHP(p,r)*.45),'ash');this.emit('rebirth',{})}
   else{this.die();return}
  }
  if(value&&bag(r,'thorns'))this.hit(16,'thorns')
 }
 impact(){
  const r=this.r,e=r.foe,foe=ENEMIES[e.kind]
  const avoid=r.intent
  e.attacks++
  if(avoid){
   r.score.guards++
   if(r.manual)r.score.manual++
   if(r.precise)r.score.perfect++
   this.emit('guard',{type:avoid,manual:r.manual,precise:r.precise})
   if(bag(r,'wax'))this.heal(8,'wax')
   this.charge((avoid==='parry'?2:bag(r,'spur')?3:1)+(r.precise?1:0))
   let counter=avoid==='parry'?Math.round(this.attackPower()*(bag(r,'spur')?3:1)):0
   if(r.path==='reed'){r.gauge=0;counter+=12;this.emit('ritual',{id:'drain'})}
   if(avoid==='dodge'&&r.guide==='thorn'){
    this.heal(7,'guide');counter+=12;this.emit('guide',{id:'thorn'})
   }
   if(avoid==='dodge'&&r.path==='thorn'){
    const buds=r.gauge;r.gauge=0;r.rites.buds=Math.max(r.rites.buds,buds)
    if(buds){this.heal(8*buds,'garden');this.emit('ritual',{id:'bloom',buds})}
   }
   if(counter)this.hit(counter,avoid==='parry'?'parry':'counter')
   if(r.mode!=='fight')return
  }else{
   const damage=Math.round(e.base*(e.move==='h'?1.52:e.move==='v'?1.23:1)*(e.phase?1.1:1)*
    (r.law==='tide'?1.15:r.law==='glass'?1.35:1)*(bag(r,'crown')?1.4:1)*(bag(r,'wall')?.8:1))
   this.hurt(damage,e.move)
   if(r.mode!=='fight')return
  }
  if(r.path==='thorn'&&avoid!=='dodge'&&++r.gauge===4){
   this.hazard(24)
   if(r.mode!=='fight')return
  }
  r.intent='';r.manual=false;r.precise=false
  // A reflected blow is a second, fully telegraphed action. A dodge never
  // forces an impossible second dodge while that button is cooling down.
  if(e.kind==='echo'&&e.phase&&!e.reply){
   e.reply=true;e.move=avoid==='parry'?'v':'s';e.in=84
   this.emit('reply',{move:e.move});return
  }
  e.reply=false
  const moves=e.phase?foe.fury:foe.moves
  e.move=moves[++e.pattern%moves.length]
  e.in=Math.max(LEADS[e.move]+12,Math.round(HZ*foe.speed*(e.phase?.85:1)*(r.law==='rush'?.8:1)*(e.move==='h'?1.08:1)))
  if(avoid==='parry')e.in+=12
  // A veil after the short reflected blow must still allow the full dodge window.
  if(e.move==='v'&&r.path==='deep')e.in=Math.max(e.in,r.dodgeCD+windowTicks(r))
 }
 hit(value,kind){
  const r=this.r,e=r.foe
  r.score.damage+=Math.min(e.hp,value);e.hp=Math.max(0,e.hp-value)
  this.emit('hit',{value,kind})
  if(!e.hp){this.clear();return}
  if(!e.phase&&bossOf(r)&&e.hp<=e.max*.5){
   e.phase=1;e.pattern=-1
   this.emit('fury',{kind:e.kind})
  }
 }
 clear(){
  const p=this.p,r=this.r,boss=bossOf(r),reward=(r.path==='deep'?9:boss?6:2)*(1+r.depth)*(bag(r,'crown')?2:1)
  r.score.kills++
  if(!r.path)p.best=Math.max(p.best,r.index+1)
  r.purse+=reward;r.echoes+=reward;r.reward=reward
  const hp=r.hp
  if(!isFinal(r)){
   this.heal((boss?32:10)+(r.law==='vigil'?23:0),'rest')
   if(boss)r.flasks++
  }else{
   p.bank+=r.purse;r.purse=0
   if(r.path){
    const book=p.tales[r.path]
    book.wins++;book.depth=Math.max(book.depth,r.depth+1)
    const elapsed=r.ticks+CLEAR // Match the time printed on the result screen.
    book.fastest=book.fastest?Math.min(book.fastest,elapsed):elapsed
    book.precise=Math.max(book.precise,r.score.perfect)
    if(isMemory(r)&&book.wins===1)p.guide=r.path
    kindle(p,r)
   }else{
    p.wins++;p.bestDepth=Math.max(p.bestDepth,r.depth+1)
   }
  }
  r.rest=r.hp-hp
  this.mode('clear')
 }
 offer(){
  const r=this.r
  const pool=RELICS.filter(k=>!bag(r,k.id))
  const next=r.index+1,boss=next%3===2
  const monsters=ROOMS.slice()
  r.offers=Array.from({length:3},()=>{
   const relic=pool.splice(Math.floor(roll(r)*pool.length),1)[0]
   const foe=boss?(STORIES[r.path]?.foe||BOSSES[Math.floor(next/3)]):monsters.splice(Math.floor(roll(r)*monsters.length),1)[0]
   return {id:relic.id,foe}
  })
  const need=r.hp/totalHP(this.p,r)<.55
  const weight=({id})=>{
   let v=BY_ID[id].score
   if(r.path==='forge'&&['chime','blade','spur'].includes(id))v+=22
   if(r.path==='thorn'&&['spur','wax'].includes(id))v+=20
   if(r.path==='reed'&&['shell','wax','wall'].includes(id))v+=12
   if(r.oath==='frost'&&['wall','shell','heart','wax','thorns'].includes(id))v+=21
   if(r.oath==='cinder'&&['fang','thread','shard','blade','crown'].includes(id))v+=21
   if(need&&['heart','vessel','ash'].includes(id))v+=24
   if(id==='vessel'&&r.law==='eclipse')v-=23
   if(id==='crown'&&need)v-=32
   if((id==='chime'&&(bag(r,'blade')||bag(r,'mercy')||r.law==='eclipse'))||
     (id==='blade'&&(bag(r,'chime')||r.law==='debt')))v+=25
   return v
  }
  r.autoPick=r.offers.reduce((best,o,i)=>weight(o)>weight(r.offers[best])?i:best,0)
  this.mode('loot')
 }
 choose(idx){
  const p=this.p,r=this.r
  if(!r||r.mode!=='loot'||!r.offers[idx]||p.paused)return false
  const {id,foe}=r.offers[idx]
  r.items.push(id);note(p.collection,id)
  if(id==='heart')r.hp+=36
  if(id==='vessel')r.flasks+=2
  r.charge=Math.min(r.charge,marks(r))
  r.index++
  this.emit('take',{id})
  this.enter(foe)
  return true
 }
 die(){
  const p=this.p,r=this.r,kept=Math.floor(r.purse/2),lost=r.purse-kept
  const grave=lost?{index:r.index,value:lost}:null
  p.bank+=kept
  if(r.path)p.tales[r.path].grave=grave
  else p.grave=grave
  r.fallen={kept,lost};r.purse=0
  this.mode('fall')
 }
 end(id){
  const r=this.r
  if(!r||r.mode!=='ending'||!(r.path==='deep'?[2]:[0,1]).includes(id)||this.p.paused)return false
  r.ending=id;note(this.p.endings,id)
  this.mode('won');return true
 }
 returnHome(){
  const p=this.p,r=this.r
  if(!r||!['dead','won','rescued'].includes(r.mode))return false
  p.last={path:r.path,guide:r.guide,mode:r.mode,items:r.items,law:r.law,oath:r.oath,foes:r.foes,score:r.score,ticks:r.ticks,ending:r.ending,depth:r.depth}
  p.run=null;p.paused=false;this.emit('mode',{mode:'home'})
  return true
 }
}

