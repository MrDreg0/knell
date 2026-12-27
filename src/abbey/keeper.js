import * as T from 'three';
import { Batch, π, τ, sin, cos, mix, tint } from './masons.js';
import { sides, step, lantern, lightPool } from './atelier.js';

// The woman from the ferry. The same linen hood, copper braids and salt-blue
// mantle are seen much closer here. The lantern hangs from the hand joint.
const ivory=0xffecd0, linen=0xd8cab5, ink=0x21223c, indigo=0x364766, dusk=0x555d79;
const thread=0xe7b76d, ochre=0xb97842, hide=0x542b2a, amber=0x973e2a, hair=0x692726, skin=0xe7a27d;

// An elliptical section gives shoulders and cloth their own axes and folds.
function robe(b,rows,n=16){
  let prev;
  for(const [y,rx,rz,shade,fold=0,back=0] of rows) {
    const ring=Array.from({length:n},(_,i)=>{
      const a=τ*i/n, f=i%2?1:1+fold;
      return [sin(a)*rx*f,y,cos(a)*rz*f+back];
    });
    if(prev)for(let i=0;i<n;i++){
      const j=(i+1)%n;
      b.face(tint(shade,.97+.11*sin(τ*(i+.5)/n)),prev[i],prev[j],ring[j],ring[i]);
    }
    prev=ring;
  }
}

// Stiff folded hood with the opening cut away from cheek to shoulder.
function cowl(b){
  const profile=[
    [-.092,.244,.166,-.054,.067,.92,linen],
    [-.035,.181,.163,-.041,.195,.91,ivory],
    [.095,.151,.178,-.016,.168,.82,ivory],
    [.185,.15,.169,-.014,.117,.65,linen],
    [.256,.131,.141,-.009,.088,.44,ivory],
    [.302,.072,.127,.005,.066,0,linen],
    [.327,.015,.026,-.037,.00,0,ivory],
    [.334,.001,.001,-.039,0,0,linen]
  ];
  for(const s of sides){
    let last;
    for(const [y,w,d,z,edge,a0,c] of profile) {
      const band=[];
      for(let i=0;i<=8;i++){
        const a=a0+(π-a0)*i/8;
        const p=[s*w*sin(a),y-.029*(i/8),z+d*cos(a)+edge*.45*(1-i/8)**2];
        band.push(p);
        if(last&&i>0)b.face(tint(c,1.09-.065*i),last[i-1],last[i],band[i],band[i-1]);
      }
      if(last) {
        b.line(ochre,last[0],band[0],.014,.013,5);
        b.line(thread,last[0].map((v,i)=>i===2?v+.012:v),band[0].map((v,i)=>i===2?v+.012:v),.005,.005,4);
      }
      last=band;
    }
  }
}

function portrait(){
  const b=new Batch();
  cowl(b);
  robe(b,[[-.012,.045,.05,skin,0,.053],[.016,.067,.077,skin,0,.06],[.087,.105,.103,skin,0,.044],
    [.168,.106,.101,0xf0b088,0,.045],[.21,.098,.098,0xe6a17c,0,.035],[.23,.075,.069,0xb57258,0,.023]],12);
  b.turn(hair,0,.036,[[.148,.087],[.205,.116],[.251,.086,amber],[.276,.017]],11);
  b.face(0xefaa7c,[-.015,.066,.146],[0,.127,.151],[.012,.066,.145],[0,.071,.166]);
  b.face(0xca6d64,[-.028,.043,.148],[.028,.044,.148],[0,.035,.149]);
  for(const s of sides){
    const p=(x,y,z)=>[x*s,y,z];
    // Softly closed eyes and a lifting smile, lit by the lamp at her left.
    b.trace(hide,[p(.025,.11,.149),p(.048,.105,.14),p(.075,.116,.12)],.005,4);
    b.trace(hair,[p(.027,.14,.151),p(.053,.147,.138),p(.078,.14,.117)],.005,4);
    b.line(hide,p(0,.041,.151),p(.029,.045,.142),.002,.001,4);
    b.line(amber,p(-.005,.245,.114),p(.074,.192,.137),.039,.038,6);
    b.line(hair,p(.073,.19,.129),p(.105,.082,.112),.042,.033,6);
    b.line(ochre,p(.028,.223,.153),p(.096,.162,.149),.008,.004,4);
    b.line(ochre,p(.11,.033,.109),p(.117,-.005,.131),.009,.004,5);
    b.line(thread,p(.117,-.005,.131),p(.116,-.041,.13),.012,0,6);
    let prev=p(.11,.076,.121);
    for(let i=0;i<8;i++){
      const next=p(.115+.012*sin(i*2.46),.03-.044*i,.139+.009*i);
      const r=.036-i*.0024;
      b.line(i%2===0?amber:hair,prev,next,r*1.12,r,6);
      b.line(amber,next,[next[0],next[1]-.021,next[2]],r,.001,6);
      b.line(ochre,mix(prev,p(.144,.076,.195),.13),[next[0],next[1],next[2]+r],.009,.002,4);
      prev=next;
    }
    b.line(thread,prev,p(.128,-.292,.206),.021,.021,5);
    b.line(amber,p(.128,-.292,.206),p(.129,-.344,.214),.022,0,5);
  }
  return b;
}

