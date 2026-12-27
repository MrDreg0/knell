import names from '../audio/names.mp3'
import tide from '../audio/tide.mp3'
import bronze from '../audio/bronze.mp3'
import toll from '../audio/toll.mp3'
import {bossOf} from './game.js'

// The four original recordings are embedded in the release. Every combat
// transient is generated in this graph to follow the timing of each impact.
const media={tide,bronze,toll,names}
export class Sound{
 constructor(settings){this.s=settings;this.tracks={};this.data={};this.want='tide';this.active=true;this.quiet=false}
 wake(){
  if(!this.s.sound)return
  try{
   if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
   const c=this.ctx=new (window.AudioContext||window.webkitAudioContext)()
   this.out=c.createGain()
   const limit=c.createDynamicsCompressor()
   limit.threshold.value=-8;limit.ratio.value=8;limit.knee.value=6
   this.music=c.createGain();this.bus=c.createGain()
   this.music.connect(this.out);this.bus.connect(this.out);this.out.connect(limit);limit.connect(c.destination)
   const noise=this.noise=c.createBuffer(1,Math.floor(c.sampleRate*.65),c.sampleRate)
   const a=noise.getChannelData(0)
   for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
   this.levels()
   for(const [name,url] of Object.entries(media)){
    const decoded=atob(url.split(',')[1]),buf=new Uint8Array(decoded.length)
    for(let i=0;i<buf.length;i++)buf[i]=decoded.charCodeAt(i)
    c.decodeAudioData(buf.buffer).then(data=>{
     this.data[name]=data
     if(name==='toll'){
      if(this.owed)this.toll(this.owed)
      this.owed=0;return
     }
     const amp=c.createGain(),track=c.createBufferSource()
     amp.gain.value=0;track.buffer=data;track.loop=true
     track.connect(amp);amp.connect(this.music);track.start()
     this.tracks[name]=amp
     this.levels()
    }).catch(()=>{})
   }
  }catch{this.ctx=null}
 }
 levels(){
  if(!this.ctx||!this.out)return
  const t=this.ctx.currentTime
  this.out.gain.setTargetAtTime(this.s.sound&&this.active?.8:0,t,.07)
  this.bus.gain.setTargetAtTime(this.s.sfx/100,t,.06)
  this.music.gain.setTargetAtTime((this.quiet?.23:.64)*this.s.music/100,t,.22)
  for(const [id,g] of Object.entries(this.tracks))g.gain.setTargetAtTime(id===this.want?1:0,t,.49)
 }
 update(r,paused,chart=false){
  const playing=r&&bossOf(r)&&['enter','fight','fall'].includes(r.mode)
  this.want=playing?'bronze':(r?.path||chart)?'names':'tide'
  this.quiet=paused;this.active=!document.hidden
  this.levels()
 }
 toll(rate=1){
  if(!this.ctx||!this.s.sound)return
  if(!this.data.toll){this.owed=rate;return}
  const c=this.ctx,s=c.createBufferSource(),g=c.createGain()
  s.buffer=this.data.toll;s.playbackRate.value=rate
  g.gain.value=.81;s.connect(g);g.connect(this.bus);s.start()
 }
 tone(hz,to,len,gain,pan=0,delay=0,wave='sine'){
  const c=this.ctx,t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain(),p=c.createStereoPanner()
  o.type=wave;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+len)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.004)
  g.gain.exponentialRampToValueAtTime(.0001,t+len)
  p.pan.value=pan;o.connect(g);g.connect(p);p.connect(this.bus)
  o.start(t);o.stop(t+len+.01)
 }
 air(from,to,len,amp,pan,attack=.005){
  const c=this.ctx,t=c.currentTime,b=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain(),p=c.createStereoPanner()
  q.type='bandpass';q.Q.value=.81;q.frequency.setValueAtTime(from,t);q.frequency.exponentialRampToValueAtTime(to,t+len)
  b.buffer=this.noise;p.pan.value=pan
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+attack);g.gain.exponentialRampToValueAtTime(.0001,t+len)
  b.connect(q);q.connect(g);g.connect(p);p.connect(this.bus);b.start(t,Math.random()*.06);b.stop(t+len+.01)
 }
 hit(pan=.2,heavy=false){
  this.air(4210,520,.23,.42,pan)
  this.tone(174,47,.27,heavy?.51:.31,pan)
  for(const f of [372,743,1830,3515])this.tone(f,f*.88,heavy?.42:.22,.055,pan,.008)
 }
 play(k,d={},r){
  if(!this.ctx||!this.s.sound||!this.active)return
  switch(k){
   case 'click':this.air(2800,920,.095,.12,0);this.tone(510,300,.09,.06);break
   case 'step':{
    if(d.fly){this.air(610,1880,.56,.11,.51,.22);break}
    const pan=d.foe?.47:-.47
    this.air(d.heavy?730:1360,280,.13,d.heavy?.23:.15,pan)
    this.tone(d.heavy?121:171,d.heavy?42:61,.19,d.heavy?.237:.142,pan)
    this.air(4910,1930,.099,.07,pan,.018)
    break
   }
   case 'reply':this.air(1200,3290,.34,.21,.44,.16);break
   case 'ritual':
    if(d.id==='drain')this.air(630,188,.33,.21,-.42)
    else if(d.id==='cool'||d.id==='bloom')this.air(180,990,.45,.14,-.3,.14)
    else this.air(1690,78,.48,.32,0,.11)
    break
   case 'swing':this.air(d.thunder?260:520,2400,d.thunder?.45:.28,.29,-.25,d.thunder?.24:.13);break
   case 'strike':this.air(900,200,.32,.42,.3,.11);break
   case 'hit':
    if(d.kind==='parry')break
    this.hit(.24,d.kind==='thunder')
    if(d.kind==='thunder'){this.air(440,130,.54,.63,.12);this.tone(110,44,.73,.34,0,.07)}
    break
   case 'guard':
    if(d.precise){
     this.air(1760,8180,.18,.17,-.09)
     for(const f of [973,2007,3164])this.tone(f,f*.996,.83,.056,-.08,.047)
    }
    if(d.type==='dodge'){this.air(1820,740,.3,.23,-.44,.035);break}
    this.hit(-.21,true)
    for(const [i,f] of [720,1716,2482,4170].entries())this.tone(f,f*.991,.78-i*.07,.09,-.13)
    break
   case 'wound':this.hit(-.24,true);this.air(1100,80,.31,.49,-.18);break
   case 'warn':this.tone(d.move==='v'?460:190,d.move==='v'?750:140,.54,.071,.31);break
   case 'window':this.tone(1050,840,.14,.051,.28);break
   case 'flask':case 'rebirth':this.air(180,1440,.53,.25,-.23,.21);this.tone(454,907,.51,.067,-.23);break
   case 'fury':this.toll(.67);this.air(230,451,.5,.38,.4,.25);break
   case 'summon':case 'upgrade':case 'vow':case 'take':this.tone(646,611,.53,.11);this.tone(1702,1610,.7,.06,.21,.02);break
   case 'mode':
    if(d.mode==='enter'&&r.index===0&&!bossOf(r))this.toll(.92)
    if(d.mode==='enter'&&bossOf(r))this.toll(.74)
    if(d.mode==='fall')this.toll(.52)
    if(d.mode==='clear')this.toll(r.index===8?.69:1.24)
    if(d.mode==='won'||d.mode==='rescued')this.toll(r.ending===2?1.33:r.ending?.83:1.05)
    break
  }
 }
}
