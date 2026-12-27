// Check in world coordinates against the movement contract with Stage.
// Catches sliding contacts, doubled root motion and scale/sign mistakes.
import assert from 'node:assert/strict'
import * as T from 'three'
import {createFigure} from '../src/figures.js'

const actors=['hero','husk','warden','hart','bell','cantor','abbess','echo']
const V=(...v)=>new T.Vector3(...v)
const ease=n=>{n=Math.min(1,Math.max(0,n));return n*n*(3-2*n)}
const report=[]
for(const kind of actors){
 const f=createFigure(kind)
 const side=kind==='hero'?-1:1
 const floating=kind==='cantor'||kind==='abbess'
 const boss=['hart','abbess','bell','echo'].includes(kind)
 const root=f.root
 const anchor={x:side===-1?-1.21:boss?1.33:1.21,z:side===-1?.13:-.12,yaw:side===-1?1.27:-1.31}
 const bone=id=>root.getObjectByName(id)
 const pose=(args)=>{ f.pose(args);root.updateMatrixWorld() }
 const joints=(stem)=>[bone(stem+'/'+side),bone(stem+'/'+-side)]
 const ankles=joints('ankle'), knees=joints('knee'),spine=bone('spine')
 const left=V(),right=V()
 let slip=0,pivot=0,gap=0,low=0,air=0,samples=0,minSpread=1,reach=1
 let testType='',worst
 function check(){
  for(const [i,ankle] of ankles.entries()){
   const shin=knees[i]
   const dist=shin.localToWorld(left.set(0,-.45,0)).distanceTo(ankle.getWorldPosition(right))
   if(dist>gap){gap=dist;worst=testType}
   const scale=shin.scale.y
   reach=Math.max(reach,scale)
  }
  minSpread=Math.min(minSpread,ankles[0].getWorldPosition(left).distanceTo(ankles[1].getWorldPosition(right)))
  low=Math.min(low,...ankles.map(a=>new T.Box3().setFromObject(a,true).min.y))
 }
 for(const amount of [1,.89,1.07]){
  const travel=(side===-1?.94:-.92)*amount
  const yaw=anchor.yaw+.07*(1-amount)
  root.rotation.y=yaw
  const plants=[]
  const height=[0,0]
  function walk(u){
   root.position.set(anchor.x-(1-u)*travel,0,anchor.z)
   pose({time:1.37+u*1.66,action:'walk',progress:u,travel,anchor})
  }
  walk(0)
  const start=spine.getWorldPosition(V())
  if(!floating){
   plants.push(ankles.map(a=>a.getWorldPosition(V())))
   walk(1)
   plants.push(ankles.map(a=>a.getWorldPosition(V())))
  }
  for(let i=0;i<=200;i++){
   const u=i/200
   walk(u)
   testType='walk '+u+' '+travel
   if(floating){
    air=Math.max(air,spine.getWorldPosition(left).y-start.y)
    continue
   }
   check()
   for(const [n,a] of ankles.entries()){
    const [a0,a1]=[[.024,.46],[.497,.91]][n]
    const pos=a.getWorldPosition(left)
    height[n]=Math.max(height[n],pos.y-plants[0][n].y)
    if(u>a0&&u<a1)continue
    ++samples
    slip=Math.max(slip,pos.distanceTo(plants[+(u>=a1)][n]))
   }
  }
  if(!floating)assert(height.every(y=>y>.096),kind+' step too shallow')
  else assert(air>.107,kind+' needs a meaningful lift')
 }
 if(!floating){
  root.position.set(anchor.x,0,anchor.z)
  root.rotation.y=anchor.yaw
  pose({time:.71,action:'idle',anchor})
  const toe=kind==='hart'?V(0,-.102,.221):V(0,-.105,.273)
  const planted=ankles[0].localToWorld(toe.clone())
  for(const move of ['s','h','v']){
   for(let i=0;i<=100;i++){
    const progress=i/100
    const shift=ease((progress-.23)/.29)*(1-ease((progress-.61)/.37))
    const hero=side===-1
    root.position.set(anchor.x+(hero?.46:boss?-.31:-.47)*shift,0,anchor.z+(hero?-.13:.17)*shift)
    root.rotation.y=anchor.yaw+(hero?.32:-.28)*shift
    pose({time:2.81+progress,action:move==='s'?'attack':'heavy',move,progress,charge:Math.max(0,Math.min(1,(.52-progress)/.27)),anchor})
    testType=move+' at '+progress
    check()
    pivot=Math.max(pivot,planted.distanceTo(ankles[0].localToWorld(left.copy(toe))))
   }
  }
 }
 f.dispose()
 report.push({kind,samples,slip,pivot,gap,low,minSpread,reach,air,worst})
}
for(const r of report){
 if(!r.samples){console.log(r.kind,'rise',r.air.toFixed(3),'m');continue}
 console.log(r.kind,r.samples,'contacts, stance drift',r.slip.toExponential(2),'rear toe drift',r.pivot.toExponential(2),'ankle gap',r.gap.toExponential(2),'min spread',r.minSpread.toFixed(3))
 assert(r.slip<1e-6,r.kind+' planted foot slid')
 assert(r.pivot<1e-6,r.kind+' toe drifted')
 assert(r.gap<1e-6,r.kind+' ankle gap at '+r.worst)
 assert(r.reach<1.01,r.kind+' overextended shin')
 assert(r.low>-.005,r.kind+' sole crossed through stone')
 assert(r.minSpread>.175,r.kind+' feet got tangled')
}