function coat(){
  const b=new Batch();
  for(const s of sides)b.box(hide,s*.117,.067,s*.044+.023,.138,.111,.242,s*.18);
  robe(b,[[.061,.327,.298,indigo,.1,-.075],[.102,.33,.299,ochre,.107,-.075],
    [.119,.321,.296,thread,.109,-.073],[.157,.318,.296,ink,.109,-.072],
    [.171,.31,.293,thread,.109,-.069],[.59,.239,.202,indigo,.106,-.04],
    [.907,.157,.13,dusk,.09],[.985,.162,.123,indigo,.057],
    [1.066,.137,.118,ink,.02],[1.26,.178,.144,indigo,0,.014],
    [1.381,.218,.125,dusk],[1.461,.102,.101,ivory],[1.531,.057,.06,skin]]);
  // The two sides of the dark overmantle frame an embroidered pale centre.
  for(const s of sides){
    const p=(x,y,z)=>[s*x,y,z];
    const seam=[[.183,.078,.246],[.145,.3,.223],[.106,.58,.182],[.067,.921,.14],[.041,1.08,.127],[.057,1.33,.184],[.13,1.41,.118]];
    let prev;
    for(const row of seam){
      const edge=p(...row),mid=[0,row[1],row[2]+.039];
      if(prev){
        b.face(s>0?ivory:linen,prev.mid,prev.edge,edge,mid);
        b.line(thread,prev.edge,edge,.009,.009,4);
      }
      prev={edge,mid};
    }
    b.line(ochre,p(.121,.077,.268),p(.036,.93,.171),.006,.004,5);
    b.line(linen,p(.175,1.389,.065),p(.035,1.265,.211),.073,.039,7);
    b.line(thread,p(.166,1.34,.097),p(.022,1.222,.208),.009,.008,5);
  }
  b.turn(hide,0,0,[[.944,.164],[1.01,.162]],12);
  b.turn(thread,0,0,[[.94,.17],[.956,.169],[.994,.168,hide],[1.01,.166]],12);
  b.box(thread,0,.977,.17,.084,.086,.021);
  b.line(thread,[0,1.297,.223],[0,1.221,.223],.05,.019,5);
  b.line(0x4da8bb,[0,1.29,.259],[0,1.23,.256],.031,.002,5);
  // A hand held over the heart.
  b.line(indigo,[-.184,1.369,0],[-.276,1.061,.129],.096,.084,7);
  b.line(linen,[-.273,1.072,.131],[-.152,1.143,.257],.086,.064,7);
  b.line(ochre,[-.165,1.13,.249],[-.142,1.152,.266],.069,.061,7);
  b.line(thread,[-.142,1.152,.266],[-.135,1.157,.27],.062,.003,7);
  b.line(skin,[-.146,1.142,.26],[-.063,1.205,.251],.046,.043,6);
  b.line(skin,[-.088,1.181,.25],[-.093,1.243,.253],.024,.009,5);
  for(let i=0;i<4;i++){
    const tip=[-.022+i*.011,1.257-i*.015,.253];
    b.line(skin,[-.086+i*.009,1.22-i*.015,.267],tip,.013,.01,5);
    b.line(skin,tip,[tip[0]+.008,tip[1]+.005,tip[2]-.005],.01,.001,5);
  }
  return b;
}

