import {Game,HZ,isRunning,marks,windowTicks,clamp} from './game.js'
import {loadState,saveState,parseSave,catchUp} from './save.js'
import {WINDOWS,lightMask} from './lights.js'
import {NAMES,PATHS,pathOpen,defaultKit} from './memories.js'
import {View} from './view.js'
import {Stage} from './stage.js'
import {Sound} from './sound.js'

const $=id=>document.getElementById(id)
const state=loadState(),g=new Game(state.profile)
const view=new View(g),sound=new Sound(g.p.settings)
let stage,acc=0,last=performance.now(),savingAt=0,dirty=false,hold=false
let hiddenAt=0,stored=true,lastMode=''
let visualTime=0,wallTime=0,untilDraw=0,redraw=true
function save(){
 if(document.hidden&&hiddenAt)return
 const ok=saveState(g.p)
 if(!ok&&stored)view.toast(view.t('Хранилище недоступно. Экспортируй спуск в настройках.','Storage unavailable. Export a save in settings.'),7000)
 stored=ok;savingAt=performance.now()
}
function refresh(){
 stage.quay=view.modal==='lights'?{mask:lightMask(g.p),index:view.house}:null
 redraw=true;stage.homeLaw=view.law.id;stage.selectedGuide=g.p.guide;view.render()
 lastMode=g.r?.mode||'home'
 sound.update(g.r,!!view.modal&&!['chart','chooseKit','lights'].includes(view.modal),['chart','chooseKit','lights'].includes(view.modal))
 dirty=false
}
function welcome(record){
 if(record)view.toast(view.t(`За время отсутствия пройдено залов — ${record.wins}  ·  +${record.echoes} эха`,`While away · ${record.wins} halls cleared · +${record.echoes} echoes`),5100)
}
function start(){
 const catchup=catchUp(g)
 stage=new Stage($('world'),g.p.settings)
 if(g.p.paused&&g.r){
  if(isRunning(g.r)&&!['fall','clear'].includes(g.r.mode))view.modal='pause'
  else g.p.paused=false
 }
 g.emit=(kind,d)=>{
  const r=g.r,t=view.t
  sound.play(kind,d,r);stage.react(kind,d,r)
  if(kind==='mode'){dirty=true;return}
  if(kind==='heal'&&d.source!=='rest'){
   const [x,y]=stage.point(-1.76,1.45)
   view.float(x,y,'+'+d.value,'healing')
  }
  if(kind==='hit'){
   const [x,y]=stage.point(1.48,1.65)
   const big=d.kind==='thunder'||d.kind==='critical'
   view.float(x,y,d.value,big?'strong':d.kind==='parry'?'blue':'')
   if(d.kind==='thunder')view.event(t('Удар грома','Thunderstrike'),'golden')
  }
  if(kind==='guard'&&d.precise)view.event(t('Точно · +1 звон','Perfect · +1 mark'),'perfect')
  if(kind==='ritual'&&['thorn','reed','forge'].includes(d.id))view.event(({thorn:t('Шипы','Thorns'),reed:t('Волна','Wave'),forge:t('Ожог','Burn')})[d.id],'hurt')
  if(kind==='reply')view.event(t('Отзвук','Echo'),'blue')
  if(kind==='guard'&&!d.precise)view.event(d.type==='dodge'?t('Уход','Dodged'):t('Парирование','Parried'),'blue')
  if(kind==='miss')view.event(d.reason==='early'?t('Рано · жди золота','Early · wait for gold'):t('Нужен уход','Dodge the veil'),'hurt')
  if(kind==='fury')view.event(t('Ярость хранителя','Keeper enraged'),'hurt')
  if(kind==='wound'){
   const [x,y]=stage.point(-1.37,1.77)
   view.float(x,y,d.value?'−'+d.value:t('Щит','Ward'),d.value?'hurt':'blue')
   if(d.value&&!g.p.settings.reduced)$('blood').animate([{opacity:.62},{opacity:0}],{duration:420})
  }
  if(kind==='rebirth')view.event(t('Перо сгорело','Feather spent'),'golden')
 }
 addEventListener('resize',()=>{stage.resize();redraw=true})
 $('world').addEventListener('webglcontextlost',e=>{
  e.preventDefault();hold=true;save()
  view.toast(view.t('Восстанавливаю изображение…','Restoring graphics…'),6000)
 })
 $('world').addEventListener('webglcontextrestored',()=>{hold=false;last=performance.now();stage.resize()})
 refresh()
 stage.draw(g.r,0,0,false,g.p.oath)
 $('loading').hidden=true
 if(state.upgraded)view.toast(view.t('Прогресс из версии 1.0 сохранён','Progress carried over from 1.0'),3800)
 if(state.warn)view.toast(view.t('Не удалось прочесть сохранение.','Could not read a save.'),4700)
 welcome(catchup);save()
 last=performance.now()
 requestAnimationFrame(frame)
}
function frame(now){
 const dt=Math.max(0,(now-last)/1000);last=now
 if(!hold&&!document.hidden){
  const playing=g.r&&isRunning(g.r)&&!g.p.paused&&(g.auto||g.r.mode!=='loot')
  const real=Math.min(dt,.2)
  const rate=g.p.settings.speed
  if(playing){
   const sim=g.auto?Math.min(10,dt):real
   acc+=sim*HZ*rate
   const steps=Math.floor(acc);acc-=steps
   if(steps>0)g.advance(steps)
  }
  if(view.film){
   stage.film+=real
   if(stage.film>6.5){view.film=false;dirty=true}
  }
  if(dirty||lastMode!==(g.r?.mode||'home')){refresh();save()}
  else if(playing)view.tick()
  // The clock and controls stay responsive even while an obscured scene sleeps.
  const live=view.film||(playing&&g.r.mode!=='loot')
  const fps=live?60:['oath','lights'].includes(view.modal)||(!view.modal&&!g.r)?30:view.modal?8:15
  wallTime+=real
  visualTime+=view.modal?0:live&&playing?Math.min(.25,real*rate):real
  untilDraw-=dt
  if(redraw||untilDraw<=.0008){
   const elapsed=Math.min(.25,wallTime)
   stage.draw(g.r,Math.min(visualTime,.25),elapsed,!!view.modal,g.p.oath,view.modal==='oath')
   if(!redraw&&live&&g.r?.mode==='fight')stage.sampleFPS(elapsed)
   untilDraw=redraw?1/fps:Math.max(0,untilDraw+1/fps)
   visualTime=wallTime=0;redraw=false
  }
  if(playing&&now-savingAt>1250)save()
 }
 requestAnimationFrame(frame)
}

