import { Batch, π, τ, sin, cos, abs, orbit, dice, tint } from './masons.js';

const rock = 0x343c43, ash = 0x555657, soot = 0x181f26, gold = 0x997148, iron = 0x201c20;

function pier(stone, metal, x, z, size, rand) {
  const cut = (c,y,w,h,d=w) => stone.box(c,x,y,z,w*size,h,d*size);
  cut(soot,-.25,1.37,.9);
  cut(rock,.24,1.27,.12);
  cut(0x494749,.34,1.12,.09);
  cut(soot,.52,.98,.28);
  cut(rock,.69,1.12,.09);
  cut(ash,.755,1.01,.04);
  for (let i = 0; i < 8; i++) {
    cut(tint(rock,.71+rand()*.48),1.07+i*.6,.76,.59);
  }
  for (const s of [-1,1]) {
    for (const [dx,dz,w] of [[.3,.295,.13],[.0,.386,.076],[.381,-.018,.086]]) {
      if (!dx && s<0) continue;
      const cx = x+dx*size*s, cz = z+dz*size, radius = w*size;
      stone.turn(ash,cx,cz,[[.4,radius*1.65],[.68,radius*1.65],[.79,radius*1.43,rock],[.85,radius,soot],
        [2.19,radius,rock],[2.24,radius*1.15,ash],[2.32,radius*1.4,rock],[2.4,radius*1.64,soot],
        [2.46,radius*1.66,ash],[2.54,radius*1.1,rock],[4.5,radius,rock]],8);
      metal.turn(gold,cx,cz,[[.8,radius*1.24],[.83,radius*1.25],[2.2,radius*.88,iron],
        [2.21,radius*1.12],[2.23,radius*1.15],[2.39,radius*1.66],[2.413,radius*1.66]],8);
    }
  }
  cut(rock,3.6,1.04,.18);
  cut(ash,3.72,1.13,.05);
  cut(soot,3.82,1.17,.14);
  cut(rock,3.97,1.24,.17);
  // The broken upper gallery remains in frame on tall phone screens.
  cut(ash,5.6,.95,.09);
  cut(soot,5.76,1.02,.23);
  cut(rock,5.91,.88,.11);
  const crown = x<0 ? 7.86 : 7.43;
  stone.turn(rock,x,z,[[5.96,.51*size],[6.18,.4*size],[6.76,.37*size,soot],[6.91,.46*size],[crown,0]],4,π/4);
  for (const s of [-1,1]) {
    const u=x+s*.36*size;
    needle(stone,u,5.89,z+.33*size,.18*size,.88+(.18*s),rock);
    stone.box(soot,u,4.75,z+.35*size,.15,.98,.13);
    metal.line(gold,[u,4.21,z+.41*size],[u,5.31,z+.41*size],.027,.014);
  }
  metal.line(gold,[x,5.95,z+.46*size],[x,6.7,z+.46*size],.083,.014);
}

// Ribbed lancet, cut as two circular arcs that meet at a pointed crown.
function arch(b, trace, x, z, r, spring, width, depth, rand, ornate = true) {
  const bias = .45*r, radius = r+bias, apex = Math.acos(bias/radius);
  for (const side of [-1,1]) {
    const p = (theta,w,d) => [x + side*(cos(theta)*(radius+w)-bias), spring + sin(theta)*(radius+w), z+d];
    const divisions = 12;
    for (let i = 0;i<divisions;i++) {
      const u = i*apex/divisions, v = (i+1)*apex/divisions-.0019;
      const shade = tint(rock,.62+rand()*.61), front = depth*(.94+rand()*.06);
      b.face(soot,p(u,-.005,-depth),p(v+.002,-.005,-depth),p(v+.002,width,-depth),p(u,width,-depth));
      b.face(shade,p(u,0,front),p(v,0,front),p(v,width,front),p(u,width,front));
      b.face(tint(shade,.52),p(u,0,front),p(v,0,front),p(v,0,-depth),p(u,0,-depth));
      b.face(tint(shade,.8),p(u,width,front),p(v,width,front),p(v,width,-depth),p(u,width,-depth));
      b.face(soot,p(v,0,front),p(v,width,front),p(v,width,-depth),p(v,0,-depth));
      if (ornate) {
        b.line(ash,p(u,.13*width,depth),p(v+.002,.13*width,depth),.049,.049,5);
        b.line(soot,p(u,.37*width,depth),p(v+.002,.37*width,depth),.032,.032,4);
        trace.line(gold,p(u,.8*width,depth),p(v+.002,.8*width,depth),.019,.019,4);
      }
    }
    b.box(rock,x+side*(r+width/2),spring/2-.3,z,width,spring+.6,depth*2);
  }
  const tip = spring+sin(apex)*radius;
  b.face(ash,[x,tip-.22,z+depth+.07],[x-.22,tip+.16,z+depth+.07],[x,tip+.55,z+depth+.07],[x+.22,tip+.16,z+depth+.07]);
  trace.line(gold,[x,tip-.2,z+depth+.09],[x,tip+.38,z+depth+.09],.022,.014);
  b.box(rock,x,tip+.34,z,.33,.63,depth*2.1);
  b.turn(soot,x,z,[[tip+.63,.27],[tip+.74,.31],[tip+.84,.18],[tip+1.53,0]],6);
  trace.line(gold,[x,tip+.91,z],[x,tip+1.86,z],.034,.007);
  for (const side of [-1,1]) for (let j=1;j<=5;j++) {
    const a=apex*(1-j*.103), u=x+side*((radius+width)*cos(a)-bias), v=spring+sin(a)*(radius+width);
    needle(b,u,v-.21,z,.14,.44+.39*(1-j/6),soot);
  }
}

