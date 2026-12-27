// A tiny sculpting vocabulary for the reliquary. Every rigid bone is baked
// into one vertex-painted mesh, plus a second mesh where it catches fire.
import * as T from 'three';

export const pi = Math.PI;
export const tau = 2 * pi;
export const sides = [-1, 1];
export const fire = hex => hex + 0x1000000;
const vector = (x=0,y=0,z=0) => new T.Vector3(x,y,z);
const point = p => vector(p[0],p[1],p[2]);
const builders = new WeakMap();
const colorCache = new Map();
function color(c) {
  if (!colorCache.has(c)) colorCache.set(c, new T.Color(c & 0xffffff));
  return colorCache.get(c);
}
export function joint(parent, x=0,y=0,z=0) {
  const node = new T.Group();
  parent.add(node);
  node.position.set(x,y,z);
  return node;
}
export function sculpt(node) {
  if (!builders.has(node)) builders.set(node, new Sculpt());
  return builders.get(node);
}
export function bake(root, metal, flame) {
  const bones = [];
  root.traverse(n=>{ if (builders.has(n)) bones.push(n); });
  for (const node of bones) {
    const b = builders.get(node);
    for (let i=0;i<2;i++) {
      const {pos,col} = b.parts[i];
      if (!pos.length) continue;
      const geo = new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
      geo.computeVertexNormals();
      // Project each face onto its dominant plane to avoid stretching
      // the hammered grain on the sides of sabatons and weapon hafts.
      if(!i && metal.map) {
        const uv=new Float32Array(2*pos.length/3);
        const normals=geo.attributes.normal.array;
        for(let v=0;v<pos.length;v+=3){
          const ax=Math.abs(normals[v]),ay=Math.abs(normals[v+1]),az=Math.abs(normals[v+2]);
          uv[2*v/3]=1.34*(ax>ay&&ax>az?pos[v+2]:pos[v]);
          uv[2*v/3+1]=1.34*(ay>az&&ay>ax?pos[v+2]:pos[v+1]);
        }
        geo.setAttribute('uv',new T.BufferAttribute(uv,2));
      }
      const mesh = new T.Mesh(geo,i ? flame : metal);
      mesh.castShadow = i===0;
      mesh.receiveShadow = i===0;
      node.add(mesh);
    }
    builders.delete(node);
  }
}
class Sculpt {
  constructor() {
    this.parts = [{pos:[],col:[]},{pos:[],col:[]}];
    this.seed = 2401;
  }
  face(verts,c,shade=1) {
    const luminous = c >= 0x1000000;
    const {pos,col} = this.parts[luminous ? 1 : 0];
    const {r,g,b} = color(c);
    this.seed=(this.seed*16807)%2147483647;
    const k = shade * (luminous ? 1 : .915+this.seed/2147483647*.17);
    for (let i=1;i<verts.length-1;i++) {
      for (const v of [verts[0],verts[i],verts[i+1]]) {
        pos.push(v[0],v[1],v[2]);
        col.push(k*r,k*g,k*b);
      }
    }
  }
  // A rib is [height, half width, half depth, forward, lateral, scallop].
  // A function can replace a rib for a more intricate profile.
  shell(rows,c,n=12,lo=0,hi=tau,caps=true) {
    let prev;
    for (let j=0;j<rows.length;j++) {
      const row = rows[j];
      const ring=[];
      for (let i=0;i<=n;i++) {
        const a = lo+(hi-lo)*i/n;
        if (typeof row==='function') ring.push(row(a,i));
        else {
          const [y,rx,rz=rx,z=0,x=0,dip=0] = row;
          ring.push([x+rx*Math.sin(a),y-dip*Math.cos(a),z+rz*Math.cos(a)]);
        }
        if (j && i) {
          const paint = typeof c==='function' ? c(i-1,j-1,a) : c;
          this.face([prev[i-1],prev[i],ring[i],ring[i-1]],paint,1+.05*Math.cos(a*3.5));
        }
      }
      if (caps && hi-lo>tau-.001 && (!j||j===rows.length-1)) {
        const paint = typeof c==='function' ? c(0,j?j-1:0,0) : c;
        const disc=ring.slice(0,-1);
        this.face(j?disc.reverse():disc,paint,.92);
      }
      prev=ring;
    }
  }
  // Sweeps a variable-width tube along a path. The projected previous
  // normal avoids a sudden twist where a horn turns through vertical.
  path(points,c,n=6) {
    let normal, prev;
    const spine=points.map(point);
    for (let j=0;j<spine.length;j++) {
      const p=spine[j], r=points[j][3];
      const axis=spine[Math.min(spine.length-1,j+1)].clone()
        .sub(spine[Math.max(0,j-1)]).normalize();
      if (!normal || Math.abs(normal.dot(axis))>.999)
        normal = Math.abs(axis.x)>.87 ? vector(0,0,1) : vector(1,0,0);
      normal.addScaledVector(axis,-axis.dot(normal)).normalize();
      const other=vector().crossVectors(normal,axis);
      const ring = [];
      for (let i=0;i<n;i++) {
        const a=tau*i/n;
        const q=p.clone().addScaledVector(normal,r*Math.cos(a))
          .addScaledVector(other,r*Math.sin(a));
        ring.push(q.toArray());
      }
      if (prev) for (let i=0;i<n;i++) {
        const h=(i+1)%n;
        this.face([prev[i],prev[h],ring[h],ring[i]],typeof c==='function'?c(i,j-1):c);
      }
      if (!j||j===spine.length-1)
        this.face(j?[...ring].reverse():ring,typeof c==='function'?c(0,j?j-1:0):c);
      prev=ring;
    }
  }
  rod(a,b,r,c,end=r,n=6) {
    this.path([[...a,r],[...b,end]],c,n);
  }
  egg(x,y,z,w,h,d,c,n=10,layers=6) {
    const rings=[];
    for (let i=0;i<=layers;i++) {
      const a=pi*(i/layers-.5), rr=Math.max(.001,Math.cos(a));
      rings.push([y+Math.sin(a)*h,w*rr,d*rr,z,x]);
    }
    this.shell(rings,c,n,0,tau,false);
  }
  // Repoussé plate. Boundary points can be noncoplanar, so ridges show up
  // naturally at the peak and catch light as the figure turns.
  plate(edge,peak,c) {
    for(let i=0;i<edge.length;i++) {
      this.face([edge[i],edge[(i+1)%edge.length],peak],typeof c==='function'?c(i):c);
    }
  }
  // A vertical wheel with its face in the XY plane.
  wheel(x,y,z,rx,ry,r,c,n=24,start=0,end=tau) {
    const points=[];
    for(let i=0;i<=n;i++){
      const a=start+(end-start)*i/n;
      points.push([x+rx*Math.sin(a),y+ry*Math.cos(a),z,r]);
    }
    this.path(points,c,5);
  }
}
