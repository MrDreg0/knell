import {FLOORS,PROLOGUE,LAWS,ENEMIES,RELICS,BY_ID,UPGRADES,STORY,ENDINGS,ROMAN,OATHS} from './content.js'
import {HZ,CHOICE,INTRO,CLEAR,LEADS,WAVE,PERFECT,dodgeFirst,marks,totalHP,zoneOf,bossOf,cost,windowTicks,flaskHeal,baseAttack,swordTime} from './game.js'
import {icon,seal,crest} from './icons.js'
import {lanternLink,notes} from './lights.js'
import {chart,chartLink,chooseKit,rescue} from './atlas.js'
import {STORIES,NAMES,namesOf,hallCount,isMemory,foeLabel,pathOpen} from './memories.js'
const el=id=>document.getElementById(id)
const btn=(cmd,label,cls='',extra='')=>`<button type="button" data-do="${cmd}" class="${cls}" ${extra}>${label}</button>`
const glyph=(cmd,shape,hint,cls='')=>btn(cmd,icon(shape),'glyph-btn '+cls,`aria-label="${hint}" title="${hint}"`)
const keys=s=>`<kbd>${s}</kbd>`
const amount=(n,ico='echo')=>`<span class="amount">${icon(ico)}${n}</span>`
const duration=t=>`${Math.floor(t/3000)}:${String(Math.floor(t/50)%60).padStart(2,'0')}`
const divider=`<div class="divider" aria-hidden="true"><i></i></div>`
const press=value=>`aria-pressed="${!!value}"`
const set=(id,t)=>{const n=el(id);if(n&&n.textContent!==String(t))n.textContent=t}
const width=(id,f)=>{const n=el(id),val=(Math.max(0,Math.min(1,f))*100).toFixed(1)+'%';if(n&&n.style.width!==val)n.style.width=val}
const disable=(id,value)=>{const n=el(id);if(n)n.disabled=value}