function action(id){
 if(!id||hold)return
 const [cmd,arg]=id.split('.'),s=g.p.settings,t=view.t,r=g.r
 view.focusCmd=id
 if(view.modal&&['parry','flask','dodge','pick','auto','speed','end','home'].includes(cmd))return
 sound.wake()
 const active=['parry','flask','dodge'].includes(cmd)
 if(!active&&cmd!=='sound')sound.play('click')
 if(active){
  if(cmd==='flask')g.useFlask()
  else g.defend(cmd)
  view.tick();save()
  return
 }
 switch(cmd){
  case 'start':view.close(true);acc=0;g.start();break
  case 'chart':case 'more':{
   if(cmd==='more'&&!g.returnHome())return
   if(!g.p.runs||g.r)return
   const missing=NAMES.find(k=>!g.p.tales[k].wins)
   view.route=cmd==='more'&&r?.mode==='dead'?r.path:missing||'deep'
   view.open('chart');break
  }
  case 'lights':{
   if(!g.p.runs)break
   const route=view.modal==='chart'?view.route:r?.path
   let i=r?.lit?.length?WINDOWS.findIndex(w=>w.key===r.lit[0]):-1
   if(i<0)i=WINDOWS.findIndex(w=>(!route||w.path===route)&&!g.p.lights.includes(w.key))
   if(i<0)i=WINDOWS.findIndex(w=>w.path===route)
   view.house=i<0?0:i
   view.open('lights');break
  }
  case 'house':case 'prevHouse':case 'nextHouse':
   if(view.modal==='lights'){
    const value=cmd==='house'?Number(arg):(view.house+(cmd==='prevHouse'?9:1))%10
    if(Number.isInteger(value)&&WINDOWS[value])view.house=value
   }
   break
  case 'route':if(view.modal==='chart'&&PATHS.includes(arg))view.route=arg;break
  case 'guide':if(view.modal==='chart')g.summon(arg==='none'?'':arg);break
  case 'voyage':
   if(view.modal==='chart'&&pathOpen(g.p,arg)&&arg===view.route){
    view.close(true);acc=0;g.start(arg)
   }
   break
  case 'chooseKit':
   if(view.modal==='chart'&&pathOpen(g.p,'deep')){
    view.draft=[...g.loadout()];view.open('chooseKit')
   }break
  case 'slot':
   if(view.modal==='chooseKit'&&g.p.collection.includes(arg)){
    if(view.draft.includes(arg))view.draft=view.draft.filter(id=>id!==arg)
    else if(view.draft.length<3)view.draft.push(arg)
    else view.toast(t('Сначала сними одну реликвию','Remove a relic first'))
   }
   break
  case 'suggest':if(view.modal==='chooseKit')view.draft=defaultKit(g.p);break
  case 'equip':if(view.modal==='chooseKit'&&g.equip(view.draft))view.close();break
  case 'settings':case 'book':case 'altar':case 'help':case 'pack':case 'abandon':case 'depth':case 'oath':
   view.open(cmd);break
  case 'pause':if(r&&isRunning(r)&&!['fall','clear'].includes(r.mode))view.open('pause');break
  case 'close':view.close();break
  case 'resume':view.close(true);last=performance.now();break
  case 'forfeit':if(view.modal==='abandon'){view.close(true);g.die()}break
  case 'cycle':g.p.depth=clamp(Number(arg),0,Math.min(g.p.bestDepth,8));view.close();break
  case 'lang':s.lang=s.lang==='ru'?'en':'ru';break
  case 'tab':view.tab=arg;break
  case 'vow':g.vow(arg);break
  case 'buy':if(g.buy(arg))view.toast(t('Улучшение сохранено','Upgrade saved'));break
  case 'auto':s.auto=!s.auto
   if(r?.mode==='loot')r.t=0
   if(r)view.toast(s.auto?t('Автопоход включён','Autoplay on'):t('Защита и выбор вручную. Меч бьёт сам.','Defend and choose manually. The sword still swings.'))
   break
  case 'speed':s.speed=s.speed%3+1;break
  case 'pick':g.choose(Number(arg));break
  case 'end':if(g.end(Number(arg))){view.film=true;stage.film=0}break
  case 'skip':view.film=false;stage.film=6.5;break
  case 'replay':view.film=true;stage.film=0;sound.toll(.84);break
  case 'home':if(g.returnHome())view.open('altar');break
  case 'sound':s.sound=!s.sound;if(s.sound)sound.wake();sound.levels();break
  case 'reduced':s.reduced=!s.reduced;break
  case 'quality':s.quality=({auto:'high',high:'low',low:'auto'})[s.quality];stage.factor=1;stage.resize();break
  case 'expand':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>view.toast(t('Полный экран недоступен','Fullscreen unavailable')));break
  case 'backup':{
   save()
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([JSON.stringify(g.p)],{type:'application/json'}))
   link.download='knell-1.1-'+g.p.runs+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
   return
  }
  case 'restore':$('restore').click();return
  case 'import':
   if(view.modal==='confirm'&&view.pending){
    const profile=view.pending
    profile.savedAt=Date.now()
    profile.paused=['fight','enter','loot'].includes(profile.run?.mode)
    if(saveState(profile)){
     g.p=profile
     view.tab='pages';view.film=false;stage.film=6.5;view.history.length=0;view.modal=profile.paused?'pause':'';view.pending=null
     stage.settings=profile.settings;stage.reset();stage.factor=1;stage.resize()
     sound.s=profile.settings;sound.wake()
     acc=0;last=performance.now();refresh()
     view.toast(view.t('Сохранение загружено','Save imported'));return
    }
    view.toast(t('Не удалось записать сохранение','Cannot write save'))
   }
   break
 }
 refresh();save()
}
document.addEventListener('pointerdown',ev=>{
 if(!stage||ev.button!==0)return
 sound.wake()
 const b=ev.target.closest('button.action')
 if(b&&!b.disabled){ev.preventDefault();action(b.dataset.do)}
})
document.addEventListener('click',ev=>{
 if(!stage)return
 const b=ev.target.closest('button')
 if(b&&(!b.classList.contains('action')||ev.detail===0))action(b.dataset.do)
 if(ev.target===$('dialog')){
  if(view.modal==='lights'){
   const house=stage.city?.nearest(ev.clientX,ev.clientY)
   if(house!=null)action('house.'+house)
  }else action('close')
 }
})
document.addEventListener('input',ev=>{
 const f=ev.target.dataset.level
 if(!['music','sfx'].includes(f))return
 g.p.settings[f]=Number(ev.target.value)
 $('level-'+f).textContent=ev.target.value;sound.wake();sound.levels();save()
})
$('restore').addEventListener('change',async e=>{
 const file=e.target.files[0];e.target.value='';if(!file)return
 try{
  if(file.size>262144)throw Error('size')
  view.pending=parseSave(await file.text());view.open('confirm')
 }catch{view.toast(view.t('Файл сохранения не подходит','Invalid save file'))}
})
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||!stage||e.repeat)return
 if(e.code==='Tab'&&view.modal){
  const nodes=[...$('dialog').querySelectorAll('button:enabled,input')],i=nodes.indexOf(document.activeElement)
  if(e.shiftKey&&i<=0){e.preventDefault();nodes.at(-1)?.focus()}
  else if(!e.shiftKey&&i===nodes.length-1){e.preventDefault();nodes[0]?.focus()}
  return
 }
 let cmd=''
 if(view.film&&['Escape','Space','Enter'].includes(e.code))cmd='skip'
 else if(e.code==='Escape'||e.code==='KeyP')cmd=view.modal?'close':'pause'
 else if(e.code==='KeyM')cmd='sound'
 else if(view.modal==='lights'&&['ArrowRight','ArrowLeft'].includes(e.code))cmd=e.code==='ArrowRight'?'nextHouse':'prevHouse'
 else if(!view.modal){
  if(e.code==='Enter'&&!g.r&&!e.target.closest('button'))cmd='start'
  if(e.code==='KeyN'&&!g.r&&g.p.runs)cmd='chart'
  if(e.code==='KeyA')cmd='auto'
  if(e.code==='KeyX'&&g.r)cmd='speed'
  if(e.code==='KeyH'&&!view.film)cmd='help'
  if(e.code==='KeyI'&&g.r&&!view.film)cmd='pack'
  if(g.r?.mode==='loot'&&/^Digit[123]$/.test(e.code))cmd='pick.'+(Number(e.code.slice(-1))-1)
  if(g.r?.mode==='fight'){
   if(e.code==='Space'&&!(e.target.closest('button')&&e.target.matches(':focus-visible')&&!e.target.closest('.action')))cmd='parry'
   if(e.code==='ShiftLeft'||e.code==='ShiftRight')cmd='dodge'
   if(e.code==='KeyF')cmd='flask'
  }
 }
 if(cmd){e.preventDefault();action(cmd)}
})
document.addEventListener('pointermove',e=>{
 if(stage&&e.pointerType==='mouse')stage.pointer=clamp(e.clientX/innerWidth*2-1,-1,1)
})
function leave(){
 if(!stage||hiddenAt)return
 save();hiddenAt=Date.now();sound.active=false;sound.levels()
}
function back(){
 if(!stage||!hiddenAt||document.hidden)return
 hiddenAt=0;last=performance.now();acc=0;visualTime=wallTime=0
 const report=catchUp(g)
 stage.reset();refresh();save();welcome(report)
}
document.addEventListener('visibilitychange',()=>document.hidden?leave():back())
addEventListener('pagehide',leave);addEventListener('pageshow',back)
try{start()}catch(error){
 console.error(error)
 $('loading').innerHTML='<h1>KNELL</h1><p>'+view.t('Не удалось запустить 3D. Открой игру в Chrome или Safari с поддержкой WebGL 2.','3D could not start. Open in Chrome or Safari with WebGL 2 enabled.')+'</p>'
}
