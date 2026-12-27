import * as T from 'three';

export const π = Math.PI, τ = π * 2;
export const { sin, cos, min, max, abs } = Math;
export const polar = (x, y, z, r, a) => [x + r * sin(a), y, z + r * cos(a)];
export const orbit = (x, y, z, r, a) => [x + r * sin(a), y + r * cos(a), z];
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export function dice(seed) {
  return () => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return seed / 4294967296;
  };
}

const swatches = new Map();
export function rgb(colour) {
  if (Array.isArray(colour)) return colour;
  if (!swatches.has(colour)) swatches.set(colour, new T.Color(colour).toArray());
  return swatches.get(colour);
}
export const tint = (c, power) => rgb(c).map(v => v * power);
export const glaze = (c, d, weight) => mix(rgb(c), rgb(d), weight);

// Collect authored faces into a single indexed mesh per material. Face normals
// are deliberately hard. Bevels have their own faces to catch the key light.
export class Batch {
  constructor() { this.xyz = []; this.idx = []; this.rgb = []; }
  face(c, a, b, d, e) {
    const i = this.xyz.length / 3, cc = rgb(c);
    this.xyz.push(...a, ...b, ...d);
    this.rgb.push(...cc, ...cc, ...cc);
    this.idx.push(i, i + 1, i + 2);
    if (e) {
      this.xyz.push(...e);
      this.rgb.push(...cc);
      this.idx.push(i, i + 2, i + 3);
    }
    return this;
  }
  box(c, x, y, z, w, h, depth, yaw = 0) {
    const u = [w * cos(yaw) / 2, 0, -w * sin(yaw) / 2];
    const v = [depth * sin(yaw) / 2, 0, depth * cos(yaw) / 2];
    const foot = (a, b, k) => [x + u[0]*a + v[0]*b, y + k*h/2, z + u[2]*a + v[2]*b];
    const pts = [[-1,1], [1,1], [1,-1], [-1,-1]];
    const lo = pts.map(([a,b]) => foot(a,b,-1)), hi = pts.map(([a,b]) => foot(a,b,1));
    this.face(c, ...hi);
    this.face(c, lo[3], lo[2], lo[1], lo[0]);
    for (let i = 0; i < 4; i++) {
      const j = (i+1)%4;
      this.face(c, lo[i], lo[j], hi[j], hi[i]);
    }
    return this;
  }
  // Stacked radial sections. Optional third field is a local material override.
  turn(c, x, z, profile, n = 8, start = 0, span = τ) {
    let base;
    profile.forEach(([y,r,shade]) => {
      const row = Array.from({length:n+1}, (_,i) => polar(x,y,z,r,start + span*i/n));
      if (base) for (let i = 0; i < n; i++)
        this.face(shade ?? c, base[i],base[i+1],row[i+1],row[i]);
      base = row;
    });
    return this;
  }
  ring(c, x, y, z, r, width, segs = 96, start = 0, span = τ) {
    return this.turn(c,x,z,[[y,r+width/2],[y,r-width/2]],segs,start,span);
  }
  line(c, p, q, r, tip = r, n = 5) {
    const a = new T.Vector3(...p), b = new T.Vector3(...q);
    const v = b.clone().sub(a).normalize();
    const u = new T.Vector3().crossVectors(v, abs(v.y) > .95 ? new T.Vector3(0,0,1) : new T.Vector3(0,1,0)).normalize();
    const w = new T.Vector3().crossVectors(v, u).normalize();
    const make = (center, radius, t) => center.clone()
      .addScaledVector(u, radius * cos(t)).addScaledVector(w, radius * sin(t)).toArray();
    let low = make(a,r,0), high = make(b,tip,0);
    for (let j = 1; j <= n; j++) {
      const theta = τ * j / n, nextL = make(a,r,theta), nextH = make(b,tip,theta);
      this.face(c,low,nextL,nextH,high);
      low = nextL; high = nextH;
    }
    return this;
  }
  trace(c, points, r, sides = 4) {
    for (let i = 1; i < points.length; i++) this.line(c,points[i-1],points[i],r,r,sides);
    return this;
  }
  // A thin flat ribbon on the paving. A knife stroke tapers at the far end.
  stroke(c, a, b, width, end = width) {
    const dx = b[0]-a[0], dz = b[2]-a[2], k = .5/(Math.hypot(dx,dz)||1);
    const edge = ([x,y,z], w) => [x + k*dz*w, y, z-k*dx*w];
    return this.face(c,edge(a,-width),edge(b,-end),edge(b,end),edge(a,width));
  }
  mesh(mat, name) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz,3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.rgb,3));
    g.setIndex(this.idx);
    if (!mat.isMeshBasicMaterial) g.computeVertexNormals();
    g.computeBoundingSphere();
    const mesh = new T.Mesh(g,mat);
    mesh.name = name;
    return mesh;
  }
}

