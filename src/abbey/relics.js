import { Batch, π, τ, max, sin, cos, abs, dice, polar, orbit, tint, mix } from './masons.js';
import { dawnCity, splitBell, ferry } from './epilogue.js';
import * as T from 'three';

const black = 0x17161b, dark = 0x332729, copper = 0x936449, amber = 0xc69255, gold = 0xe3ba77;

export function chain(batch, from, to, r=.057, thick=.012, c=dark) {
  const n = Math.ceil(Math.hypot(...from.map((v,i) => v-to[i]))/(2.55*r));
  const slope = new T.Vector3(...to).sub(new T.Vector3(...from)).normalize();
  const side = new T.Vector3().crossVectors(slope,new T.Vector3(0,0,1)).normalize();
  const back = new T.Vector3().crossVectors(slope,side).normalize();
  for (let i=0;i<n;i++) {
    const p = new T.Vector3(...mix(from,to,(i+.5)/n));
    const u = i%2===0 ? side.clone().addScaledVector(back,.27) : back.clone().addScaledVector(side,-.27);
    const pts = [];
    for (let j=0;j<=8;j++) {
      const a = j*τ/8;
      pts.push(p.clone().addScaledVector(u,r*sin(a)).addScaledVector(slope,1.67*r*cos(a)).toArray());
    }
    batch.trace(c,pts,thick,3);
  }
}

// The moving end is in the bronze shell's local space. Each whole chain
// follows the bell as a rigid linked strand. The high shackle stays fixed.
function tether(parent, mat, assembly, piece, attachment, anchor, r, thick, colour) {
  const b = new Batch();
  const endpoint = new T.Vector3(...attachment);
  const top = new T.Vector3(...anchor);
  const normal = new T.Vector3(0,1,0);
  const direction = new T.Vector3();
  const length = endpoint.clone().add(assembly.position).distanceTo(top);
  chain(b,[0,0,0],[0,length,0],r,thick,colour);
  const links = b.mesh(mat,'Suspension chain');
  parent.add(links);
  return () => {
    piece.updateMatrix();
    links.position.copy(endpoint).applyMatrix4(piece.matrix).applyMatrix4(assembly.matrix);
    direction.subVectors(top,links.position);
    links.scale.y=direction.length()/length;
    links.quaternion.setFromUnitVectors(normal,direction.normalize());
  };
}

export function votives(parent, mat) {
  const cups = new Batch(), wax = new Batch(), wicks = new Batch(), points=[], rand = dice(96);
  function taper(x,y,z,h,w,bright=1) {
    const tip = y+h;
    wax.turn(0xa88765,x,z,[[y,w],[tip-.019,w],[tip,.72*w,0xeab783],[tip,0,0xfdd38d]],6);
    wax.line(0x675758,[x,tip,z],[x+.006,tip+.037,z],.007,.005,3);
    wicks.turn(0xffb746,x,z,[[tip+.012,0],[tip+.048,.024*bright],[tip+.11*bright,.001,0xffef95]],5);
    points.push([x,tip+.07,z,.048*bright,.104*bright,0xffffca,1,1],
      [x,tip+.055,z,.3*bright,.34*bright,0xff8724,.245],
      [x,tip+.08,z,.6*bright,.66*bright,0xff6919,.016]);
  }
  for (const s of [-1,1]) {
    for (const [a,z,h] of [[2.61,-2.19,1.15],[3.49,1.0,.41],[1.22,-4.95,.47]]) {
      const x=a*s, y=.106, cap=y+h;
      cups.turn(dark,x,z,[[y,.24],[y+.1,.23,copper],[y+.12,.16,amber],[y+.22,.085],[cap-.17,.055],
        [cap-.12,.11,copper],[cap-.075,.123,amber],[cap,.24],[cap+.048,.24,copper],[cap+.048,0,black]],10);
      for (let i=0;i<7;i++) {
        const p=polar(x,cap,z,.21,i*τ/7);
        cups.line(amber,p,[p[0],p[1]+.165,p[2]],.027,.001,4);
      }
      taper(x,cap+.05,z,.17,.075,1.7);
      if (h>.6) for (const d of [-1,1]) {
        const end = x+d*.28;
        cups.trace(copper,[[x,cap-.63,z],[end,cap-.46,z],[end,cap-.37,z]],.032);
        cups.turn(amber,end,z,[[cap-.4,.027],[cap-.31,.115],[cap-.3,0]],7);
        taper(end,cap-.3,z,.25,.04);
      }
      const count=h>.6 ? 5 : 3;
      for (let i=0;i<count;i++) {
        const u = (i/(count-1)-.5)*.6;
        const w = h>.6 ? .25 : .16;
        taper(x+u,y,z+w+rand()*.08,.091+rand()*.19,.024+rand()*.027,h>.6 ? .87 : .75);
      }
    }
    for (const [theta,base,count] of [[.77,.937,4],[1.96,.874,2]]) {
      for (let i=0;i<count;i++) {
        const [x,,z]=polar(0,0,0,3.14*base+.12*rand(),s*(theta+(rand()-.5)*.12));
        taper(x,0,z,.06+rand()*.25,.019+rand()*.031,.77);
      }
    }
  }
  parent.add(cups.mesh(mat.brass,'Votive candlestands'),wax.mesh(mat.stone,'Wax'),wicks.mesh(mat.light,'Candle hearts'));
  return points;
}

