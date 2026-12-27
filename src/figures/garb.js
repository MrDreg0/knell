import {badge,oathPlate} from './oaths.js';
// Cloth deforms in the moving shoulder frame. The uneven hem is cut into
// the geometry, never alpha tested, so it casts the same shadow as it moves.
import * as T from 'three';
import {pi,tau,sculpt,fire,sides} from './forge.js';

const bronze=0xc38e49;
export const looks = {
  echo:   {size:1.246,height:2.94,width:1.082,steel:0x405570,dark:0x162334,trim:0xbddfe6,leather:0x403447,cloth:0x224061,lining:0x142039,glow:0x59f5eb},
  hero:   {size:1,    height:2.05,width:1,   steel:0xa9baca, dark:0x41485b, trim:0xefbc71, leather:0x4a2925, cloth:0xbd2335, lining:0x6f1222, glow:0xffb331},
  husk:   {size:1.09, height:2.04,width:1.09,steel:0x658f84, dark:0x2d4446, trim:0xbd9061, leather:0x483326, cloth:0x335f5b, lining:0x23343d, glow:0x66ffb6},
  cantor: {size:1.06, height:2.27,width:.84, steel:0xbbb3d1, dark:0x423458, trim:0xbba0cd, leather:0x37243e, cloth:0x744089, lining:0x271e3b, glow:0xf597ff, flying:true},
  warden: {size:1.15, height:2.29,width:1.23,steel:0x677f95, dark:0x263446, trim:0xbba774, leather:0x3c2d28, cloth:0x2e4d65, lining:0x1b2636, glow:0x64ecff},
  hart:   {size:1.16, height:2.94,width:1.12,steel:0xdecab0, dark:0x394b48, trim:0xa98465, leather:0x4c3426, cloth:0x4b7465, lining:0x1a322e, glow:0x3dffd9},
  abbess: {size:1.22, height:2.88,width:.93, steel:0xe1d6cc, dark:0x3a263e, trim:0xedb95e, leather:0x311c2a, cloth:0x923860, lining:0x441938, glow:0xff6597, flying:true},
  bell:   {size:1.33, height:3.05,width:1.36,steel:0xb27339, dark:0x513229, trim:0xfac462, leather:0x392522, cloth:0x7f251e, lining:0x301d23, glow:0xff5316}
};