export class View{
 constructor(game){
  this.g=game;this.modal='';this.history=[];this.root=el('ui')
  this.toastClock=0;this.hintUntil=0;this.lastEvent=0;this.popup=null
 }
 get r(){return this.g.r}
 get p(){return this.g.p}
 get s(){return this.p.settings}
 get lang(){return this.s.lang}
 get t(){return this.lang==='ru'?(a,b)=>a:(a,b)=>b}
 tr(data){return data[this.lang]}
 foe(kind=this.r.foe.kind){return this.tr(foeLabel(this.r,kind)||ENEMIES[kind].name)}
 get law(){return this.r?LAWS.find(l=>l.id===this.r.law):this.g.law()}
 auto(){
  const t=this.t
  return btn('auto',`${icon('auto')}<span>${t('Автопоход','Autoplay')}</span><i class="switch"></i>`,'auto-toggle '+(this.s.auto?'on':''),press(this.s.auto)+` title="${t('Автозащита, фляги и выбор реликвий','Auto defense, flasks and relic choices')} [A]"`)
 }
 soundButton(){
  const t=this.t
  return glyph('sound',this.s.sound?'sound':'mute',this.s.sound?t('Выключить звук','Mute'):t('Включить звук','Enable sound'))
 }
 home(){
  const t=this.t,p=this.p,law=this.law
  const left=NAMES.length-namesOf(p).length
  const invitation=!p.runs?this.tr(PROLOGUE):
   left===3?t('Под водой ещё звучат три имени.','Three names still echo beneath the water.'):
   left===2?t('В тумане дрожат ещё два огонька.','Two more lights tremble in the fog.'):
   left===1?t('Под водой остался один голос.','One voice still calls from below.'):
   !pathOpen(p,'deep')?t('Три фонаря ждут тебя в девятом зале.','Three lanterns await you in the ninth hall.'):
   p.tales.deep.wins?t('На другом берегу больше не темно.','The far shore is no longer dark.'):
   t('Из глубины отвечает твой собственный голос.','Your own voice answers from the deep.')
  const higher=p.bestDepth>0?btn('depth',t('Круг ','Cycle ')+ROMAN[p.depth]+icon('down'),'depth'):''
  return `<nav class="title-tools" aria-label="${t('Настройки','Settings')}">
   ${btn('lang',this.lang==='ru'?'EN':'RU','language',`aria-label="${t('English','Русский')}"`)}${this.soundButton()}${glyph('settings','gear',t('Настройки','Settings'))}
  </nav>
  ${p.runs?btn('oath',icon(OATHS[p.oath].icon)+this.tr(OATHS[p.oath].name),'vow-title'):btn('restore',icon('importSave')+t('Загрузить спуск','Import save'),'vow-title old-save',`title="${t('Перенести сохранение, в том числе из версии 1.0','Bring a previous save, including v1.0')}"`)}
  <main id="home" class="${p.runs?`returning `:``}${p.grave?'has-grave':''}">
   <div class="wordmark">${crest()}<h1>KNELL</h1><div class="subtitle"><i></i>${t('Десятый удар','The Tenth Toll')}<i></i></div></div>
   <p class="intro">${invitation}</p>
   <div class="title-actions">
    ${btn('start',icon('blade')+'<span>'+t('Начать спуск','Descend')+'</span>'+icon('right'),'gold start')}
    ${p.runs?chartLink(this):''}
    <div class="home-row">${this.auto()}${higher}</div>
   </div>
   <div class="home-links">${btn('altar',icon('altar')+t('Алтарь','Altar')+(p.bank?amount(p.bank):''),'plain menu-link')+btn('book',icon('book')+t('Хроника','Chronicle'),'plain menu-link')+btn('help',icon('help')+t('Правила','How to play'),'plain menu-link')}</div>
  </main>
  <aside id="law-card">${icon(law.icon)}<div><span class="eyebrow">${t('Закон спуска','Law of descent')} · ${this.tr(law.name)}</span><p>${this.tr(law.desc)}</p></div></aside>
  ${p.grave?`<div class="grave">${amount(p.grave.value)} ${t('ждёт в зале','awaits in hall')} ${ROMAN[p.grave.index]}</div>`:''}`
 }
 top(){
  const t=this.t,r=this.r,e=r.foe
  const floor=this.tr(STORIES[r.path]?.title||FLOORS[zoneOf(r)])
  const count=hallCount(r)
  const rail=Array.from({length:count},(_,i)=>`<i class="${i<r.index?'done':i===r.index?'here':''} ${i%3===2||count===1?'major':''}"></i>`).join('')
  return `<header id="vitals">
   <div class="health mine">
    <div class="label"><span>${t('Звонарь','Bell Ringer')}</span><b id="my-hp"></b></div>
    <div class="bar"><div id="my-drag" class="drag"></div><div id="my-fill" class="fill"></div></div>
    <div class="subhealth"><div id="marks" aria-label="${t('Звон','Resonance')}">${Array.from({length:marks(r)},()=>'<i></i>').join('')}</div><small id="ward"></small><span id="res-text">${t('Звон','Resonance')}</span></div>
   </div>
   <div class="chapter"><div class="eyebrow">${r.path==='deep'?t('Зал X','Hall X'):t('Зал','Hall')+' '+ROMAN[r.index]+' <span>/ '+ROMAN[count-1]+'</span>'}</div><div class="progress">${rail}</div><h2>${floor}</h2></div>
   <div class="health theirs">
    <div class="label"><span>${this.foe(e.kind)}</span><b id="foe-hp"></b></div>
    <div class="bar"><div id="foe-drag" class="drag"></div><div id="foe-fill" class="fill"></div></div>
    <div class="subhealth"><span id="fury"></span>${bossOf(r)?icon(ENEMIES[e.kind].icon):''}</div>
   </div>
  </header>`
 }
 HUD(){
  const t=this.t,r=this.r
  const action=(id,shape,title,key)=>btn(id,`<span class="plate">${icon(shape)}<i class="cool" id="${id}-cd"></i>${id==='flask'?'<b id="flask-n"></b>':''}</span><span class="action-name">${title}</span>${keys(key)}`,'action '+id,`id="${id}" aria-label="${title}"`)
  return `<div id="status">${this.top()}
   <div class="left-tools">
    ${btn('pack',icon(this.law.icon)+'<span>'+this.tr(this.law.name)+'</span>'+amount(r.purse),'law-btn')}
    ${r.items.length?btn('pack',r.items.map(id=>icon(BY_ID[id].icon,id==='ash'&&r.spent?'spent':'')).join(''),'mini-bag',`aria-label="${t('Реликвии','Relics')}"`):''}
   </div>
   ${r.path?btn('pack',icon(STORIES[r.path].icon)+`<span>${this.tr(STORIES[r.path].hint)} <b id="meter-value"></b></span><i><em id="meter-fill"></em></i>`,'path-gauge',`style="--tone:${STORIES[r.path].color}"`):''}
   </div>
   <div id="control">
    <div id="telegraph" class="quiet" role="status">
     <div id="cue"></div><div class="timer"><span id="cue-zone"></span><span id="cue-fine"></span><span id="cue-fill"></span></div>
    </div>
    <div class="actions">
     ${action('dodge','dodge',t('Уход','Dodge'),'⇧')}
     ${action('parry','guard',t('Парировать','Parry'),t('Пробел','Space'))}
     ${action('flask','flask',t('Фляга','Flask'),'F')}
    </div>
   </div>
   <nav class="right-tools">
     ${this.auto()}
     <div>${btn('speed',this.s.speed+'×','speed',`title="${t('Скорость','Speed')} [X]"`)}${this.soundButton()}${glyph('help','help',t('Правила','How to play'))}${glyph('pause','pause',t('Пауза','Pause')+' [Esc]')}</div>
   </nav>
   <div id="event" aria-live="polite"></div>
   <div id="entrance"></div>`
 }
 enter(){
  const r=this.r,t=this.t
  return `<div class="entrance-card"><div class="eyebrow">${bossOf(r)?t('Хранитель яруса','Keeper of the floor'):t('Зал','Hall')+' '+ROMAN[r.index]}</div><h2>${this.foe()}</h2>${r.retrieved?`<div>+${r.retrieved} ${t('эха возвращено','echoes reclaimed')}</div>`:''}</div>`
 }
 loot(){
  const t=this.t,r=this.r
  const cards=r.offers.map(({id,foe},i)=>{
   const relic=BY_ID[id],mob=ENEMIES[foe]
   const picked=r.autoPick===i&&this.s.auto
   return btn('pick.'+i,`<span class="card-no">${keys(i+1)}</span>
    ${picked?`<span class="recommended">${icon('auto')} ${t('Автовыбор','Auto pick')}</span>`:''}
    ${seal(relic.icon)}
    <span class="card-text"><strong>${this.tr(relic.name)}</strong><span>${this.tr(relic.desc)}</span></span>
    <span class="next-foe">${icon(mob.icon)}<span>${this.foe(foe)}</span></span>`,'relic'+(picked?' picked':''),`id="choice-${i}"`)
  }).join('')
  return `<main class="choice-wrap">
    <div class="top-small"><div>${r.hp} / ${totalHP(this.p,r)} ${icon('heart')} <i>·</i> ${r.flasks} ${icon('flask')} <i>·</i> ${amount(r.purse)}</div>
      <div>${glyph('pack','bag',t('Реликвии','Relics'))}${glyph('pause','pause',t('Пауза','Pause'))}</div></div>
    <div class="choice-body">
     <span class="eyebrow">${t('Зал','Hall')} ${ROMAN[r.index]} · +${r.reward} ${t('эха','echoes')}${r.rest?' · +'+r.rest+' '+t('здоровья','health'):''}${bossOf(r)?' · +1 '+t('фляга','flask'):''}</span>
     <h2>${t('Выбери реликвию','Choose a relic')}</h2>
     <p class="story">${this.tr((STORIES[r.path]?.story||STORY)[r.index])}</p>
     <div class="choices">${cards}</div>
     <p class="path-note">${t('Под реликвией указан следующий противник.','Each relic shows the foe you will face next.')}</p>
     <div class="choice-footer">${this.auto()}<span id="count" class="eyebrow"></span></div>
     <div class="choice-timer"><i id="loot-time"></i></div>
    </div>
   </main>`
 }
 result(){
  const t=this.t,r=this.r,won=r.mode==='won'
  if(won&&this.film)return btn('skip',t('Пропустить','Skip')+icon('right'),'skip')
  if(r.mode==='rescued')return rescue(this)
  if(r.mode==='ending'&&r.path==='deep'){
   const end=ENDINGS[2]
   return `<main class="epilogue new-ending"><span class="eyebrow">${t('Десятый удар','The Tenth Toll')}</span><h2>${t('Три голоса','Three voices')}</h2>
    <p class="story">${this.tr(STORIES.deep.story[0])}</p>
    <div class="ends">${btn('end.2',seal(end.icon)+`<strong>${this.tr(end.name)}</strong><span>${this.tr(end.desc)}</span>`,'relic')}</div></main>`
  }
  if(r.mode==='ending')return `<main class="epilogue"><span class="eyebrow">${t('Девятый удар','The ninth toll')}</span>
    <h2>${t('Одно дыхание','One breath')}</h2><p class="story">${this.tr(STORY[8])}</p>
    <div class="ends">${ENDINGS.slice(0,2).map((item,i)=>btn('end.'+i,seal(item.icon)+`<strong>${this.tr(item.name)}</strong><span>${this.tr(item.desc)}</span>`,'relic')).join('')}</div>
    </main>`
  const item=ENDINGS[r.ending]
  let story=won?this.tr(item.text):''
  if(!won){
   const {kept,lost}=r.fallen
   story=lost?t(`У алтаря осталось ${kept} эха. Дойди до зала ${ROMAN[r.index]}, чтобы вернуть ещё ${lost}.`,`${kept} echoes reached the altar. Reach hall ${ROMAN[r.index]} to reclaim ${lost} more.`)
    :t('Вода забрала твой след. Следующий спуск начнётся с новым законом.','Water has washed away your tracks. The next descent will follow a new law.')
  }
  return `<main class="epilogue ${won?'win':'loss'}">
   ${seal(won?item.icon:'flame')}
   <span class="eyebrow">${won?(r.path==='deep'?t('Десятый удар','The Tenth Toll'):t('Девять залов пройдены','All nine halls cleared')):(r.path==='deep'?t('Зал X','Hall X'):t('Зал','Hall')+' '+ROMAN[r.index])+' · '+this.foe()}</span>
   <h2>${won?this.tr(item.title):t('Звон умолк','The bells fall silent')}</h2>
   <p class="story">${story}</p>
   ${divider}
   ${this.stats(r)}
   ${won&&r.lit.length?lanternLink(this,true):''}
   <div class="result-links">${(r.path&&!won?btn('more',icon('chart')+t('К именам','Names Below'),'gold'):'')+btn('home',icon('altar')+t('К алтарю','To the altar')+amount(this.p.bank),r.path&&!won?'plain':'gold')+btn('pack',icon('book')+t('Итоги','Run details'),'plain')+(won?btn('replay',icon('play')+t('Ещё раз','Replay ending'),'plain'):'')}</div>
   </main>`
 }
 stats(r){
  const t=this.t
  const entries=[[r.score.kills+'/'+hallCount(r),t('Победы','Kills')],[r.score.guards,t('Защиты','Defenses')],[r.score.manual,t('Вручную','Manual')],[r.score.perfect,t('Точно','Perfect')],[duration(r.ticks),t('В пути','Run time')]]
  return `<div class="stats">${entries.map(([v,k])=>`<div><strong>${v}</strong><small>${k}</small></div>`).join('')}</div>`
 }
 render(){
  const mode=this.r?.mode||'home'
  document.documentElement.lang=this.lang
  document.body.dataset.mode=mode
  document.body.dataset.path=this.r?.path||''
  document.body.classList.toggle('film',!!this.film&&mode==='won')
  document.body.classList.toggle('reduced',this.s.reduced)
  document.body.classList.toggle('fast',this.s.speed>1)
  const root=this.root
  if(mode==='home')root.innerHTML=this.home()
  else if(mode==='loot')root.innerHTML=this.loot()
  else if(['ending','dead','won','rescued'].includes(mode))root.innerHTML=this.result()
  else{
   root.innerHTML=this.HUD()
   if(mode==='enter')el('entrance').innerHTML=this.enter()
   if(mode==='clear')el('entrance').innerHTML=`<div class="entrance-card clear">${this.t('Зал пройден','Hall cleared')} · +${this.r.reward} ${icon('echo')}</div>`
  }
  this.tick()
  this.renderModal()
 }
 tick(){
  const r=this.r,t=this.t
  if(!r)return
  if(r.mode==='loot'){
   set('count',this.s.auto?t('Через ','In ')+Math.ceil((CHOICE-r.t)/(HZ*this.s.speed))+' '+t('с','s'):'')
   width('loot-time',this.s.auto?1-r.t/CHOICE:0)
   return
  }
  if(!el('vitals'))return
  const max=totalHP(this.p,r),e=r.foe
  set('my-hp',r.hp+' / '+max);set('foe-hp',e.hp+' / '+e.max)
  for(const id of ['my-fill','my-drag'])width(id,r.hp/max)
  for(const id of ['foe-fill','foe-drag'])width(id,e.hp/e.max)
  document.body.classList.toggle('critical',r.mode==='fight'&&r.hp<max*.28)
  set('ward',r.ward?'+'+r.ward:'')
  set('fury',e.phase?t('Ярость','Fury'):'')
  if(r.path){
   const value=r.path==='deep'?(e.reply?1:e.phase?.55:.09):r.gauge/(r.path==='reed'?WAVE:r.path==='thorn'?4:5)
   set('meter-value',r.path==='deep'?(e.reply?t('сейчас','now'):e.phase?'II':'I'):r.path==='reed'?Math.ceil((WAVE-r.gauge)/HZ)+t('с','s'):r.gauge+(r.path==='thorn'?'/4':'/5'))
   width('meter-fill',value)
   el('meter-fill').parentNode.parentNode.classList.toggle('dangerous',value>=.74)
  }
  set('flask-n',r.flasks)
  for(const [i,item] of [...el('marks').children].entries())item.classList.toggle('lit',i<r.charge)
  const full=r.charge>=marks(r)
  el('marks').classList.toggle('full',full)
  set('res-text',full?t('Гром','Thunder'):t('Звон','Resonance'))
  const busy=r.mode!=='fight',lock=busy||!!r.intent||r.guard>0
  disable('parry',lock);disable('dodge',lock||r.dodgeCD>0)
  disable('flask',busy||r.flaskCD>0||!r.flasks||r.hp>=max)
  for(const [k,c] of [['dodge',Math.max(r.guard/45,r.dodgeCD/120)],['parry',r.guard/45],['flask',r.flaskCD/90]])el(k+'-cd').style.height=Math.round(c*100)+'%'
  const warn=!busy&&e.in<=LEADS[e.move],go=warn&&e.in<=windowTicks(r),dodge=e.move==='v'
  const harvest=!dodge&&r.path==='thorn'&&r.gauge>=2&&!r.dodgeCD
  const automaticDodge=dodgeFirst(r)
  const covered=this.s.auto&&e.attacks%3===0&&r.guard<e.in-8&&(!automaticDodge||r.dodgeCD<e.in-8)
  const ctl=el('telegraph')
  let hint='',look=''
  if(warn){
   if(r.intent){
    hint=r.intent==='parry'?t('Клинок поднят','Blade raised'):t('Уход','Dodge')
    look='defended'
   }else if(go){
    hint=dodge?t('Уходи!','Dodge now!'):harvest?t('Уход · собрать бутоны','Dodge · harvest buds'):t('Парируй!','Parry now!')
    look='go'
   }else{
    hint=dodge?t('Тень · нужен уход','Veil · dodge only'):harvest?t('Бутоны · готовь уход','Buds · prepare to dodge'):e.move==='h'?t('Тяжёлый удар','Heavy blow'):t('Взмах','Incoming slash')
    look='warning'
   }
   if(covered&&!r.intent)hint=automaticDodge?t('Авто · Уход','Auto · Dodge'):t('Авто · Парирование','Auto · Parry')
   if(e.reply&&!r.intent)hint='↻ '+hint
   if(go&&e.in<=PERFECT&&!r.intent)look+=' precise'
   width('cue-zone',windowTicks(r)/LEADS[e.move])
   width('cue-fine',PERFECT/LEADS[e.move])
   width('cue-fill',1-e.in/LEADS[e.move])
  }else if(!busy&&r.index===0&&r.age<420) {
   hint=this.s.auto?t('Рыцарь атакует сам','Auto strikes'):t('Дождись золота','Wait for gold')
   look='aside'
  }else look='quiet'
  if(dodge)look+=' violet'
  if(ctl.className!==look)ctl.className=look
  set('cue',hint)
  el('parry').classList.toggle('ready',go&&!dodge&&!lock)
  el('dodge').classList.toggle('ready',go&&(dodge||harvest)&&!lock&&r.dodgeCD===0)
  el('flask').classList.toggle('ready',r.hp<max*.36&&r.flasks>0&&!r.flaskCD)
 }
 event(text,color=''){
  const n=el('event');if(!n)return
  n.textContent=text;n.className=color
  n.getAnimations().forEach(a=>a.cancel())
  n.animate([{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.73},{opacity:0}],{duration:980,fill:'forwards'})
 }
 toast(text,ms=2600){
  const box=el('toast')
  box.textContent=text;box.classList.add('visible')
  clearTimeout(this.toastClock)
  this.toastClock=setTimeout(()=>box.classList.remove('visible'),ms)
 }
 float(x,y,text,cls){
  const now=performance.now()
  const side=x<innerWidth/2?'left':'right'
  const recent=this[side]
  const bump=recent&&now-recent.time<385?(recent.bump+1)%3:0
  this[side]={time:now,bump}
  x+=(side==='left'?-1:1)*[0,1,-.78][bump]*Math.min(58,innerWidth*.12)
  x=Math.max(35,Math.min(innerWidth-35,x))
  y+=bump?14:0
  const n=document.createElement('span')
  n.className='float '+cls;n.textContent=text
  n.style.left=x+'px';n.style.top=y+'px';el('numbers').append(n)
  n.addEventListener('animationend',()=>n.remove(),{once:true})
  setTimeout(()=>n.remove(),1400)
 }
 open(id){
  if(!this.modal)this.previousFocus=document.activeElement
  if(this.modal&&this.modal!==id)this.history.push(this.modal)
  this.modal=id
  this.p.paused=!!this.r
  this.renderModal()
 }
 close(all=false){
  if(this.modal==='confirm')this.pending=null
  if(all)this.history.length=0
  this.modal=this.history.pop()||''
  this.p.paused=!!this.r&&!!this.modal
  this.renderModal()
  if(!this.modal&&this.previousFocus?.isConnected)this.previousFocus.focus({preventScroll:true})
 }
 help(){
  const t=this.t
  const steps=[
   ['blade',t('Пройди девять залов','Cross nine halls'),t('Рыцарь рубит сам. Собирай реликвии и победи трёх хранителей. На половине здоровья хранитель впадает в ярость и ускоряется.','The knight swings on his own. Collect relics and defeat three keepers. At half health each keeper enters a faster second phase.')],
   ['guard',t('Золото · Пробел','Gold · Space'),t('Полоска атаки заполняется к моменту удара. Парируй в золотой зоне, чтобы отбить удар, ранить врага и получить два деления звона. Раннее нажатие ненадолго блокирует защиту.','The attack bar fills until impact. Parry in the gold zone to block, riposte and add two resonance marks. An early press briefly locks defense.')],
   ['aim',t('Точная защита','Perfect defense'),t('В конце шкалы видна светлая риска. Защита вручную в последние 0,26 с до удара даёт ещё одно деление звона. Раннее золото по-прежнему защищает.','A bright tick marks the last 0.26 seconds. Defend manually past it for an extra resonance mark. The full gold zone still protects you.')],
   ['dodge',t('Тень · Shift','Veil · Shift'),t('Фиолетовую атаку нельзя парировать. Нажми «Уход» в конце замаха. Уход спасает от любого удара, но восстанавливается 2,4 с.','Purple attacks cannot be parried. Dodge at the end of the windup. A dodge stops any blow but has a 2.4 s cooldown.')],
   ['bell',t('Звон и фляги · F','Resonance & flasks · F'),t('Удары наполняют звон. При полном звоне следующий взмах обрушивает гром и лечит. Фляга возвращает здоровье. За победу над хранителем получишь ещё одну.','Hits grant resonance. At full resonance the next swing strikes with thunder and heals. Drink a flask for health. Keepers drop an extra one.')],
   ['auto',t('Автопоход · A','Autoplay · A'),t('Сам защищается от первого и затем каждого третьего удара, пьёт фляги и берёт реликвии через 8 игровых секунд. Можно вмешаться в любой момент. При закрытой вкладке поход идёт до гибели, спасения или финального выбора. Вручную время вне игры останавливается.','Guards the first blow and every third one after it, drinks flasks and picks relics after 8 game seconds. Intervene anytime. While away, autoplay runs until death, a rescue or the final choice. Manual play waits for you.')],
   ['chart',t('Имена под водой','Names Below'),t('После первого спуска откроются три короткие истории. Нажми N, чтобы увидеть карту. Верни имена жителям города и бери одного спутника в любой поход. Победа в девяти залах и три спасения откроют десятый зал. У каждого пути свой след гибели.','Three short stories open after your first descent. Press N to see the map. Restore the names of the townsfolk and take one companion on any voyage. Clear nine halls and rescue all three to find the tenth. Each route keeps its own lost echoes.')],
   ['lantern',t('Огни города','City lights'),t('Открой на карте или в хронике набережную. Выбирай окна, чтобы узнать, что нужно сделать в следующем походе. Когда зажгутся все десять, наступит рассвет.','Visit the waterfront from the map or chronicle. Choose a window to find a goal for your next voyage. Light all ten to see the dawn.')],
   ['altar',t('После гибели','After death'),t('Половина эха остаётся у алтаря. Вернись в зал гибели за остатком до следующей смерти. Реликвии исчезнут, улучшения алтаря останутся, закон сменится.','Half your echoes reach the altar. Revisit the hall where you fell to recover the rest before dying again. Relics vanish, altar upgrades stay and the law changes.')]
  ]
  return `<div class="list">${steps.map(([ico,k,v])=>`<section>${icon(ico)}<div><h3>${k}</h3><p>${v}</p></div></section>`).join('')}</div>
  <p class="muted">${t('1–3 · Реликвия   /   X · Скорость   /   Esc · Пауза   /   M · Звук','1–3 · Relic   /   X · Speed   /   Esc · Pause   /   M · Sound')}</p>`
 }
 altar(){
  const t=this.t,p=this.p
  const next=this.law
  const cycle=p.bestDepth?btn('depth',t('Круг ','Cycle ')+ROMAN[p.depth]+icon('down'),'depth'):''
  return `<div class="bank">${amount(p.bank)} ${t('эха','echoes')}${cycle}</div>
   ${p.runs?`<div class="altar-rule">${icon(next.icon)}<div><b>${t('Дальше','Up next')} · ${this.tr(next.name)}</b><p>${this.tr(next.desc)}</p></div></div>`:
    `<p class="story">${t('Улучшения остаются с тобой во всех спусках.','Upgrades stay with you through every descent.')}</p>`}
   ${p.runs?`<div class="altar-ways">${chartLink(this,true)}${btn('oath',icon(OATHS[p.oath].icon)+'<span>'+this.tr(OATHS[p.oath].name)+'</span>'+icon('right'),'pick-vow')} </div>`:''}
   ${p.runs?`<div class="eyebrow upgrades-label">${t('Постоянные улучшения','Permanent upgrades')}</div>`:''}
   <div class="upgrades">${UPGRADES.map(u=>{
    const lv=p.ups[u.id],price=cost(p,u.id),full=lv===u.max
    return btn('buy.'+u.id,`${icon(u.icon)}<div><h3>${this.tr(u.name)} <small>${lv} / ${u.max}</small></h3><p>${this.tr(u.desc)}</p></div>${full?icon('check'):amount(price)}`,'upgrade',full||p.bank<price?'disabled':'')
   }).join('')}</div>
   ${p.grave?`<p class="muted">${t('Вернись в зал','Reach hall')} ${ROMAN[p.grave.index]} · ${amount(p.grave.value)}</p>`:''}
   <div class="foot">${btn('close',t('Назад','Back'),'plain')+btn('start',t('Начать спуск','Descend')+icon('right'),'gold')}</div>`
 }
 oath(){
  const t=this.t,p=this.p
  return `<p class="oath-law">${icon(this.law.icon)} ${this.tr(this.law.name)}<span> · ${this.tr(this.law.desc)}</span></p>
   <div class="oaths">${Object.entries(OATHS).map(([id,o])=>btn('vow.'+id,icon(o.icon)+`<span><strong>${this.tr(o.name)}</strong><span>${this.tr(o.desc)}</span></span>${p.oath===id?icon('check'):''}`,'vow'+(p.oath===id?' selected':''),press(p.oath===id))).join('')}</div>
   <div class="foot">${btn('close',t('Готово','Done'),'gold')}</div>`
 }
 pack(){
  const t=this.t,r=this.r
  return `${r.path?`<div class="brief">${icon(STORIES[r.path].icon)}<div><h3>${this.tr(STORIES[r.path].title)}</h3><p>${this.tr(STORIES[r.path].rule)}</p></div></div>`:''}
  <div class="brief">${icon(this.law.icon)}<div><h3>${this.tr(this.law.name)}</h3><p>${this.tr(this.law.desc)}</p></div></div>
  <p class="muted">${icon('heart')} ${r.hp} / ${totalHP(this.p,r)}　${icon('blade')} ${baseAttack(this.p,r).toFixed(1)}　${icon('wind')} ${(swordTime(r)/HZ).toFixed(2)} ${t('с','s')}　${icon('flask')} +${flaskHeal(this.p,r)}　${amount(r.purse)}</p>
  ${this.stats(r)}
  ${r.guide?`<div class="brief">${icon('lantern')}<div><h3>${this.tr(STORIES[r.guide].name)}</h3><p>${this.tr(STORIES[r.guide].gift)}</p></div></div>`:''}
  ${r.oath&&r.oath!=='bell'?`<div class="brief">${icon(OATHS[r.oath].icon)}<div><h3>${this.tr(OATHS[r.oath].name)}</h3><p>${this.tr(OATHS[r.oath].desc)}</p></div></div>`:''}
  <div class="list">${r.items.map(id=>this.relicLine(id)).join('')||`<p class="muted">${t('Первую реликвию получишь после победы.','Your first victory grants a relic.')}</p>`}</div>
  <p class="story">${this.tr(ENEMIES[r.foe.kind].lore)}</p>`
 }
 relicLine(id){
  const k=BY_ID[id],used=id==='ash'&&this.r?.spent
  return `<section class="${used?'spent':''}">${icon(k.icon)}<div><h3>${this.tr(k.name)}</h3><p>${used?this.t('Перо сгорело.','The feather burned away.'):this.tr(k.desc)}</p></div></section>`
 }
 book(){
  const p=this.p,t=this.t,tab=this.tab||'pages'
  return `<div class="tabs">${[['pages',t('Записи','Records')],['foes',t('Бестиарий','Bestiary')],['collection',t('Реликвии','Relics')]].map(([k,label])=>btn('tab.'+k,label,k===tab?'active':'',press(k===tab))).join('')}</div>
   ${tab==='foes'?`<div class="list">${Object.entries(ENEMIES).map(([id,e])=>p.seen.includes(id)?`<section>${icon(e.icon)}<div><h3>${this.tr(e.name)}</h3><p>${this.tr(e.lore)}</p></div></section>`:`<section class="unknown">${icon('ring')} ?</section>`).join('')}</div>`:
   tab==='collection'?`<div class="list"><p class="muted">${p.collection.length} / ${RELICS.length}</p>${p.collection.map(id=>this.relicLine(id)).join('')||`<p class="story">${t('Здесь останутся найденные реликвии.','Collected relics will be recorded here.')}</p>`}</div>`:
   `<div class="summary"><span>${t('Спуски','Descents')} · ${p.runs}</span><span>${t('Победы','Victories')} · ${p.wins+Object.values(p.tales).reduce((n,m)=>n+m.wins,0)}</span><span>${t('Финалы','Endings')} · ${p.endings.length}/3</span></div>
   ${p.runs?lanternLink(this):''}
   ${p.last?`<h3>${p.last.path?this.tr(STORIES[p.last.path].title):t('Последний спуск','Last descent')} · ${this.tr(LAWS.find(l=>l.id===p.last.law).name)}</h3>${this.stats(p.last)}`:''}
   <p class="story">${this.tr(PROLOGUE)}</p>
   <div class="list">${STORY.slice(0,p.best).map((line,i)=>`<section><b>${ROMAN[i]}</b><p>${this.tr(line)}</p></section>`).join('')}
   ${namesOf(p).map(k=>`<section>${icon(STORIES[k].icon)}<div><h3>${this.tr(STORIES[k].name)}</h3><p>${STORIES[k].story.map(line=>this.tr(line)).join(' ')}</p></div></section>`).join('')}
   ${p.endings.map(i=>`<section>${icon(ENDINGS[i].icon)}<div><h3>${this.tr(ENDINGS[i].title)}</h3><p>${this.tr(ENDINGS[i].text)}</p></div></section>`).join('')}</div>`}`
 }
 settings(){
  const t=this.t,s=this.s
  const control=(field,name)=>`<label><span>${name}</span><input type="range" min="0" max="100" value="${s[field]}" data-level="${field}"><output id="level-${field}">${s[field]}</output></label>`
  return `<div class="setting">
    <div>${t('Язык','Language')}${btn('lang',this.lang==='ru'?'Русский / EN':'English / RU','outlined')}</div>
    <div>${t('Звук','Sound')}${this.soundButton()}</div>
    ${control('music',t('Музыка','Music'))}${control('sfx',t('Эффекты','Effects'))}
    <div>${t('Графика','Graphics')}${btn('quality',({auto:t('Авто','Auto'),low:t('Экономно','Low'),high:t('Высокая','High')})[s.quality]+icon('down'),'outlined')}</div>
    <div>${t('Меньше движения','Reduced motion')}${btn('reduced','<i class="switch"></i>','auto-toggle '+(s.reduced?'on':''),press(s.reduced)+` aria-label="${t('Меньше движения','Reduced motion')}"`)}</div>
    ${document.fullscreenEnabled?`<div>${t('Во весь экран','Fullscreen')}${glyph('expand','expand',t('Во весь экран','Fullscreen'))}</div>`:''}
   </div>
   <p class="muted">${t('Прогресс сохраняется в этом браузере.','Progress is saved in this browser.')}</p>
   <div class="foot">${btn('backup',t('Скачать сохранение','Export save'),'plain')+btn('restore',t('Загрузить','Import save'),'plain')}</div>`
 }
 pause(){
  const t=this.t
  return `<div class="pause-links">
  ${btn('resume',icon('play')+t('Продолжить','Resume'),'gold')}
  ${btn('pack',icon('bag')+t('Реликвии и закон','Relics & law'),'plain')}
  ${btn('help',icon('help')+t('Правила','How to play'),'plain')}
  ${btn('settings',icon('gear')+t('Настройки','Settings'),'plain')}
  ${btn('abandon',t('Прервать спуск','Abandon descent'),'plain danger')}
  </div>`
 }
 renderModal(){
  const dialog=el('dialog'),t=this.t,id=this.modal
  const previous=dialog.querySelector('.pane')?.scrollTop||0
  const bagScroll=dialog.querySelector('.satchel')?.scrollTop||0
  this.root.inert=!!id
  document.body.classList.toggle('dialog',!!id)
  document.body.classList.toggle('dressing',id==='oath')
  document.body.classList.toggle('city',id==='lights')
  if(!id){dialog.hidden=true;dialog.innerHTML='';return}
  const title={lights:t('Огни города','City lights')+' · '+this.p.lights.length+'/10',chart:t('Имена под водой','Names Below'),chooseKit:t('Три реликвии','Three relics'),oath:t('Обет звонаря','The ringer’s oath'),pause:t('Пауза','Paused'),help:t('Правила','How to play'),pack:t('Этот спуск','This descent'),book:t('Хроника','Chronicle'),altar:t('Алтарь эха','Altar of echoes'),settings:t('Настройки','Settings'),abandon:t('Прервать спуск?','Abandon descent?'),confirm:t('Заменить сохранение?','Replace this save?'),depth:t('Выбери круг','Choose a cycle')}[id]
  let body=''
  if(id==='abandon')body=`<p class="story">${t('Рыцарь падёт здесь. Половину эха можно будет забрать в следующем спуске.','Fall here. You can reclaim half your echoes on the next descent.')}</p><div class="foot">${btn('resume',t('Продолжить','Resume'),'gold')+btn('forfeit',t('Прервать','Abandon'),'plain danger')}</div>`
  else if(id==='confirm')body=`<p class="story">${t('Файл заменит текущий прогресс. Спусков в файле','This replaces current progress. Descents in file')} · ${this.pending?.runs}</p><div class="foot">${btn('close',t('Отмена','Cancel'),'plain')+btn('import',t('Заменить','Replace'),'gold')}</div>`
  else if(id==='depth')body=`<div class="pause-links">${ROMAN.slice(0,Math.min(9,this.p.bestDepth+1)).map((n,i)=>btn('cycle.'+i,`${n}　+${30*i}% ${icon('heart')}　+${23*i}% ${icon('blade')}　×${i+1} ${icon('echo')}`,i===this.p.depth?'gold':'plain')).join('')}</div><p class="muted">${t('Здоровье и урон врагов · Награда','Enemy health and damage · Reward')}</p>`
  else if(id==='lights')body=notes(this)
  else if(id==='chart')body=chart(this)
  else if(id==='chooseKit')body=chooseKit(this)
  else body=this[id]()
  const same=dialog.dataset.open===id&&!dialog.hidden
  dialog.hidden=false;dialog.dataset.open=id
  dialog.innerHTML=`<section class="pane" role="dialog" aria-modal="true" aria-labelledby="panel-title"><header><h2 id="panel-title">${title}</h2>${glyph('close','close',t('Закрыть','Close'))}</header>${body}</section>`
  if(same){
   dialog.querySelector('.pane').scrollTop=previous
   if(id==='chooseKit')dialog.querySelector('.satchel').scrollTop=bagScroll
  }
  const focus=same&&this.focusCmd&&[...dialog.querySelectorAll('button')].find(b=>b.dataset.do===this.focusCmd)
  ;(focus||dialog.querySelector('button'))?.focus({preventScroll:true})
 }
}