function lancet(screen, ribs, x, z, base, w, h, shades, rand) {
  const crown = h*.37;
  const pt = (u,t,d=0) => [x+w*u,base+t*h-(t**6)*crown*(1-Math.sqrt(1-abs(u)**1.2)),z+d];
  for (let i=0;i<6;i++) for (let j=0;j<9;j++) {
    const u = i/3-1, v = j/9, shade = tint(shades[(rand()*shades.length)|0],.52+rand()*.49);
    screen.face(shade,pt(u,v),pt(u+.325,v),pt(u+.325,v+.106),pt(u,v+.106));
  }
  for (const side of [-1,1]) {
    for (const [u,r] of [[1,.08],[.36,.026]]) {
      const pts = Array.from({length:8},(_,j) => pt(u*side,j/7,.03));
      ribs.trace(soot,pts,r);
    }
    for (let j=0;j<5;j++) {
      ribs.line(0x272427,pt(0,.05+j*.17,.02),pt(.98*side,.23+j*.17,.02),.019);
      ribs.line(0x272427,pt(.98*side,.05+j*.17,.02),pt(0,.23+j*.17,.02),.019);
    }
    ribs.trace(rock,[pt(0,1,.04),pt(.5*side,.93,.04),pt(.88*side,.83,.04),pt(side,.7,.04)],.045);
  }
  ribs.trace(rock,Array.from({length:21},(_,i)=>orbit(x,base+.68*h,z+.09,w*.66,i*τ/20)),.042);
}

function needle(b,x,y,z,w,h,col) {
  b.box(col,x,y+h*.34,z,w,h*.68,w);
  b.box(tint(col,1.23),x,y+h*.67,z,w*1.23,.12,w*1.23);
  b.turn(col,x,z,[[y+h*.66,w*.74],[y+h,0]],4,π/4);
}

// Side views on panoramic monitors look out on a second, ruined aisle.
// The columns sit beyond the flame stands, across a channel of black water.
function outerAisle(stone, shadow) {
  const rand=dice(950);
  for (const s of [-1,1]) {
    for(let i=0;i<15;i++) {
      const x=s*(10.8+i*1.46), z=-8.7-rand()*4;
      const w=.81+rand()*.94, h=1.28+rand()*4.29;
      const c=tint(0x1e252f,.44+rand()*.41);
      needle(stone,x,-.52,z,w,h,c);
      for(const u of [-.28,0,.28])
        shadow.box(0x76534b,x+w*u,h*.62-1.06,z+w*.522,.09*w,.36,.04);
      if(i%3===0) needle(stone,x+w*.43,-.41,z+w*.67,w*.23,h*.68,c);
    }
    for(let i=0;i<8;i++) {
      const x=s*(8.31+i*2.5), z=-4.78, h=.91+rand()*1.18;
      const c=tint(0x2d3140,.49+rand()*.37);
      stone.box(c,x,-.238,z,1.08,.87,1.12);
      stone.box(c,x,.69,z,.61,1.31,.75);
      stone.box(0x342f34,x,1.33,z,.82,.13,.89);
      needle(stone,x,1.34,z,.54,h,c);
      if(i%3!==1) {
        const p=(n,r)=>orbit(x+s*1.25,.52,z,r,π*n/12-π*.5);
        for(let n=0;n<12;n++) {
          stone.face(c,p(n,.994),p(n+1,.994),p(n+1,1.23),p(n,1.23));
          const a=p(n,.994), b=p(n+1,.994);
          stone.face(soot,a,b,[b[0],b[1],z-.53],[a[0],a[1],z-.53]);
        }
        stone.box(soot,x+s*1.25,1.79,z-.2,2.55,.16,.72);
      }
    }
  }
}

