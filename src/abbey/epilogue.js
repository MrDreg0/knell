import { Batch, π, τ, dice, mix, tint, orbit } from './masons.js';
import * as T from 'three';

// Slice along the visible lightning fracture, in the bell's own coordinates.
// Shared intersection points keep the two halves closed before the player
// decides to part them. Only geometry crossed by the seam is subdivided.
export function splitBell(shell, strike, mat) {
  const halves = [new Batch(),new Batch()];
  const step = strike[1][1]-strike[0][1];
  function cut([x,y]) {
    const u=Math.max(0,Math.min((y-strike[0][1])/step,strike.length-1));
    const i=Math.floor(u), j=Math.min(i+1,strike.length-1);
    return x-(strike[i][0]+(strike[j][0]-strike[i][0])*(u-i));
  }
  const verts = shell.xyz, triangles = shell.idx;
  for (let i=0;i<triangles.length;i+=3) {
    const col = shell.rgb.slice(triangles[i]*3,triangles[i]*3+3);
    const p = [0,1,2].map(j=>verts.slice(triangles[i+j]*3,triangles[i+j]*3+3));
    const d=p.map(cut);
    if (d.every(v=>v<=0)) halves[0].face(col,...p);
    else if(d.every(v=>v>=0)) halves[1].face(col,...p);
    else {
      for(const side of [-1,1]) {
        const edge=[];
        for(let j=0;j<3;j++) {
          const k=(j+1)%3;
          if(side*d[j]>=0) edge.push(p[j]);
          if(d[j]*d[k]<0) edge.push(mix(p[j],p[k],d[j]/(d[j]-d[k])));
        }
        if(edge.length>2) halves[side<0 ? 0 : 1].face(col,...edge);
      }
    }
  }
  return [halves[0].mesh(mat,'Split bronze • west'),halves[1].mesh(mat,'Split bronze • east')];
}

export function dawnCity(parent, mat) {
  const city=new Batch(), lights=new Batch(), rand=dice(192);
  for(const side of [-1,1]) {
    for(let i=0;i<16;i++) {
      const x=side*(.35+.42*i+rand()*.22), z=-11.3-rand()*5;
      const h=.56+rand()*1.13+Math.min(1,i/5)*1.14, w=.37+rand()*.57, d=w*.86;
      const shade=tint(0x553334,.76+rand()*.3);
      const copper=0x955338;
      city.box(shade,x,h/2-.42,z,w,h+.84,d);
      city.box(copper,x,h-.11,z,w*1.09,.09,d*1.09);
      const roof=h+.54+rand()*.88;
      city.turn(shade,x,z,[[h,w*.79],[roof,.012]],4,π/4);
      city.box(0x784440,x,h-.24,z,w*.96,.041,d*1.12);
      for(const k of [-1,1]) {
        city.line(0x7b4b43,[x+k*w*.47,h-.18,z+d*.52],[x+k*w*.47,-.27,z+d*.52],.028,.056);
        city.line(0x925343,[x+k*w*.55,h,z+w*.55],[x,roof,z],.022,.006);
      }
      if (i%3===2) {
        city.line(copper,[x,roof,z],[x,roof+.51,z],.015);
        city.face(0x964343,[x,roof+.52,z],[x+.32,roof+.44,z],[x,roof+.31,z]);
      }
      for(const f of [-1,0,1]) {
        const u=x+f*.29*w;
        city.box(0x331f2c,u,h-.47,z+d*.502,.145*w,.44,.041);
        const warm=rand()>.4?0xffda83:0xe2894a;
        lights.box(warm,u,h-.49,z+d*.505+.022,.087*w,.33,.012);
        lights.face(warm,[u-w*.045,h-.327,z+d*.505+.03],[u,h-.249,z+d*.505+.03],[u+w*.045,h-.327,z+d*.505+.03]);
        city.box(0x572e31,u,h-.443,z+d*.505+.039,.11*w,.029,.02);
      }
      if(i%4===1){
        city.turn(copper,x,z,[[h+.36,w*.14],[h+1.56,.014]],6);
        lights.line(0xffdf96,[x,h+1.43,z],[x,h+1.62,z],.048,0);
      }
    }
    // A thin footbridge re-emerges between the two districts.
    const z=-10.84;
    city.box(0x462b31,side*2.23,-.22,-12,3.51,.66,2.26);
    for(let j=0;j<3;j++) {
      const x=side*(.41+.82*j);
      city.box(0x502932,x-.41*side,-.15,z,.19,.56,.25);
      for(let n=0;n<10;n++){
        const p=n*π/10-π/2, q=(n+1)*π/10-π/2;
        city.face(n%2 ? 0x61363a:0x724039,orbit(x,.105,z+.13,.32,p),orbit(x,.105,z+.13,.32,q),
          orbit(x,.105,z+.13,.451,q),orbit(x,.105,z+.13,.451,p));
        city.face(0x502932,orbit(x,.105,z+.128,.44,p),orbit(x,.105,z+.128,.44,q),[x,.541,z+.12]);
      }
      city.box(0x814438,x,.553,z,.82,.108,.34);
      city.box(0xbe7d4d,x,.625,z,.82,.026,.36);
      city.box(0x603336,x-.41*side,.714,z,.108,.195,.17);
      city.line(0x6d3837,[x-.41,.759,z],[x+.41,.759,z],.021);
      lights.line(0xffcf79,[x-.41*side,.826,z],[x-.41*side,.924,z],.042,.009);
    }
  }
  const stone=city.mesh(mat.enamel,'The city at dawn'), windows=lights.mesh(mat.light,'Returning lights');
  parent.add(stone,windows);
  return lift=>{
    stone.visible=windows.visible=lift>0;
    stone.position.y=windows.position.y=-5*(1-lift);
  };
}


