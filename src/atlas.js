import {STORIES,PATHS,NAMES,namesOf,pathOpen} from './memories.js'
import {ROMAN,BY_ID,OATHS} from './content.js'
import {lanternLink} from './lights.js'
import {icon,seal} from './icons.js'

const button=(id,label,cls='',extra='')=>`<button type="button" class="${cls}" data-do="${id}" ${extra}>${label}</button>`
const pressed=x=>`aria-pressed="${!!x}"`
const timespan=t=>Math.floor(t/3000)+':'+String(Math.floor(t/50)%60).padStart(2,'0')

// Four copperplate scenes in the same space as the soundings. The skyline
// keeps its silhouette when the map collapses to a narrow phone display.
const engravings={
 reed:`<path d="M22 87Q99 93 174 78L156 102H49L32 93Z M93 84L94 21L98 25L99 85Z"/>
  <path d="M91 31Q48 61 39 82L89 71Z M101 34Q128 60 152 73L104 78Z" fill-opacity=".54"/>
  <path d="M99 27L126 24L110 31L124 35L99 33Z"/>
  <path d="M43 82L94 27L157 77M93 77L156 83M41 93Q86 98 161 88M58 94L24 110M73 95L42 116M160 83L170 53M168 54L152 53V65M75 45L56 76M120 59L119 77" fill="none"/>
  <circle cx="152" cy="68" r="3" fill="currentColor"/>`,
 thorn:`<path d="M90 103L70 101L91 92Q99 64 62 59L38 47L57 52L54 34L65 54L84 59L73 42L92 56L95 32L104 44L111 13L114 43L145 27L118 50L153 45L139 56L113 60L105 76L114 92L137 103L111 100Z"/>
  <g stroke-width=".8" fill="none"><path d="M98 92L101 57L116 38M93 68L81 53L66 35M114 55L142 39L161 41L173 34M60 55L36 57L27 43M58 48L45 22M89 55L81 28M115 44L132 16M127 55L143 70L147 81M50 52L47 71"/></g>`+
  Array.from({length:45},(_,i)=>`<circle cx="${(99+Math.sin(i*4.7)*Math.cos(i*.31)*78).toFixed(1)}" cy="${(37+Math.cos(i*7)*22+(i%5)*2).toFixed(1)}" r="${1+i%3*.66}" fill="currentColor" opacity="${.45+i%4*.16}"/>`).join(''),
 forge:`<path d="M17 103V77L35 74V30H40L44 71L74 66L82 30H121L130 68L149 76L155 37H162L166 80H182V103H133V96C129 62 73 62 68 96V103Z"/>
  <path d="M75 33L100 14L126 33ZM70 60L99 42L131 60ZM23 104L61 95V102ZM143 79L178 106H143Z"/>
  <path d="M100 10V3M38 25Q57 10 29 3M160 29Q182 20 154 15M31 96V85H41V96M48 96V84H58V96M146 98V86H154V98M130 56L102 35L74 54" fill="none"/>
  <path fill="currentColor" d="M80 100Q81 89 91 87L89 94L100 77Q99 86 108 91L116 87L120 102Z"/>`,
 deep:`<g transform="translate(0,116) scale(1,-1)"><path d="M14 96H181L123 85L117 54H107L99 12L92 53L82 53L75 83L61 78L55 38L49 81L27 74L24 53ZM122 93L139 66L142 36L150 72L165 58L168 88Z"/>
  <path d="M97 12L97 4M84 53L89 33L90 54M107 55L110 35L116 56M55 29L55 24M54 93L83 88L88 60L98 46L110 62L119 91" fill="none"/></g>
  <circle cx="99" cy="69" r="38" stroke-dasharray="2 5" fill="none"/>
  <path d="M22 23Q99 30 178 21M8 17H193M45 12H150" fill="none"/>`
}
function stamp(id){
 return `<svg class="etch" aria-hidden="true" viewBox="0 0 200 125" fill="#0c171f" stroke="currentColor" stroke-width="1.15" stroke-linejoin="round">
 <g opacity=".4" fill="none"><circle cx="100" cy="62" r="50"/><circle cx="100" cy="62" r="54" stroke-dasharray="1 4"/><path d="M6 60H194M100 3V120M30 97H169"/></g>
 <circle cx="115" cy="48" r="27" fill="currentColor" stroke="none" opacity=".48"/>
 <g opacity=".62" stroke-width=".7"><path d="M6 103H194M18 107H142M127 112H171M47 116H131M66 121H88"/></g>
 ${engravings[id]}</svg>`
}

export function chartLink(v,small=false){
 const t=v.t,p=v.p,n=namesOf(p).length,ready=pathOpen(p,'deep')
 const label=t('Имена под водой','Names Below')
 const sub=ready?t('Десятый удар','The Tenth Toll'):t('Короткие походы','Short voyages')
 return button('chart',`${icon(ready?'fork':'chart')}<span><b>${small?t('Имена','Names'):label}</b>${small?'':`<small>${sub}</small>`}</span><strong>${n}<small>/3</small></strong>${small?'':icon('right')}`,'chart-link'+(small?' compact':'')+(ready?' ready':''))
}

