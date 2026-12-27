import {L,ROMAN} from './content.js'
import {icon} from './icons.js'
import {STORIES} from './memories.js'

// Ten households. A first rescue lights a window even if a player never
// intervenes. Other windows ask for different ways to replay the same trip.
// A lamp is cosmetic. The story and endings never depend on this collection.
export const WINDOWS=[
 ['reed','shore',L('Будка на пристани','The ticket booth'),L('Верни имя Мире.','Bring Mira home.'),L('За окошком сушат билеты.','Tickets are drying behind the glass.')],
 ['reed','still',L('Дом над сваями','The stilt house'),L('Победи, не дав волне подняться ни разу.','Win without letting a single wave break.'),L('В погребе снова сухо.','The cellar is dry again.')],
 ['reed','trust',L('Ночная смена','Night watch'),L('Победи без ручной защиты. Доверься автопоходу.','Win with no manual defenses. Trust autoplay.'),L('Мира спит. У руля стоит её сын.','Mira is asleep. Her son has the wheel.')],
 ['thorn','garden',L('Теплица','The glasshouse'),L('Верни имя Матвею.','Bring Matvey home.'),L('Сквозь запотевшее стекло видны листья.','Green leaves press against the misted glass.')],
 ['thorn','orchard',L('Три яблока','Three apples'),L('Собери сразу три бутона одним уходом и победи.','Gather three buds in one dodge and win.'),L('На подоконнике лежит пирог.','A pie cools on the sill.')],
 ['thorn','crossing',L('Переправа','The crossing'),L('Победи с Мирой на втором круге или выше.','Win with Mira on cycle II or higher.'),L('Из лодки выгружают саженцы.','Saplings are being unloaded at the jetty.')],
 ['forge','fire',L('Мастерская','The workshop'),L('Верни имя Руте.','Bring Ruta home.'),L('Снова стучит молоток.','A hammer starts tapping again.')],
 ['forge','cold',L('Холодная бронза','Cold bronze'),L('Победи, ни разу не обжёгшись.','Win without a single burn.'),L('Все десять пальцев на месте.','All ten fingers are safe.')],
 ['forge','ear',L('Камертон','The tuning fork'),L('Победи с тремя точными защитами или больше.','Win with at least three perfect defenses.'),L('Дети учатся различать ноты.','The children are learning to tell notes apart.')],
 ['deep','bridge',L('Дом звонаря','The ringer’s house'),L('Победи в десятом зале.','Win in the tenth hall.'),L('Она оставила дверь открытой.','She left the door open.')]
].map(([path,key,title,goal,line])=>({path,key,title,goal,line}))
export const newRites=()=>({surges:0,buds:0,burns:0})
export const forPath=id=>WINDOWS.filter(w=>w.path===id)
export const basicLights=p=>WINDOWS.filter(w=>p.tales[w.path].wins>0&&['shore','garden','fire','bridge'].includes(w.key)).map(w=>w.key)
export const litCount=(p,id)=>forPath(id).filter(w=>p.lights.includes(w.key)).length
export function kindle(p,r){
 const eligible={shore:true,still:r.rites.surges===0,trust:r.score.manual===0,
  garden:true,orchard:r.rites.buds===3,crossing:r.depth>=1&&r.guide==='reed',
  fire:true,cold:r.rites.burns===0,ear:r.score.perfect>=3,bridge:true}
 for(const {key} of forPath(r.path))if(eligible[key]&&!p.lights.includes(key)){
  p.lights.push(key);r.lit.push(key)
 }
}
export const validLights=keys=>Array.isArray(keys)&&keys.length<=10&&new Set(keys).size===keys.length&&keys.every(k=>WINDOWS.some(w=>w.key===k))
export const lightMask=p=>WINDOWS.reduce((mask,w,i)=>mask|(p.lights.includes(w.key)?1<<i:0),0)
export function lanternLink(v,result=false){
 const t=v.t,p=v.p
 const newly=result&&v.r?.lit.length
 return `<button type="button" data-do="lights" class="lamps-link ${newly?'fresh':''}">${icon('lantern')}<span>${newly?t('Новые огни','New lights'):t('Огни города','City lights')}</span><b>${newly?'+'+newly:p.lights.length+'/10'}</b></button>`
}
export function notes(v){
 const tr=x=>v.tr(x),t=v.t,p=v.p
 const i=v.house,w=WINDOWS[i],lit=p.lights.includes(w.key),area=STORIES[w.path]
 const all=p.lights.length===10
 const buttons=WINDOWS.map((item,n)=>{
  const isLit=p.lights.includes(item.key)
  return `<button type="button" data-do="house.${n}" class="house ${isLit?'lit':''}" aria-label="${tr(item.title)} · ${isLit?t('Горит','Lit'):t('Темно','Dark')}" aria-pressed="${i===n}">${isLit?icon('lantern'):ROMAN[n]||'X'}</button>`
 }).join('')
 return `<div class="quay" style="--tone:${area.color}">
  <div class="beacons">${buttons}</div>
  <div class="threshold"><div class="eyebrow">${icon(area.icon)} ${tr(area.title)} <i></i> ${lit?t('Окно горит','Lit'):t('Зажги окно','Light the window')}</div>
   <div class="address"><button type="button" data-do="prevHouse" aria-label="${t('Предыдущее окно','Previous window')}">${icon('right')}</button><h3>${tr(w.title)}</h3><button type="button" data-do="nextHouse" aria-label="${t('Следующее окно','Next window')}">${icon('right')}</button></div>
   <p>${tr(w.goal)}</p>
   <div class="lamplight">${lit?tr(w.line):t('Пока в окне темно.','The window is still dark.')}</div>
  </div>
  <small>${all?t('Рассвет. Сестра сняла с печи чайник. Я наконец пришёл домой.','Dawn. My sister took the kettle off the stove. I was home at last.'):
   t('Зажги десять окон, чтобы увидеть рассвет. Для финала это не обязательно.','Light all ten windows to see daybreak. You can finish the story without them.')}</small>
 </div>`
}
