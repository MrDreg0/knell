// All player-facing content is local. The language can change during a run.
export const L=(ru,en)=>({ru,en})
export const FLOORS=[
  L('Затопленный клуатр','Drowned Cloister'),
  L('Склеп терний','Ossuary of Thorns'),
  L('Медная звонница','Brazen Belfry')
]
export const PROLOGUE=L('Девять ударов унесли город под воду. Верни его голос.','Nine tolls sank a city. Bring back its voice.')
export const LAWS=[
 {id:'tide', icon:'wave',name:L('Прилив','High tide'),desc:L('Каждый третий удар меча лечит на 4. Враги бьют на 15% сильнее.','Every third sword hit heals 4. Enemies deal 15% more damage.')},
 {id:'glass',icon:'shard',name:L('Стеклянные кости','Glass bones'),desc:L('Обе стороны наносят на 35% больше урона.','Both sides deal 35% more damage.')},
 {id:'eclipse',icon:'sun',name:L('Чёрное солнце','Black sun'),desc:L('Фляги лечат вдвое слабее. Громовой удар лечит на 9 больше.','Flasks heal half as much. Thunder heals 9 extra.')},
 {id:'rush',icon:'wind',name:L('Буря','Gale'),desc:L('Меч на 30% быстрее. Враги атакуют на 25% чаще.','Swing 30% faster. Enemies attack 25% more often.')},
 {id:'debt',icon:'crown',name:L('Дань мёртвых','Dead man’s tithe'),desc:L('Бой начинается с полного звона. У врагов на 20% больше здоровья.','Begin each duel with full resonance. Foes have 20% more health.')},
 {id:'vigil',icon:'flame',name:L('Бдение','Vigil'),desc:L('С флягами нельзя спуститься. Каждая победа восстанавливает ещё 23 здоровья.','Start without flasks. Each victory restores an extra 23 health.')}
]
export const ENEMIES={
 echo:{name:L('Утонувший звонарь','Drowned Ringer'),icon:'fork',speed:3.25,power:1,armor:1,moves:'shvs',fury:'hsvh',lore:L('На девятом ударе я выпустил верёвку. Тот, кто отражался в воде, держится за неё до сих пор.','On the ninth toll I let go of the rope. The man in the water never did.')},

 husk:{name:L('Утопший палач','Drowned Headsman'),icon:'axe',speed:3.04,power:1,armor:1,moves:'sshs',lore:L('Его топор ещё помнит, как рубить канаты.','His axe still remembers how to cut a mooring line.')},
 cantor:{name:L('Певчая без лица','Faceless Cantor'),icon:'veil',speed:2.88,power:.92,armor:1.03,moves:'svshv',lore:L('У певчих отняли лица, чтобы вода не входила в рот.','They took the singers’ faces so the water could never fill their mouths.')},
 warden:{name:L('Тюремщик','Gaoler'),icon:'tower',speed:3.57,power:1.16,armor:1.09,moves:'hsvh',lore:L('Двери сгнили. Он всё ещё охраняет ключи.','The doors have rotted away. He still guards the keys.')},
 hart:{name:L('Олень из кости','The Ossuary Hart'),icon:'antler',speed:3.02,power:1,armor:1,moves:'ssvhs',fury:'vhsh',lore:L('Среди рогов уцелели гнёзда. В каждом по медной монете.','There are nests among its antlers. Each holds a single copper coin.')},
 abbess:{name:L('Игуменья терний','Abbess of Thorns'),icon:'rose',speed:2.86,power:1,armor:1,moves:'vshsv',fury:'vshv',lore:L('Терновый венец впился ей в память. Она забыла, кого хоронили.','The thorns bit into her memory. She forgot whom they buried.')},
 bell:{name:L('Король-колокол','The Bell King'),icon:'bell',speed:2.98,power:1,armor:1,moves:'shvhs',fury:'hvshv',lore:L('Человек, приказавший звонить, сам стал колоколом.','The man who ordered the toll became the bell.')}
}
export const STORY=[
 L('Под первой плитой я нашёл свою лодку. Вёсла кто-то унёс.','Under the first flagstone I found my boat. Someone had taken the oars.'),
 L('В книге мёртвых вместо имён стояли ноты.','The book of the dead held notes in place of names.'),
 L('Из рогов посыпались монеты. Когда-то ими платили за переправу.','Coins fell from the antlers. They once paid for a crossing.'),
 L('На ступенях я узнал почерк сестры. «Не буди нас».','I knew my sister’s hand on the steps. “Let us sleep.”'),
 L('Вода поднималась снизу. Она пахла горячей медью.','The water was rising from below. It smelled of hot copper.'),
 L('Игуменья шепнула, что город ещё жив. У него осталось одно дыхание.','The abbess whispered that the city lived. It had one breath left.'),
 L('Я помню эту верёвку. В ночь потопа она содрала мне кожу с ладоней.','I remember this rope. On the night of the flood it tore the skin from my hands.'),
 L('Король велел бить девять раз. Я был его звонарём.','The king ordered nine tolls. I was his bell ringer.'),
 L('Под водой разом открылись тысячи глаз. На этот раз выбирать мне.','A thousand eyes opened beneath the water. This time the choice was mine.')
]
export const ENDINGS=[
 {icon:'bell',name:L('Позвонить','Ring the bell'),title:L('Город на рассвете','The City at Dawn'),desc:L('Поднять город. Остаться на месте короля.','Raise the city. Take the king’s place.'),text:L('Колокол вдохнул вместо меня. На площади заговорили люди. Я слышу, как сестра кричит моё имя, но могу ответить ей только звоном.','The bell took my breath. Voices filled the square. I hear my sister calling my name, but I can only answer with a toll.')},
 {icon:'shard',name:L('Рассечь бронзу','Split the bronze'),title:L('Тихая переправа','The Silent Crossing'),desc:L('Отпустить мёртвых. Вернуться к лодке.','Release the dead. Return to the boat.'),text:L('Из трещины хлынули тысячи имён. Сестра вышла из воды, села на нос лодки и протянула мне оба весла. До рассвета мы гребли молча.','A thousand names poured through the crack. My sister climbed out of the water, sat in the bow and handed me both oars. We rowed in silence until dawn.')},
 {icon:'bridge',name:L('Назвать их по имени','Speak their names'),title:L('Мост из огней','A Bridge of Lights'),desc:L('Вернуть голос каждому, кто остался под водой.','Give every soul beneath the water a voice.'),text:L('Я назвал троих. Они подхватили и назвали ещё сотню. До утра мы с сестрой стояли у моста и слушали, как город по одному возвращал себе жителей.','I named three people. They called out a hundred more. My sister and I stood on the bridge until dawn, listening as the city welcomed its people home, one by one.')}
]
// Score expresses a neutral autopilot preference. Injuries and synergies adjust it.
const relic=(id,icon,score,ru,en,what,how)=>({id,icon,score,name:L(ru,en),desc:L(what,how)})
export const RELICS=[
 relic('fang','blade',82,'Клык из слоновой кости','Ivory fang','+25% к урону меча и ответных ударов.','+25% sword and riposte damage.'),
 relic('heart','heart',74,'Сердце водолаза','Diver’s heart','+36 к пределу здоровья. Сразу лечит на 36.','+36 maximum health. Heal 36 now.'),
 relic('thread','wind',86,'Шёлк певчей','Cantor’s silk','На 24% больше взмахов меча в секунду.','24% more sword swings per second.'),
 relic('chime','bell',80,'Короткий язык','Short clapper','Для громового удара нужно на 2 деления звона меньше.','Thunder needs 2 fewer resonance marks.'),
 relic('vessel','flask',64,'Сосуд из соли','Salt vessel','Две полные фляги сейчас. Каждая лечит на 12 больше.','Gain 2 flasks now. All flasks heal 12 extra.'),
 relic('wall','tower',85,'Рёбра башни','Tower ribs','Получай на 20% меньше урона.','Take 20% less damage.'),
 relic('blade','sun',72,'Осколок молнии','Shard of lightning','Громовой удар наносит вдвое больше урона.','Thunder deals double damage.'),
 relic('thorns','rose',68,'Шиповник','Briar','Каждая рана возвращает врагу 16 урона.','Deal 16 back each time you are wounded.'),
 relic('ember','flame',66,'Алое масло','Scarlet oil','Каждый удар меча лечит на 2.','Each sword hit heals 2.'),
 relic('ash','feather',76,'Последнее перо','Last feather','Один раз за спуск переживи смерть с 45% здоровья.','Survive a fatal blow once this descent with 45% health.'),
 relic('wrath','axe',67,'Топор звонаря','Ringer’s axe','При здоровье ниже половины наноси на 65% больше урона.','Deal 65% extra damage below half health.'),
 relic('shell','wave',77,'Раковина','Conch','В начале боя поглощает первые 16 урона.','Absorb the first 16 damage of each duel.'),
 relic('mercy','veil',72,'Вуаль милости','Veil of mercy','При полном звоне громовой удар лечит на 10 больше.','Thunder heals an extra 10.'),
 relic('spur','antler',63,'Рог возмездия','Horn of reprisal','Парирование наносит тройной ответный урон. Уклонение добавляет 2 деления звона.','Triple riposte damage. Dodging adds 2 extra marks.'),
 relic('wax','candle',62,'Тихий воск','Quiet wax','Парирование и уклонение лечат на 8. Окно защиты шире на 0,18 с.','Parrying and dodging heal 8. Defend 0.18 s earlier.'),
 relic('crown','crown',59,'Венец должника','Debtor’s crown','+40% к урону обеих сторон. Вдвое больше эха за победы.','Both sides deal 40% more damage. Double echoes from victories.'),
 relic('shard','shard',69,'Чёрное стекло','Obsidian','Каждый четвёртый взмах наносит тройной урон.','Every fourth swing deals triple damage.'),
 relic('key','key',71,'Ключ от крипты','Crypt key','При входе в зал верни 14 здоровья и добавь 2 деления звона.','Enter each hall with 14 extra health and 2 more marks.')
]
export const BY_ID=Object.fromEntries(RELICS.map(r=>[r.id,r]))
export const UPGRADES=[
 {id:'body',icon:'heart',name:L('Тело','Body'),desc:L('+12 к здоровью','+12 maximum health'),max:5},
 {id:'steel',icon:'blade',name:L('Сталь','Steel'),desc:L('+1 к урону меча','+1 sword damage'),max:5},
 {id:'grace',icon:'flask',name:L('Благодать','Grace'),desc:L('+6 лечения от фляги','+6 healing per flask'),max:4}
]
export const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX']


// A vow is an altar loadout. It can change only between descents.
export const OATHS={
 bell:{icon:'bell',name:L('Обет звона','Oath of the Bell'),desc:L('Автопоход учитывает здоровье и сочетания реликвий звона.','Balanced. Autoplay weighs survivability and resonance combos.')},
 frost:{icon:'shard',name:L('Обет льда','Oath of Frost'),desc:L('Щит 22 за зал, +4 за круг. На защиту +0,10 с. Меч −12%. Выбор в пользу защиты.','Gain 22 ward each hall, +4 per extra cycle. Defend 0.10 s earlier. Sword damage −12%. Favors protection.')},
 cinder:{icon:'flame',name:L('Обет пепла','Oath of Cinders'),desc:L('Меч +27%. Предел здоровья −32. Автопоход усиливает атаку.','Sword damage +27%. Maximum health −32. Autoplay favors offensive relics.')}
}
