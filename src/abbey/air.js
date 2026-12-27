import * as T from 'three';
import { dice, τ, rgb } from './masons.js';

const vertex = `
varying vec3 A;
void main() {
  vec4 world = modelMatrix * vec4(position,1.0);
  A = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}`;

const atmospheric = `
varying vec3 A;
uniform sampler2D grain;
uniform float time;
uniform float pulse;
uniform float zone;
uniform float dawn;
uniform float freed;
uniform float rite;
uniform vec3 mainColour;
uniform vec3 horizon;
uniform vec3 rim;
float noise(vec2 uv) { return texture2D(grain,uv).x; }
float band(float d, float w, float aa) { return 1.-smoothstep(w,w+aa,abs(d)); }
`;

const sky = `
void main() {
  vec2 q = A.xy - vec2(0.,zone<.5 ? 1.96 : 1.49);
  float dist = length(q * vec2(.7,1.));
  float haze = .46*noise(q*.094+vec2(-.006*time,0.))+.54*noise(q*vec2(.052,.16)+vec2(.005*time,0.));
  vec3 c = mix(horizon,mainColour,.18+.68*exp(-dist*.18));
  c *= .67+.72*haze;
  c += mainColour * .35 * exp(-abs(q.y+1.75)*.48);
  float r = length(q);
  float a = atan(q.y,q.x);
  if (zone < .5) {
    // The scar over the drowned moon is cut in the sky itself.
    float lunar = 1.-smoothstep(2.00,2.036,r);
    float sliver = smoothstep(1.87,1.9,length(q+vec2(.39,-.26)));
    float marble = noise(q*.38) * noise(q*1.33);
    c += rim * (.34 + .32*pulse) * exp(-r*.58);
    c += (.95+.16*sin(time*.18))*rim*.29*exp(-abs(r-2.02)*2.);
    c = mix(c, mix(mainColour*.82,rim, .55+.39*sliver) * (.92+.16*marble), lunar);
    c += rim*(.45*band(r-2.29,.012,.022)+.16*band(r-2.44,.014,.022));
    c += rim*.76*band(sin(27.*a),.04,.03)*band(r-2.43,.1,.025);
    c += rim*.11*band(abs(q.x)-.05,.05,.08)*exp(-.17*r);
    float cloud = noise(q*vec2(.087,.46)+vec2(time*.008,.34));
    c = mix(c, horizon, .48*smoothstep(.58,.89,cloud)*smoothstep(-.43,1.4,-q.y));
    if(rite==1.) {
      // A dark central fault with branching silver splinters in the glass.
      float fissure = q.x+.17*q.y+.27*abs(q.y-.28)+.23*abs(sin(q.y*4.7))-.19;
      float twig = min(abs(fissure-.99*max(q.y-.24,0.)),abs(fissure-1.25*min(q.y+.18,0.)));
      c *= 1.-.75*band(fissure,.023,.02)*lunar;
      c += rim*(.66*band(fissure-.039,.013,.02)+.61*band(twig,.012,.02))*lunar;
    } else if(rite==2.) {
      float shadow = length(q-vec2(.06,.05));
      c = mix(c,vec3(.006,.004,.014)+horizon*.19,1.-smoothstep(1.86,1.90,shadow));
      c += rim*(.87*exp(-abs(shadow-1.89)*4.)+.68*band(shadow-1.90,.013,.018));
    } else if(rite==3.) {
      float gust = noise(vec2(.06*q.x-.097*time,.56*q.y-.22*q.x));
      c = mix(c,mainColour*.35,.71*smoothstep(.47,.76,gust));
      c += rim*.27*band(gust-.68,.006,.024);
    } else if(rite==4.) {
      vec2 sq=abs(q);
      float mint = abs(max(sq.x,sq.y)-.48);
      c = mix(c,horizon,1.-smoothstep(.44,.48,max(sq.x,sq.y)));
      c += rim*(.92*band(mint,.041,.02)+.62*band(r-1.74,.025,.025)
         +.59*band(sin(9.*a),.10,.07)*band(r-1.49,.16,.028));
    } else if(rite==5.) {
      c = mix(c,horizon*.82,.87*(1.-smoothstep(2.07,2.12,length(q+vec2(-.66,.32))))*lunar);
      c += rim*.38*exp(-abs(r-2.)*2.5);
    }
  } else if (zone < 1.5) {
    c += rim * (.32 + .23*pulse) * exp(-abs(r-3.35)*1.36);
    c += rim * .16 * band(r-4.1,.018,.014);
  } else {
    float edge = noise(vec2(q.x*.089,q.y*.137-time*.012));
    float rd = r+edge*.21;
    c += (rim * (.92+.43*pulse)) * exp(-abs(rd-3.46)*1.42);
    c += rim * band(r-3.99,.021,.016)*.85;
    c += rim * .72 * band(sin(39.*a),.032,.046)*band(r-4.23,.18,.023);
    c += rim * (.26+.52*haze) * band(sin(21.*a),.036,.072)*exp(-abs(r-4.32)*.68);
    c = mix(c,horizon*.44+.13*mainColour*edge,1.-smoothstep(3.18,3.29,rd));
    c += (rim+vec3(.35,.25,.08)) * 1.34 * band(rd-3.36,.053,.13);
    float sun = length(q-vec2(-3.13,-.46+2.43*dawn));
    float cloud = noise(q*vec2(.094,.38)+vec2(.005*time,.25));
    vec3 gold = mix(vec3(.18,.14,.29),mainColour,smoothstep(-2.1,3.8,-q.y+1.76*haze+2.56));
    gold = mix(gold,rim,.46*exp(-abs(q.y+1.28)*.52));
    gold += vec3(1.,.82,.51)*(.76*exp(-sun*.69)+1.-smoothstep(1.06,1.11,sun));
    gold *= .72 + .45*cloud;
    gold += rim*.35*band(sun-1.33,.018,.021);
    gold += rim*.31*band(sin(22.*a),.014,.039)*exp(-abs(r-3.)*.76);
    c = mix(c,gold,dawn);
    vec3 beyond = mix(mainColour*.23,horizon,smoothstep(1.6,5.6,r));
    beyond += rim * (.29+.62*haze)*exp(-abs(q.x)*1.32);
    beyond += rim * (.9*band(r-2.32,.031,.039)+.23*band(r-2.6,.014,.019));
    beyond += rim * .16*exp(-abs(r-2.26)*2.);
    beyond += .58*rim * band(sin(27.*a),.036,.042)*band(r-2.51,.095,.03);
    beyond += .56*rim * band(sin(9.*a+1.57),.029,.032)*band(r-2.85,.16,.032);
    c = mix(c,beyond,freed);
  }
  c = mix(c, .21*mainColour+.32*horizon,smoothstep(.56,4.9,-A.y));
  gl_FragColor = vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const water = `