function banners(b, trim, x, z, w, tip, high, cloth, symbol, rand) {
  const point=(v,t,e=0)=>[x+w*v,(tip+(high-tip)*t)+.29*abs(v)*(1-t)+.09*cos(v*14)*(1-t),
    z+w*(.16*cos(v*8)+.25*sin(t*4)) + e];
  for (let i=0;i<16;i++) {
    const u = i/8-1, v = u+.125, tear = rand()*.04;
    for(let j=0;j<8;j++) {
      const p = j===0 ? tear : j/8, q=(j+1)/8;
      const c = i===0 || i===15 ? symbol : tint(cloth,.58+.4*rand());
      b.face(c, point(u,p),point(v,p),point(v,q),point(u,q));
    }
  }
  for (const side of [-1,1]) {
    const coords = [[0,.21],[.57*side,.41],[0,.65],[.32*side,.46],[0,.32]];
    trim.trace(symbol,coords.map(([u,t])=>point(u,t,.08)),.019);
    trim.trace(symbol,[[.67*side,.12],[.67*side,.78]].map(([u,t])=>point(u,t,.03)),.011);
  }
  trim.line(symbol,point(0,.1,.05),point(0,.81,.05),.017);
}

export function drowned(parent, mat, points) {
  const city = new Batch(), figures = new Batch(), cables = new Batch(), rand = dice(94);
  const teal = 0x22525b;
  for (const s of [-1,1]) {
    for (let i=0;i<15;i++) {
      const x = s*(1.88+rand()*7.78), z=-13.5-rand()*3.4;
      const w = .24+rand()*.76, h = .57+rand()*max(1.1,(abs(x)-1.43)*1.2);
      const shade = tint(0x1b333c,.56+rand()*.62);
      city.box(shade,x,h*.5-.685,z,w,h+1.38,w);
      city.box(shade,x,h+.09,z,w*1.23,.17,w*1.23);
      city.turn(shade,x,z,[[h,w*.78],[h+.22+rand()*1.33,0]],6,π/4);
      for (const offset of [-.23,0,.23]) city.box(0x34515a,x+w*offset,h-.43,z+w*.505,w*.085,.57,.025);
    }
    for(const [x,z,h,wide] of [[.99,-8.43,.61,.19],[.94,-10.34,.38,.14],[1.9,-8.82,.28,.25]]) {
      figures.turn(0x373636,s*x,z,[[-.72,wide*1.34],[-.02,wide*1.34],[.04,wide,0x6c6158],
        [h*.74,wide*.74],[h*.77,wide*.94,copper],[h*.84,wide*.95],[h*.94,wide*.74],[h+.082,0,copper]],6);
    }
    // The paired iron chains guide the eye toward the submerged stair.
    chain(cables,[s*2.9,4.9,-3.5],[s*1.91,1.4,-6.7],.084,.019);
    chain(cables,[s*1.91,1.4,-6.7],[s*.99,.29,-8.43],.089,.02);
    banners(figures,cables,s*3.04,-3.26,.32,1.19,4.78,teal,0x9f8962,rand);
    banners(figures,cables,s*2.82,-7.42,.44,.78,5.2,0x19434e,0x6d866e,rand);
  }
  // A broken dedication around the moon.
  const x=0, y=2.10, z=-11.2;
  for (let j=0;j<3;j++) {
    const a=τ*j/3+.12;
    const edge=Array.from({length:31},(_,i)=>orbit(x,y,z,2.1,a+i*.061));
    cables.trace(0x7d6746,edge,.017);
    cables.line(amber,orbit(x,y,z,2.05,a),orbit(x,y,z,2.4,a),.055,0);
  }
  points.push([0,1.63,-10.8,4.9,4.25,0x8cd9d9,.073,3]);
  parent.add(city.mesh(mat.enamel,'Drowned rooftops'),figures.mesh(mat.stone,'Torn chapel standards'),
    cables.mesh(mat.brass,'Drowned ironwork'));
}