export function veil(parent,material,look,opts={}) {
  const {color=look.cloth,lining=look.lining,width=.29,length=1.49,trail=.55,flare=.35,fold=.075,phase=0,front=false,gold=false}=opts;
  const uCount=24, vCount=12, stride=uCount+1, count=stride*(vCount+1);
  const g=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(count*3),3);
  pos.setUsage(T.DynamicDrawUsage);
  const col=new T.BufferAttribute(new Float32Array(count*3),3);
  const idx=[];
  const outer=new T.Color(color),inner=new T.Color(lining),trim=new T.Color(look.trim);
  const cut=[.18,.08,.12,.42,.06,.09,.02,.16,.07,.35,.05,.14,.04,.01,.1,.31,.05,.17,.07,.08,.23,.085,.17,.05,.24];
  for (let j=0;j<=vCount;j++) for(let i=0;i<=uCount;i++) {
    const id=i+j*stride, t=j/vCount;
    const c=outer.clone().lerp(inner,.29+.18*Math.sin(i*1.48)+t*.36);
    if (gold && (i===1||i===uCount-1||j===vCount-1)) c.lerp(trim,.65);
    c.multiplyScalar(.79+.21*Math.sin(1.5*i+t));
    col.setXYZ(id,c.r,c.g,c.b);
    if (i&&j) idx.push(id-stride-1,id-1,id,id-stride-1,id,id-stride);
  }
  g.setAttribute('position',pos);
  g.setAttribute('color',col);
  g.setIndex(idx);
  const mesh=new T.Mesh(g,material);
  mesh.castShadow=true;
  mesh.receiveShadow=true;
  mesh.frustumCulled=false;
  parent.add(mesh);
  if(opts.inner) {
    // This shares the deforming cloth surface. Its reverse is the scarlet lining.
    // Dark folded hems frame the red lining, even when viewed from the front.
    const reverse=new T.BufferGeometry();
    const dye=new T.BufferAttribute(new Float32Array(count*3),3);
    const coal=new T.Color(0x38323c),crimson=new T.Color(0xd22b20);
    const tint=new T.Color();
    for (let j=0;j<=vCount;j++) for(let i=0;i<=uCount;i++){
      const hem=Math.max(0,Math.min(1,Math.min(i,uCount-i)-2.5,(vCount-j)*.99-.31));
      tint.copy(coal).lerp(crimson,phase===0?hem:0).multiplyScalar(.84+.22*Math.sin(i*1.48+j*.27));
      dye.setXYZ(i+j*stride,tint.r,tint.g,tint.b);
    }
    g.computeVertexNormals();
    reverse.setAttribute('position',pos);
    reverse.setAttribute('normal',g.attributes.normal);
    reverse.setAttribute('color',dye);
    reverse.setIndex(g.index);
    const lining=new T.Mesh(reverse,opts.inner);
    lining.frustumCulled=false;
    parent.add(lining);
  }
  return (time,wind,fall,up,altitude)=>{
    const anchor=altitude+up.dot(parent.position);
    for (let i=0;i<=uCount;i++) {
      const x=i*2/uCount-1,edge=Math.abs(x);
      const rip=cut[(i+Math.floor(phase*3))%cut.length]*(look.oath==='cinder'?1.38:opts.fray??1);
      for(let j=0;j<=vCount;j++){
        const v=j/vCount, t=v*(1-rip*Math.pow(v,7));
        const wave=Math.sin(time*2.8-5*t+phase+x*1.9);
        const curl=fold*Math.cos(i*1.16+phase+wave*t);
        const drift=Math.sin(time*2-3*t+phase)*.06;
        const lift=wind*.27+fall*.12;
        const xx=x*(width+flare*t)+t*drift+t*wind*.045*wave;
        const yy=-length*t+t*t*(lift+.12*edge+.03*wave);
        const zz=(front?1:-1)*(trail*(.6*t+.37*t*t)+curl*(.19+.86*t)+t*(.08*wave+.42*wind-.37*fall)-.095*x*x*t);
        // Push the cloth up along world gravity when the knight kneels.
        const liftOff=Math.max(0,.012-anchor-xx*up.x-yy*up.y-zz*up.z);
        pos.setXYZ(i+j*stride,xx+up.x*liftOff,yy+up.y*liftOff,zz+up.z*liftOff);
      }
    }
    pos.needsUpdate=true;
    g.computeVertexNormals();
  };
}

// A bell is used as a pilgrim token, a weapon fitting and the king's mask.
export function chime(f,x,y,z,r,metal,rim,light) {
  const rows=[[-1,1],[-.86,.99],[-.76,.88],[-.62,.8],[-.16,.63],[.43,.56],[.59,.45],[.68,.21],[.81,.18]];
  f.shell(rows.map(([h,w])=>[y+h*r,w*r,w*r,z,x]),(i,j)=>j===0||j===2||j===6?rim:metal,10);
  f.egg(x,y-r*1.06,z,r*.24,r*.35,r*.24,light,7,4);
}

