// Sample in shoulder coordinates. Grips on the hammer are checked against
// its own frame, so even a tilted or offset imported pose is exercised.
import * as T from 'three'
import assert from 'node:assert/strict'
import {createFigure} from '../src/figures.js'
const V=(...xyz)=>new T.Vector3(...xyz)
const round=v=>+v.toFixed(4)
const debug=process.argv.includes('--debug')
// Elliptical samples of the breastplate and belt in spine space.
const hull=[[-.05,.204,.17],[.16,.18,.15],[.26,.19,.166],[.43,.255,.202],[.531,.269,.169],[.6,.195,.125],[.65,.12,.106]]
function clearance(v,width){
 if(v.y<hull[0][0]||v.y>hull.at(-1)[0])return Infinity
 let i=1
 while(hull[i][0]<v.y)i++
 const [y,w,d]=hull[i-1], [h,W,D]=hull[i]
 const t=(v.y-y)/(h-y)
 return Math.hypot(v.x/width/(w+(W-w)*t),v.z/(d+(D-d)*t))
}
for(const [kind,memory] of [['bell',''],['bell','forge'],['warden','']]){
 const rig=createFigure(kind,'bell',memory)
 const joint=name=>rig.root.getObjectByName(name)
 const root=joint('weapon/1')
 const cap=new Map()
 root.traverse(node=>{
  if(!node.isMesh)return
  const pos=node.geometry.attributes.position
  for(let i=0;i<pos.count;i++)if(pos.getY(i)<-.271){
   const point=V().fromBufferAttribute(pos,i)
   cap.set(point.toArray().join(),point)
  }
 })
 assert(cap.size>8)
 const hands=[1,-1].map(s=>({e:joint('elbow/'+s),w:joint('hand/'+s),s:joint('shoulder/'+s)}))
 const dir=V(),forearm=V(),p=V(),q=V(),off=V()
 const face=V(0,.754,.041), heart=V(0,.42,.042)
 const stats=new Map()
 let samples=0,summary={}
 const hit=V()
 const measure=(name,value,tag,invert=false)=>{
  if(!summary[name]||((summary[name].value<value)!==invert))summary[name]={value,tag}
 }
 function check(a){
  samples++
  rig.pose(a)
  rig.root.updateMatrixWorld()
  const id=a.action+'/'+(a.move||'-'),tag=id+'@'+a.progress.toFixed(2)
  const row=stats.get(id)||{lead:0,rear:0,al:0,ar:0,face:10,heart:10}
  dir.set(0,1,0).applyQuaternion(root.quaternion)
  const line=new T.Line3(p.copy(root.position).addScaledVector(dir,-.318),q.copy(root.position).addScaledVector(dir,kind==='bell'?1.56:1.26))
  const gap=line.closestPointToPoint(face,true,off).distanceTo(face)
  const chest=line.closestPointToPoint(heart,true,off).distanceTo(heart)
  measure('face',gap,tag,true)
  measure('heart',chest,tag,true)
  for(const vertex of cap.values()){
   off.copy(vertex).applyQuaternion(root.quaternion).add(root.position)
   measure('armor',clearance(off,kind==='bell'?1.36:1.23),tag,true)
  }
  row.face=Math.min(row.face,gap)
  row.heart=Math.min(row.heart,chest)
  for(const [i,{e,w,s}] of hands.entries()){
   const reach=w.position.distanceTo(s.position)
   const alignment=Math.abs(forearm.subVectors(w.position,e.position).normalize().dot(dir))
   const offset=off.subVectors(w.position,root.position),axial=offset.dot(dir)
   measure('radial',offset.addScaledVector(dir,-axial).length(),tag)
   measure('reach',reach,tag+' hand '+i)
   measure('butt',axial,tag,true)
   measure('top',axial,tag)
   measure('axis',off.set(0,1,0).applyQuaternion(w.quaternion).distanceTo(dir),tag)
   measure('alignment',alignment,tag+' hand '+i)
   const mark=i?'rear':'lead',ang=i?'ar':'al'
   row[mark]=Math.max(row[mark],reach)
   row[ang]=Math.max(row[ang],alignment)
   row[mark+'Min']=Math.min(row[mark+'Min']??1,axial)
   row[mark+'Max']=Math.max(row[mark+'Max']??-1,axial)
   const mismatch=e.localToWorld(off.set(0,-.331,0)).distanceTo(w.getWorldPosition(q))
   measure('wrist',mismatch,tag+' hand '+i)
  }
  if(!a.hit&&a.action==='heavy'&&a.progress===.52)rig.tip.getWorldPosition(hit)
  stats.set(id,row)
 }
 for(const action of ['idle','walk','victory','death','dodge','guard','hurt','kneel']){
  for(let i=0;i<=100;i++)check({action,time:1.37+i*.05,progress:i/100,hit:action==='hurt'?1-i/100:0})
 }
 for(const move of ['s','h','v'])for(const hit of [0,.58]){
  for(let i=0;i<=100;i++)check({action:'idle',move,hit,time:1.37+i*.03,progress:i/100,charge:i/100})
  for(let i=0;i<=100;i++)check({action:move==='s'?'attack':'heavy',move,hit,time:1.37+i*.03,progress:i/100,charge:Math.max(0,Math.min(1,(.52-i/100)/.27))})
 }
 const angle=Math.acos(summary.alignment.value)*180/Math.PI
 console.log(memory||kind,samples,'poses, tip contact',hit.toArray().map(round),
  'min angle',angle.toFixed(1),'degrees, grip error',summary.radial.value.toExponential(2),'max wrist gap',summary.wrist.value.toExponential(2))
 if(debug){
  console.table(Object.fromEntries(Array.from(stats,([k,row])=>[k,Object.fromEntries(Object.entries(row).map(([n,v])=>[n,round(v)]))])))
  console.log(summary)
 }
 assert(summary.radial.value<1e-6&&summary.axis.value<1e-6,kind+' lost contact with the shaft')
 assert(summary.wrist.value<1e-6,kind+' detached wrist')
 assert(summary.reach.value<.675,kind+' overextended elbow')
 assert(summary.butt.value>-.27&&summary.top.value<.32,kind+' hand is off the handle')
 assert(angle>43,kind+' shaft overlaps forearm')
 assert(summary.face.value>.34,kind+' passes through the face')
 assert(summary.armor.value>1,kind+' pommel crossed the breastplate at '+summary.armor.tag)
 rig.dispose()
}