// Seamless, deterministic limestone weathering. A single tiled height field
// supplies broad water stains and fine grain to surfaces of any orientation.
export function limestone() {
  const n = 256, rand = dice(0xdeade), field = new Float32Array(n*n);
  for (const [grid,weight] of [[4, .28],[8,.19],[16,.15],[32,.13],[64,.1],[128,.08],[256,.07]]) {
    const noise = Float32Array.from({length:grid*grid}, () => rand());
    const at = (x,y) => noise[(x%grid) + (y%grid)*grid];
    for (let k = 0; k < field.length; k++) {
      const x = (k%n)*grid/n, y = Math.floor(k/n)*grid/n;
      const ix = x | 0, iy = y | 0, u = x-ix, v = y-iy;
      field[k] += weight * ((at(ix,iy)*(1-u)+at(ix+1,iy)*u)*(1-v)+(at(ix,iy+1)*(1-u)+at(ix+1,iy+1)*u)*v);
    }
  }
  const bytes = Uint8Array.from(field, x => min(255, max(0,(x-.5)*640 + 128)));
  const tex = new T.DataTexture(bytes,n,n,T.RedFormat);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function masonry(grain, light, specular = 0x14202a, shininess = 22, relief = .92) {
  const mat = new T.MeshPhongMaterial({ vertexColors:true, side:T.DoubleSide, specular, shininess });
  mat.customProgramCacheKey = () => 'knell-abbey-worn-stone-1';
  mat.onBeforeCompile = s => {
    s.uniforms.blockGrain = { value:grain };
    Object.assign(s.uniforms,light);
    s.uniforms.relief = { value:relief };
    s.vertexShader = 'varying vec3 vQuarry; varying vec3 vQuarryWorld;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvQuarry = position;vQuarryWorld = (modelMatrix * vec4(position,1.)).xyz;');
    s.fragmentShader = 'varying vec3 vQuarry; varying vec3 vQuarryWorld; uniform sampler2D blockGrain; uniform float relief; uniform vec3 shrine; uniform float radiance;\n' +
      s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 plane = vQuarry.xz + vec2(.46, .68) * vQuarry.y;
        float marble = texture2D(blockGrain, plane * .44).x;
        float grit = texture2D(blockGrain, plane.yx * 1.75).x;
        float vein = smoothstep(.43, .54, marble + .09*grit);
        diffuseColor.rgb *= 1.0 + relief * ((marble-.5)*.68 + (grit-.5)*.63 + (vein-.55)*.13);
      `).replace('#include <opaque_fragment>',`
        // Candlelight on the waxy edge of the dais. The long reflection
        // and window light vary by hall, independent of the actor lights.
        vec3 aisle=vec3(abs(vQuarryWorld.x),vQuarryWorld.yz);
        float floorRadius = length(aisle.xz);
        float edges = smoothstep(1.8,3.2,floorRadius);
        float floorMask = 1.-smoothstep(.023,.15,abs(aisle.y));
        float paving = floorMask * (1.-smoothstep(3.14,3.24,floorRadius));
        float flank = smoothstep(1.8,4.5,aisle.x);
        float flame = exp(-2.6*length(aisle-vec3(2.56,.51,-2.02)))
                    + exp(-2.3*length(aisle-vec3(3.24,.53,1.16)))
                    + exp(-4.2*length(aisle-vec3(1.19,.55,-4.86)))
                    + exp(-4.7*length(aisle-vec3(1.93,.24,2.2)));
        float frost = .57 + .54*grit + .30*marble;
        float shaft = exp(-(.96+edges)*aisle.x*aisle.x) * (.71-.24*aisle.z);
        float shadow = .38*edges + .38*smoothstep(1.3,2.9,aisle.z);
        outgoingLight *= mix(.87-.28*flank,.85-shadow,paving);
        outgoingLight += vec3(.67,.198,.045)*flame*frost;
        outgoingLight += shrine * radiance * max(0.,shaft) * paving * (.034+.13*vein)*frost;
        outgoingLight *= mix(vec3(1.),vec3(.73)+shrine*.39,.79*paving);
        #include <opaque_fragment>
      `);
  };
  return mat;
}

export function enamel(fog = true) {
  return new T.MeshBasicMaterial({ vertexColors:true, side:T.DoubleSide, fog });
}


// Hammered window glass. The darker leadwork lives in separate solid meshes.
export function kilnGlass(grain,quiet) {
  const mat = enamel(false);
  mat.customProgramCacheKey = () => 'knell-abbey-kiln-glass-1';
  mat.onBeforeCompile = shader => {
    shader.uniforms.frit = {value:grain};
    shader.uniforms.quiet = quiet;
    shader.vertexShader = 'varying vec2 vPane;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvPane=position.xy;');
    shader.fragmentShader = 'varying vec2 vPane; uniform sampler2D frit; uniform float quiet;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
        #include <color_fragment>
        float stain = texture2D(frit, vPane*vec2(.51,.42)).x;
        float bubble = texture2D(frit, vPane.yx*vec2(1.82,2.21)).x;
        float hairline = abs(.54-stain);
        float crack = smoothstep(.006,.035,hairline);
        diffuseColor.rgb *= (.46 + .62*stain + .48*bubble)*(.74+.26*crack);
        diffuseColor.rgb += .17*diffuseColor.rgb*vec3(.99,.69,.24)*smoothstep(.59,.81,bubble);
        vec3 hush = vec3(.19,.67,.78) * dot(diffuseColor.rgb,vec3(.49,.31,.2));
        diffuseColor.rgb = mix(diffuseColor.rgb,hush,quiet);
      `);
  };
  return mat;
}