export function chart(v){
 const p=v.p,t=v.t,law=v.law,tr=x=>v.tr(x)
 const id=v.route||'reed',s=STORIES[id],record=p.tales[id],deep=id==='deep',can=pathOpen(p,id)
 const known=namesOf(p)
 const route=PATHS.map(key=>{
  const m=STORIES[key],done=p.tales[key].wins,lock=!pathOpen(p,key)
  return button('route.'+key,`${stamp(key)}
   <span class="mark">${icon(done?'check':lock?'key':m.icon)}</span><strong>${tr(m.title)}</strong>`,'island'+(key===id?' chosen':'')+(lock?' barred':''),pressed(key===id)+` style="--tone:${m.color}"`)
 }).join('')
 const companion=known.length?`<div class="companions"><span class="eyebrow">${t('Спутник','Companion')}</span>${['',...known].map(key=>button('guide.'+(key||'none'),(key?icon(STORIES[key].icon)+tr(STORIES[key].name):t('Один','Alone')),'guest',pressed(key===p.guide))).join('')}</div>
  <p class="pact">${p.guide?tr(STORIES[p.guide].gift):t('Можно взять с собой одного спутника.','You may bring one companion.')}</p>`:''
 const kit=deep&&can?button('chooseKit',v.g.loadout().map(k=>icon(BY_ID[k].icon)).join('')+'<span>'+t('Сменить реликвии','Change relics')+'</span>'+icon('right'),'bring'):''
 const need=!can?`<div class="locks">
  <span>${icon(known.length===3?'check':'lantern')}${t('Три имени','Three names')} · ${known.length}/3</span>
  <span>${icon(p.wins?'check':'bell')}${t('Победа в девяти залах','Clear the nine halls')}</span></div>`:''
 const cost=record.grave?`<span>${icon('echo')}${record.grave.value} · ${t('зал','hall')} ${ROMAN[record.grave.index]}</span>`:''
 const action=can?button('voyage.'+id,(deep?t('Вызвать звонаря','Face the Ringer'):t('Войти в память','Enter memory'))+icon('right'),'gold') :button('close',t('Назад','Back'),'outlined')
 const personal=record.wins?`<div class="best"><span>${t('Победы','Wins')} · ${record.wins}</span><span>${t('Круг','Cycle')} ${ROMAN[record.depth-1]}</span><span>${t('Лучшее время','Best time')} · ${timespan(record.fastest)}</span><span>${t('Точные защиты','Perfect')} · ${record.precise}</span></div>`:''
 return `<div class="atlas" style="--tone:${s.color}">
  <div class="atlas-line">${lanternLink(v)}<span>${icon(law.icon)} ${tr(law.name)} · ${t('Круг','Cycle')} ${ROMAN[p.depth]}</span></div>
  <div class="islands">${route}</div>
  <div class="soundings">
   <div class="inscription">
    <div class="eyebrow">${deep?t('Дуэль за чертой','Beyond the last hall'):tr(s.name)+' · '+tr(s.trade)} ${cost}</div>
    <h3>${tr(s.title)}</h3>
    <p class="story">${tr(s.hook)}</p>
    ${personal}
   </div>
   <div class="orders">
    <div class="eyebrow">${icon(s.icon)}${deep?t('Один бой · три реликвии','One duel · three relics'):t('Три зала · около минуты','Three halls · about a minute')}</div>
    <p>${tr(s.rule)}</p>
    ${!deep?`<p class="gifts">${icon('lantern')}<b>${t('Дар','Gift')} · </b>${tr(s.gift)}</p>`:kit+need}
   </div>
  </div>
  ${companion}
  <div class="navigation"><span>${icon(OATHS[p.oath].icon)}${tr(OATHS[p.oath].name)}</span>${action}</div>
 </div>`
}

export function chooseKit(v){
 const t=v.t,p=v.p
 const cards=p.collection.map(id=>{
  const r=BY_ID[id],on=v.draft.includes(id)
  return button('slot.'+id,icon(r.icon)+`<span><strong>${v.tr(r.name)}</strong><small>${v.tr(r.desc)}</small></span>`+icon(on?'check':'ring'),'slot',pressed(on))
 }).join('')
 return `<p class="story">${t('В глубину можно унести три реликвии из хроники. Нажми на выбранную, чтобы освободить место.','Bring three relics from your chronicle into the deep. Tap a chosen relic to free its slot.')}</p>
  <div class="satchel">${cards}</div>
  <div class="commit">${button('suggest',t('Совет','Suggest'),'plain')}<span>${v.draft.length} / 3</span>${button('equip',t('Взять','Equip')+icon('right'),'gold',v.draft.length===3?'':'disabled')}</div>`
}

export function rescue(v){
 const r=v.r,t=v.t,s=STORIES[r.path],m=v.p.tales[r.path]
 return `<main class="epilogue rescue" style="--tone:${s.color}">
  ${seal(s.icon)}
  <div class="eyebrow">${m.wins===1?t('Имя возвращено','A name restored'):t('Память жива','A memory lives')} · ${namesOf(v.p).length}/3</div>
  <h2>${v.tr(s.name)} · ${v.tr(s.trade)}</h2>
  <p class="story">${v.tr(s.story[2])}</p>
  <div class="soul-bond">${icon('lantern')}<span>${v.tr(s.gift)}</span></div>
  ${v.stats(r)}
  ${r.lit.length?lanternLink(v,true):''}
  <div class="result-links">${button('more',icon('chart')+t('К именам','Names Below'),'gold')}${button('home',icon('altar')+t('К алтарю','To the altar')+' +'+r.echoes+icon('echo'),'plain')}</div>
 </main>`
}
