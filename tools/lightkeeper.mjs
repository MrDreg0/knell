// Reproducible QA profiles earned entirely through the Game API, including
// all ten houses. None of these files are bundled with the game.
import {Game,HZ,PERFECT,windowTicks,isRunning,totalHP} from '../src/game.js'
import {WINDOWS} from '../src/lights.js'
import {PATHS} from '../src/memories.js'
import {parseSave} from '../src/save.js'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const root='output/playwright/lanterns/'
mkdirSync(root,{recursive:true})
export function bringHome(emit=()=>{}){
 const p=parseSave(readFileSync('tests/fixtures/v1-return.json','utf8'))
 const g=new Game(p),report=[]
 emit('original',p)
 for(const [route,style,cycle,guest] of [
  ['reed','active',0,''],['thorn','garden',0,'reed'],['forge','active',0,'thorn'],
  ['deep','active',0,'forge'],['thorn','active',1,'reed'],['reed','idle',0,'reed']]){
  p.depth=cycle
  assert.ok(g.summon(guest))
  let tries=0
  do{
   if(tries++>=12)throw Error('Unfinished '+route+' '+style)
   for(const id of ['body','steel','grace'])if(p.bank>=5)g.buy(id)
   p.settings.auto=style==='idle'
   assert.ok(g.start(route))
   const r=g.r
   let entry=-1,loot=-1,done=false
   while(isRunning(r)){
    if(r.mode==='enter'&&entry!==r.index){entry=r.index;emit(route+'-enter-'+entry,p)}
    if(r.mode==='fight'&&r.age===0)emit(route+'-fight-'+r.index,p)
    if(r.mode==='fight'&&r.foe.phase&&!done){emit(route+'-fury',p);done=true}
    if(r.mode==='loot'&&loot!==r.index){loot=r.index;emit(route+'-loot-'+loot,p)}
    if(style!=='idle'){
     if(r.mode==='loot')g.choose(r.autoPick)
     if(r.mode==='fight'&&r.foe.in===PERFECT){
      if(style==='garden'&&r.gauge===3)g.defend('dodge')
      else g.defend(r.foe.move==='v'?'dodge':'parry')
     }
     if(r.mode==='fight'&&r.hp<totalHP(p,r)*.51)g.useFlask()
    }
    g.advance(1)
   }
   if(r.mode==='ending'){emit('echo-choice',p);assert.ok(g.end(2))}
   parseSave(JSON.stringify(p))
   report.push({route,style,cycle,tries,law:r.law,result:r.mode,perfect:r.score.perfect,new:r.lit.join(','),total:p.lights.length})
   emit(route+'-'+r.mode,p)
   assert.ok(g.returnHome())
   emit(route+'-return',p)
  }while(p.last.mode==='dead')
 }
 p.settings.auto=true;emit('complete',p)
 return {report,p}
}
if(import.meta.main){
 const files=new Set()
 const {report,p}=bringHome((name,p)=>{
  if(files.has(name))return
  files.add(name)
  writeFileSync(root+name+'.json',JSON.stringify(parseSave(JSON.stringify(p))))
 })
 console.table(report)
 writeFileSync(root+'runs.json',JSON.stringify(report,null,2))
 console.log('Missing',WINDOWS.filter(w=>!p.lights.includes(w.key)).map(w=>w.key))
 assert.equal(p.lights.length,10)
}