export function cloister(parent, mat) {
  const stone = new Batch(), metal = new Batch(), rand = dice(102);
  // Receding rows of piers, with a little asymmetry from broken capitals.
  for (const s of [-1,1]) {
    pier(stone,metal,s*3.6,-.15,1.16,rand);
    pier(stone,metal,s*2.96,-3.88,1.02,rand);
    pier(stone,metal,s*4.01,-7.26,.94,rand);
    pier(stone,metal,s*6.26,-3.88,1.07,rand);
    arch(stone,metal,s*4.6,-3.89,1.15,1.64,.39,.27,rand);
    arch(stone,metal,s*5.78,-7.25,1.32,1.96,.4,.29,rand,false);
    // Flying ribs toward the side bays.
    for (const [x,z,a,b] of [[2.96,-3.88,3.6,-.15],[2.96,-3.88,4.01,-7.26],[6.26,-3.88,7.6,-7.25]]) {
      const pts = Array.from({length:17},(_,i) => {
        const f = i/16;
        return [(x+(a-x)*f)*s,1.65+2.7*Math.sqrt(1-(f*2-1)**2),z+(b-z)*f];
      });
      stone.trace(rock,pts,.24,7);
      metal.trace(gold,pts.map(([u,v,w]) => [u-.21*s,v-.1,w]),.026);
    }
    for (let i=0;i<4;i++) {
      const x = s*(3.12+i*.75), z = -10.5-rand()*1.7;
      needle(stone,x,-.75,z,.62+rand()*.24,2+rand()*3.8,0x1a222c);
      stone.box(soot,x,.07,z,.97,.88,1.1);
    }
    // Parapet with fallen teeth. It leaves a dark backdrop behind each fighter.
    for (let i=0;i<9;i++) {
      const x = s*(1.6+i*.51), z = -5.33-.17*i;
      stone.box(tint(rock,.5+rand()*.39),x,-.27,z,.495,.92,.7);
      if (i%4 !== 1) {
        stone.box(soot,x,.22,z,.51,.08,.78);
        stone.box(ash,x,.294,z,.48,.066,.73);
        if (rand()>.59) needle(stone,x,.31,z,.21,.47+rand()*.78,rock);
      }
    }
    // Stone islands just below the fire baskets.
    for (const [x,z,w] of [[2.6,-2.24,.82],[2.1,-3.27,.52],[3.4,1.2,.79],[3.86,-1.46,.47],[1.17,-5,.44]]) {
      const cx=x*s;
      stone.turn(rock,cx,z,[[-.61,w],[-.21,w],[-.13,w*.93,soot],[-.04,w*.94],
        [.03,w],[.105,w,ash],[.105,0,rock]],8,π/8);
      metal.turn(gold,cx,z,[[-.062,w*.984],[-.04,w*.992]],8,π/8);
    }
    for (let i=0;i<17;i++) {
      const x = s*(1.9+rand()*3.5), z=-1.3-rand()*6.25;
      const r = .11+rand()*.32;
      stone.box(tint(rock,.48+rand()*.32),x,-.29,z,.27+r,.28+rand()*.17,.33+r,rand());
    }
  }
  arch(stone,metal,0,-3.88,2.59,.95,.57,.31,rand);
  arch(stone,metal,0,-7.25,3.47,1.1,.62,.28,rand);
  // The silhouettes of the surviving upper vaults climb into the clouds.
  for(const s of [-1,1]) {
    const h=s<0?8.2:7.6;
    const x=s*2.56;
    const z=-10.11;
    needle(stone,x,5.35,z,.87,h-4.18,0x1a202a);
    for(let j=0;j<4;j++) {
      const u=s*(.48+.59*j);
      const top=5.94+j*.46;
      stone.box(soot,u,(top+.38+5.32)*.5,z,.15,top+.38-5.32,.32);
      needle(stone,u,top+.38,z,.16,.58,soot);
      stone.line(rock,[u,top+.32,z],[u+.59*s,top+.78,z],.09);
      metal.line(gold,[u,top+.14,z+.034],[u+.59*s,top+.59,z+.034],.021);
    }
    stone.line(soot,[s*2.82,5.18,-3.93],[s*2.69,7.14,-10.1],.17);
  }
  stone.box(soot,0,5.42,-10.18,5.55,.27,.5);
  // Waterlogged steps descend from the stage to a submerged causeway.
  for (let i=0;i<6;i++) {
    const z=-3.43-i*.44;
    for (let j=0;j<3;j++)
      stone.box(tint(rock,.6+rand()*.45),(j-1)*.62,.01-.043*i-.14,z,.611,.21,.435);
  }
  const outside=new Batch();
  outerAisle(stone,outside);
  parent.add(stone.mesh(mat.stone,'Cloister • buttresses and drowned nave'),metal.mesh(mat.brass,'Archivolts'),
    outside.mesh(mat.enamel,'Distant windows'));
}

export function sideGlass(parent, mat, zone) {
  const panels = new Batch(), lead = new Batch(), rand = dice(zone+12);
  const colours = [
    [0x59848c,0x44707e,0x62979f,0x8ba39e,0x355e68],
    [0x5b416b,0x9f699a,0x8962a0,0x96578a,0xc98691],
    [0x852f2e,0x913b25,0xc85f32,0x542b2c,0xb77852]
  ][zone];
  for (const s of [-1,1]) {
    for (let j=-1;j<=1;j++) {
      const x = s*(4.97+j*.78), z=-5.23;
      lancet(panels,lead,x,z,.44,.36,j===0?3.2:2.67,colours,rand);
    }
    for (const j of [-1,1]) lancet(panels,lead,s*(3.08+j*.42),-8.38,.12,.4,3.98,colours,rand);
  }
  parent.add(panels.mesh(mat.glass,'Luminous side chapels'),lead.mesh(mat.stone,'Stone tracery'));
}