function rose(glass, rails, x,y,z,r) {
  const rand = dice(434);
  const p=(d,a,bias=0)=>orbit(x,y,z+bias,r*d,a);
  const opal=[0xce81b9,0xf49d9d,0x9f6099,0xd578ca,0xaf8cdb,0x6e4b93];
  for (const d of [.12,.27,.31,.66,.72,.955,1,1.064]) {
    const edge=Array.from({length:73},(_,j)=>p(d,j*τ/72,.032));
    rails.trace(d===.72||d===1 ? amber : dark,edge,d>1 ? .1 : .026);
  }
  for (let i=0;i<18;i++) {
    const step=τ/18, a=i*step;
    rails.line(black,p(.1,a,.052),p(.97,a,.052),.031);
    const motif=(r0,r1,width)=> {
      const center = a+step/2, b = (r0+r1)*.5;
      const top=p(r1,center), base=p(r0,center);
      for (const s of [-1,1]) {
        const end=p(b,center+s*step*width);
        const c=opal[(rand()*opal.length)|0];
        glass.face(tint(c,.72+.3*rand()),base,end,top);
        rails.trace(0x473241,[base,end,top],.017);
      }
    };
    motif(.12,.27,.42); motif(.31,.66,.44); motif(.72,.956,.42);
    for(let j=0;j<4;j++) {
      const k=a+j*step/4, end=k+step/4;
      glass.face(0x482d5f,p(.1,k,-.07),p(1,k,-.07),p(1,end,-.07),p(.1,end,-.07));
      glass.face(j%2 ? 0xc58a96 : 0xecbb93,p(.66,k),p(.72,k),p(.72,end),p(.66,end));
    }
    glass.face(0xf4dfb1,[x,y,z],p(.12,a),p(.12,a+step));
    // Kiln glass with irregularly cut border tiles.
    for (let j=0;j<4;j++) {
      const u = a+j*step/4, v=u+step/4;
      glass.face(j%2?0xefbad3:0x944f74,p(.956,u),p(.99,u),p(.99,v),p(.956,v));
    }
    rails.line(copper,p(.71,a,.056),p(.955,a,.056),.013,.026);
    rails.line(dark,p(.27,a,.06),p(.32,a+.5*step,.06),.012,.015);
    rails.line(dark,p(.32,a+.5*step,.06),p(.27,a+step,.06),.015,.012);
    glass.face(0xb86db6,p(.27,a),p(.32,a+.5*step),p(.27,a+step));
    for (const d of [-1,1]) {
      const m=a+step/2;
      rails.trace(0x33253d,[p(.72,m,.064),p(.8,m+d*.086,.064),p(.937,m,.064)],.014);
    }
  }
  for (let i=0;i<9;i++) {
    const a=(i*2+1)*τ/18, c=p(.47,a,.063);
    rails.trace(black,Array.from({length:25},(_,j)=>orbit(...c,r*.15,j*τ/24)),.036);
    rails.line(copper,p(.16,a,.09),p(1.14,a,.09),.022,.047);
    rails.line(gold,p(1.02,a,.09),p(1.17,a,.09),.081,0);
    rails.line(copper,p(.052,a,.062),p(.165,a,.062),.027,.009);
    rails.line(amber,p(.165,a,.057),p(.237,a,.057),.026,.008);
    const center = p(.836,a+π/18,.062);
    glass.face(0xf5c8a7,orbit(...center,.045,0),orbit(...center,.045,π/2),
      orbit(...center,.045,π),orbit(...center,.045,3*π/2));
  }
}

