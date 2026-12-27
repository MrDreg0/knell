// All four memories share the same pair of background shader programs.
// Coordinates refer to the rear wall of the sanctuary, nineteen metres back.
const declarations = `
uniform float sceneKind;
uniform float rising;
float peak(float n,float atten) {return exp(-abs(n)*atten);}
float stars(vec2 place,float density){
  vec2 p=place*density;
  vec2 body=floor(p);
  // A repeatable offset and magnitude for each cell. No textures per star.
  vec3 h=fract(body.xyx*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  vec3 p3=fract((h.xxy+h.yzz)*h.zyx);
  float scale=p3.z*p3.z;
  vec2 uv=fract(p)-(.12+.76*p3.xy);
  float alpha=1.-smoothstep(0.,.028+.113*scale,length(uv));
  return alpha*(.07+.83*scale)*(.79+.21*cos(19.*p3.x+time));
}
`;

const sky = declarations+`
void main(){
  vec2 p=A.xy;
  float n=noise(p*vec2(.056,.086)+vec2(.0031*time,.013));
  float m=noise(p.yx*vec2(.44,.098)+vec2(.083,.0055*time));
  float v=n*.66+m*.34;
  float vertical=clamp(1.-.062*abs(p.y),0.,1.);
  vec3 c=mix(horizon,mainColour,(.51+.37*v)*vertical*peak(p.x,.105));
  vec2 q=p-vec2(0.,2.);
  float r=length(q);
  float a=atan(q.y,q.x+.0001);
  float shaft=peak(.23*p.y-p.x,.75)*(.17+.3*m);
  if (sceneKind<1.5){
    // The last unlit window in the flood. Broad salt clouds drift over it.
    q=p-vec2(-.84,2.52);
    r=length(q);
    float nearSun=peak(r,.41);
    float reflection=peak(p.y-.5,.59);
    float disc=1.-smoothstep(1.23,1.27,r);
    float cloud=noise((p+vec2(.036*time,0.))*vec2(.042,.29)+vec2(.13,.08));
    float bank=smoothstep(.46,.81,.37*n+.63*cloud)*(.67+.29*sin(1.2*p.y));
    c*=.79+.64*v;
    c+=rim*(.56*nearSun+.22*reflection)*(.57+.61*m);
    c+=vec3(1.,.74,.38)*(.89+.19*v)*disc;
    c+=rim*.38*peak(r-1.23,2.6);
    c+=rim*(.63*band(r-1.56,.011,.021)+.17*band(r-1.72,.015,.018));
    c=mix(c,mix(mainColour*.87,horizon,.35),bank);
    c+=vec3(.17,.64,.41)*.26*reflection*v;
    float ridge=noise(vec2(p.x*.087,.55))*1.16+.19*noise(vec2(p.x*.64,.8));
    c=mix(horizon*1.27,c,smoothstep(0.,.04,p.y-ridge+.17));
  }else if(sceneKind<2.5){
    // Iced lilac moon with a second fainter limb and gilded radial incisions.
    q=p-vec2(.32,2.14);
    r=length(q);a=atan(q.y,q.x+.0001);
    float disc=1.-smoothstep(1.96,2.01,r);
    float lunarVein=noise(p*.26)*noise(p*.63+vec2(.31,.06));
    float edge=smoothstep(1.75,1.82,length(q-vec2(-.56,-.24)));
    c*=.52+.69*v;
    c+=rim*(.22*peak(r-2.,1.42)+.09*shaft);
    c+=vec3(.34,.07,.32)*peak(p.y,.36);
    vec3 moon=mix(vec3(.32,.18,.46),rim,.27+.58*edge+.17*lunarVein);
    c=mix(c,moon*(.82+.42*lunarVein),disc);
    c+=rim*(.71*band(r-2.09,.014,.017)+.38*band(r-2.27,.013,.024));
    c+=rim*(.54*band(r-2.35,.087,.048)*band(sin(a*18.),.053,.063));
    c+=vec3(.49,.28,.19)*band(r-2.4,.21,.025)*band(sin(a*6.),.018,.028);
    c+=rim*.66*stars(p,1.93)*(1.-disc);
    float rolling=noise(vec2(p.x*.031+time*.002,p.y*.67));
    c=mix(c,mainColour*.75,.74*smoothstep(.42,.8,rolling)*(1.-smoothstep(-.25,1.7,p.y)));
  }else if(sceneKind<3.5){
    // The cold rear chamber contrasts with the furnace mouth below it.
    q=p-vec2(0.,2.1);
    r=length(q);
    float plume=noise(p*vec2(.13,.08)-vec2(.06,.046*time));
    float scorch=peak(p.y+.46-.88*plume,1.25);
    float flame=plume+.32*m;
    float jet=peak(abs(p.x)-3.6-.3*n,1.3);
    c*=.56+.74*v;
    c+=rim*(.52*peak(r-3.96,.64)+.39*jet)*flame;
    c+=rim*(.85*band(r-4.08,.038,.024)+.34*band(r-4.39,.012,.013));
    c+=rim*(.37*band(r-4.12,.15,.075)*band(sin(a*31.),.16,.17));
    c+=vec3(1.,.23,.025)*(.18+.81*flame)*scorch;
    c=mix(c,horizon,.44*smoothstep(.53,.94,plume+.28*v));
  }else{
    // The stars in this sky belong to the city below. The dark aperture opens
    // in the final scene, pouring the light of the living back over the sea.
    q=p-vec2(0.,1.86);
    r=length(q);
    float wisp=noise(p*vec2(.31,.037)+vec2(.009*time,.49));
    float curl=noise(vec2(.15*sin(.48*p.x+.22*wisp+.13*p.y)+.017*p.y-.003*time,.09*p.x));
    float veil=peak(.79*curl+.31*wisp-.48,6.41);
    float tail=max(.07,.4+.55*v)*smoothstep(.1,3.,abs(q.x));
    c*=.32+.57*v;
    c+=mix(vec3(.04,.45,.63),vec3(.24,.44,.29),rising)*tail*veil*(.21+.62*wisp);
    c+=rim*(.27*peak(r-1.65,.69)+.066*peak(q.x,.76));
    float dark=1.-smoothstep(1.49,1.51,r);
    c=mix(c,horizon*.24,dark*(1.-rising));
    c+=rim*(.54*peak(r-1.53,6.4)+.83*band(r-1.59,.024,.024));
    c+=rim*(.31*band(r-1.94,.013,.021)+.58*band(r-2.25,.018,.014));
    c+=rim*band(sin(a*18.+.2*time),.046,.046)*band(r-2.34,.073,.039)*.62;
    c+=rim*band(q.x,.024,.043)*peak(q.y,.29)*(.83+.17*wisp)*(1.-rising);
    c+=mix(vec3(.64,.92,1.),vec3(1.,.86,.48),rising)*
      (stars(p,1.57)+.28*stars(p,3.15))*(1.-dark);
    vec3 sunrise=vec3(1.,.46,.23)*(.69+.34*v);
    c+=sunrise*rising*(.46*peak(q.x,.35)+.72*peak(q.y,.67)+.66*dark);
    c+=vec3(.78,.89,1.)*rising*peak(r,.52);
    // Amber over the quays, then the last stars of a much colder sky.
    float clear=rising*smoothstep(4.2,13.3,p.y);
    float stratus=noise(p*vec2(.031,.24)+vec2(.004*time,.075));
    vec3 early=mix(vec3(.054,.059,.164),vec3(.091,.061,.153),stratus);
    early+=vec3(.92,.35,.24)*peak(p.y-4.71, .34)*(.54+.69*stratus);
    early+=vec3(.14,.31,.56)*veil*.39;
    early+=vec3(1.,.74,.48)*(stars(p,1.57)+.28*stars(p,3.15));
    c=mix(c,early,clear*.94);
  }
  c+=rim*(.02+.11*pulse)*shaft;
  c=mix(c,horizon*.62,1.-smoothstep(-3.,-.08,p.y));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

const water = declarations+`
void main(){
  vec2 q=A.xz;
  float n=noise(q*vec2(.23,.71)+vec2(.015*time,-.026*time));
  float m=noise(q.yx*vec2(1.83,.34)+vec2(.027*time,-.013*time));
  float wave=sin(31.*q.y+time*.9+14.*n+q.x*1.88);
  float bend=.087*wave+.29*(m-.5)+(n-.5)*.7;
  float sx=q.x+bend;
  float swell=smoothstep(.25,.84,m+.16*wave);
  float broken=smoothstep(.39,.9,n+.13*wave+.17*m);
  float streak=(.09+.26*swell)*(.36+.66*broken);
  vec3 c=mix(horizon*.19,mainColour*.39,.24+.24*n+.34*m);
  if(sceneKind<1.5){
    c+=vec3(.07,.38,.29)*streak;
    c+=rim*(peak(sx+.48,1.84)+.47*peak(abs(sx)-1.77,3.5)+.6*peak(abs(sx)-3.29,3.8))*streak*1.54;
    c+=rim*broken*.131*peak(length(vec2(q.x*.74,q.y+6.14)*vec2(1.,.9))-1.4,.79);
  }else if(sceneKind<2.5){
    c+=rim*(.21+.68*peak(sx-.29,1.12))*streak;
    c+=vec3(.96,.29,.68)*peak(abs(sx)-3.47,1.84)*streak;
  }else if(sceneKind<3.5){
    c+=rim*(.16+.9*peak(abs(sx)-3.26,1.44))*streak;
    c+=vec3(1.,.24,.044)*(.38+.76*peak(sx,1.19)+peak(abs(sx)-1.68,1.66))*streak;
  }else{
    float caustic=peak(sx,.98);
    float tower=.17*noise(vec2(.22*sx,.31))+.17*noise(vec2(.63*sx,.72));
    c+=rim*(.34*caustic+.32*peak(abs(sx)-3.86,.87)+tower)*streak;
    c+=vec3(.39,.86,.97)*stars(vec2(sx,q.y-bend*.45),1.23)*.75;
    float light=pow(max(0.,1.-abs(sin(sx*2.079))),2.);
    c+=vec3(1.,.58,.17)*streak*rising*(.53+1.31*peak(abs(sx)-1.36,1.63)+light);
    c+=vec3(1.,.47,.18)*light*rising*pow(broken,3.)*.19;
  }
  c*=.76+.13*wave+.24*n;
  c*=.56+.44*smoothstep(3.09,3.66,length(q));
  c=mix(c,.38*mainColour,smoothstep(8.,20.,-q.y));
  gl_FragColor=vec4(c,1.-smoothstep(13.,19.,-q.y));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export const visions=Object.fromEntries([
 ['reed','The sunken wharf',[0x367769,0x112e30,0xffc565],0x4cd89b,0xffad5a,0xffdd78,78],
 ['thorn','The garden of silence',[0x704781,0x251e3a,0xffd9ff],0xeb8aff,0xeab6ff,0xffd9f1,64],
 ['forge','The blue foundry',[0x244260,0x271423,0x68dafd],0xea6a29,0x6cc4ff,0xff802d,114],
 ['deep','The inverted cathedral',[0x134671,0x09162c,0x7cffe7],0x54f5fa,0x66d5ef,0x9df6ff,94]
].map(([memory,name,colours,light,lamp,dust,motes],i)=>[
  memory,{id:i+1,name,zone:Math.min(i,2),colours,light,lamp,dust,motes,sky,water}
]));