void main() {
  vec2 q=A.xz;
  float n=noise(q*vec2(.24, .63)+vec2(.012*time,-.025*time));
  float m=noise(q.yx*vec2(1.86,.33)+vec2(.041*time,-.023*time));
  float ripple = sin(q.y*24.+time*.72+12.*n+q.x*1.81);
  float scar = abs(q.x + .16*ripple + .55*(m-.5) + (n-.5)*1.1);
  float falloff = clamp(1.-length(q)*.049,.2,1.);
  float patina = .11+.24*n+.23*m;
  vec3 c = mix(horizon*.34,mainColour,patina * falloff*.53);
  float streak = .092*smoothstep(.28,.83,m) + .42*smoothstep(.58,.87,n+.13*ripple);
  c += rim * (exp(-scar*1.49) + .35*exp(-abs(scar-4.1)*2.2))*streak*falloff;
  c += vec3(.69,.24,.061) * exp(-abs(scar-2.47)*2.9)*streak*.73;
  c *= .79+.103*ripple+.21*n;
  if (freed>.1) {
    float wake = length(vec2(.71*q.x,q.y+7.35))*21.-time*2.77;
    float warmth = exp(-abs(q.x-.5+.23*(n-.5))*4.) * exp(-abs(q.y+6.53)*1.38);
    c += freed*vec3(.77,.32,.047)*warmth*(.44+.31*sin(wake)+.15*ripple);
    c += freed*rim*exp(-abs(q.y+7.33)*1.66)*(.076+.055*sin(wake));
  }
  c *= .51+.49*smoothstep(3.11,3.72,length(q));
  float deep = smoothstep(6.,17.,-q.y);
  c = mix(c, mainColour*.42,deep);
  gl_FragColor = vec4(c,1.-smoothstep(10.,18.9,-q.y));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

// A shallow bank of coloured mist separates the sharp actors from the glass.
// All movement cancels under the reduced-motion switch in createAbbey.
const vapour = `
void main() {
  vec2 q=A.xy;
  float wind=.015*time;
  float n=noise(q*vec2(.19,.45)+vec2(wind,.7));
  float low=noise(q*vec2(.09,.23)+vec2(-wind*.5,0.))-.5;
  float cloud = smoothstep(.32,.84,n+.28*low);
  float edge = smoothstep(.02,.5,q.y)*(1.-smoothstep(3.28,5.38,q.y));
  float h=q.y-.63+low*.46;
  float bank = exp(-h*h*1.25) * (.29+.39*cloud);
  float arc=abs(q.x-.29*q.y+.68);
  float rays=noise(vec2(arc*.68-time*.002,3.21));
  float light=smoothstep(.5,.84,rays+.07*low)*smoothstep(.66,3.18,q.y)*.22;
  float width = mix(.86,1.21,step(1.5,zone));
  float fog = exp(-pow(abs(abs(q.x)-1.85)*width,2.0))*(1.-smoothstep(2.24,3.56,q.y));
  float shaft=exp(-arc*arc*.39)*light;
  vec3 colour = mix(horizon*.55,mainColour*.61,bank);
  colour += rim * (.41*shaft + pulse*.028);
  float opacity = (.052 + .23*bank + .27*fog + .29*shaft) * edge;
  gl_FragColor = vec4(colour,opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export function weather(parent, grain, zone, vision = null) {
  const [main,horizon,rim] = vision?.colours ?? [
    [0x558991,0x142737,0xb6f8ef],
    [0x8f5a92,0x2e223e,0xffb5e3],
    [0xad4930,0x3e2025,0xffaa53]
  ][zone];
  const uniforms = {
    sceneKind:{value:vision?.id??0}, rising:{value:0}, grain:{value:grain}, zone:{value:zone}, rite:{value:0}, time:{value:0}, pulse:{value:0}, dawn:{value:0}, freed:{value:0},
    mainColour:{value:new T.Color(main)}, horizon:{value:new T.Color(horizon)}, rim:{value:new T.Color(rim)}
  };
  const make = (fragment,w,h) => new T.Mesh(new T.PlaneGeometry(w,h),
    new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:atmospheric+fragment}));
  const heavens = make(vision?.sky??sky,144,64);
  heavens.name = vision ? 'Tide sky' : 'Crypt sky';
  heavens.position.set(0,1.5,-19);
  const mirror = make(vision?.water??water,64,35);
  mirror.name = 'Broken reflection';
  mirror.material.transparent = true;
  mirror.renderOrder = -2;
  mirror.rotation.x = -Math.PI/2;
  mirror.position.set(0,-.227,-5);
  const mist = make(vapour,28,6.4);
  mist.position.set(0,2.94,-1.68);
  mist.name = 'Incense';
  mist.material.transparent = true;
  mist.material.depthWrite = false;
  mist.renderOrder = 3;
  parent.add(heavens,mirror,mist);
  const palette = [main,horizon,rim].map(s=>new T.Color(s));
  const sunrise = [0xf4ab69,0x6e3b46,0xffe9ae].map(s=>new T.Color(s));
  const midnight = [0x358995,0x151f33,0x96fff4].map(s=>new T.Color(s));
  const colours = [uniforms.mainColour,uniforms.horizon,uniforms.rim];
  return (t,f,dawn=0,freed=0,rite,rising=0) => {
    uniforms.rising.value=rising;
    uniforms.rite.value=rite?.index??0;
    uniforms.time.value=t;
    uniforms.pulse.value=f;
    uniforms.dawn.value=dawn;
    uniforms.freed.value=freed;
    for(let i=0;i<3;i++) {
      const c=colours[i].value.copy(palette[i]);
      if(rite?.index){
        const strength=vision ? .22:zone===0 ? .86:.37;
        if(i===0)c.lerp(rite.sky,.39*strength).multiplyScalar(vision ? .91:rite.index===2 ? .41:.78);
        if(i===1)c.lerp(rite.sky,.06*strength).multiplyScalar(vision ? .9:.56);
        if(i===2)c.lerp(rite.sky,strength);
      }
      if(zone===2)c.lerp(sunrise[i],dawn).lerp(midnight[i],freed).lerp(sunrise[i],rising*.33);
    }
  };
}

// Light only accumulates against visible geometry. Billboard quads carry
// the shape and chromatic falloff of each flame, halo or airborne speck.
export function haloes(parent, lights, zone, vision = null) {
  const p=[],uv=[],colour=[],attributes=[],idx=[], rand = dice(904+zone);
  function add(x,y,z,w,h,c,power,motion,offset) {
    const i=p.length/3;
    for (const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      p.push(x,y,z); uv.push(u,v); colour.push(...rgb(c).map(x=>x*power));
      attributes.push(w,h,motion,offset);
    }
    idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  lights.forEach(([x,y,z,w,h,c,power=1,mode=0])=>add(x,y,z,w,h,c,power,mode,rand()*τ));
  const count = vision?.motes ?? (zone===2 ? 181 : 134);
  for (let i=0;i<count;i++) {
    const x=rand()*10-5, y=rand()*5, z=-5.78+rand()*8.3;
    const size=.008+.028*rand()**2;
    const tint = vision?.dust ?? (zone===0 ? (rand()>.28 ? 0xa4dad3 : 0xffb574) : zone===1 ? 0xffabd1 : 0xff8538);
    add(x,y,z,size,size*(zone===2 ? 1.86 : 1.15),tint,.21+rand()*.67,2,rand()*τ);
  }
  if (zone===2 && !vision) {
    // Tiny souls climb through the split bell in the second ending only.
    for(let i=0;i<96;i++) {
      const r=.013+rand()*.034;
      add((rand()-.5)*2.3,rand()*4.3,-8.3+rand()*3.9,r,r*1.78,0xbafff6,.43+rand()*.44,4,rand()*τ);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('aColour',new T.Float32BufferAttribute(colour,3));
  g.setAttribute('puff',new T.Float32BufferAttribute(attributes,4));
  g.setIndex(idx);
  const mat = new T.ShaderMaterial({
    uniforms:{time:{value:0},zone:{value:zone},rite:{value:0},accent:{value:new T.Color()},pulse:{value:0},dawn:{value:0},freed:{value:0}},
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      uniform float time,zone,pulse,dawn,freed,rite;
      uniform vec3 accent;
      attribute vec3 aColour;
      attribute vec4 puff;
      varying vec3 color;
      varying vec2 uv2d;
      varying float mode;
      void main() {
        vec3 pos = position;
        float kind = puff.z;
        float phi = puff.w;
        vec2 size = puff.xy;
        float intensity = 1.;
        if (kind>3.5) {
          pos.y = mod(pos.y + time*(.38+.16*sin(phi)),4.6);
          pos.x += (.14+.095*pos.y)*sin(phi+2.7*pos.y);
          intensity = freed * (.65+.35*cos(phi+time*1.8))
            * smoothstep(.23,1.,pos.y) * (1.-smoothstep(3.,4.6,pos.y));
          size *= freed;
        } else if (kind > 1.5 && kind < 2.5) {
          float rate = zone > 1.5 ? (.26+.12*cos(phi*6.)) : (.065+.045*sin(phi));
          pos.y = mod(pos.y + time*rate,5.)-.18;
          pos.x += .17*sin(phi+time*.42) + .035*sin(phi*4.+time*.95);
          if(rite==1.) {
            pos.y=mod(position.y-time*(.24+.09*sin(phi)),5.);
            size*=vec2(.77,1.94);
          } else if(rite==2.) {
            pos.x+=.39*sin(phi+time*.45+pos.y*.97);
            size*=1.45;
          } else if(rite==3.) {
            float v=time*(1.41+.53*cos(phi));
            pos.x=mod(position.x+v+5.,10.)-5.;
            pos.y=mod(position.y-.73*v,5.);
            size*=vec2(.39,3.3);
            pos.x-=1.37*uv.y*size.y;
          } else if(rite==4.) {
            pos.y=mod(position.y-time*(.31+.15*sin(phi)),5.);
            size*=vec2(.23+.94*abs(sin(2.7*time+phi)),1.32);
          } else if(rite==5.) {
            pos.y=mod(position.y+time*(.45+.27*cos(phi)),5.);
            pos.x+=.09*sin(phi+pos.y*4.);
            size*=vec2(.86,2.);
          }
          intensity = (.53+.47*sin(phi*3.+time*1.82))*smoothstep(0.,.55,pos.y) * (1.-smoothstep(3.,4.5,pos.y));
        } else if (kind < 1.5) {
          float flicker = .14*sin(phi+time*5.1)+.067*sin(2.*phi+time*11.) + .08*sin(phi*5.-time*7.63);
          size.y *= 1.+flicker;
          intensity += flicker;
          if(kind>.5) pos.x += .013*sin(phi+time*4.86)*uv.y;
        } else {
          intensity = .9+.08*cos(time*.9+phi)+.27*pulse;
        }
        vec4 view = modelViewMatrix * vec4(pos,1.);
        float lens = smoothstep(.18,1.0,-view.z);
        intensity *= lens;
        view.xy += uv*size*lens;
        gl_Position = projectionMatrix * view;
        uv2d = uv;
        mode = kind;
        vec3 tint = aColour;
        if (kind > 1.5 && kind < 3.5) {
          if(rite>0.&&kind<2.5)tint=mix(tint,accent*max(tint.r,max(tint.g,tint.b)),.91);
          tint = mix(tint,vec3(.29,1.,.98)*aColour.r,freed);
          tint = mix(tint,vec3(1.,.8,.34)*aColour.r,dawn);
        }
        color = tint * intensity;
      }`,
    fragmentShader:`
      varying vec3 color;
      varying vec2 uv2d;
      varying float mode;
      void main() {
        vec2 q=uv2d;
        if (mode>.5 && mode<1.5) {
          q.x *= 1.+.6*q.y;
          q.x += .21*q.y;
        }
        if (mode>3.5) {
          q.x *= 1.07+.75*q.y;
          q.x += q.y*q.y*.23;
        }
        float d = length(q);
        float strength = max(0.,1.-d);
        if (mode > .5 && mode < 1.5) strength = smoothstep(0.,.72,strength);
        else if ((mode > 1.5 && mode < 2.5) || mode>3.5) strength = smoothstep(0.,.8,strength);
        else strength = strength * strength * strength;
        gl_FragColor = vec4(color,strength);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const glints = new T.Mesh(g,mat);
  glints.name='Flickers, mist and motes';
  glints.renderOrder=2;
  glints.frustumCulled=false;
  parent.add(glints);
  return (time,pulse,dawn=0,freed=0,rite)=>{
    mat.uniforms.rite.value=rite?.index??0;
    if(rite)mat.uniforms.accent.value.copy(rite.sky);
    mat.uniforms.time.value=time; mat.uniforms.pulse.value=pulse;
    mat.uniforms.dawn.value=dawn; mat.uniforms.freed.value=freed;
  };
}