export function torso(body,kind,look) {
  const {steel,dark,trim,leather,cloth,lining,glow}=look;
  const f=sculpt(body);
  const mage=look.flying, stag=kind==='hart', drowned=kind==='husk', giant=kind==='bell';
  const ribs=mage?lining:drowned?steel:dark;
  f.shell([[-.044,.173,.135],[.085,.17,.12],[.26,.169,.121],[.43,.236,.143],[.55,.243,.13],[.63,.13,.106],[.696,.093,.085]],ribs,12);
  // Belt, buckle and scabbard straps.
  f.shell([[-.022,.204,.157],[.035,.203,.155],[.056,.183,.15]],(i,j)=>j===1?trim:leather,14);
  f.egg(0,.015,.153,.051,.048,.019,trim,8,4);
  f.egg(0,.015,.17,.026,.027,.012,fire(glow),6,4);
  for(const s of sides) {
    f.rod([s*.155,.029,.088],[s*.227,-.127,.089],.021,leather,.024,5);
    f.egg(s*.176,.005,.09,.019,.021,.016,trim,6,3);
  }
  if (!mage && !stag && !drowned) {
    for(let j=0;j<3;j++) {
      const y=.071+j*.067, w=.178+j*.006;
      f.shell([[y,w,.14+j*.006,0,0,.026],[y+.014,w,.143+j*.006,0,0,.022],[y+.091,w-.009,.135+j*.009,0,0,.018]],(i,k)=>k===0?trim:dark,12);
    }
    // Gothic breastplate, with a central ridge and a swept lower point.
    f.shell([[.241,.189,.158,.002,0,.074],[.26,.19,.166,.004,0,.076],[.415,.255,.193,.009,0,.02],[.531,.269,.169,-.004],[.602,.192,.126,-.012],[.623,.134,.122]],(i,j)=>j===0?trim:j===4?dark:steel,14);
    for (const s of sides) {
      f.path([[s*.157,.569,.111,.02],[s*.123,.427,.179,.016],[s*.053,.308,.174,.011],[0,.181,.167,.003]],dark);
      f.path([[s*.147,.57,.127,.01],[s*.115,.429,.185,.008],[s*.05,.306,.18,.008],[0,.185,.175,.002]],trim);
    }
    f.rod([0,.173,.168],[0,.473,.212],.006,trim,.019);
    f.wheel(0,.46,.202,.072,.077,.012,trim,14);
    if(look.oath){
      f.rod([0,.46,.192],[0,.46,.214],.065,dark,.064,14);
      badge(f,look,0,.46,.219,.061);
      oathPlate(f,look);
    } else chime(f,0,.46,.209,.047,dark,trim,fire(glow));
    if(giant) {
      for(const s of sides) {
        for(let j=0;j<3;j++) f.rod([s*.077,.32+j*.056,.19],[s*.172,.36+j*.058,.14],.009,fire(glow),.004);
        f.path([[s*.23,.57,.088,.026],[s*.185,.418,.159,.019],[s*.134,.288,.146,.022],[s*.056,.244,.188,.012],[0,.236,.181,.015]],leather);
      }
    }
  } else if (stag || drowned) {
    for(let j=0;j<5;j++) for (const s of sides) {
      const w=.178+j*.011, h=.196+j*.063;
      const c=stag?steel:0x48665d;
      f.path([[s*.065,h+.101,-.122,.023],[s*w,h+.053,-.044,.034],[s*w,h,.064,.026],[s*.085,h-.01,.147,.022],[s*.032,h+.027,.156,.009]],c);
    }
    f.path([[0,.19,.136,.012],[0,.421,.172,.031],[0,.579,.14,.036]],stag?steel:dark);
    if (stag) f.egg(0,.397,.177,.038,.087,.021,fire(glow));
    else {
      for(const s of sides) {
        f.path([[s*.18,.581,.09,.027],[s*.128,.463,.146,.031],[-s*.058,.262,.175,.03],[-s*.157,.104,.087,.025]],leather);
        f.path([[s*.17,.581,.105,.006],[s*.122,.451,.164,.006],[-s*.066,.26,.197,.006],[-s*.164,.107,.096,.004]],trim);
      }
      f.egg(0,.317,.192,.047,.042,.023,bronze,8,4);
    }
  } else {
    f.shell([[.082,.186,.148],[.111,.18,.143],[.205,.158,.122],[.328,.189,.134],[.466,.237,.16],[.527,.235,.134],[.597,.176,.123]],(i,j)=>j===0?trim:cloth,12);
    for (const s of sides) {
      f.path([[s*.195,.545,.102,.015],[s*.104,.41,.169,.019],[0,.213,.137,.012],[s*.116,.061,.112,.006]],trim);
      f.rod([s*.084,.278,.125],[s*.058,.075,.145],.006,dark);
    }
    f.egg(0,.445,.175,.034,.082,.016,fire(glow));
  }
  if(kind==='hero'||kind==='echo') {
    // Fluted red gorget and a knot offset toward the camera.
    for (let j=0;j<3;j++){
      const y=.558+j*.04;
      const w=.268-j*.047;
      f.shell([[y,w,.174,0,0,.032],[y+.055,w-.039,.154,0,0,.017]],j===1?(look.oath==='cinder'?0x8f201d:lining):cloth,14);
    }
    f.egg(-.175,.568,.12,.08,.05,.046,cloth);
    f.egg(-.174,.568,.164,.034,.034,.015,trim);
  } else if (stag) {
    // Coarse tufts break the contour of the mane.
    for(let i=0;i<22;i++) {
      const a=tau*i/22,x=Math.sin(a),z=Math.cos(a), h=.39+.13*Math.sin(7*a);
      f.path([[x*.15,.61,z*.145,.071],[x*.265,.581,z*.163,.079],[x*.34,h,z*.192,.002]],i%2?0x423832:0x241f23,5);
    }
  } else {
    f.shell([[.528,.292,.195,0,0,.078],[.552,.279,.197,0,0,.064],[.607,.219,.152],[.647,.166,.136]],(i,j)=>j===0?trim:mage?cloth:giant?leather:dark,12);
  }
}