function coffin(stone,trim,x,y,z,w,h) {
  const profile=[[-.66,0],[-1,.74],[-.58,1],[.58,1],[1,.74],[.66,0]];
  const pts=profile.map(([a,b])=>[x+a*w,y+b*h,z]);
  const front=pts.map(([a,b,c])=>[a,b,c+w*.88]);
  const apex=[x,y+h*.6,z+w*1.32];
  for(let i=0;i<6;i++) {
    const j=(i+1)%6;
    stone.face(0x372f39,pts[i],pts[j],front[j],front[i]);
    stone.face(0x63515c,front[i],front[j],apex);
    trim.line(copper,front[i],front[j],.025);
    trim.line(dark,pts[i],pts[j],.046);
  }
  trim.line(amber,[x,y+h*.17,z+w*1.3],[x,y+h*.92,z+w*1.3],.038);
  trim.line(amber,[x-w*.59,y+h*.64,z+w*1.35],[x+w*.59,y+h*.64,z+w*1.35],.024);
  const crest=(d,a)=>orbit(x,y+h*.64,z+w*1.38,d*w,a);
  trim.trace(copper,Array.from({length:13},(_,i)=>crest(.53,i*τ/12)),.021);
  for(const d of [-1,1]){
    trim.line(gold,crest(.48,d*π*.33),crest(.94,d*π*.31),.024,.008);
    trim.line(gold,crest(.46,d*π*.68),crest(.74,d*π*.6),.018,.008);
  }
  for(const t of [.15,.82]) {
    const width=w*(t>.5 ? .84 : .73);
    trim.line(dark,[x-width,y+h*t,z+w*.96],[x,y+h*t,z+w*1.39],.036);
    trim.line(dark,[x+width,y+h*t,z+w*.96],[x,y+h*t,z+w*1.39],.036);
  }
}

function skull(b, x, y, z, r, shade) {
  const c = tint(0xc3ad96,shade);
  const dark = 0x261e23;
  b.turn(c,x,z,[[y+.25*r,.52*r],[y+.58*r,.79*r],[y+.84*r,.87*r],[y+1.19*r,.78*r],
    [y+1.55*r,.44*r],[y+1.64*r,0]],8,π/8);
  b.box(c,x,y+.24*r,z+r*.23,.89*r,.43*r,.72*r);
  for (const s of [-1,1]) {
    const u = x+s*r*.35;
    b.box(dark,u,y+.83*r,z+.734*r,.421*r,.395*r,.074*r,s*.23);
    b.line(c,[x+s*.18*r,y+1.024*r,z+.828*r],[x+s*.57*r,y+1.14*r,z+.74*r],r*.09,r*.12);
    b.box(c,x+s*.47*r,y+.339*r,z+r*.41,.13*r,.39*r,.21*r);
    b.box(dark,x+s*.19*r,y+.183*r,z+.599*r,.044*r,.19*r,.026*r);
  }
  b.face(dark,[x,y+.71*r,z+.81*r],[x+.147*r,y+.46*r,z+.74*r],[x-.14*r,y+.46*r,z+.74*r]);
}

export function sepulchre(parent, mat, points) {
  const vines = new Batch(), metal = new Batch(), jewel = new Batch(), rand = dice(7726);
  rose(jewel,metal,0,1.98,-10.4,2.34);
  points.push([0,1.91,-10.1,4.7,4.32,0xda67aa,.25,3]);
  for (const s of [-1,1]) {
    const low = s>0 ? .62 : 1.08;
    const high = s>0 ? 1.16 : 1.82;
    for (const [x,y,z,w,h] of [[2.24,low,-6.32,.32,1.63],[3.99,high,-4.46,.37,1.9],[3.51,.73,-9,.25,1.45]]) {
      coffin(vines,metal,x*s,y,z,w,h);
      vines.box(0x211a26,x*s,5.34,z-.16,2.26,.21,.32);
      for(const d of [-1,1]) chain(metal,[s*x+d*w*.45,y+h,z],[s*x+d*w*1.86,5.32,z-.16],.055,.014);
    }
    for(const [x,z,r] of [[2.21,-2.11,.129],[2.31,-1.89,.164],[2.64,-1.71,.13],
      [3.15,1.36,.16],[3.32,1.52,.189],[3.56,1.57,.161],[3.78,1.51,.164]]) {
      skull(vines,s*x,.107,z,r,.52+rand()*.29);
    }
    // A tangle of thorns growing around the pillars and reaching into the arch.
    for(let k=0;k<8;k++) {
      const phase = rand()*τ, len = 2.18+rand()*2.69;
      const pos = t => {
        const a = phase+t*6.8;
        const x = (k>4 ? 3.77 : 2.93) - (k>4?.58:1.49)*t*t;
        return [s*(x+cos(a)*.52),-.24+t*len,k>4 ? -.25+sin(a)*.55 : -3.58+sin(a)*.64];
      };
      for(let i=0;i<16;i++) {
        const t=i/16, a=pos(t), b=pos(t+.0625), r=(1-t)*.079+.014;
        vines.line(0x282027,a,b,r,r*.9,5);
        if(rand()>.31) {
          const tip=[b[0]+(rand()-.55)*.58,b[1]+rand()*.28,b[2]+.19];
          vines.line(0x46232e,b,tip,.041,0);
          if(rand()>.79) jewel.line(0xff7b7b,tip,[tip[0],tip[1]+.04,tip[2]],.025,0);
        }
      }
    }
  }
  parent.add(vines.mesh(mat.stone,'Coffins and thorns'),metal.mesh(mat.brass,'Suspension chains and thorn rose'),
    jewel.mesh(mat.glass,'Cut amethyst panes'));
}


