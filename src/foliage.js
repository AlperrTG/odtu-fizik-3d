// Photorealistic Procedural 3D Foliage Engine for ODTÜ Campus (v2 — Lush AAA Density)
// ZERO cones. ZERO alpha-dot billboards. Every single leaf, cedar/pine needle rosette,
// boxwood hedge leaf, potted ficus leaf, wildflower, and grass blade is genuine curved,
// tapered, individually-modeled 3D opaque geometry rendered via GPU InstancedMesh with
// custom GLSL wind sway, tornado swirl, backlit subsurface translucency, and snow cover.

export function createFoliageSystem({
 T, scene, level, isClear, isInForest, isOpenLawn = () => false,
 hedges = [], osmTrees = [], allePlanters = [], treeSpots = [],
 onPineMat
}){
 const V = T.Vector3, C = T.Color, Q = T.Quaternion, E = T.Euler, M4 = T.Matrix4
 const pi = Math.PI, tau = pi * 2

 // Deterministic fast PRNG (Mulberry32)
 let seed = 4201960
 const rand = () => {
  seed |= 0; seed = seed + 0x6D2B79F5 | 0
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
  return ((t ^ t >>> 14) >>> 0) / 4294967296
 }
 const pick = a => a[Math.floor(rand() * a.length)]
 const lerp = (a, b, t) => a + (b - a) * t
 const clamp = (x, a, b) => x < a ? a : x > b ? b : x

 const uFol = {
  uTime: { value: 0 },
  uSunDir: { value: new V(0.62, 0.48, 0.60).normalize() },
  uSnow: { value: 0 },
  uTornado: { value: new V(0, -999, 0) },
  uTornOn: { value: 0 },
  uWindStr: { value: 1.0 }
 }

 // --- 1. PROCEDURAL PBR BARK TEXTURES ---
 function makeBarkTex(isPine){
  const w = 256, h = 512
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const q = c.getContext('2d')
  const bc = document.createElement('canvas'); bc.width = w; bc.height = h
  const bq = bc.getContext('2d')
  q.fillStyle = isPine ? '#3d2d23' : '#584f46'; q.fillRect(0, 0, w, h)
  bq.fillStyle = '#787878'; bq.fillRect(0, 0, w, h)
  const strips = isPine ? 48 : 38
  for (let i = 0; i < strips; i++){
   const x = (i / strips) * w + (rand() - 0.5) * 4
   const sw = isPine ? 3 + rand() * 7 : 2.5 + rand() * 5.5
   q.fillStyle = isPine
    ? pick(['#251a13','#312219','#4f3b2e','#463428','#5c4637'])
    : pick(['#3a342e','#4a423a','#685e53','#72685c','#524a41'])
   q.fillRect(x, 0, sw, h)
   bq.fillStyle = rand() < 0.40 ? '#202020' : pick(['#9a9a9a','#b6b6b6','#848484'])
   bq.fillRect(x, 0, sw, h)
   for (let j = 0; j < (isPine ? 24 : 12); j++){
    const py = rand() * h, ph = isPine ? 8 + rand() * 24 : 14 + rand() * 42
    q.fillStyle = rand() < 0.5 ? 'rgba(18,10,6,0.36)' : 'rgba(130,110,92,0.15)'
    q.fillRect(x, py, sw, ph)
    bq.fillStyle = '#1b1b1b'; bq.fillRect(x, py, sw, 2 + rand() * 2)
   }
  }
  const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.wrapS = map.wrapT = T.RepeatWrapping; map.anisotropy = 4
  const bumpMap = new T.CanvasTexture(bc); bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping
  return { map, bumpMap }
 }
 const pineBarkT = makeBarkTex(true), decidBarkT = makeBarkTex(false)
 const matPineBark = new T.MeshStandardMaterial({ map: pineBarkT.map, bumpMap: pineBarkT.bumpMap, bumpScale: 0.085, roughness: 0.94, metalness: 0.02, vertexColors: true })
 const matDecidBark = new T.MeshStandardMaterial({ map: decidBarkT.map, bumpMap: decidBarkT.bumpMap, bumpScale: 0.07, roughness: 0.90, metalness: 0.02, vertexColors: true })

 // --- 2. CUSTOM 3D CURVED BOTANICAL LEAF, NEEDLE & GRASS TUFT GEOMETRIES ---
 // 2a. Multi-leaf botanical 3D sprig: N individually modeled curved V-folded ovate leaves
 // arranged in natural phyllotaxis around a woody node (each leaf is 2 or 4 tris, NO flat billboards!)
 function makeLeafSprigGeo(count, len, wid, spread, hiDetail = false){
  const pos = [], uv = [], col = [], idx = []
  let vOff = 0
  const m = new M4(), q = new Q(), e = new E(), v = new V()
  for (let i = 0; i < count; i++){
   const ang = i * 2.3999632 + (i % 2) * 0.18
   const pitch = 0.28 + ((i * 53) % 10) * 0.075
   const roll = (i % 2 ? 1 : -1) * (0.28 + (i % 3) * 0.16)
   e.set(pitch, ang, roll, 'YXZ'); q.setFromEuler(e)
   const sc = 0.78 + ((i * 37) % 11) * 0.04
   const rOff = spread * (i === 0 ? 0.08 : 0.35 + ((i * 19) % 10) * 0.068)
   const ox = Math.cos(ang) * rOff
   const oy = (i / Math.max(1, count - 1) - 0.38) * spread * 0.85
   const oz = Math.sin(ang) * rOff
   m.compose(new V(ox, oy, oz), q, new V(sc, sc, sc))
   const fold = wid * 0.24, arch = len * 0.24
   const shade = 0.78 + (i / Math.max(1, count - 1)) * 0.34
   if (hiDetail){
    // 5-vert, 4-tri deeply V-folded & arched pointed ovate leaf!
    const lp = [
     [0, 0, 0],
     [-wid * 0.50, len * 0.42, fold + arch * 0.42],
     [ wid * 0.50, len * 0.42, fold + arch * 0.42],
     [0, len * 0.46, -fold * 0.28 + arch * 0.52],
     [0, len, -arch * 0.55]
    ]
    const lu = [[0.5, 0], [0.04, 0.44], [0.96, 0.44], [0.5, 0.48], [0.5, 1.0]]
    const lc = [
     [0.68 * shade, 0.74 * shade, 0.62 * shade],
     [0.98 * shade, 1.04 * shade, 0.92 * shade],
     [1.02 * shade, 1.06 * shade, 0.94 * shade],
     [0.84 * shade, 0.90 * shade, 0.78 * shade],
     [1.16 * shade, 1.16 * shade, 1.00 * shade]
    ]
    for (let k = 0; k < 5; k++){
     v.set(lp[k][0], lp[k][1], lp[k][2]).applyMatrix4(m)
     pos.push(v.x, v.y, v.z); uv.push(lu[k][0], lu[k][1]); col.push(lc[k][0], lc[k][1], lc[k][2])
    }
    idx.push(vOff, vOff + 3, vOff + 1, vOff, vOff + 2, vOff + 3, vOff + 1, vOff + 3, vOff + 4, vOff + 3, vOff + 2, vOff + 4)
    vOff += 5
   } else {
    // 4-vert, 2-tri crisp bent ovate leaf
    const lp = [
     [0, 0, 0],
     [-wid * 0.52, len * 0.44, fold + arch * 0.42],
     [ wid * 0.52, len * 0.44, fold + arch * 0.42],
     [0, len, -arch * 0.48]
    ]
    const lu = [[0.5, 0], [0.04, 0.45], [0.96, 0.45], [0.5, 1.0]]
    const lc = [
     [0.68 * shade, 0.74 * shade, 0.62 * shade],
     [0.98 * shade, 1.04 * shade, 0.92 * shade],
     [1.02 * shade, 1.06 * shade, 0.94 * shade],
     [1.16 * shade, 1.16 * shade, 1.00 * shade]
    ]
    for (let k = 0; k < 4; k++){
     v.set(lp[k][0], lp[k][1], lp[k][2]).applyMatrix4(m)
     pos.push(v.x, v.y, v.z); uv.push(lu[k][0], lu[k][1]); col.push(lc[k][0], lc[k][1], lc[k][2])
    }
    idx.push(vOff, vOff + 3, vOff + 1, vOff, vOff + 2, vOff + 3)
    vOff += 4
   }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
 }

 // 2b. Flat-sprayed 3D Cedar / Anatolian Pine needle rosette fan (real tapered curved needles!)
 function makeNeedleRosetteGeo(needles, len, wid){
  const pos = [], uv = [], col = [], idx = []
  let vOff = 0
  const m = new M4(), q = new Q(), e = new E(), v = new V()
  for (let i = 0; i < needles; i++){
   const ang = (i / needles) * tau + (i % 2) * 0.24
   const tilt = 1.12 + (i % 2) * 0.22 // wide horizontal layered cedar fan (ref2.jpg!)
   const roll = (i % 3 - 1) * 0.35
   e.set(tilt, ang, roll, 'YXZ'); q.setFromEuler(e)
   const sc = 0.80 + ((i * 29) % 10) * 0.042
   m.compose(new V(0, (i % 2) * 0.035, 0), q, new V(sc, sc, sc))
   const lp = [
    [-wid * 0.50, 0, 0],
    [ wid * 0.50, 0, 0],
    [-wid * 0.30, len * 0.55, 0.045],
    [ wid * 0.30, len * 0.55, 0.045],
    [0, len, -0.02]
   ]
   const lu = [[0.25, 0], [0.75, 0], [0.2, 0.55], [0.8, 0.55], [0.5, 1.0]]
   const sh = 0.72 + (i % 3) * 0.18
   const lc = [
    [0.52 * sh, 0.58 * sh, 0.52 * sh],
    [0.52 * sh, 0.58 * sh, 0.52 * sh],
    [0.92 * sh, 0.98 * sh, 0.92 * sh],
    [0.92 * sh, 0.98 * sh, 0.92 * sh],
    [1.18 * sh, 1.22 * sh, 1.14 * sh]
   ]
   for (let k = 0; k < 5; k++){
    v.set(lp[k][0], lp[k][1], lp[k][2]).applyMatrix4(m)
    pos.push(v.x, v.y, v.z); uv.push(lu[k][0], lu[k][1]); col.push(lc[k][0], lc[k][1], lc[k][2])
   }
   idx.push(vOff, vOff + 1, vOff + 2, vOff + 1, vOff + 3, vOff + 2, vOff + 2, vOff + 3, vOff + 4)
   vOff += 5
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
 }

 // 2c. Lush 9-blade 3D fanning grass tuft (each blade = 2-tri curved tapered grass blade -> velvety real lawn!)
 function makeGrassTuftGeo(blades = 9){
  const pos = [], uv = [], col = [], idx = []
  let vo = 0
  for (let i = 0; i < blades; i++){
   const ang = i * 2.3999632
   const r = i === 0 ? 0 : 0.04 + (i / blades) * 0.16
   const ox = Math.cos(ang) * r, oz = Math.sin(ang) * r
   const ca = Math.cos(ang), sa = Math.sin(ang)
   const w = 0.036 + (i % 3) * 0.010
   const h = 0.14 + ((i * 41) % 10) * 0.014
   const lean = 0.045 + (i / blades) * 0.085
   const rx = -sa * w * 0.5, rz = ca * w * 0.5
   const sh = 0.80 + ((i * 23) % 7) * 0.05
   // root-L, root-R, mid, tip (2 tris per tapered arching blade)
   pos.push(
    ox - rx, 0, oz - rz,
    ox + rx, 0, oz + rz,
    ox - rx * 0.45 + ca * lean * 0.45, h * 0.55, oz - rz * 0.45 + sa * lean * 0.45,
    ox + rx * 0.45 + ca * lean * 0.45, h * 0.55, oz + rz * 0.45 + sa * lean * 0.45,
    ox + ca * lean, h, oz + sa * lean
   )
   uv.push(0, 0, 1, 0, 0.2, 0.55, 0.8, 0.55, 0.5, 1.0)
   col.push(
    0.34 * sh, 0.38 * sh, 0.26 * sh,
    0.34 * sh, 0.38 * sh, 0.26 * sh,
    0.82 * sh, 0.88 * sh, 0.70 * sh,
    0.82 * sh, 0.88 * sh, 0.70 * sh,
    1.24 * sh, 1.24 * sh, 0.98 * sh
   )
   idx.push(vo, vo + 1, vo + 2, vo + 1, vo + 3, vo + 2, vo + 2, vo + 3, vo + 4)
   vo += 5
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
 }

 function makeFallenLeafGeo(){
  const p = [0, 0, 0, -0.075, 0.022, 0.07, 0.075, 0.026, 0.07, 0, 0.008, 0.16]
  const uv = [0.5, 0, 0, 0.45, 1, 0.45, 0.5, 1]
  const col = [0.76, 0.70, 0.60, 1, 0.96, 0.88, 0.96, 0.92, 0.84, 1.12, 1.04, 0.92]
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setIndex([0, 3, 1, 0, 2, 3]); g.computeVertexNormals()
  return g
 }

 function makeFlowerGeo(){
  const pos = [], uv = [], col = [], idx = []
  let vo = 0
  for (let i = 0; i < 4; i++){
   const a = (i / 4) * tau, ca = Math.cos(a), sa = Math.sin(a), r = 0.052
   pos.push(0, 0.16, 0, ca * r - sa * 0.024, 0.178, sa * r + ca * 0.024, ca * r + sa * 0.024, 0.178, sa * r - ca * 0.024)
   uv.push(0.5, 0.4, 0, 1, 1, 1)
   col.push(1.0, 0.82, 0.18, 1.05, 1.05, 1.02, 1.05, 1.05, 1.02)
   idx.push(vo, vo + 1, vo + 2); vo += 3
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setIndex(idx); g.computeVertexNormals()
  return g
 }

 // --- 3. AAA WIND + SUBSURFACE TRANSLUCENCY (SSS) + SNOW SHADER ---
 function applyFoliageShader(mat, { swayAmp = 0.055, swayFreq = 1.85, sssColor = 'vec3(0.28, 0.46, 0.05)', sssStr = 0.46, snowAmt = 0.72, veinStr = 0.09 } = {}){
  mat.onBeforeCompile = s => {
   s.uniforms.uTime = uFol.uTime
   s.uniforms.uSunDir = uFol.uSunDir
   s.uniforms.uSnow = uFol.uSnow
   s.uniforms.uTornado = uFol.uTornado
   s.uniforms.uTornOn = uFol.uTornOn
   s.uniforms.uWindStr = uFol.uWindStr
   s.vertexShader = `
    uniform float uTime, uTornOn, uWindStr;
    uniform vec3 uTornado;
    varying vec3 vFolWPos;
    varying vec2 vFolUv;
   \n` + s.vertexShader.replace('#include <begin_vertex>', `
    #include <begin_vertex>
    vFolUv = uv;
    vec4 wp0 = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
     wp0 = instanceMatrix * wp0;
    #endif
    wp0 = modelMatrix * wp0;
    float tip = clamp(uv.y, 0.0, 1.0);
    float tip2 = tip * tip;
    float ph = wp0.x * 0.25 + wp0.z * 0.21 + wp0.y * 0.32;
    float gust = sin(uTime * ${swayFreq.toFixed(2)} + ph) + 0.45 * sin(uTime * ${(swayFreq * 2.3).toFixed(2)} + ph * 1.9);
    float amp = ${swayAmp.toFixed(4)} * uWindStr * tip2;
    transformed.x += gust * amp;
    transformed.z += cos(uTime * ${(swayFreq * 0.85).toFixed(2)} + ph * 1.3) * amp * 0.70;
    if (uTornOn > 0.5) {
     vec2 toT = uTornado.xz - wp0.xz;
     float td = length(toT);
     float pull = clamp(1.0 - td / 42.0, 0.0, 1.0);
     float p2 = pull * pull * tip * 0.42;
     vec2 dirT = toT / max(td, 0.5);
     transformed.x += (dirT.x - dirT.y * 0.9) * p2;
     transformed.z += (dirT.y + dirT.x * 0.9) * p2;
    }
    vec4 wp1 = vec4(transformed, 1.0);
    #ifdef USE_INSTANCING
     wp1 = instanceMatrix * wp1;
    #endif
    vFolWPos = (modelMatrix * wp1).xyz;
   `)
   s.fragmentShader = `
    uniform vec3 uSunDir;
    uniform float uSnow;
    varying vec3 vFolWPos;
    varying vec2 vFolUv;
   \n` + s.fragmentShader.replace('#include <color_fragment>', `
    #include <color_fragment>
    float midrib = exp(-abs(vFolUv.x - 0.5) * 18.0) * (1.0 - vFolUv.y * 0.55);
    diffuseColor.rgb *= (1.0 + midrib * ${veinStr.toFixed(3)});
   `).replace('#include <opaque_fragment>', `
    vec3 wNorm = normalize(inverseTransformDirection(normal, viewMatrix));
    if (!gl_FrontFacing) wNorm = -wNorm;
    vec3 vDir = normalize(cameraPosition - vFolWPos);
    // Warm sunlit subsurface translucency (linear space — rich glowing emerald-gold like slide12!)
    float backLit = pow(clamp(dot(vDir, -uSunDir), 0.0, 1.0), 2.8);
    float upBias = clamp(wNorm.y * 0.45 + 0.55, 0.25, 1.0);
    float wrapSun = clamp(dot(wNorm, uSunDir) * 0.5 + 0.5, 0.0, 1.0);
    outgoingLight += ${sssColor} * (backLit * ${(sssStr * 0.95).toFixed(3)} + wrapSun * ${(sssStr * 0.18).toFixed(3)}) * upBias * (0.65 + 0.35 * vFolUv.y);
    if (uSnow > 0.01) {
     float sn = smoothstep(0.18, 0.72, abs(wNorm.y)) * uSnow * ${snowAmt.toFixed(2)};
     outgoingLight = mix(outgoingLight, vec3(0.72, 0.79, 0.88), sn);
    }
    #include <opaque_fragment>
   `)
  }
  mat.customProgramCacheKey = () => `fol2_${swayAmp}_${sssStr}_${snowAmt}_${veinStr}`
  return mat
 }

 function makeLeafVeinTex(isNeedle = false){
  const c = document.createElement('canvas'); c.width = 128; c.height = 128
  const q = c.getContext('2d')
  q.fillStyle = '#efefef'; q.fillRect(0, 0, 128, 128)
  if (isNeedle){
   for (let x = 0; x < 128; x += 4){ q.fillStyle = x % 8 === 0 ? '#ffffff' : '#dfe5df'; q.fillRect(x, 0, 2, 128) }
  } else {
   q.strokeStyle = '#cbd5c6'; q.lineWidth = 4
   q.beginPath(); q.moveTo(64, 128); q.lineTo(64, 6); q.stroke()
   q.strokeStyle = '#dae2d6'; q.lineWidth = 2
   for (let i = 1; i <= 5; i++){
    const y = 128 - i * 20
    q.beginPath(); q.moveTo(64, y); q.quadraticCurveTo(36, y - 8, 14, y - 22); q.stroke()
    q.beginPath(); q.moveTo(64, y); q.quadraticCurveTo(92, y - 8, 114, y - 22); q.stroke()
   }
  }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4
  return t
 }
 const leafVeinTex = makeLeafVeinTex(false), needleVeinTex = makeLeafVeinTex(true)

 const matBroad = applyFoliageShader(
  new T.MeshStandardMaterial({ map: leafVeinTex, roughness: 0.56, metalness: 0.02, side: T.DoubleSide, vertexColors: true, envMapIntensity: 0.75 }),
  { swayAmp: 0.045, swayFreq: 1.85, sssColor: 'vec3(0.30, 0.48, 0.05)', sssStr: 0.52, snowAmt: 0.68, veinStr: 0.10 }
 )
 const matNeedle = applyFoliageShader(
  new T.MeshStandardMaterial({ map: needleVeinTex, roughness: 0.68, metalness: 0.02, side: T.DoubleSide, vertexColors: true, envMapIntensity: 0.65 }),
  { swayAmp: 0.022, swayFreq: 1.25, sssColor: 'vec3(0.14, 0.30, 0.10)', sssStr: 0.28, snowAmt: 0.78, veinStr: 0.05 }
 )
 const matShrub = applyFoliageShader(
  new T.MeshStandardMaterial({ map: leafVeinTex, roughness: 0.52, metalness: 0.02, side: T.DoubleSide, vertexColors: true }),
  { swayAmp: 0.020, swayFreq: 1.6, sssColor: 'vec3(0.24, 0.42, 0.06)', sssStr: 0.38, snowAmt: 0.65, veinStr: 0.08 }
 )
 const matGrass = applyFoliageShader(
  new T.MeshStandardMaterial({ map: needleVeinTex, roughness: 0.74, metalness: 0.0, side: T.DoubleSide, vertexColors: true }),
  { swayAmp: 0.042, swayFreq: 2.2, sssColor: 'vec3(0.24, 0.38, 0.05)', sssStr: 0.28, snowAmt: 0.88, veinStr: 0.04 }
 )
 const matFallen = new T.MeshStandardMaterial({ roughness: 0.88, metalness: 0.0, side: T.DoubleSide, vertexColors: true })
 onPineMat?.(matNeedle)

 // --- 4. MERGED CURVED BRANCH WOOD BUILDER ---
 const pineWood = { p: [], n: [], uv: [], c: [], i: [] }
 const decidWood = { p: [], n: [], uv: [], c: [], i: [] }
 const _up = new V(0, 1, 0), _alt = new V(1, 0, 0)
 function addBranch(buf, p0, p1, r0, r1, segs = 3, sides = 5, bendAmt = 0.14, ao0 = 0.76, ao1 = 1.0){
  const baseV = buf.p.length / 3
  const dir = new V().subVectors(p1, p0), len = dir.length()
  if (len < 0.04) return
  dir.divideScalar(len)
  const sideA = new V().crossVectors(dir, Math.abs(dir.y) > 0.92 ? _alt : _up).normalize()
  const sideB = new V().crossVectors(dir, sideA).normalize()
  const bendAng = rand() * tau, bx = Math.cos(bendAng) * bendAmt * len, bz = Math.sin(bendAng) * bendAmt * len
  for (let s = 0; s <= segs; s++){
   const t = s / segs, arch = Math.sin(t * pi)
   const cx = lerp(p0.x, p1.x, t) + (sideA.x * bx + sideB.x * bz) * arch
   const cy = lerp(p0.y, p1.y, t) + (sideA.y * bx + sideB.y * bz) * arch
   const cz = lerp(p0.z, p1.z, t) + (sideA.z * bx + sideB.z * bz) * arch
   const rad = lerp(r0, r1, t), ao = lerp(ao0, ao1, t)
   for (let k = 0; k <= sides; k++){
    const a = (k / sides) * tau, ca = Math.cos(a), sa = Math.sin(a)
    const nx = sideA.x * ca + sideB.x * sa, ny = sideA.y * ca + sideB.y * sa, nz = sideA.z * ca + sideB.z * sa
    buf.p.push(cx + nx * rad, cy + ny * rad, cz + nz * rad)
    buf.n.push(nx, ny, nz); buf.uv.push(k / sides * 1.5, t * len * 0.85)
    buf.c.push(ao, ao * 0.99, ao * 0.97)
   }
  }
  const ring = sides + 1
  for (let s = 0; s < segs; s++) for (let k = 0; k < sides; k++){
   const a = baseV + s * ring + k, b = a + ring
   buf.i.push(a, a + 1, b, a + 1, b + 1, b)
  }
 }
 function buildWoodMesh(buf, mat, cast = true){
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(buf.p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(buf.n, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(buf.uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(buf.c, 3))
  g.setIndex(buf.i)
  const m = new T.Mesh(g, mat); m.castShadow = cast; m.receiveShadow = true; scene.add(m); return m
 }

 // --- 5. INSTANCE BUFFERS ---
 const heroLeaves = [], midLeaves = [], farLeaves = []
 const heroNeedles = [], midNeedles = [], farNeedles = []
 const shrubLeaves = [], grassTufts = [], fallenLeaves = [], flowers = []
 const _c = new C()
 function pushInst(arr, x, y, z, rx, ry, rz, sx, sy, sz, hexOrR, gOpt, bOpt){
  let r, g, b
  if (gOpt === undefined){ _c.setHex(hexOrR); r = _c.r; g = _c.g; b = _c.b }
  else { r = hexOrR; g = gOpt; b = bOpt }
  arr.push(x, y, z, rx, ry, rz, sx, sy, sz, r, g, b)
 }

 // Rich, deeply natural ODTÜ Ankara foliage palettes (sRGB hex, converted to linear by Three.js!)
 const BROAD_PALETTES = [
  [0x2f541e, 0x3d6624, 0x4c782b, 0x5c8933, 0x254418], // Classic ODTÜ Oak / Plane
  [0x22441d, 0x2e5524, 0x3c672c, 0x4a7834, 0x1b3717], // Deep Lush Linden / Chestnut
  [0x456822, 0x577d29, 0x6a9131, 0x7aa138, 0x36541b], // Sunlit Maple / Acacia (slide12!)
  [0x5d7053, 0x6f8264, 0x809374, 0x4e6046, 0x8ea082], // Silvery-Olive İğde (ODTÜ accent!)
  [0x9a651a, 0xb27a22, 0xc78f2c, 0x7e4f14, 0xd4a438]  // Early-Autumn Ankara Gold/Amber (slide16!)
 ]
 const CEDAR_PALETTE = [0x264231, 0x31503c, 0x3d5f48, 0x1e3527, 0x496d54]
 const PINE_PALETTE  = [0x203b22, 0x2a4a2a, 0x355832, 0x192f1b, 0x41663c]
 const SHRUB_PALETTE = [0x26491e, 0x325a25, 0x3f6b2c, 0x4c7933, 0x1f3d18]
 const FALLEN_PALETTE = [0x825724, 0x996a2b, 0x6a471f, 0xab7d34, 0x5c401e]

 function emitLeafCluster(arr, tx, ty, tz, rad, count, cx, cy, cz, crownR, pal, scMin, scMax, coreDark = 1.0){
  for (let i = 0; i < count; i++){
   const u = rand(), v = rand(), th = u * tau, ph = Math.acos(2 * v - 1)
   const rr = Math.pow(rand(), 0.48) * rad
   const lx = tx + Math.sin(ph) * Math.cos(th) * rr
   const ly = ty + Math.cos(ph) * rr * 0.84
   const lz = tz + Math.sin(ph) * Math.sin(th) * rr
   const dx = (lx - cx) / crownR, dy = (ly - cy) / (crownR * 0.88), dz = (lz - cz) / crownR
   const rNorm = clamp(Math.sqrt(dx * dx + dy * dy + dz * dz), 0, 1.3)
   const sunBias = clamp(dx * 0.36 + dy * 0.56 + dz * 0.30, -0.85, 1.0)
   const ao = clamp((0.36 + rNorm * 0.48 + sunBias * 0.42 + (rand() - 0.5) * 0.16) * coreDark, 0.24, 1.48)
   const outYaw = Math.atan2(lx - cx, lz - cz) + (rand() - 0.5) * 1.5
   const outPitch = 0.20 + (1 - clamp(dy * 0.5 + 0.5, 0, 1)) * 0.88 + (rand() - 0.5) * 0.95
   const roll = (rand() - 0.5) * 1.65
   const sc = lerp(scMin, scMax, rand()) * (0.86 + rNorm * 0.22)
   _c.setHex(pick(pal))
   pushInst(arr, lx, ly, lz, outPitch, outYaw, roll, sc, sc * (0.88 + rand() * 0.26), sc,
    _c.r * ao * (1 + Math.max(0, sunBias) * 0.10),
    _c.g * ao * (1 + Math.max(0, sunBias) * 0.05),
    _c.b * ao * (1 - Math.max(0, sunBias) * 0.08))
  }
 }

 // --- 6. BUILD LUSH ODTÜ BROADLEAF TREE (~3,000+ individual 3D leaves per hero tree!) ---
 const crowns=[]
 function buildBroadleaf(x, z, scale, tier){
  const gy = level(x, z)
  treeSpots.push([x, gy, z, scale])
  const h = (9.2 + rand() * 3.8) * scale
  const rBase = (0.30 + rand() * 0.09) * scale
  const splitY = h * (0.28 + rand() * 0.10)
  const pr = rand()
  const pal = pr < 0.46 ? BROAD_PALETTES[0]
   : pr < 0.70 ? BROAD_PALETTES[1]
   : pr < 0.83 ? BROAD_PALETTES[2]
   : pr < 0.90 ? BROAD_PALETTES[3]
   : BROAD_PALETTES[4]

  const leanX = (rand() - 0.5) * 0.65 * scale, leanZ = (rand() - 0.5) * 0.65 * scale
  const pRoot = new V(x, gy - 0.2, z)
  const pFlare = new V(x + leanX * 0.18, gy + 0.95 * scale, z + leanZ * 0.18)
  const pFork = new V(x + leanX, gy + splitY, z + leanZ)

  addBranch(decidWood, pRoot, pFlare, rBase * 1.58, rBase, 2, tier === 0 ? 6 : 4, 0.04, 0.48, 0.76)
  addBranch(decidWood, pFlare, pFork, rBase, rBase * 0.72, tier === 0 ? 3 : 2, tier === 0 ? 6 : 4, 0.10, 0.76, 0.90)

  crowns.push([x,gy,z,scale,h,0])
  const crownR = (3.8 + rand() * 1.1) * scale
  const cx = pFork.x, cy = gy + h * 0.66, cz = pFork.z
  const boughs = tier === 0 ? 5 : tier === 1 ? 4 : 3
  const baseAng = rand() * tau
  const pTop = new V(pFork.x + (rand() - 0.5) * 0.8 * scale, gy + h * 0.84, pFork.z + (rand() - 0.5) * 0.8 * scale)
  addBranch(decidWood, pFork, pTop, rBase * 0.55, rBase * 0.14, 2, 4, 0.12, 0.88, 0.96)

  const tips = [pTop]
  for (let b = 0; b < boughs; b++){
   const ang = baseAng + (b / boughs) * tau + (rand() - 0.5) * 0.38
   const elev = 0.44 + rand() * 0.42
   const bLen = (3.1 + rand() * 1.2) * scale
   const pB = new V(pFork.x + Math.cos(ang) * Math.cos(elev) * bLen, pFork.y + Math.sin(elev) * bLen, pFork.z + Math.sin(ang) * Math.cos(elev) * bLen)
   addBranch(decidWood, pFork, pB, rBase * 0.54, rBase * 0.20, tier === 0 ? 3 : 1, tier === 0 ? 5 : 4, 0.16, 0.84, 0.96)
   tips.push(pB)
   if (tier <= 1){
    const subs = tier === 0 ? 3 : 2
    for (let s = 0; s < subs; s++){
     const st = 0.42 + (s / subs) * 0.48
     const pS0 = new V().lerpVectors(pFork, pB, st)
     const sAng = ang + (s - (subs - 1) * 0.5) * 0.88 + (rand() - 0.5) * 0.32
     const sElev = 0.16 + rand() * 0.58
     const sLen = (1.65 + rand() * 0.88) * scale
     const pS1 = new V(pS0.x + Math.cos(sAng) * Math.cos(sElev) * sLen, pS0.y + Math.sin(sElev) * sLen, pS0.z + Math.sin(sAng) * Math.cos(sElev) * sLen)
     addBranch(decidWood, pS0, pS1, rBase * 0.20, rBase * 0.06, 1, 4, 0.16, 0.90, 1.0)
     tips.push(pS1)
    }
   }
  }

  if (tier === 0){
   // Dense lush volumetric canopy: ~520 5-leaf 3D sprigs (= 2,600 individually modeled 3D leaves!) + 130 shaded core sprigs!
   const perTip = Math.round(520 / tips.length)
   for (const tp of tips){
    emitLeafCluster(heroLeaves, tp.x, tp.y, tp.z, 1.85 * scale, perTip, cx, cy, cz, crownR, pal, 0.92 * scale, 1.52 * scale)
   }
   emitLeafCluster(heroLeaves, cx, cy - 0.35 * scale, cz, crownR * 0.72, 130, cx, cy, cz, crownR, pal, 1.15 * scale, 1.72 * scale, 0.62)
   for (let f = 0; f < 42; f++){
    const fa = rand() * tau, fr = (0.35 + Math.sqrt(rand()) * 4.2) * scale
    const fx = x + Math.cos(fa) * fr, fz = z + Math.sin(fa) * fr
    if (isClear(fx, fz, 0.2) === 1) continue
    pushInst(fallenLeaves, fx, level(fx, fz) + 0.035, fz, (rand() - 0.5) * 0.25, rand() * tau, (rand() - 0.5) * 0.25, 0.75 + rand() * 0.7, 1, 0.75 + rand() * 0.7, pick(FALLEN_PALETTE))
   }
  } else if (tier === 1){
   const perTip = Math.round(145 / tips.length)
   for (const tp of tips){
    emitLeafCluster(midLeaves, tp.x, tp.y, tp.z, 2.25 * scale, perTip, cx, cy, cz, crownR, pal, 1.18 * scale, 1.88 * scale)
   }
   emitLeafCluster(midLeaves, cx, cy - 0.25 * scale, cz, crownR * 0.68, 42, cx, cy, cz, crownR, pal, 1.45 * scale, 2.10 * scale, 0.60)
  } else {
   const perTip = Math.round(48 / tips.length)
   for (const tp of tips){
    emitLeafCluster(farLeaves, tp.x, tp.y, tp.z, 2.65 * scale, perTip, cx, cy, cz, crownR, pal, 1.68 * scale, 2.55 * scale)
   }
  }
 }

 // --- 7. BUILD LUSH TOROS SEDİRİ & ANADOLU KARAÇAMI (Sweeping layered horizontal boughs like ref2.jpg!) ---
 function buildCedarPine(x, z, scale, tier, isBlackPine = false){
  const gy = level(x, z)
  treeSpots.push([x, gy, z, scale])
  const h = (isBlackPine ? 12.2 : 11.8 + rand() * 3.2) * scale
  crowns.push([x,gy,z,scale,h,1])
  const rBase = (0.36 + rand() * 0.08) * scale
  const pal = isBlackPine ? PINE_PALETTE : CEDAR_PALETTE

  const pRoot = new V(x, gy - 0.2, z), pFlare = new V(x, gy + 1.1 * scale, z)
  const pTop = new V(x + (rand() - 0.5) * 0.4 * scale, gy + h * 0.94, z + (rand() - 0.5) * 0.4 * scale)
  addBranch(pineWood, pRoot, pFlare, rBase * 1.65, rBase, 2, tier === 0 ? 6 : 4, 0.03, 0.44, 0.74)
  addBranch(pineWood, pFlare, pTop, rBase, rBase * 0.14, tier === 0 ? 4 : 2, tier === 0 ? 6 : 4, 0.06, 0.74, 0.94)

  const startFrac = isBlackPine ? 0.44 : 0.20
  const tiers = tier === 0 ? (isBlackPine ? 7 : 9) : tier === 1 ? (isBlackPine ? 5 : 7) : 5
  const arr = tier === 0 ? heroNeedles : tier === 1 ? midNeedles : farNeedles

  for (let t = 0; t < tiers; t++){
   const u = t / Math.max(1, tiers - 1)
   const frac = lerp(startFrac, 0.92, u)
   const ty = gy + h * frac
   const tx = lerp(x, pTop.x, frac), tz = lerp(z, pTop.z, frac)
   const reach = isBlackPine
    ? (3.2 + Math.sin(u * pi) * 1.9) * scale
    : (4.6 * (1 - u * 0.66) + Math.sin(u * pi) * 0.55) * scale
   const bCount = tier === 0 ? (u > 0.82 ? 4 : 6) : (u > 0.8 ? 3 : 5)
   const rotOff = t * 1.15 + rand() * 0.35
   const pHub = new V(tx, ty, tz), rHub = lerp(rBase * 0.44, rBase * 0.12, u)

   for (let b = 0; b < bCount; b++){
    const ang = rotOff + (b / bCount) * tau + (rand() - 0.5) * 0.28
    const bLen = reach * (0.84 + rand() * 0.28)
    const drop = isBlackPine ? lerp(0.16, 0.48, u) : lerp(-0.16, 0.34, u)
    const pEnd = new V(tx + Math.cos(ang) * bLen, ty + drop * bLen, tz + Math.sin(ang) * bLen)
    addBranch(pineWood, pHub, pEnd, rHub, rHub * 0.20, tier === 0 ? 2 : 1, 4, 0.07, 0.68, 0.92)

    // Lush overlapping horizontal sheets of 3D needle rosettes carpeting each bough!
    const pads = tier === 0 ? 24 : tier === 1 ? 9 : 4
    for (let p = 0; p < pads; p++){
     const pt = 0.16 + (p / Math.max(1, pads - 1)) * 0.88
     const bx = lerp(tx, pEnd.x, pt), by = lerp(ty, pEnd.y, pt) + (0.04 + rand() * 0.34) * scale, bz = lerp(tz, pEnd.z, pt)
     const side = (rand() - 0.5) * (isBlackPine ? 2.15 : 2.35) * scale * (1 - pt * 0.18) * (1 - u * 0.32)
     const nx = bx - Math.sin(ang) * side, nz = bz + Math.cos(ang) * side
     const shade = clamp(0.42 + u * 0.48 + pt * 0.34 + (rand() - 0.5) * 0.18, 0.30, 1.38)
     const sc = (tier === 0 ? lerp(1.25, 2.05, rand()) : tier === 1 ? lerp(1.85, 2.85, rand()) : lerp(2.55, 3.65, rand())) * scale * (1.08 - u * 0.26)
     _c.setHex(pick(pal))
     pushInst(arr, nx, by, nz, (rand() - 0.5) * 0.36, ang + rand() * tau, (rand() - 0.5) * 0.36,
      sc, sc * 0.62, sc, _c.r * shade, _c.g * shade, _c.b * shade)
    }
   }
  }
  for (let k = 0; k < (tier === 0 ? 22 : 8); k++){
   const ka = rand() * tau, kr = rand() * 1.15 * scale
   const sc = (tier === 0 ? 1.45 : tier === 1 ? 2.15 : 2.9) * scale
   _c.setHex(pal[2])
   pushInst(arr, pTop.x + Math.cos(ka) * kr, pTop.y + (0.08 + rand() * 0.65) * scale, pTop.z + Math.sin(ka) * kr,
    (rand() - 0.5) * 0.45, rand() * tau, (rand() - 0.5) * 0.45, sc, sc * 0.68, sc, _c.r * 1.15, _c.g * 1.18, _c.b * 1.12)
  }
 }

 // --- 8. MEDITERRANEAN CYPRESS ---
 function buildCypress(x, z, scale, tier){
  const gy = level(x, z), h = (9.0 + rand() * 2.5) * scale
  crowns.push([x,gy,z,scale,h,2])
  addBranch(pineWood, new V(x, gy - 0.1, z), new V(x, gy + h * 0.88, z), 0.22 * scale, 0.05 * scale, 2, 4, 0.02, 0.48, 0.84)
  const arr = tier === 0 ? heroNeedles : midNeedles, cnt = tier === 0 ? 210 : 68
  for (let i = 0; i < cnt; i++){
   const u = 0.08 + rand() * 0.92, rad = Math.sin(u * pi) * 1.05 * scale * (1 - u * 0.22), a = rand() * tau
   const sh = clamp(0.40 + u * 0.52 + (rand() - 0.5) * 0.2, 0.30, 1.24), sc = (tier === 0 ? 1.08 : 1.72) * scale
   _c.setHex(pick([0x1d3a22, 0x26462a, 0x172f1c, 0x2f5232]))
   pushInst(arr, x + Math.cos(a) * rad, gy + h * u, z + Math.sin(a) * rad,
    0.55 + (rand() - 0.5) * 0.45, a, (rand() - 0.5) * 0.45, sc * 0.72, sc * 1.18, sc * 0.72, _c.r * sh, _c.g * sh, _c.b * sh)
  }
 }

 // --- 9. ULTRA-DENSE INDIVIDUAL-LEAF SHRUBS & CLIPPED BOXWOOD HEDGES ---
 function addShrub(x, z, rad = 0.85, h = 0.95, count = 96, yOverride = null){
  const gy = yOverride !== null ? yOverride : level(x, z)
  for (let i = 0; i < count; i++){
   const a = rand() * tau, r = Math.pow(rand(), 0.42) * rad, u = rand()
   const ly = gy + u * h * Math.sqrt(Math.max(0.08, 1 - (r / rad) * (r / rad) * 0.62)) + 0.06
   const sh = clamp(0.38 + u * 0.62 + (r / rad) * 0.24 + (rand() - 0.5) * 0.18, 0.28, 1.32)
   const sc = lerp(0.88, 1.52, rand())
   _c.setHex(pick(SHRUB_PALETTE))
   pushInst(shrubLeaves, x + Math.cos(a) * r, ly, z + Math.sin(a) * r,
    0.42 + (rand() - 0.5) * 1.25, a + (rand() - 0.5) * 1.0, (rand() - 0.5) * 1.25,
    sc, sc, sc, _c.r * sh, _c.g * sh, _c.b * sh)
  }
 }

 const hedgeCoreMat = new T.MeshStandardMaterial({ color: 0x172612, roughness: 0.96 })
 const allHedges = [
  ...hedges,
  [[-12.5, -5.2], [-1.5, -5.2]],
  [[-24.0, 5.2], [-11.5, 5.2]],
  [[-26, 6.2], [-42, 6.2]],
  [[-26, 29.8], [-42, 29.8]],
  [[-26, 36.2], [-42, 36.2]],
  [[-74, 59.8], [-58, 59.8]],
  [[-42, 59.8], [-25, 59.8]]
 ]
 for (const poly of allHedges){
  for (let i = 1; i < poly.length; i++){
   const [x0, z0] = poly[i - 1], [x1, z1] = poly[i], L = Math.hypot(x1 - x0, z1 - z0)
   if (L < 0.8 || Math.hypot((x0 + x1) / 2 + 30, (z0 + z1) / 2 - 20) > 220) continue
   const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, ang = Math.atan2(z0 - z1, x1 - x0)
   const hw = 0.72, hh = 0.96
   const core = new T.Mesh(new T.BoxGeometry(L - 0.1, hh * 0.72, hw * 0.52), hedgeCoreMat)
   core.position.set(mx, level(mx, mz) + hh * 0.36, mz); core.rotation.y = ang
   core.castShadow = true; core.receiveShadow = true; scene.add(core)
   // Ultra-dense bristling individual 3D boxwood leaves covering top, sides AND ends (hiding core!)
   const isClose = Math.hypot(mx + 35, mz - 20) < 98
   const leavesN = Math.min(540, Math.round(L * (isClose ? 54 : 18)))
   const ca = Math.cos(ang), sa = Math.sin(ang)
   for (let k = 0; k < leavesN; k++){
    const endCap = rand() < 0.08
    let u, v, ly
    if (endCap){
     u = (rand() < 0.5 ? -1 : 1) * (L * 0.49 + (rand() - 0.5) * 0.12)
     v = (rand() - 0.5) * hw
     ly = 0.08 + rand() * hh * 0.92
    } else {
     u = (rand() - 0.5) * L
     const onTop = rand() < 0.36
     v = onTop ? (rand() - 0.5) * hw : (rand() < 0.5 ? -1 : 1) * (hw * 0.36 + rand() * 0.16)
     ly = onTop ? hh * (0.80 + rand() * 0.22) : (0.06 + rand() * hh * 0.88)
    }
    const lx = mx + u * ca + v * sa, lz = mz - u * sa + v * ca
    const sh = clamp(0.38 + (ly / hh) * 0.64 + (rand() - 0.5) * 0.20, 0.28, 1.30)
    const sc = lerp(0.88, 1.48, rand())
    _c.setHex(pick(SHRUB_PALETTE))
    pushInst(shrubLeaves, lx, level(lx, lz) + ly, lz,
     (rand() - 0.5) * 1.45, rand() * tau, (rand() - 0.5) * 1.45,
     sc, sc, sc, _c.r * sh, _c.g * sh, _c.b * sh)
   }
  }
 }

 // --- 10. LUSH CAMPUS & ODTÜ ORMANI TREE PLACEMENT (~920 trees, zero road/building clipping!) ---
 const placed = []
 function canPlaceTree(x, z, minDist, allowNearPath = false){
  if (isOpenLawn(x, z)) return false // keep Fizik Çimleri lush open lawn!
  // Keep P1 Amfi glazed bridge & Alle pergola clear of trunks
  if (x > -39 && x < -29 && z > -9 && z < -2) return false
  if (x > 18 && x < 44 && z > -5 && z < 3) return false
  const maskVal = isClear(x, z, allowNearPath ? 0.4 : 1.1)
  if (maskVal === 1 || maskVal === 3) return false
  if (maskVal === 2 && !allowNearPath) return false
  if (maskVal === 2 && isClear(x, z, 0) !== 0) return false
  for (let i = 0; i < placed.length; i += 3){
   const dx = x - placed[i], dz = z - placed[i + 1]
   if (dx * dx + dz * dz < (minDist + placed[i + 2]) * (minDist + placed[i + 2])) return false
  }
  placed.push(x, z, minDist * 0.58)
  return true
 }

 // Curated Hero Toros Sediri & Anatolian Black Pines around Fizik, P Binası, courtyard & P1 windows (ref2.jpg!)
 const heroCedars = [
  [-74, 72, 1.24, false], [-65, 78, 1.14, true], [-24, 75, 1.18, false],
  [-86, 42, 1.28, false], [-87, 12, 1.22, true], [-71, -22, 1.30, false],
  [-64, -50, 1.22, true], [-31, -47, 1.20, false], [-15, -18, 1.16, false],
  [-29, 8.2, 1.06, false], [-72, 3, 1.18, true], [8, 14, 1.14, false],
  [22, -16, 1.18, true], [-4, -15, 1.12, false], [-63, 35, 1.04, false],
  [-36, 65, 1.16, false], [-91, 28, 1.26, false], [32, 16, 1.22, true],
  [-48, -37, 1.10, false], [28, 49, 1.20, false], [-17, -9.2, 1.02, false],
  [-18, 9.6, 1.02, false], [-33, -9.5, 1.08, false], [-66, -34, 1.20, false],
  [-79, -18, 1.18, false], [-12, 34, 1.08, true], [4, 58, 1.16, false]
 ]
 for (const [tx, tz, sc, bp] of heroCedars){
  if (canPlaceTree(tx, tz, 3.6, true)) buildCedarPine(tx, tz, sc, 0, bp)
 }

 // Curated Hero Broadleaf Trees (Çınar / Meşe / Ihlamur) around Fizik, Avlu & Alle
 const heroBroads = [
  [-12, 22, 1.14], [-13, 46, 1.18], [-14, 61, 1.16], [-7, 74, 1.22],
  [-30, 72, 1.14], [-37, 82, 1.18], [-70, 80, 1.16], [-82, 61, 1.22],
  [-87, 50, 1.14], [-88, -8, 1.18], [-66, -2, 1.08], [-32, 27.5, 0.94],
  [-32, 37.8, 0.92], [-70, 35, 1.04], [-6, -10.6, 1.08], [6, -10.5, 1.14],
  [9.5, 9.2, 1.02], [25, 10, 1.16], [30, -4, 1.14], [2, 20, 1.12],
  [1, 46, 1.16], [-3, 58, 1.12], [-19, -32, 1.14], [-45, 79, 1.20],
  [-58, 83, 1.18], [-27, 55.5, 0.96], [-70, 55.5, 1.02], [18, 57, 1.20],
  [-25, 10, 0.95], [-10, -14, 1.10], [18, 66, 1.18], [-4, 42, 1.08]
 ]
 for (const [tx, tz, sc] of heroBroads){
  if (canPlaceTree(tx, tz, 3.4, true)) buildBroadleaf(tx, tz, sc, 0)
 }

 // Curated Hero Cypress accents
 for (const [tx, tz, sc] of [[3.5, 22, 1.02], [3.5, 42, 1.04], [-1, -24, 1.08], [27, -24, 1.10], [-23, 4.8, 0.92]]){
  if (canPlaceTree(tx, tz, 1.8, true)) buildCypress(tx, tz, sc, 0)
 }

 for (const [, tx, tz] of osmTrees){
  const d = Math.hypot(tx + 35, tz - 20)
  const tier = d < 92 ? 0 : d < 285 ? 1 : 2
  if (canPlaceTree(tx, tz, 3.2, true)) buildBroadleaf(tx, tz, 1.0 + rand() * 0.35, tier)
 }

 // Mid-range 500m campus trees (much richer, authentic forested ODTÜ density!)
 for (let i = 0; i < 1200; i++){
  const a = i * 2.3999632 + rand() * 0.22
  const r = 62 + Math.sqrt(rand()) * 238
  const tx = -28 + Math.cos(a) * r, tz = 18 + Math.sin(a) * r
  const inFor = isInForest(tx, tz)
  if (!canPlaceTree(tx, tz, inFor ? 4.8 : 6.8)) continue
  const d = Math.hypot(tx + 35, tz - 20)
  const tier = d < 88 ? 0 : 1
  const sc = 0.95 + rand() * 0.56
  const sr = rand()
  if (inFor ? sr < 0.72 : sr < 0.48) buildCedarPine(tx, tz, sc, tier, rand() < 0.42)
  else if (sr < 0.94) buildBroadleaf(tx, tz, sc, tier)
  else buildCypress(tx, tz, sc * 1.08, tier)
  if (placed.length / 3 > 420) break
 }

 // Dense Outer ODTÜ Ormanı Forest Belt (280m–580m + real OSM forest polygons!)
 for (let i = 0; i < 2500; i++){
  const a = i * 2.3999632 + rand() * 0.32
  const r = 265 + Math.sqrt(rand()) * 315
  const tx = -20 + Math.cos(a) * r, tz = 20 + Math.sin(a) * r
  const inFor = isInForest(tx, tz)
  if (!inFor && rand() < 0.20) continue
  if (!canPlaceTree(tx, tz, inFor ? 7.2 : 10.4)) continue
  const sc = 1.18 + rand() * 0.74
  if (rand() < 0.64) buildCedarPine(tx, tz, sc, 2, rand() < 0.48)
  else buildBroadleaf(tx, tz, sc, 2)
  if (placed.length / 3 > 1080) break
 }

 // Curated ornamental individual-leaf shrubs near entrance & courtyard (ref3.jpg!)
 for (let i = 0; i < 60; i++){
  const a = rand() * tau, r = 5 + rand() * 78
  const sx = -35 + Math.cos(a) * r, sz = 18 + Math.sin(a) * r
  if (isClear(sx, sz, 0.8) !== 0) continue
  addShrub(sx, sz, 0.62 + rand() * 0.58, 0.72 + rand() * 0.58, 76)
 }
 addShrub(1.6, 5.2, 0.78, 0.88, 120)
 addShrub(2.9, 5.6, 0.66, 0.76, 95)
 addShrub(1.6, -4.8, 0.76, 0.86, 115)
 addShrub(10.8, 4.9, 0.72, 0.82, 105)
 addShrub(8.2, 4.6, 0.80, 0.96, 165, 1.85 + 0.58) // inside iconic circular concrete planter!
 // Fill every raised Behruz Çinici Alle & Kütüphane concrete planter bed with lush individual-leaf shrubs!
 for (const [px, py, pz, pr] of allePlanters){
  addShrub(px, pz, pr * 0.92, 0.78, 95, py)
  if (px > 42 && pz < 0){ addShrub(px, pz - 1.25, pr * 0.78, 0.68, 70, py); addShrub(px, pz + 1.25, pr * 0.78, 0.68, 70, py) }
 }

 // --- 11. 42,000 9-BLADE 3D GRASS TUFTS (= 378,000 INDIVIDUAL CURVING 3D GRASS BLADES!) ---
 const TUFT_TARGET = 42000
 let gTries = 0
 while (grassTufts.length / 12 < TUFT_TARGET && gTries < TUFT_TARGET * 3.5){
  gTries++
  const sel = rand()
  let gx, gz
  if (sel < 0.035){
   gx=63+rand()*48; gz=-28+rand()*63
   if(!isOpenLawn(gx,gz) || Math.hypot(gx-84.7,gz+1.7)<2.65)continue
   if(Math.abs(gz-6.74-(gx-74.14)*(gx<74.14?.3155:.5957))<.58)continue
  } else if (sel < 0.24){
   // Ultra-dense velvety 3D lawn right inside Fizik courtyard (Avlu) & entrance flank!
   gx = -44 + rand() * 26
   gz = 25 + rand() * 16
  } else if (sel < 0.40){
   // Dense lawn around Fizik south plaza & entrance corridor
   gx = -82 + rand() * 102
   gz = -18 + rand() * 98
  } else {
   const a = rand() * tau
   const r = rand() < 0.78 ? Math.sqrt(rand()) * 78 : 78 + Math.sqrt(rand()) * 48
   gx = -32 + Math.cos(a) * r; gz = 18 + Math.sin(a) * r
  }
  if (isClear(gx, gz, 0.25) !== 0) continue
  const gy = level(gx, gz)
  const patch = Math.sin(gx * 0.085) * Math.cos(gz * 0.075) + 0.5 * Math.sin((gx + gz) * 0.14)
  const colHex = patch > 0.45 ? pick([0x2d4f1c, 0x385c21, 0x446a27])
   : patch > -0.35 ? pick([0x3b5822, 0x486528, 0x526d2c])
   : pick([0x5c662e, 0x6b7034, 0x545f2a])
  const dFromC = Math.hypot(gx + 32, gz - 18)
  const scH = (0.72 + rand() * 0.78) * (dFromC > 75 ? 1.35 : 1.0)
  const scW = (0.95 + rand() * 0.72) * (dFromC > 75 ? 1.55 : 1.0)
  _c.setHex(isOpenLawn(gx,gz)?0x567b2d:colHex)
  const br = 0.80 + rand() * 0.36
  pushInst(grassTufts, gx, gy - 0.025, gz, (rand() - 0.5) * 0.14, rand() * tau, (rand() - 0.5) * 0.14, scW, isOpenLawn(gx,gz)?0.62:scH, scW, _c.r * br, _c.g * br, _c.b * br)
  if (flowers.length / 12 < 1100 && dFromC < 72 && rand() < 0.032){
   const fc = rand() < 0.62 ? 0xfff8e6 : rand() < 0.88 ? 0xffdc4d : 0xe8d0ff
   pushInst(flowers, gx, gy + 0.01, gz, (rand() - 0.5) * 0.2, rand() * tau, (rand() - 0.5) * 0.2, 0.8 + rand() * 0.55, 0.8 + rand() * 0.55, 0.8 + rand() * 0.55, fc)
  }
 }

 // --- 12. BAKE ALL WOOD & INSTANCED MESHES ---
 buildWoodMesh(pineWood, matPineBark, true)
 buildWoodMesh(decidWood, matDecidBark, true)

 // Fixed cells give Three.js independent frustum bounds. Within each cell a
 // stable shuffle keeps lower density levels evenly distributed across trees.
 const tiles=[]
 let quality=1
 function buildInst(geo,mat,flat,castShadow=true,receiveShadow=true){
  const count=flat.length/12
  const cells=new Map()
  const groundDetail=mat===matGrass||mat===matFallen,shrub=mat===matShrub
  const size=groundDetail?18:shrub?28:52
  for(let i=0;i<count;i++){
   const x=Math.floor(flat[i*12]/size),z=Math.floor(flat[i*12+2]/size),key=x*4096+z
   let cell=cells.get(key)
   if(!cell){cell={x:(x+.5)*size,z:(z+.5)*size,indices:[]};cells.set(key,cell)}
   cell.indices.push(i)
  }
  for(const {x,z,indices} of cells.values()){
   for(let i=indices.length-1;i>0;i--){
    const j=Math.floor(rand()*(i+1)),v=indices[i];indices[i]=indices[j];indices[j]=v
   }
   const mesh=makeCell(geo,mat,flat,indices,castShadow,receiveShadow)
   mesh.computeBoundingSphere();mesh.boundingSphere.radius+=1.5
   tiles.push({mesh,x,z,n:indices.length,size,groundDetail,shrub})
  }
  return {count}
 }
 function makeCell(geo,mat,flat,indices,castShadow,receiveShadow){
  const count=indices.length
  const mesh = new T.InstancedMesh(geo, mat, count)
  const m = new M4(), pos = new V(), q = new Q(), e = new E(), sc = new V(), col = new C()
  for (let i = 0; i < count; i++){
   const o = indices[i] * 12
   pos.set(flat[o], flat[o + 1], flat[o + 2])
   e.set(flat[o + 3], flat[o + 4], flat[o + 5], 'YXZ')
   q.setFromEuler(e)
   sc.set(flat[o + 6], flat[o + 7], flat[o + 8])
   m.compose(pos, q, sc)
   mesh.setMatrixAt(i, m)
   col.setRGB(flat[o + 9], flat[o + 10], flat[o + 11])
   mesh.setColorAt(i, col)
  }
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  mesh.castShadow = castShadow; mesh.receiveShadow = receiveShadow
  scene.add(mesh); return mesh
 }

 // Every single sprig consists of 100% individually modeled, bent, curved, pointed 3D leaves/needles!
 const geoHeroSprig  = makeLeafSprigGeo(5, 0.34, 0.22, 0.20, true)   // 5 hi-detail V-folded 3D leaves/sprig
 const geoMidSprig   = makeLeafSprigGeo(6, 0.58, 0.35, 0.30, false)  // 6 bent 3D leaves/sprig
 const geoFarSprig   = makeLeafSprigGeo(6, 0.88, 0.52, 0.44, false)  // 6 wide 3D leaves/sprig
 const geoHeroNeedle = makeNeedleRosetteGeo(6, 0.52, 0.115)          // 6 tapered 3D cedar/pine needles/rosette
 const geoMidNeedle  = makeNeedleRosetteGeo(5, 0.66, 0.175)
 const geoFarNeedle  = makeNeedleRosetteGeo(4, 0.88, 0.24)
 const geoShrub      = makeLeafSprigGeo(3, 0.24, 0.15, 0.08, false)  // 3 glossy 3D boxwood leaves/shoot
 const geoGrassTuft  = makeGrassTuftGeo(9)                           // 9 curving tapered 3D grass blades/tuft
 const geoFallen     = makeFallenLeafGeo()
 const geoFlower     = makeFlowerGeo()

 const mHeroL = buildInst(geoHeroSprig,  matBroad,  heroLeaves,  true,  true)
 const mMidL  = buildInst(geoMidSprig,   matBroad,  midLeaves,   true,  true)
 const mFarL  = buildInst(geoFarSprig,   matBroad,  farLeaves,   false, true)
 const mHeroN = buildInst(geoHeroNeedle, matNeedle, heroNeedles, true,  true)
 const mMidN  = buildInst(geoMidNeedle,  matNeedle, midNeedles,  true,  true)
 const mFarN  = buildInst(geoFarNeedle,  matNeedle, farNeedles,  false, true)
 const mShrub = buildInst(geoShrub,      matShrub,  shrubLeaves, true,  true)
 const mGrass = buildInst(geoGrassTuft,  matGrass,  grassTufts,  false, true)
 const mFall  = buildInst(geoFallen,     matFallen, fallenLeaves, false, true)
 const mFlow  = buildInst(geoFlower,     matGrass,  flowers,     false, true)

 const maxCounts = [mHeroL, mMidL, mFarL, mHeroN, mMidN, mFarN, mShrub, mGrass].map(m => m ? m.count : 0)
 // Small solid crowns keep the forest continuous when fine leaves are culled.
 const proxies=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial(),crowns.length*3)
 const transform=new T.Object3D()
 let total=0
 crowns.forEach(([x,y,z,s,h,type],i)=>{
  for(let j=0;j<3;j++){
   let a=i*1.73+j*2.094
   let radius=type===2?.68*s:type===1?(2.7-j*.57)*s:2.55*s
   transform.position.set(x+(type?0:1.28*s*Math.cos(a)),y+h*(type?.45+j*.18:.62+.05*j),z+(type?0:1.28*s*Math.sin(a)))
   transform.scale.set(radius,type?h*.2:2.7*s,radius)
   transform.rotation.y=a;transform.updateMatrix()
   proxies.setMatrixAt(total,transform.matrix)
   proxies.setColorAt(total++,new C(type?0x264936:0x547231).multiplyScalar(.75+j*.12))
  }
 })
 proxies.castShadow=true;proxies.receiveShadow=true;scene.add(proxies)
 const last=new V(1e4,1e4,1e4)
 function setQuality(q){quality=q;last.x=1e4}
 function update(dt, sunDir, snowOn, tornOn, tornPos, windStr = 1.0,eye){
  if(eye&&last.distanceToSquared(eye)>4){
   last.copy(eye)
   const reach=[148,92,58][quality]
   for(const t of tiles){
    const d=Math.max(0,Math.hypot(eye.x-t.x,eye.z-t.z,eye.y-t.mesh.boundingSphere.center.y)-.65*t.size)
    const far=t.groundDetail?[46,28,0][quality]:t.shrub?reach*.68:reach
    let density=t.groundDetail?[1,.42,0][quality]:[1,.7,.36][quality]
    if(d>=far)density=0
    else if(d>far*.64)density*=.17
    else if(d>far*.30)density*=.46
    t.mesh.count=Math.round(t.n*density)
    t.mesh.visible=t.mesh.count>0
   }
  }
  uFol.uTime.value += dt
  if (sunDir) uFol.uSunDir.value.copy(sunDir).normalize()
  uFol.uSnow.value += ((snowOn ? 1 : 0) - uFol.uSnow.value) * Math.min(1, dt * 4)
  uFol.uTornOn.value = tornOn ? 1 : 0
  if (tornOn && tornPos) uFol.uTornado.value.copy(tornPos)
  uFol.uWindStr.value = windStr
 }

 return {
  update, setQuality,
  stats: {
   trees: Math.round(placed.length / 3),
   individualLeaves: maxCounts[0] * 5 + maxCounts[1] * 6 + maxCounts[2] * 6 + maxCounts[6] * 3,
   individualNeedles: maxCounts[3] * 6 + maxCounts[4] * 5 + maxCounts[5] * 4,
   grassBlades: maxCounts[7] * 9
  }
 }
}

// Detailed indoor potted ficus with individually modeled curved 3D leaves!
export function addPottedFicus(T, parent, x, y, z, scale = 1){
 const g = new T.Group(); g.position.set(x, y, z); g.scale.setScalar(scale)
 const mPot = new T.MeshStandardMaterial({ color: 0xb05d3b, roughness: 0.82 })
 const mRim = new T.MeshStandardMaterial({ color: 0x9b4f31, roughness: 0.84 })
 const mSoil = new T.MeshStandardMaterial({ color: 0x3a2c20, roughness: 0.96 })
 const mStem = new T.MeshStandardMaterial({ color: 0x56412f, roughness: 0.90 })
 const mLeaf = new T.MeshStandardMaterial({ color: 0x2f6027, roughness: 0.42, side: T.DoubleSide })
 const mLeafHi = new T.MeshStandardMaterial({ color: 0x457d34, roughness: 0.40, side: T.DoubleSide })

 const pot = new T.Mesh(new T.CylinderGeometry(0.24, 0.17, 0.38, 14), mPot); pot.position.y = 0.19; pot.castShadow = true; pot.receiveShadow = true; g.add(pot)
 const rim = new T.Mesh(new T.CylinderGeometry(0.265, 0.255, 0.06, 14), mRim); rim.position.y = 0.37; g.add(rim)
 const soil = new T.Mesh(new T.CylinderGeometry(0.23, 0.23, 0.03, 12), mSoil); soil.position.y = 0.365; g.add(soil)

 const lp = [0, 0, 0, -0.075, 0.09, 0.022, 0.075, 0.09, 0.022, 0, 0.22, -0.032]
 const lg = new T.BufferGeometry()
 lg.setAttribute('position', new T.Float32BufferAttribute(lp, 3))
 lg.setIndex([0, 3, 1, 0, 2, 3]); lg.computeVertexNormals()

 const stems = [
  [0, 0.36, 0, 0.04, 0.95, 0.02],
  [0.04, 0.56, 0.01, 0.22, 0.88, 0.14],
  [-0.03, 0.52, -0.02, -0.20, 0.84, 0.12],
  [0.01, 0.62, -0.02, -0.05, 0.92, -0.22],
  [0.02, 0.72, 0.01, 0.16, 1.04, -0.10]
 ]
 stems.forEach(([x0, y0, z0, x1, y1, z1], si) => {
  const p0 = new T.Vector3(x0, y0, z0), p1 = new T.Vector3(x1, y1, z1)
  const dir = new T.Vector3().subVectors(p1, p0), len = dir.length()
  const st = new T.Mesh(new T.CylinderGeometry(0.010, 0.019, len, 6), mStem)
  st.position.copy(p0).add(p1).multiplyScalar(0.5)
  st.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir.clone().normalize())
  g.add(st)
  for (let k = 0; k < 10; k++){
   const t = 0.30 + (k / 9) * 0.70
   const lf = new T.Mesh(lg, (k + si) % 3 === 0 ? mLeafHi : mLeaf)
   lf.position.lerpVectors(p0, p1, t)
   lf.rotation.set(0.65 + (k % 3) * 0.32, k * 2.39996 + si, (k % 2 ? 1 : -1) * 0.28, 'YXZ')
   lf.scale.setScalar(0.75 + (1 - t * 0.35) * 0.55)
   lf.castShadow = true; g.add(lf)
  }
 })
 parent.add(g); return g
}