export function girdle(hips,kind,look) {
  const {steel,dark,trim,leather,cloth,lining,glow}=look;
  const f=sculpt(hips);
  const mage=look.flying;
  f.shell([[-.205,.24,.163],[-.026,.197,.143],[.043,.167,.115]],lining,12);
  if (mage) {
    // The tattered skirt is a single scalloped volume, open at the bottom.
    const row=(y,w,z,ripple=0)=> (a,i)=>[Math.sin(a)*(w+.021*Math.cos(a*9)),y+ripple*(.069*Math.sin(7*a)+.029*Math.sin(13*a)),Math.cos(a)*w*.77+z];
    f.shell([row(-.836,.409,-.14,1),row(-.749,.387,-.105,.28),row(-.624,.36,-.071),row(-.392,.312,-.045),row(-.122,.259,0),row(.016,.19,0)],(i,j)=>j===0&&i%5===0?fire(glow):i%3===0?lining:cloth,36,0,tau,false);
    for(let i=0;i<9;i++) {
      const a=i*tau/9, x=Math.sin(a),z=Math.cos(a);
      f.path([[x*.197,.025,z*.143,.017],[x*.33,-.38,z*.258-.039,.012],[x*.39,-.658,z*.3-.08,.008],[x*.414,-.805,z*.32-.104,.002]],trim,5);
    }
    return;
  }
  // Separate hammered hip lames; their fronts lift over the cuisses.
  for (const s of sides) {
    const plate=kind==='husk'||kind==='hart'?leather:steel;
    for(let j=0;j<3;j++){
      const y=-.138-j*.066,w=.251+j*.023;
      f.shell([[y,w,.19+j*.012,0,0,-.04],[y+.014,w,.194+j*.012,0,0,-.04],[y+.126,w-.053,.16+j*.011,0,0,-.033]],(i,k)=>k===0?trim:j%2===0?plate:dark,7,s*pi*.505-.923,s*pi*.505+.923,false);
    }
    if(kind==='bell') {
      f.rod([s*.2,-.056,.118],[s*.24,-.267,.187],.015,leather);
      chime(f,s*.24,-.283,.187,.067,steel,trim,fire(glow));
    }
  }
  const h=kind==='hart'?-.38:-.44;
  f.plate([[-.113,.012,.13],[-.158,h+.108,.238],[-.056,h,.233],[0,h+.05,.253],[.058,h-.053,.228],[.14,h+.081,.227],[.107,.014,.132]],[.019,-.217,.25],cloth);
  for(const s of sides) f.rod([s*.078,-.005,.153],[s*.099,h+.075,.242],.009,trim,.004,4);
}