// The ferryman's sister is waiting. The skiff crosses the last section of
// water under the two halves of the bell and stops short of the old stair.
export function ferry(parent, mat) {
  const vessel = new T.Group();
  vessel.name='The silent crossing';
  const hull = new Batch(), lamp = new Batch();
  const timber=0x513328, umber=0x2b2125, flax=0x987247, gild=0xdfa66a;
  const x = u => -1.31 + 2.62*u;
  function rail(u,side,band) {
    const end=(2*u-1)**2;
    return [x(u),-.16+band*.102+end*(.16+band*.038),side*(.18+.059*band)*(1-end)];
  }
  for (const s of [-1,1]) {
    for (let i=0;i<16;i++) {
      const a=i/16,b=(i+1)/16;
      for (let j=0;j<4;j++) hull.face([umber,timber,0x75412c,umber][j],
        rail(a,s,j),rail(b,s,j),rail(b,s,j+1),rail(a,s,j+1));
      hull.line(gild,rail(a,s,4),rail(b,s,4),.024,.024,5);
      hull.line(flax,rail(a,s,2),rail(b,s,2),.012,.012,4);
    }
    hull.line(gild,[s*1.25,.21,0],[s*1.33,.62,0],.058,.022);
    hull.line(flax,[s*1.24,.38,0],[s*1.29,.74,0],.027,.001);
    hull.box(timber,s*.42,.188,0,.2,.062,.64);
    // Two pale oars have been laid across the thwarts.
    const a=[.39,.28,s*.19],b=[-.74,.33,-s*.4],c=[-1.16,.385,-s*.63];
    hull.line(flax,a,b,.027,.022);
    hull.line(0xb89164,b,c,.04,.063,5);
    hull.line(gild,[.28,.285,s*.13],[.38,.28,s*.185],.032,.033,4);
  }
  hull.box(umber,0,.066,0,1.5,.1,.57);
  // Pale hood over a salt-dark mantle, seen in silhouette against the gate.
  const seated=-.34;
  hull.turn(0x465469,seated,0,[[.135,.235],[.32,.186],[.568,.14,0x6d7181],[.68,.087]],9);
  hull.turn(0xb7b6aa,seated,0,[[.58,.116],[.705,.137],[.806,.108],[.87,.031]],8);
  hull.turn(0x45333a,seated, .087,[[.609,.038],[.636,.078],[.73,.088],[.767,.063]],9);
  hull.turn(0xac8770,seated,.111,[[.617,.039],[.665,.062],[.709,.061]],8);
  for(const s of [-1,1]) {
    hull.line(0xaaa491,[seated,.807,.077],[seated+s*.111,.696,.131],.054,.041,6);
    hull.line(0x937f70,[seated+s*.112,.7,.121],[seated+s*.17,.48,.174],.048,.015,5);
    hull.line(0x846a52,[seated+s*.079,.745,.136],[seated+s*.093,.531,.154],.027,.008,5);
  }
  hull.line(flax,[seated-.114,.632,.122],[seated,.554,.14],.014,.014,4);
  hull.line(flax,[seated+.11,.632,.122],[seated,.554,.14],.014,.014,4);
  for(const s of [-1,1]) {
    hull.line(0x515b6e,[seated+.124*s,.565,.006],[seated+.2*s,.388,.14],.074,.069,6);
    hull.line(0x969c9b,[seated+.2*s,.388,.14],[seated+.056*s,.321,.17],.065,.037);
  }
  const lx=.78;
  hull.line(flax,[lx,.24,0],[lx,.975,0],.027,.022);
  hull.line(flax,[lx,.941,0],[lx-.31,.941,0],.023);
  hull.line(umber,[lx-.26,.94,0],[lx-.26,.815,0],.012);
  hull.turn(gild,lx-.26,0,[[.57,.033],[.63,.112],[.652,.103],[.767,.088,umber],[.778,.122],[.852,.03]],6);
  lamp.turn(0xffe5a1,lx-.26,0,[[.646,.104],[.77,.092]],6);
  for(let i=0;i<6;i++) {
    const a=τ*i/6, u=lx-.26+Math.sin(a)*.106,v=Math.cos(a)*.106;
    hull.line(umber,[u,.642,v],[u,.778,v],.008,.009,4);
  }
  vessel.add(hull.mesh(mat.stone,'Skiff, passenger and two oars'),lamp.mesh(mat.light,'Lantern'));
  const glow=new T.Mesh(new T.PlaneGeometry(1.16,1.16),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      varying vec2 lightUV;
      void main(){
        vec4 centre=modelViewMatrix*vec4(0.,0.,0.,1.);
        centre.xy+=position.xy;
        gl_Position=projectionMatrix*centre;
        lightUV=uv-.5;
      }`,
    fragmentShader:`
      varying vec2 lightUV;
      void main(){
        float d = max(0.,1.-2.*length(lightUV));
        gl_FragColor=vec4(1.,.52,.14,d*d*d*.81);
      }`
  }));
  glow.position.set(lx-.26,.71,.135);
  glow.renderOrder=2;
  vessel.add(glow);
  parent.add(vessel);
  return (time,freed)=>{
    vessel.visible=freed>.14;
    const q=Math.max(0,Math.min(1,(freed-.14)/.86));
    vessel.position.set(.063*Math.sin(time*.51),-.203+.018*Math.sin(time*1.14)-.83*(1-q)**3,-12.7+5.14*q);
    vessel.rotation.set(.023*Math.sin(time*1.32),-.4+.18*q+.027*Math.cos(time*.7),.018*Math.cos(time*.96));
  };
}