export function furnace(parent, mat, points) {
  const frame = new Batch(), towers = new Batch(), metal = new Batch(), bells = new Batch(), veins = new Batch(), rand=dice(801);
  const flame=0xffa64b, cast=0x694934, interior=0x342124, z=-9.12;
  const assembly = new T.Group();
  assembly.position.set(0,4.18,z);
  parent.add(assembly);
  const y = -3.42;
  const profile = [[0,1.51],[.045,1.59],[.117,1.6],[.17,1.54],[.218,1.54],[.254,1.495],[.316,1.47],[.53,1.31],
    [.93,1.15],[1.32,1.05],[1.99,.981],[2.25,.951],[2.36,.922],[2.52,.78],[2.64,.58],[2.69,.38],[2.7,.04]];
  bells.turn(cast,0,0,profile.map(([h,r],i)=>[y+h,r,[1,4,6,11,13].includes(i)?copper:cast]),42);
  bells.turn(interior,0,0,[[y,1.51],[y,1.34,copper],[y+.12,1.24],[y+1.3,1],[y+1.3,0]],42);
  const tongue = new Batch();
  tongue.turn(black,0,0,[[-2.07,0],[-1.96,.15],[-1.88,.235,copper],[-1.78,.23],
    [-1.77,.247,amber],[-1.73,.22],[-1.64,.146],[-1.54,.079],[0,.079]],12);
  const clapper = tongue.mesh(mat.brass,'Pendulous clapper');
  clapper.position.y = y+1.51;
  assembly.add(clapper);
  bells.turn(amber,0,0,[[y+2.65,.41],[y+2.78,.43],[y+2.84,.31],[y+3.12,.17]],12);
  const radius = h => {
    let i=1;
    while(i<profile.length-1 && h>profile[i][0]) i++;
    const [v,r] = profile[i], [u,q] = profile[i-1];
    return q+(r-q)*(h-u)/(v-u);
  };
  const pt=(h,a,ext=.024)=>polar(0,y+h,0,radius(h)+ext,a);
  for (const h of [.192,.337,.52,1.91,2.05,2.19,2.29]) {
    const r=radius(h);
    bells.turn(h===2.05?dark:amber,0,0,[[y+h-.034,r],[y+h,r+.031],[y+h+.026,r+.012]],42);
  }
  for (let i=0;i<21;i++) {
    const a=i*τ/21;
    for(const s of [-1,1]) {
      bells.trace(copper,[pt(.62,a),pt(1.09,a+.139*s),pt(1.52,a+.113*s),pt(1.83,a)],.022);
      bells.trace(amber,[pt(1.12,a+.078*s),pt(1.35,a),pt(1.17,a)],.013);
    }
    bells.line(amber,pt(1.42,a),pt(1.67,a),.026,.006);
    if(i%3===0) veins.line(0xea7836,pt(2.08,a),pt(2.17,a),.02,.032);
  }
  let crack=.15;
  const strike = [pt(0,crack,.05)];
  for(let i=0;i<33;i++) {
    const h = i*.069, n=crack+(rand()-.53)*.185;
    const p=pt(h,crack,.05), q=pt(h+.069,n,.05);
    strike.push(q);
    veins.line(flame,p,q,.036-i*.0008,.027-i*.0006);
    if(i%5===1) {
      const sign=(i%2) ? -1 : 1;
      const r=pt(h+.127,n+sign*.09,.04), v=pt(h+.152,n+sign*.27,.05);
      veins.line(flame,q,r,.019,.012).line(0xff8f45,r,v,.012,0);
    }
    crack=n;
  }
  for(let i=0;i<8;i++) {
    const a=i*τ/8;
    bells.trace(amber,[pt(2.57,a),polar(0,y+2.91,0,.62,a),polar(0,y+3.14,0,.47,a),[0,y+3.22,0]],.083);
  }
  // Close the fracture at the crown, directly between the two shackles.
  const last=strike.at(-1);
  for(let i=1;i<=12;i++) strike.push([last[0]*Math.max(0,1-i/7),last[1]+i*.069,0]);
  const [left,right] = splitBell(bells,strike,mat.brass);
  const molten = mat.light.clone();
  const fissure = veins.mesh(molten,'Fissure');
  assembly.add(left,right,fissure);
  let city, boat;
  const stays=[];
  points.push([.08,1.57,z+1.85,1.34,2.4,0xff7325,.18,3],[0,.52,z+1.4,2.42,.82,0xff8e22,.25,3]);
  for(const s of [-1,1]) {
    const half=s<0 ? left : right;
    stays.push(tether(parent,mat.brass,assembly,half,[s*.51,y+2.89,.04],[s*1.39,5.41,-10.14],.128,.033,copper));
    stays.push(tether(parent,mat.brass,assembly,half,[s*1.36,y+.34,.31],[s*3.39,4.8,-5.4],.095,.021,black));
    chain(metal,[s*2.98,1.67,-3.76],[s*2.16,4.86,-6.51],.067,.019,black);
    chain(metal,[s*4.1,4.85,-2.52],[s*3.92,.44,-2.12],.12,.03,dark);
    chain(metal,[s*3.9,.44,-2.12],[s*3.32,3.2,-.5],.087,.022,dark);
    for(let i=0;i<8;i++) {
      const x=s*(1.65+rand()*3.95), c=-10.5-rand()*3.4;
      const h=rand()*1.85+.59;
      towers.box(0x33292e,x,h*.5-.56,c,.52,h+.86,.59);
      towers.box(0x251d20,x,h-.21,c,.63,.09,.63);
      towers.turn(black,x,c,[[h-.18,.43],[h+.29,0]],4,π/4);
    }
    banners(frame,metal,s*3.24,-3.25,.23,.62,4.5,0x692d26,copper,rand);
    points.push([s*1.84,1.03,z+1.21,1.78,2.84,0xff682b,.138,3]);
  }
  const ruin=towers.mesh(mat.stone,'Furnace towers');
  parent.add(ruin,frame.mesh(mat.stone,'Rust-red banners'),metal.mesh(mat.brass,'Tension cables'));
  return (time,pulse,dawn=0,freed=0) => {
    if (dawn && !city) city = dawnCity(parent,mat);
    if (freed && !boat) boat = ferry(parent,mat);
    city?.(dawn);
    boat?.(time,freed);
    ruin.position.y = -5*(dawn+freed);
    const toll = 4*dawn*(1-dawn), rift=4*freed*(1-freed);
    assembly.rotation.z = sin(time*.38)*.022 + sin(time*7.2)*.053*pulse + .153*sin(dawn*τ)*toll;
    assembly.rotation.y = sin(time*.21)*.026;
    assembly.position.y = 4.18 + .78*dawn - .14*freed;
    const fall=Math.max(0,(freed-.037)/.42);
    clapper.rotation.z = .083*sin(time*1.2)-.24*pulse*sin(time*8)-.26*toll*sin(dawn*τ)-.89*fall;
    clapper.position.y = y+1.51-3.14*fall*fall;
    clapper.visible = fall<1;
    left.rotation.z = -freed*.49;
    right.rotation.z = freed*.53;
    left.position.x=-.34*freed;
    right.position.x=.42*freed;
    left.position.y=-.21*freed;
    right.position.y=-.39*freed;
    assembly.updateMatrix();
    stays.forEach(link=>link());
    fissure.visible = freed<.018;
    molten.color.setScalar(.79 + .21*sin(time*1.7) + .49*pulse + .72*toll + 2*rift);
  };
}

