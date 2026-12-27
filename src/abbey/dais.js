import * as T from 'three';
import { Batch, π, τ, polar, dice, tint, glaze } from './masons.js';

const ink = 0x11151c;
const brass = 0xae8552, shadow = 0x594431, gilt = 0xe7bc76;
const at = (r, a, y = .001) => polar(0,y,0,r,a);

export function dais(parent, mat) {
  const stone = new Batch(), metal = new Batch(), inlay = new Batch(), rand = dice(15489);
  // Courses are laid in staggered voussoirs. The recessed mortar continues
  // under the brass, so hairline seams still read at very shallow angles.
  stone.turn(ink,0,0,[[-.78,3.22],[-.65,3.29],[-.6,3.29],[-.55,3.16],[-.14,3.16],[-.09,3.2],[-.032,3.2],[-.032,0]],96);
  const bands = [
    [0, .52, 9, 0x475257], [.54,1.04,18,0x424e53], [1.07,1.56,18,0x454f55],
    [1.57,1.96,27,0x424e55], [1.984,2.12,36,0x333f49], [2.14,2.58,27,0x404850],
    [2.59,2.87,36,0x423d3a], [2.88,3.21,36,0x424a50]
  ];
  bands.forEach(([inner,outer,n,col], k) => {
    const origin = k%2 === 0 ? 0 : π/n, step = τ/n;
    for (let j=0;j<n;j++) {
      const start = origin+step*j+.005/outer, end = origin+step*(j+1)-.005/outer;
      const shade = tint(col,.69+rand()*.52);
      const y = -.005 - rand()*.008, edge = k===7 ? .027 : .009;
      const outline = [], facing = [], pivot = at((inner+outer)/2,(start+end)/2,y);
      const r = outer - (k===7 && rand()<.12 ? .05 + rand()*.12 : rand()*.007);
      const sections = k===0 ? 5 : 3;
      for (let t=0;t<=sections;t++) {
        const a = start+(end-start)*t/sections;
        outline.push(at(r-edge,a,y));
        facing.push(at(r,a,y-.013));
      }
      for (let t=sections;t>=0;t--) {
        const a = start+(end-start)*t/sections;
        outline.push(at(inner+edge,a,y));
        facing.push(at(inner,a,y-.013));
      }
      for (let t=0;t<outline.length;t++) {
        const next = (t+1)%outline.length;
        stone.face(shade,pivot,outline[next],outline[t]);
        stone.face(tint(shade,1.12),outline[t],outline[next],facing[next],facing[t]);
        if (k===7 && t<sections) {
          const p = facing[t], q = facing[next];
          stone.face(tint(shade,.72),p,q,[q[0],-.16,q[2]],[p[0],-.16,p[2]]);
        }
      }
      if (rand()<.4) {
        const a = start + (.12+rand()*.76)*(end-start);
        let u = at(r-edge, a, y+.001);
        const count = 3+Math.floor(rand()*6);
        for (let m=0;m<count;m++) {
          const v = at(r - edge - (r-inner-2*edge)*(m+1)/count,
            a+(rand()-.5)*.074/r, y+.001);
          stone.stroke(ink,u,v,.023*(1-m/count),.012*(1-m/count));
          if (rand()<.4) stone.stroke(ink,u,at(r-.08-(r-inner)*m/count,a+.05/r,y+.001),.01,0);
          u = v;
        }
      }
    }
  });
  // The inner brass rosette is a ninefold bell seal. The second dial marks
  // eight survivable tolls and one long blade for the final threshold.
  for (const [r,w,c] of [[.08,.02,gilt],[.16,.012,brass],[.49,.014,brass],[.525,.026,shadow],
    [1.02,.009,brass],[1.055,.027,brass],[1.935,.01,gilt],[1.97,.024,brass],
    [2.12,.012,shadow],[2.14,.009,gilt],[2.57,.016,brass],[2.61,.008,shadow],[2.82,.01,gilt],[2.87,.018,brass],
    [3.13,.024,shadow]]) metal.ring(c,0,-.001,0,r,w,126);
  for (let i=0;i<9;i++) {
    const a = τ*i/9;
    // Long pointed enamel leaves, shorter counterspokes and cast lugs.
    for (const d of [-1,1]) {
      const petal = [at(.17,a),at(.57,a+.105*d),at(.94,a)];
      metal.stroke(brass,petal[0],petal[1],.009,.023).stroke(brass,petal[1],petal[2],.023,.002);
      metal.stroke(shadow,at(1.1,a+.058*d),at(1.64,a),.011,.002);
      metal.stroke(brass,at(2.22,a+.135*d),at(2.48,a),.009);
      metal.stroke(brass,at(2.22,a+.135*d),at(2.35,a+.19*d),.009);
    }
    inlay.face(0x92724a,at(.35,a,.002),at(.55,a+.055,.002),at(.81,a,.002),at(.55,a-.055,.002));
    metal.stroke(gilt,at(.18,a+π/9),at(.42,a+π/9),.024,.004);
    metal.stroke(0xa58a63,at(1.53,a+π/9),at(1.9,a+π/9),.023,.004);
    const [x,,z] = at(2.34,a);
    metal.ring(gilt,x,0,z,.12,.015,16);
    metal.ring(brass,x,0,z,.074,.012,9);
    metal.face(brass,at(2.24,a,.0005),at(2.34,a+.024,.0005),at(2.44,a,.0005),at(2.34,a-.024,.0005));
    const [bx,,bz] = at(3.02,a);
    metal.turn(shadow,bx,bz,[[-.04,.11],[.009,.105],[.025,.065,brass],[.025,0]],8,π/8);
  }
  for (let i=0;i<108;i++) {
    const a = τ*i/108;
    const broad = i%3===0;
    metal.stroke(i%6 ? brass : gilt, at(broad ? 1.99 : 2.055,a),at(2.097,a),broad?.02:.009);
    const key = i%4;
    const q = a+τ/216;
    // Broken script around the rim, built from runic knife cuts.
    if (rand()>.08) {
      metal.stroke(brass,at(2.66,q),at(2.79,q),.014);
      metal.stroke(brass,at(key===1 ? 2.71 : 2.65,q),at(2.74,q+.016),.011);
      if (key!==2) metal.stroke(brass,at(2.77,q),at(key===0 ? 2.7 : 2.75,q-.016),.012);
      if (key===3) metal.stroke(brass,at(2.72,q-.016),at(2.68,q-.016),.011);
    }
  }
  // Long pale impact scars, and the broken teeth around the outside edge.
  for (let i=0;i<64;i++) {
    const a = τ*rand(), r = 2.94+rand()*.19, size = .009+rand()**3*.074;
    const [x,,z] = at(r,a);
    const c = glaze(ink,0x68645b,rand()*.65);
    stone.turn(c,x,z,[[-.015,size],[size*.53,size*.75],[size*.9,0]],4,a);
  }
  for (let i=0;i<22;i++) {
    const a = rand()*τ, r = .6+rand()*2.1;
    const p = at(r,a,-.002), q = at(r+.035+rand()*.25,a+.1*rand(),-.002);
    stone.stroke(0x787067,p,q,.008,0);
  }
  parent.add(stone.mesh(mat.stone,'Chipped slate paving'),metal.mesh(mat.brass,'Nine rings and brass script'),
    inlay.mesh(mat.enamel,'Splintered enamel'));

  // Nine lamps share their draw range. Each encounter lights another socket
  // in the dial, even if progression is restored from a saved run.
  const marks = new Batch(), cuts = [0];
  const rune = (r,a) => at(r,a,.0035);
  for(let i=0;i<9;i++) {
    const a=((i+4)%9)*τ/9;
    const [x,,z] = at(2.34,a);
    marks.ring(0xf4a947,x,.003,z,.12,.014,16);
    marks.face(0xffcf70,rune(2.24,a),rune(2.34,a+.024),rune(2.44,a),rune(2.34,a-.024));
    marks.ring(0xe1a559,0,.003,0,1.97,.017,14,a-π/9+.013,τ/9-.026);
    marks.face(0x9e6536,rune(.35,a),rune(.55,a+.055),rune(.81,a),rune(.55,a-.055));
    for (const d of [-1,1]) {
      marks.stroke(0xd58039,rune(2.22,a+.135*d),rune(2.48,a),.009);
      marks.stroke(0xd58039,rune(2.22,a+.135*d),rune(2.35,a+.19*d),.009);
    }
    cuts.push(marks.idx.length);
  }
  const markMaterial = new T.MeshBasicMaterial({
    transparent:true,vertexColors:true,blending:T.AdditiveBlending,
    side:T.DoubleSide,depthWrite:false,opacity:.38
  });
  const dial = marks.mesh(markMaterial,'Toll counter');
  parent.add(dial);
  return (zone,progress,time,pulse) => {
    const lit = Math.max(1,Math.min(9,1+zone*3+Math.round(progress*2)));
    dial.geometry.setDrawRange(0,cuts[lit]);
    markMaterial.opacity=.28+.066*Math.sin(time*1.18)+pulse*.53;
  };
}

