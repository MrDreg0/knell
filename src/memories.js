import {L,BY_ID} from './content.js'

// A memory is a self-contained three-duel voyage. Its rule coexists with
// the law of the current descent, the oath and one freely chosen companion.
export const NAMES=['reed','thorn','forge']
export const PATHS=[...NAMES,'deep']
export const STORIES={
 reed:{
  zone:0,icon:'ferry',color:'#efba6f',light:0xffab49,
  title:L('Последний причал','The Last Jetty'),name:L('Мира','Mira'),trade:L('Лодочница','Ferrywoman'),
  hook:L('Лодка вернулась пустой. На дне кто-то нацарапал ещё один рейс.','The ferry came back empty. Someone had scratched one more trip into the boards.'),
  rule:L('Каждые 6 с волна наносит тебе 18 урона. Любая защита сбрасывает воду и бьёт врага на 12.','Every 6 s a wave hits you for 18. Any defense drains the water and deals 12 damage.'),
  gift:L('В начале каждого боя даёт 12 щита.','Grants 12 ward at the start of each duel.'),
  epithet:L('Олень в камышах','Hart of the Reeds'),
  story:[
   L('На весле девять зарубок. Последнюю Мира сделала, когда вода уже лизала крыши.','Nine notches in the oar. Mira cut the last one as the water reached the eaves.'),
   L('«В лодке было место для одного. Я посадила туда твою сестру».','“There was room for one. I gave the seat to your sister.”'),
   L('Я подал Мире руку. Она шагнула в лодку, пересчитала нас и впервые за эту ночь села.','I held out a hand. Mira stepped aboard, counted us and sat down for the first time that night.')
  ],
  hint:L('Волна','Wave'),foe:'hart',first:'husk',hp:[139,198,373],power:[16,20,24]
 },
 thorn:{
  zone:1,icon:'bloom',color:'#ebb6e2',light:0xff9fee,
  title:L('Белый сад','The White Garden'),name:L('Матвей','Matvey'),trade:L('Садовник','Gardener'),
  hook:L('На дне цветут яблони. Под каждой закопан медный жетон.','An orchard blooms on the riverbed. A copper tag lies buried under each tree.'),
  rule:L('После атаки врага вырастает бутон. Четвёртый ранит на 24. Уход собирает все бутоны и лечит на 8 за каждый.','Each enemy blow grows a bud. The fourth hurts you for 24. Dodge to pick all buds and heal 8 per bud.'),
  gift:L('Уход лечит на 7 и наносит 12 урона.','A dodge heals 7 and deals 12 damage.'),
  epithet:L('Игуменья сада','Abbess in Bloom'),
  story:[
   L('На жетонах выбиты имена. «Ставил кресты, — сказал Матвей. — Дерево не прижилось. А яблони вот прижились».','Each tag bore a name. “I planted crosses,” said Matvey. “They never took root. The apple trees did.”'),
   L('На молодой ветке висел чистый жетон. Матвей оставил его себе.','A blank tag hung from the youngest bough. Matvey had kept it for himself.'),
   L('Я вырезал его имя. Матвей спрятал жетон в карман и дал мне яблоко. Оно пахло августом.','I cut his name into the tag. Matvey slipped it into a pocket and gave me an apple. It smelled of August.')
  ],
  hint:L('Бутоны','Buds'),foe:'abbess',first:'cantor',hp:[156,211,403],power:[19,22,26]
 },
 forge:{
  zone:2,icon:'forge',color:'#ff9469',light:0xff6633,
  title:L('Сердце литейной','Heart of the Foundry'),name:L('Рута','Ruta'),trade:L('Литейщица','Bellfounder'),
  hook:L('В расплавленной меди видна ладонь. Она отбивает такт.','A hand keeps time just beneath the surface of the molten bronze.'),
  rule:L('Взмах даёт 1 жар. За каждое деление меч бьёт на 10% сильнее. Пятое обжигает на 18. Гром снимает жар.','Each swing adds 1 heat. Every mark adds 10% sword damage. The fifth burns you for 18. Thunder cools the blade.'),
  gift:L('Громовой удар наносит ещё 18 урона.','Thunder deals an extra 18 damage.'),
  epithet:L('Медный король','King of the Kiln'),
  story:[
   L('«Медь с чужой монеты всегда фальшивит». Рута высыпала в горн целую королевскую казну.','“Stolen coin always rings false.” Ruta tipped the royal treasury into the furnace.'),
   L('Она спрятала в отливке десятую ноту. Чтобы её услышать, нужно знать, чьи голоса забрал колокол.','She cast a tenth note into the bronze. To hear it, you had to know whose voices the bell had taken.'),
   L('Рута вынула ладонь из огня. На ней остался отпечаток моего большого пальца. Мы отливали колокол вдвоём.','Ruta drew her palm from the fire. My thumbprint was still there. We had cast the bell together.')
  ],
  hint:L('Жар','Heat'),foe:'bell',first:'warden',hp:[148,202,386],power:[17,20,25]
 },
 deep:{
  zone:2,icon:'fork',color:'#9ee9ef',light:0x6eefff,
  title:L('Десятый удар','The Tenth Toll'),name:L('Звонарь','Ringer'),
  hook:L('Всё это время на том конце верёвки стоял я.','All this time I was the one holding the other end of the rope.'),
  rule:L('В ярости враг бьёт дважды. После парирования жди тень, после ухода — взмах. Следи за второй шкалой.','In fury, attacks come in pairs. Parry and a veil follows. Dodge and a slash follows. Watch the second windup.'),
  story:[L('Я вспомнил Миру, Матвея и Руту. Под водой кто-то тихо назвал моё имя.','I remembered Mira, Matvey and Ruta. Underwater, someone softly spoke my name.')],
  hint:L('Отзвук','Echo'),foe:'echo',first:'echo',hp:[750],power:[31]
 }
}
export function newTales(){
 return Object.fromEntries(PATHS.map(id=>[id,{wins:0,attempts:0,depth:0,fastest:0,precise:0,grave:null}]))
}
export const namesOf=p=>NAMES.filter(id=>p.tales[id].wins>0)
export const hallCount=r=>r.path==='deep'?1:r.path?3:9
export const isFinal=r=>r.index+1===hallCount(r)
export const isMemory=r=>NAMES.includes(r?.path)
export const pathOpen=(p,id)=>id===''||(p.runs>0&&(NAMES.includes(id)||
 (id==='deep'&&p.wins>0&&namesOf(p).length===3&&p.collection.length>=3)))
export const foeLabel=(r,kind=r.foe.kind)=>STORIES[r.path]?.foe===kind&&STORIES[r.path].epithet
export const graveFor=(p,path='')=>path?p.tales[path].grave:p.grave
export function defaultKit(p){
 const order={blade:14,chime:8,spur:16,fang:11,thread:12,heart:9,ash:7,wall:8,shard:12}
 return [...p.collection].sort((a,b)=>(BY_ID[b].score+(order[b]||0))-(BY_ID[a].score+(order[a]||0))).slice(0,3)
}
