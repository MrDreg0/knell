import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {STORIES} from './memories.js'

// A small brass reliquary accompanies the ringer. Long ribs, glass, chain
// and the pierced crown are separate solids. Bake the cage into one draw.
export function companion(scene,halo){
 const group=new T.Group(),metal=[],shine=[],z=new T.Vector3(0,1,0)
 const add=(list,g,x,y,z,color)=>{
  g.translate(x,y,z)
  const o=g.index?g.toNonIndexed():g
  if(o!==g)g.dispose()
  const c=new T.Color(color),rgb=[]
  for(let i=0;i<o.attributes.position.count;i++)rgb.push(c.r,c.g,c.b)
  o.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  o.deleteAttribute('uv');list.push(o)
 }
 const gold=0xcfa464,dark=0x67452c
 const rod=(a,b,r,c)=>{
  const d=new T.Vector3().subVectors(b,a)
  const g=new T.CylinderGeometry(r,r,d.length(),5)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(z,d.normalize()))
  add(metal,g,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,c)
 }
 const cone=(y,h,r,s,c)=>add(metal,new T.CylinderGeometry(r,s,h,6),0,y,0,c)
 cone(.086,.024,.116,.087,gold);cone(.118,.04,.041,.13,dark)
 cone(.146,.017,.038,.055,gold);cone(-.105,.033,.085,.096,gold);cone(-.146,.06,.088,.008,dark)
 add(metal,new T.TorusGeometry(.034,.007,5,12),0,.186,0,gold)
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3,x=Math.sin(a),q=Math.cos(a)
  rod(new T.Vector3(.084*x,-.109,.084*q),new T.Vector3(.102*x,.085,.102*q),.008,gold)
  rod(new T.Vector3(.126*x,.104,.126*q),new T.Vector3(.038*x,.137,.038*q),.006,gold)
 }
 add(shine,new T.CylinderGeometry(.078,.061,.167,6),0,-.006,0,0xfffcf2)
 add(shine,new T.OctahedronGeometry(.026),0,-.199,0,0xfff3cc)
 const glow=new T.MeshBasicMaterial({vertexColors:true}),brass=new T.MeshStandardMaterial({flatShading:true,vertexColors:true,metalness:.51,roughness:.4})
 for(const [list,mat] of [[metal,brass],[shine,glow]]){
  group.add(new T.Mesh(mergeGeometries(list),mat));list.forEach(g=>g.dispose())
 }
 const haze=new T.Sprite(new T.SpriteMaterial({map:halo,opacity:.39,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 group.add(haze)
 const n=16,fireflies=new T.BufferGeometry()
 const pos=new T.Float32BufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 fireflies.setAttribute('position',pos)
 const motes=new T.Points(fireflies,new T.PointsMaterial({size:.044,map:halo,transparent:true,opacity:.92,depthWrite:false,blending:T.AdditiveBlending}))
 motes.frustumCulled=false;group.add(motes);group.visible=false;scene.add(group)
 let last='',pulse=0
 return {
  shine(){pulse=1},
  tick(id,x,y,z,t,dt,reduced,small){
   group.visible=!!id
   if(!id){pulse=0;return}
   const tone=STORIES[id]
   if(last!==id){
    haze.material.color.setHex(tone.light);motes.material.color.copy(haze.material.color)
    glow.color.copy(haze.material.color).lerp(new T.Color(0xffedaa),.54).multiplyScalar(1.31)
    last=id;pulse=.69
   }
   pulse=reduced?0:pulse*Math.exp(-5*dt)
   const tm=reduced?1:t
   group.position.set(x+.058*Math.cos(tm*1.34),y+.068*Math.sin(tm*2.1)+.06*pulse,z+.13*Math.cos(tm*1.65))
   group.rotation.set(.07*Math.sin(tm*1.12),.55*tm,.13*Math.cos(tm*1.32))
   const size=(small?.69:.86)*(1+.15*pulse)
   group.scale.setScalar(size)
   haze.scale.setScalar(1.01+.16*Math.sin(tm*3.57)+pulse*.83);haze.material.opacity=.68+pulse*.2
   for(let i=0;i<n;i++){
    const u=(tm*(.18+(i%3)*.044)+i/n)%1,a=i*1.94+tm*.62
    const r=(.16+.17*u+.37*pulse)*Math.sin(Math.PI*u)
    pos.setXYZ(i,Math.sin(a)*r,(u-.22)*.67,Math.cos(a)*r)
   }
   pos.needsUpdate=true
  }
 }
}