function sleeve(){
  const b=new Batch(), elbow=[.225,-.131,.107],wrist=[.399,.062,.269],palm=[.469,.091,.291];
  b.line(indigo,[0,0,0],elbow,.093,.081,7);
  b.line(linen,[.215,-.15,.096],wrist,.084,.058,7);
  b.line(ochre,mix(elbow,wrist,.82),wrist,.066,.059,6);
  b.line(thread,mix(elbow,wrist,.79),mix(elbow,wrist,.84),.068,.068,6);
  b.line(thread,wrist,mix(wrist,palm,.16),.059,.001,6);
  b.line(skin,wrist,palm,.046,.041,6);
  b.line(skin,palm,[.505,.089,.29],.042,.001,6);
  for(let i=0;i<4;i++){
    const joint=[.445+.014*i,.057,.322];
    b.line(skin,[.45+.013*i,.105,.295],joint,.013,.011,5);
    b.line(skin,joint,[joint[0],.047,.297],.011,.003,5);
  }
  b.line(skin,[.427,.078,.288],[.465,.052,.294],.021,.012,5);
  return {b,palm};
}

export function keeper(parent,mat){
  const sister=new T.Group(),head=new T.Group(),arm=new T.Group(),sconce=new T.Group();
  sister.name='The waiting sister';
  const reveal={value:0};
  const cloth=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:11,specular:0x241b1b});
  cloth.customProgramCacheKey=()=> 'knell-keeper';
  cloth.onBeforeCompile=shader=>{
    shader.uniforms.reveal=reveal;
    shader.vertexShader='varying vec3 cloth;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ncloth=(modelMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='uniform float reveal;varying vec3 cloth;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float light=reveal + cloth.y - 2.69+.068*sin(26.*cloth.x+11.*cloth.y);
      if(light<0.) discard;
      outgoingLight+=vec3(1.,.62,.19)*2.7*(1.-smoothstep(.09,.33,light));
      outgoingLight+=vec3(.97,.4,.15)*.59*exp(-3.9*length(cloth-vec3(.38,1.96,-5.49)));
      #include <opaque_fragment>
    `);
  };
  const {b,palm}=sleeve(), frame=new Batch(),glass=new Batch();
  lantern(frame,glass,0,-.246,0,.778,0xffeda9);
  sconce.position.set(...palm);
  sconce.add(frame.mesh(mat.brass,'Home lantern'),glass.mesh(mat.light,'Home flame'));
  const radiance=lightPool(sconce,0,-.246,.102,.72,0xffab42,.89);
  head.position.set(0,1.499,.018);
  arm.position.set(.187,1.356,0);
  arm.add(b.mesh(cloth,'Lifting hand'),sconce);
  head.add(portrait().mesh(cloth,'Linen hood and double braid'));
  sister.add(coat().mesh(cloth,'Mantle of the ferryman'),head,arm);
  const feet=new T.Mesh(new T.PlaneGeometry(1.26,.69),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{reveal},
    vertexShader:`varying vec2 pos;
      void main(){
        pos=2.*uv-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`varying vec2 pos;
      uniform float reveal;
      void main(){
        float d=length(pos);
        gl_FragColor=vec4(.10,.076,.132,.95*smoothstep(2.11,3.,reveal)*(1.-smoothstep(.24,.98,d)));
      }`
  }));
  feet.name='Shadow on the bridge';
  feet.rotation.x=-π/2;
  feet.position.set(0,.008,.011);
  sister.add(feet);
  parent.add(sister);
  return (time,film)=>{
    sister.visible=film>2.49;
    const found=step(2.49,3.88,film), raised=step(3.75,5.73,film);
    reveal.value=found*3.13;
    sconce.visible=found>.012;
    sconce.scale.setScalar(step(2.49,2.96,film));
    arm.rotation.z=-.66+1.27*raised+.018*sin(1.64*time);
    sconce.rotation.z=-arm.rotation.z+.13*sin((film-3.92)*5.21)*raised*(1-step(4.79,6.22,film))+.042*sin(1.69*time);
    head.rotation.x=.188-.227*raised+.017*sin(1.43*time);
    head.rotation.y=.22*(1-raised)+.031*sin(.76*time);
    radiance.material.uniforms.brightness.value=.94+1.04*(1-found)+.047*sin(6*time);
  };
}
