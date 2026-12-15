// High-Precision 660m ODTÜ Campus Builder
// Builds: spatial surface mask (prevents foliage clipping into roads/buildings),
// 39 real OSM buildings with textured concrete, brick, recessed windows, mullions,
// brise-soleil fins, parapets & rooftop HVAC/skylights/solar arrays,
// weathered asphalt roads with centerlines & curbstones, interlocking paved walkways,
// 60 real stepped staircases, 21 striped parking lots, retaining walls, reflective pond,
// and real OSM street furniture (bus-stop shelters, benches, picnic tables, bike racks,
// trash bins, monuments, fountain, clock tower, and instanced ODTÜ meridian globe lamps).

export function buildCampusEnvironment({
 T, scene, level, plan, osmDetails, mats,
 box, obj, local, setBase, bake, inside, footprints, airPolys, colliders,
 bench, rand, pick, onShadowDirty
}){
 const V = T.Vector3, C = T.Color, pi = Math.PI, tau = pi * 2
 const iron = 0x3b403c, frame = 0x868a82

 function mkCtx(w, h = w){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d') }
 function mkTex(q, srgb = true){
  const t = new T.CanvasTexture(q.canvas)
  if (srgb) t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8
  return t
 }

 // --- 1. EXTRA PBR TEXTURES (Asphalt, Gravel Roof, Ankara Andesite Stone, Curb) ---
 // 1a. Weathered Aggregate Asphalt
 const aspQ = mkCtx(512), aspB = mkCtx(512)
 aspQ.fillStyle = '#383b40'; aspQ.fillRect(0, 0, 512, 512)
 aspB.fillStyle = '#808080'; aspB.fillRect(0, 0, 512, 512)
 for (let i = 0; i < 18; i++){
  const gx = rand() * 512, gy = rand() * 512, gr = 40 + rand() * 110
  const gd = aspQ.createRadialGradient(gx, gy, 4, gx, gy, gr)
  gd.addColorStop(0, rand() < 0.5 ? 'rgba(28,30,34,0.28)' : 'rgba(82,86,92,0.20)')
  gd.addColorStop(1, 'rgba(0,0,0,0)')
  aspQ.fillStyle = gd; aspQ.beginPath(); aspQ.arc(gx, gy, gr, 0, tau); aspQ.fill()
 }
 const aImg = aspQ.getImageData(0, 0, 512, 512), abImg = aspB.getImageData(0, 0, 512, 512)
 for (let i = 0; i < aImg.data.length; i += 4){
  const n = (rand() - 0.5) * 34 + (rand() < 0.04 ? 26 : 0)
  for (let k = 0; k < 3; k++){
   aImg.data[i + k] = Math.max(20, Math.min(140, aImg.data[i + k] + n))
   abImg.data[i + k] = Math.max(0, Math.min(255, 128 + n * 2.2))
  }
 }
 aspQ.putImageData(aImg, 0, 0); aspB.putImageData(abImg, 0, 0)
 // Subtle thin tar crack
 aspQ.strokeStyle = 'rgba(18,19,22,0.55)'; aspQ.lineWidth = 1.6; aspQ.beginPath()
 aspQ.moveTo(40, 0); aspQ.lineTo(58, 130); aspQ.lineTo(42, 260); aspQ.lineTo(68, 390); aspQ.lineTo(40, 512); aspQ.stroke()
 const aspMap = mkTex(aspQ, true), aspBump = mkTex(aspB, false)
 const matAsphalt = new T.MeshStandardMaterial({ map: aspMap, bumpMap: aspBump, bumpScale: 0.032, roughness: 0.88, metalness: 0.03, side: T.DoubleSide })

 // 1b. Gravel Ballast & Tar Seam Roof Membrane
 const rfQ = mkCtx(512), rfB = mkCtx(512)
 rfQ.fillStyle = '#7b7870'; rfQ.fillRect(0, 0, 512, 512)
 rfB.fillStyle = '#808080'; rfB.fillRect(0, 0, 512, 512)
 for (let i = 0; i < 16; i++){
  const gx = rand() * 512, gy = rand() * 512, gr = 50 + rand() * 140
  const gd = rfQ.createRadialGradient(gx, gy, 5, gx, gy, gr)
  gd.addColorStop(0, rand() < 0.5 ? 'rgba(65,62,56,0.28)' : 'rgba(150,145,134,0.22)')
  gd.addColorStop(1, 'rgba(0,0,0,0)')
  rfQ.fillStyle = gd; rfQ.beginPath(); rfQ.arc(gx, gy, gr, 0, tau); rfQ.fill()
 }
 rfQ.strokeStyle = 'rgba(42,40,38,0.42)'; rfQ.lineWidth = 2.5
 for (let y = 0; y < 512; y += 64){ rfQ.beginPath(); rfQ.moveTo(0, y); rfQ.lineTo(512, y); rfQ.stroke() }
 const rImg = rfQ.getImageData(0, 0, 512, 512), rbImg = rfB.getImageData(0, 0, 512, 512)
 for (let i = 0; i < rImg.data.length; i += 4){
  const n = (rand() - 0.5) * 42
  for (let k = 0; k < 3; k++){ rImg.data[i + k] += n; rbImg.data[i + k] = 128 + n * 2 }
 }
 rfQ.putImageData(rImg, 0, 0); rfB.putImageData(rbImg, 0, 0)
 const roofMap = mkTex(rfQ, true), roofBump = mkTex(rfB, false)
 roofMap.repeat.set(0.11, 0.11); roofBump.repeat.set(0.11, 0.11)
 const matRoof = new T.MeshStandardMaterial({ map: roofMap, bumpMap: roofBump, bumpScale: 0.045, roughness: 0.92, metalness: 0.02 })

 // 1c. Cut Ankara Andesite Stone Retaining Wall
 const stQ = mkCtx(512), stB = mkCtx(512)
 stQ.fillStyle = '#5c5550'; stQ.fillRect(0, 0, 512, 512)
 stB.fillStyle = '#2a2a2a'; stB.fillRect(0, 0, 512, 512)
 for (let row = 0; row < 10; row++){
  const y = row * 51.2, off = (row % 2) * 48
  for (let x = -64; x < 540; ){
   const sw = 68 + rand() * 58
   stQ.fillStyle = pick(['#8f7b72','#7e6e67','#9a867c','#746660','#87766e','#a39085'])
   stQ.fillRect(x + off, y + 2, sw - 4, 47)
   stB.fillStyle = pick(['#b8b8b8','#d0d0d0','#a4a4a4'])
   stB.fillRect(x + off + 1, y + 3, sw - 6, 45)
   x += sw
  }
 }
 const matStone = new T.MeshStandardMaterial({ map: mkTex(stQ), bumpMap: mkTex(stB, false), bumpScale: 0.055, roughness: 0.90 })

 // 1d. Solar panel texture
 const solQ = mkCtx(128)
 solQ.fillStyle = '#122644'; solQ.fillRect(0, 0, 128, 128)
 solQ.strokeStyle = '#6ea0d4'; solQ.lineWidth = 2
 for (let i = 0; i <= 128; i += 16){ solQ.beginPath(); solQ.moveTo(i, 0); solQ.lineTo(i, 128); solQ.moveTo(0, i); solQ.lineTo(128, i); solQ.stroke() }
 const matSolar = new T.MeshStandardMaterial({ map: mkTex(solQ), roughness: 0.16, metalness: 0.55, envMapIntensity: 1.5 })

 // 1e. Reflective Pond Water (animated gentle ripples!)
 const uWater = { uTime: { value: 0 } }
 const matWater = new T.MeshStandardMaterial({ color: 0x204d54, roughness: 0.08, metalness: 0.55, envMapIntensity: 1.8 })
 matWater.onBeforeCompile = s => {
  s.uniforms.uTime = uWater.uTime
  s.vertexShader = 'uniform float uTime;\nvarying vec3 vWW;\n' + s.vertexShader.replace('#include <begin_vertex>', `
   #include <begin_vertex>
   vec4 wp = modelMatrix * vec4(transformed, 1.0);
   transformed.y += sin(wp.x * 1.4 + uTime * 1.8) * 0.014 + cos(wp.z * 1.7 - uTime * 1.5) * 0.012;
   vWW = wp.xyz;
  `)
 }

 // Shared concrete wall materials (non-vertex-colored, board-formed texture!)
 const wallMatCache = {}
 function getWallMat(hex){
  if (!wallMatCache[hex]){
   const cm = mats.cast.map.clone(); cm.needsUpdate = true; cm.repeat.set(0.24, 0.24)
   const cb = mats.cast.bumpMap.clone(); cb.needsUpdate = true; cb.repeat.set(0.24, 0.24)
   wallMatCache[hex] = new T.MeshStandardMaterial({
    map: cm, bumpMap: cb, bumpScale: 0.045, color: hex, roughness: 0.87, metalness: 0.02
   })
  }
  return wallMatCache[hex]
 }
 const mGreenhouse = new T.MeshStandardMaterial({ color: 0x8cc6cf, roughness: 0.12, metalness: 0.28, transparent: true, opacity: 0.54, envMapIntensity: 1.5 })
 const mStripe = new T.MeshStandardMaterial({ color: 0xe8e6de, roughness: 0.82, side: T.DoubleSide })
 const mCurb = new T.MeshStandardMaterial({ color: 0xc8c3b6, roughness: 0.86, side: T.DoubleSide })
 const mShelterGlass = new T.MeshStandardMaterial({ color: 0x7aa4b0, roughness: 0.10, metalness: 0.22, transparent: true, opacity: 0.42 })
 const mAnthracite = new T.MeshStandardMaterial({ color: 0x252a2e, roughness: 0.52, metalness: 0.45 })
 const mOak = new T.MeshStandardMaterial({ color: 0x9c5f36, roughness: 0.68 })
 const mSteel = new T.MeshStandardMaterial({ color: 0xc2c8cc, roughness: 0.34, metalness: 0.68 })
 const mRed = new T.MeshStandardMaterial({ color: 0xc62026, roughness: 0.42 })

 // --- 2. FAST SPATIAL OCCUPANCY GRID (2.0m cell, 500x500 covering [-520..480] x [-480..520]) ---
 const GN = 500, CS = 2.0, OX = -520, OZ = -480
 const occMask = new Uint8Array(GN * GN) // 0=grass, 1=building, 2=road/walkway/parking, 3=water
 const forMask = new Uint8Array(GN * GN) // 1=forest/wood
 const openMask = new Uint8Array(GN * GN) // 1=open iconic lawn (e.g. Fizik Çimleri — keep trees out of center!)
 const gxOf = x => Math.floor((x - OX) / CS)
 const gzOf = z => Math.floor((z - OZ) / CS)
 function setCell(mask, gx, gz, val){
  if (gx < 0 || gx >= GN || gz < 0 || gz >= GN) return
  const i = gz * GN + gx
  if (val === 1 || mask[i] !== 1) mask[i] = val
 }
 function markRect(mask, x0, z0, x1, z1, val){
  const a = gxOf(Math.min(x0, x1)), b = gxOf(Math.max(x0, x1))
  const c = gzOf(Math.min(z0, z1)), d = gzOf(Math.max(z0, z1))
  for (let gz = c; gz <= d; gz++) for (let gx = a; gx <= b; gx++) setCell(mask, gx, gz, val)
 }
 function markSeg(mask, x0, z0, x1, z1, halfW, val){
  const a = gxOf(Math.min(x0, x1) - halfW), b = gxOf(Math.max(x0, x1) + halfW)
  const c = gzOf(Math.min(z0, z1) - halfW), d = gzOf(Math.max(z0, z1) + halfW)
  const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1
  const r2 = halfW * halfW
  for (let gz = c; gz <= d; gz++){
   const wz = OZ + (gz + 0.5) * CS
   for (let gx = a; gx <= b; gx++){
    const wx = OX + (gx + 0.5) * CS
    const t = Math.max(0, Math.min(1, ((wx - x0) * dx + (wz - z0) * dz) / l2))
    const px = x0 + t * dx - wx, pz = z0 + t * dz - wz
    if (px * px + pz * pz <= r2) setCell(mask, gx, gz, val)
   }
  }
 }
 function markPoly(mask, poly, val){
  if (poly.length < 3) return
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9
  for (const [x, z] of poly){ if (x < minX) minX = x; if (x > maxX) maxX = x; if (z < minZ) minZ = z; if (z > maxZ) maxZ = z }
  const a = gxOf(minX), b = gxOf(maxX), c = gzOf(minZ), d = gzOf(maxZ)
  for (let gz = c; gz <= d; gz++){
   const wz = OZ + (gz + 0.5) * CS
   for (let gx = a; gx <= b; gx++){
    const wx = OX + (gx + 0.5) * CS
    if (inside(wx, wz, poly)) setCell(mask, gx, gz, val)
   }
  }
 }
 // Mark Fizik Building core, wings, stair towers, entrance corridor, canopy & annex!
 markRect(occMask, -76.8, 40.5, -24.0, 53.5, 1) // South wing
 markRect(occMask, -76.2, 11.8, -24.5, 25.2, 1) // North wing
 markRect(occMask, -57.5, -11.5, -43.5, 69.2, 1) // Central spine & stair towers
 markRect(occMask, -44.8, -3.8, 17.8, 3.8, 1) // Entrance corridor & canopy
 markRect(occMask, 10.6, -11.4, 17.8, 9.8, 1) // Cross canopy & landing
 markRect(occMask, -10.8, 2.8, -1.0, 10.2, 1) // Annex wing
 // Mark hardcoded courtyard walkways around Fizik
 markSeg(occMask, -80, -18, -80, 72, 2.0, 2)
 markSeg(occMask, -21, -18, -21, 72, 2.0, 2)
 markSeg(occMask, -81, 32, -19, 32, 1.9, 2)
 markSeg(occMask, -81, 58, -19, 58, 1.9, 2)
 markSeg(occMask, -81, -4, -19, -4, 1.9, 2)
 markSeg(occMask, -58, 71, -44, 71, 3.2, 2)
 markSeg(occMask, -67, -42, -23, -42, 3.0, 2)
 markSeg(occMask, -50, 71, -50, 86, 2.0, 2)

 // Mark forest polygons & open iconic lawns (Fizik Çimleri!)
 for (const fp of (osmDetails.forests || [])) markPoly(forMask, fp, 1)
 for (const lp of (osmDetails.openLawns || [])) markPoly(openMask, lp, 1)

 // Helper: check if (x,z) and +/- margin are clear (0=grass, 1=building, 2=road, 3=water)
 function isClear(x, z, margin = 0){
  const c0 = gxOf(x), r0 = gzOf(z)
  if (c0 < 0 || c0 >= GN || r0 < 0 || r0 >= GN) return 0
  let v = occMask[r0 * GN + c0]
  if (v === 1 || margin <= 0) return v
  const m = margin
  const pts = [[x - m, z], [x + m, z], [x, z - m], [x, z + m]]
  for (const [px, pz] of pts){
   const cx = gxOf(px), cz = gzOf(pz)
   if (cx < 0 || cx >= GN || cz < 0 || cz >= GN) continue
   const pv = occMask[cz * GN + cx]
   if (pv === 1) return 1
   if (pv > v) v = pv
  }
  return v
 }
 function isInForest(x, z){
  const cx = gxOf(x), cz = gzOf(z)
  if (cx < 0 || cx >= GN || cz < 0 || cz >= GN) return false
  return forMask[cz * GN + cx] === 1
 }
 function isOpenLawn(x, z){
  const cx = gxOf(x), cz = gzOf(z)
  if (cx < 0 || cx >= GN || cz < 0 || cz >= GN) return false
  return openMask[cz * GN + cx] === 1
 }

 // 1f. ODTÜ Alle Tartan Wash-Beton & Weathered Concrete Ribbon Paving (softened, photographic aggregate tone)
 const alleQ = mkCtx(512), alleB = mkCtx(512)
 alleQ.fillStyle = '#bab3a7'; alleQ.fillRect(0, 0, 512, 512)
 alleB.fillStyle = '#aeaeae'; alleB.fillRect(0, 0, 512, 512)
 const bwA = 42
 alleQ.fillStyle = '#736f68'; alleQ.fillRect(bwA, bwA, 512 - bwA * 2, 512 - bwA * 2)
 alleB.fillStyle = '#6a6a6a'; alleB.fillRect(bwA, bwA, 512 - bwA * 2, 512 - bwA * 2)
 // Faint expansion joint hairlines on pale concrete ribbons & recessed shadow groove around aggregate tile
 alleQ.strokeStyle = 'rgba(54,52,48,0.28)'; alleQ.lineWidth = 2.0
 alleQ.strokeRect(bwA + 0.5, bwA + 0.5, 512 - bwA * 2 - 1, 512 - bwA * 2 - 1)
 alleQ.strokeStyle = 'rgba(80,76,70,0.16)'; alleQ.lineWidth = 1.2
 for (let i = bwA; i <= 512 - bwA; i += 32){
  alleQ.beginPath(); alleQ.moveTo(i, bwA); alleQ.lineTo(i, 512 - bwA); alleQ.moveTo(bwA, i); alleQ.lineTo(512 - bwA, i); alleQ.stroke()
 }
 // Subtle mottled rainwater weathering clouds so large plazas never look like a flat synthetic checkerboard
 for (let c = 0; c < 18; c++){
  const gx = rand() * 512, gy = rand() * 512, gr = 48 + rand() * 120
  const gd = alleQ.createRadialGradient(gx, gy, 4, gx, gy, gr)
  gd.addColorStop(0, rand() < 0.5 ? 'rgba(62,58,52,0.09)' : 'rgba(215,208,196,0.08)')
  gd.addColorStop(1, 'rgba(0,0,0,0)')
  alleQ.fillStyle = gd; alleQ.beginPath(); alleQ.arc(gx, gy, gr, 0, tau); alleQ.fill()
 }
 const alImg = alleQ.getImageData(0, 0, 512, 512), albImg = alleB.getImageData(0, 0, 512, 512)
 for (let i = 0; i < alImg.data.length; i += 4){
  const px = (i >> 2) & 511, py = (i >> 11)
  const inTile = px > bwA && px < 512 - bwA && py > bwA && py < 512 - bwA
  const pebble = inTile ? (rand() < 0.14 ? (rand() < 0.5 ? 24 : -22) : (rand() - 0.5) * 30) : (rand() - 0.5) * 16
  for (let k = 0; k < 3; k++){
   alImg.data[i + k] = Math.max(24, Math.min(234, alImg.data[i + k] + pebble + (inTile && k === 2 ? -2 : 0)))
   albImg.data[i + k] = Math.max(10, Math.min(250, albImg.data[i + k] + pebble * 1.9))
  }
 }
 alleQ.putImageData(alImg, 0, 0); alleB.putImageData(albImg, 0, 0)
 const matAlle = new T.MeshStandardMaterial({ map: mkTex(alleQ, true), bumpMap: mkTex(alleB, false), bumpScale: 0.042, roughness: 0.94, metalness: 0.0, side: T.DoubleSide })

 // --- 3. MERGED TERRAIN-CONFORMING STRIP BUILDER (for ultra-crisp asphalt, Alle tartan, stripes & curbs!) ---
 const aspBuf = { p: [], n: [], uv: [] }
 const alleBuf = { p: [], n: [], uv: [] }
 const strBuf = { p: [], n: [], uv: [] }
 const curbBuf = { p: [], n: [], uv: [] }
 function pushQuad(buf, a, b, c, d, u0, u1, v0, v1, nx = 0, ny = 1, nz = 0){
  buf.p.push(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2], a[0], a[1], a[2], d[0], d[1], d[2], c[0], c[1], c[2])
  for (let k = 0; k < 6; k++) buf.n.push(nx, ny, nz)
  buf.uv.push(u0, v0, u1, v1, u1, v0, u0, v0, u0, v1, u1, v1)
 }
 function inTartanPlaza(x, z, pad = 0){
  return (x > 44 - pad && x < 72 + pad && z > -158 - pad && z < -74 + pad)
   || (x > 45 - pad && x < 63 + pad && z > -48 - pad && z < 22 + pad)
   || (x > 17.5 - pad && x < 45 + pad && z > -10 - pad && z < 8 + pad)
 }
 function inFizikInt(x, z){
  return (x > -57.2 && x < -43.8 && z > -6.8 && z < 41.2)
   || (x > -50.5 && x < -31.5 && z > -30.5 && z < -11.5)
   || (x > -44.5 && x < 0.6 && z > -3.4 && z < 3.4)
   || (x > -10.5 && x < -1.5 && z > 2.8 && z < 9.8)
 }
 function addTerrainStrip(buf, x0, z0, x1, z1, width, yOff, uScale = 0.25, vScale = 0.25, uStart = 0, worldUV = false, skipFn = null){
  const L = Math.hypot(x1 - x0, z1 - z0)
  if (L < 0.15) return uStart
  const segs = Math.max(1, Math.ceil(L / 2.2))
  const tx = (x1 - x0) / L, tz = (z1 - z0) / L
  const rx = -tz * (width * 0.5), rz = tx * (width * 0.5)
  let prev = null, prevU = uStart, prevCx = x0, prevCz = z0
  for (let s = 0; s <= segs; s++){
   const t = s / segs
   const cx = x0 + (x1 - x0) * t, cz = z0 + (z1 - z0) * t
   const lx = cx - rx, lz = cz - rz, rxx = cx + rx, rzz = cz + rz
   const cur = [[lx, level(lx, lz) + yOff, lz], [rxx, level(rxx, rzz) + yOff, rzz]]
   const cu = uStart + t * L * uScale
   if (prev && !(skipFn && skipFn((prevCx + cx) * 0.5, (prevCz + cz) * 0.5))){
    if (worldUV){
     const a = prev[0], b = cur[0], c = cur[1], d = prev[1]
     buf.p.push(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2], a[0], a[1], a[2], d[0], d[1], d[2], c[0], c[1], c[2])
     for (let k = 0; k < 6; k++) buf.n.push(0, 1, 0)
     buf.uv.push(a[0] * uScale, a[2] * vScale, c[0] * uScale, c[2] * vScale, b[0] * uScale, b[2] * vScale, a[0] * uScale, a[2] * vScale, d[0] * uScale, d[2] * vScale, c[0] * uScale, c[2] * vScale)
    } else {
     pushQuad(buf, prev[0], cur[0], cur[1], prev[1], prevU, cu, 0, width * vScale)
    }
   }
   prev = cur; prevU = cu; prevCx = cx; prevCz = cz
  }
  return prevU
 }
 function addCurb(x0, z0, x1, z1, sideOffset, yBase = 0.04, h = 0.12, w = 0.18, skipFn = null){
  const L = Math.hypot(x1 - x0, z1 - z0)
  if (L < 0.35) return
  const segs = Math.max(1, Math.ceil(L / 2.5))
  const tx = (x1 - x0) / L, tz = (z1 - z0) / L
  const nx = -tz, nz = tx
  let prev = null, prevCx = x0, prevCz = z0
  for (let i = 0; i <= segs; i++){
   const t = i / segs
   const cx = x0 + (x1 - x0) * t + nx * sideOffset
   const cz = z0 + (z1 - z0) * t + nz * sideOffset
   const gy = level(cx, cz) + yBase
   const inX = cx - nx * (w * 0.5), inZ = cz - nz * (w * 0.5)
   const outX = cx + nx * (w * 0.5), outZ = cz + nz * (w * 0.5)
   const cur = {
    it: [inX, gy + h, inZ], ot: [outX, gy + h, outZ],
    ib: [inX, gy - 0.06, inZ], ob: [outX, gy - 0.06, outZ]
   }
   if (prev && !(skipFn && skipFn((prevCx + cx) * 0.5, (prevCz + cz) * 0.5))){
    pushQuad(curbBuf, prev.it, cur.it, cur.ot, prev.ot, 0, 1, 0, 1, 0, 1, 0) // top
    pushQuad(curbBuf, prev.ib, cur.ib, cur.it, prev.it, 0, 1, 0, 1, -nx, 0, -nz) // inner face
    pushQuad(curbBuf, prev.ot, cur.ot, cur.ob, prev.ob, 0, 1, 0, 1, nx, 0, nz) // outer face
   }
   prev = cur; prevCx = cx; prevCz = cz
  }
 }
 function flushBuf(buf, mat, cast = false){
  if (buf.p.length === 0) return
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(buf.p, 3))
  g.setAttribute('normal', new T.Float32BufferAttribute(buf.n, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(buf.uv, 2))
  const m = new T.Mesh(g, mat)
  m.castShadow = cast; m.receiveShadow = true
  scene.add(m); return m
 }

 // --- 4. BUILD ALL 39 REAL OSM BUILDINGS WITH ARCHITECTURAL RELIEF & ROOFTOP DETAILS ---
 // MM local grid follows the surveyed long wing. Only the square end bay rises to 39 m.
 function modelMM(poly, baseY, wingH){
  const angle = -Math.atan2(18.7,19.71), c=Math.cos(angle), s=Math.sin(angle)
  const b=local(51.65,265.37,angle)
  const u=-8.6,v=-1.24,W=17.52,D=18.78
  const frame=0xacaea6, ivory=0xdedfd5
  b(u,25.8,v,W,26.4,D,'cast',0xf1ede2)
  b(u,39.06,v,W+.18,.12,D+.18,'paint',0x85847b)
  b(u,39.16,v,W-.65,.11,D-.65,'cap')
  // Continuous vertical ribs, pale spandrels and recessed two-light windows.
  for(let side=0; side<4; side++){
   const a=angle+side*pi/2, span=side%2?D:W, r=(side%2?W:D)/2
   const face=local(51.65+c*u+s*v+Math.sin(a)*r,265.37-s*u+c*v+Math.cos(a)*r,a)
   const bays=side%2?10:9
   for(let i=0;i<=bays;i++){
    const x=span*(i/bays-.5)
    face(x,19.85,.26,.29,38.3,.68,'cast')
    if(i<bays)face(x+span/(2*bays),19.65,.115,.065,35.3,.09,'paint',frame)
   }
   for(let j=0;j<10;j++){
    const y=2.6+j*3.51
    face(0,y,.02,span,1.94,.16,'glass',[0x384852,0x516067,0x405359][(j+side)%3])
    face(0,y+.54,.13,span,.068,.08,'paint',frame)
    face(0,y-.99,.16,span,.09,.33,'paint',0x757971)
    if(j<9)face(0,y+1.75,.06,span,1.48,.26,'paint',ivory)
    if(j%3!==0){
     const x=span*(((j*7+side*3)%bays+.5)/bays-.5)
     face(x,y-.81,.47,.85,.54,.46,'paint',0xcac8bc)
     face(x-.1,y-.81,.71,.49,.38,.04,'paint',0x53585a)
    }
   }
  }
  // The wings share a roof slab but follow the irregular outline at ground level.
  for(let i=0;i<poly.length-1;i++){
   const [x,z]=poly[i], [ex,ez]=poly[i+1], L=Math.hypot(ex-x,ez-z)
   const f=local((x+ex)/2,(z+ez)/2,Math.atan2(z-ez,ex-x))
   if(i<3)continue
   f(0,wingH+.23,0,L+.12,.46,.29,'cast')
   f(0,wingH+.49,0,L+.16,.08,.35,'paint',0x82827a)
   if(L<6)continue
   const n=Math.max(2,Math.round(L/4))
   f(0,4.72,0,L-.56,8.56,.18,'glass',0x34464e)
   f(0,10.94,0,L-.68,1.88,.16,'glass',0x76858a)
   for(let j=0;j<=n;j++){
    const t=L*(j/n-.5)
    f(t,6.45,0,.42,12.9,.89,'cast')
    if(j<n)for(let k=1;k<=2;k++)f(t+k*L/(3*n),4.72,0,.084,8.56,.29,'paint',frame)
   }
   for(const h of [2.6,4.32,6.05,7.78])f(0,h,0,L-.45,.082,.27,'paint',frame)
   f(0,7.25,0,L-.5,.9,.21,'paint',ivory)
  }
  // Upturned concrete entrance canopy, curved in section.
  const section=new T.Shape()
  section.moveTo(0,3.16); section.lineTo(2.6,3.16)
  section.quadraticCurveTo(3.94,3.16,4.38,5.48)
  section.lineTo(4.02,5.48); section.quadraticCurveTo(3.63,3.51,2.58,3.51)
  section.lineTo(0,3.51); section.closePath()
  const shell=new T.ExtrudeGeometry(section,{depth:5.6,bevelEnabled:false,curveSegments:10})
  shell.rotateY(-pi/2);shell.translate(7.1,0,0);shell.rotateY(angle)
  const hood=obj(shell,mats.castSolid,51.65,baseY,265.37)
  hood.name='MM • giriş saçağı'
  for(const x of [1.66,6.94])b(x,1.5,.86,.33,3.4,1.85,'cast')
  for(const x of [3.1,4.3,5.5])b(x,1.28,.26,.095,2.56,.17,'paint',ivory)
  const cv=document.createElement('canvas');cv.width=1024;cv.height=208
  const ctx=cv.getContext('2d');ctx.fillStyle='#cec4ae';ctx.fillRect(0,0,1024,208)
  ctx.fillStyle='#3c3934';ctx.textAlign='center';ctx.font='bold 54px sans-serif'
  ctx.fillText('MÜHENDİSLİK MERKEZ',512,65);ctx.fillText('BİNASI',512,124)
  ctx.font='32px sans-serif';ctx.fillText('ENGINEERING BUILDING',512,178)
  const label=new T.CanvasTexture(cv);label.colorSpace=T.SRGBColorSpace
  const sign=obj(new T.PlaneGeometry(4.8,.98),new T.MeshStandardMaterial({map:label}),
   51.65+4.3*c+4.32*s,baseY+4.95,265.37-4.3*s+4.32*c)
  sign.rotation.set(.255,angle,0,'YXZ')
 }

 const solarItems = []
 const collapsibleMap = new Map()
 const roofEquipMat = new T.MeshStandardMaterial({ color: 0xa6a59a, roughness: 0.72, metalness: 0.18 })
 const roofDarkMat = new T.MeshStandardMaterial({ color: 0x35393d, roughness: 0.65, metalness: 0.42 })

 for (const row of plan){
  const [name, type, road, p, lv = 0] = row
  if (type && name !== 'Fizik Bölümü' && type !== 'roof' && p.length >= 4){
   const isMath = name === 'Matematik Bölümü'
   const P = name.includes('P Binası')
   const close = name === 'Üçlü Amfi' || name.includes('Dekanlığı')
   const isMM = name.includes('Merkez Mühendislik')
   const isCeng = name.includes('Bilgisayar')
   const isLib = name.includes('Kütüphane')
   const isRect = name.includes('Rektörlük')
   const isGreen = type === 'greenhouse' || name.includes('Sera')
   const isCafe = name.includes('Coffee') || name.includes('Sosyal')
   const isYuva = /yuva|anaokul/i.test(name)
   const isSci = name.includes('Kimya') || name.includes('Matematik') || name.includes('Biyolojik') || name.includes('Beşeri') || name.includes('Yüksek Gerilim') || isCeng
   const isKaf = name.includes('Kafeterya')
   const h = P ? 9.2 : isMM ? 39 : isRect ? 19 : isLib ? 13.6 : isGreen ? 5.0 : close ? 12.2
    : lv ? lv * 3.85 : isSci ? 15.8 : isKaf ? 9.8 : name.includes('Amfi') ? 10.6
    : isCafe ? 5.2 : isYuva ? 5.8 : name.includes('Müze') ? 7.4 : 11.4

   // Compute centroid, bounding box & lowest terrain point (so building NEVER floats on slopes!)
   let minY = 1e9, maxY = -1e9, cx = 0, cz = 0, minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9
   const nPts = p.length - 1
   for (let i = 0; i < nPts; i++){
    const [x, z] = p[i]
    const ly = level(x, z)
    if (ly < minY) minY = ly; if (ly > maxY) maxY = ly
    if (x < minX) minX = x; if (x > maxX) maxX = x
    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z
    cx += x; cz += z
   }
   cx /= nPts; cz /= nPts
   const bBase = P ? -1.35 : (minY + maxY) * 0.5
   const depthPad = (bBase - minY) + 5.5

   const shape = new T.Shape(p.slice(0, -1).map(([x, z]) => new T.Vector2(x, -z)))
   // Isolate Matematik Bölümü into its own pivot group so collapsing it in MATH 119 drops the entire 3D building!
   let bParent = scene, bOx = 0, bOz = 0
   if (isMath && bake){
    bake()
    bParent = new T.Group(); bParent.position.set(cx, 0, cz); scene.add(bParent)
    bOx = cx; bOz = cz
   }
   // For P Binası keep only the below-grade foundation skirt so its south bridge doorway into P1 Amfi is truly open!
   const roofH = isMM ? 12.9 : h
   const extDepth = P ? depthPad : (roofH + depthPad)
   const geo = new T.ExtrudeGeometry(shape, { depth: extDepth, bevelEnabled: false })
   geo.rotateX(-pi / 2)
   const bCol = P ? 0xb56347 : isMM ? 0xc2beb2 : isLib ? 0xbcb6aa : isRect ? 0xd0cbc0
    : isYuva ? 0xdccbb2 : isCafe ? 0xc4b096 : isSci ? 0xc0b7a8 : close ? 0xb8ad9c : 0xc0bcb0
   const bMesh = new T.Mesh(geo, isGreen ? mGreenhouse : getWallMat(bCol))
   bMesh.position.set(-bOx, bBase - depthPad, -bOz)
   bMesh.castShadow = !P; bMesh.receiveShadow = true; bParent.add(bMesh)

   // Textured gravel ballast roof membrane (no flat grey plastic!)
   if (!isGreen){
    const topGeo = new T.ShapeGeometry(shape); topGeo.rotateX(-pi / 2)
    const tm = new T.Mesh(topGeo, matRoof)
    tm.position.set(-bOx, bBase + roofH + 0.05, -bOz)
    tm.castShadow = false; tm.receiveShadow = true; bParent.add(tm)
   }

   footprints.push(p)
   markPoly(occMask, p, 1)
   // Protect Yuva ve Anaokulu so it can never be targeted or damaged!
   const apEntry = !isYuva ? { poly: p, yTop: bBase + h + (P ? 0.9 : 0.45), origYTop: bBase + h + (P ? 0.9 : 0.45), minY, name: name || 'Kampüs Binası' } : null
   if (apEntry) airPolys.push(apEntry)

   setBase(bBase)
   if(isMM){ modelMM(p,bBase,roofH); setBase(0); continue }
   // Special landmarks rooftop skylights
   if (name === 'Üçlü Amfi'){
    box(14, h + 0.6, -30, 13.8, 1.2, 13.8, 'cast')
    box(14, h + 1.28, -30, 14.2, 0.18, 14.2, 'paint', iron)
    box(14, h + 1.72, -30, 6.8, 0.72, 6.8, 'glass', 0x527488)
   } else if (P){
    for (const [X, Z] of [[-35, -10], [-35, -20], [-46, -25], [-57, -24]]){
     box(X, h + 0.34, Z, 4.3, 0.68, 4.3, 'cast')
     box(X, h + 0.72, Z, 4.4, 0.18, 4.4, 'glass', 0x5e7d90)
     for (let t = -2; t <= 2; t++) box(X + t, h + 0.86, Z, 0.07, 0.11, 4.4, 'paint', frame)
    }
   } else if (isGreen){
    // Steel ribs & interior lush greenhouse planting beds
    const gw = maxX - minX, gd = maxZ - minZ
    for (let t = 0.15; t <= 0.85; t += 0.23){
     const rx = minX + gw * t
     if (inside(rx, cz, p)) box(rx, h + 0.1, cz, 0.16, 0.25, gd * 0.75, 'paint', 0xd6dcde)
    }
    if (inside(cx, cz, p)) box(cx, 1.1, cz, gw * 0.5, 1.4, gd * 0.5, 'paint', 0x3b662c)
   } else if (!isLib && Math.hypot(cx + 30, cz - 20) < 340){
    // Realistic rooftop equipment for ALL buildings (including U/L-shaped like Kimya, Matematik, Biyoloji!)
    const bw = maxX - minX, bd = maxZ - minZ
    const areaApprox = bw * bd
    const insidePad = (x, z, m = 2.4) => inside(x, z, p) && inside(x + m, z, p) && inside(x - m, z, p) && inside(x, z + m, p) && inside(x, z - m, p)
    let pentDone = false, hvacN = 0, skyN = 0
    const placedPts = []
    const farFrom = (x, z, d) => placedPts.every(([px, pz]) => (x - px) * (x - px) + (z - pz) * (z - pz) > d * d)
    if (areaApprox > 180){
     const stepsG = areaApprox > 2500 ? 9 : 6
     for (let gx = 1; gx < stepsG; gx++) for (let gz = 1; gz < stepsG; gz++){
      const sx = minX + (gx / stepsG) * bw, sz = minZ + (gz / stepsG) * bd
      if (!insidePad(sx, sz, 2.6) || !farFrom(sx, sz, 6.2)) continue
      if (!pentDone && (Math.hypot(sx - cx, sz - cz) < Math.max(bw, bd) * 0.42 || gx === Math.floor(stepsG / 2))){
       const pw = Math.min(7.2, Math.max(3.8, bw * 0.14)), pd = Math.min(6.4, Math.max(3.6, bd * 0.14)), ph = isMM ? 3.8 : 2.5
       if (insidePad(sx, sz, Math.max(pw, pd) * 0.55)){
        box(sx, h + ph * 0.5, sz, pw, ph, pd, 'cast', 0xdcd7cb)
        box(sx, h + ph + 0.12, sz, pw + 0.35, 0.2, pd + 0.35, 'paint', iron)
        box(sx, h + ph * 0.58, sz + pd * 0.5 + 0.05, pw * 0.58, ph * 0.28, 0.12, 'paint', iron)
        placedPts.push([sx, sz]); pentDone = true; continue
       }
      }
      if ((isLib || isKaf || name.includes('Mimarlık')) && skyN < 4 && rand() < 0.45 && insidePad(sx, sz, 3.0)){
       box(sx, h + 0.42, sz, 4.4, 0.7, 4.4, 'cast', 0xe2ddd2)
       box(sx, h + 0.82, sz, 4.1, 0.16, 4.1, 'glass', 0x567e94)
       placedPts.push([sx, sz]); skyN++; continue
      }
      if (hvacN < (isMM || isSci || isLib ? 7 : 3) && rand() < 0.52){
       const hu = new T.Mesh(new T.BoxGeometry(2.6, 1.15, 1.75), roofEquipMat)
       hu.position.set(sx - bOx, bBase + h + 0.62, sz - bOz); hu.castShadow = true; hu.receiveShadow = true; bParent.add(hu)
       for (const fs of [-0.62, 0.62]){
        const fan = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.14, 10), roofDarkMat)
        fan.position.set(sx + fs - bOx, bBase + h + 1.24, sz - bOz); bParent.add(fan)
       }
       placedPts.push([sx, sz]); hvacN++; continue
      }
     }
     // Sleek angled photovoltaic solar panel rows on major flat roofs!
     if (!isMath && (isSci || isLib || isKaf || isMM || isRect) && areaApprox > 450){
      let solN = 0
      for (let sx = minX + 4; sx <= maxX - 4 && solN < 28; sx += 3.1){
       for (let sz = minZ + 4; sz <= maxZ - 4 && solN < 28; sz += 2.6){
        if (insidePad(sx, sz, 2.5) && farFrom(sx, sz, 4.4) && ((Math.floor(sx / 9) + Math.floor(sz / 8)) % 2 === 0)){
         solarItems.push([sx, bBase + h + 0.48, sz]); solN++
        }
       }
      }
     }
    }
   }

   // Detailed Facades along every polygon edge!
   const floors = Math.max(1, Math.min(10, Math.round(h / 3.85)))
   const nearHero = Math.hypot(cx + 35, cz - 20) < 235
   for (let i = 1; i < p.length; i++){
    const [x, z] = p[i - 1], [X, Z] = p[i], L = Math.hypot(X - x, Z - z)
    if (L < 0.8) continue
    const b = local((x + X) / 2, (z + Z) / 2, Math.atan2(z - Z, X - x))
    // Raised parapet wall + crisp dark metal coping on EVERY building edge!
    b(0, h + 0.34, 0, L + 0.28, 0.72, 0.56, 'cast', 0xe2ddd2)
    b(0, h + 0.74, 0, L + 0.38, 0.11, 0.68, 'paint', iron)
    // Corner structural pilaster
    b(-L / 2, h / 2, 0, 0.52, h, 0.62, 'cast', 0xdcd7cb)

    if (P || close){
     if (P){
      // Split south wall around x = -34 so the glazed connector bridge walks right into P1 Büyük Amfi!
      const mxE = (x + X) * 0.5, mzE = (z + Z) * 0.5
      if (mzE > -10 && mxE > -42 && mxE < -28 && L > 4.5){
       const cutL = (L - 3.6) * 0.5
       b(-(1.8 + cutL * 0.5), h / 2, 0, cutL, h - 0.55, 0.24, 'brick')
       b( (1.8 + cutL * 0.5), h / 2, 0, cutL, h - 0.55, 0.24, 'brick')
       b(0, h - 1.5, 0, 3.8, 3.0, 0.24, 'brick')
      } else {
       b(0, h / 2, 0, L, h - 0.55, 0.24, 'brick')
      }
      b(0, h - 1.12, 0, L, 0.98, 0.26, 'glass', 0x3b5458)
      b(0, h - 1.66, 0, L, 0.20, 0.54, 'cast')
      for (let k = 0.6; k < L; k += 1.5) b(k - L / 2, h - 1.12, 0, 0.08, 1.02, 0.30, 'paint', frame)
     } else if (L > 4.2){
      for (let j = 0; j < 3; j++){
       const fy = 2.25 + 4 * j
       b(0, fy - 1.32, 0, L, 0.22, 0.42, 'cast')
       for (let k = 1.3; k < L - 0.6; k += 2.55){
        b(k - L / 2, fy, 0, 1.96, 2.48, 0.30, 'glass', pick([0x2d3f46, 0x384b52, 0x24343b]))
        b(k - L / 2, fy, 0, 0.075, 2.50, 0.34, 'paint', frame)
        b(k - L / 2, fy + 0.42, 0, 1.98, 0.065, 0.33, 'paint', frame)
        b(k - L / 2 - 1.12, 2 + 4 * j, 0, 0.38, 4.0, 0.90, 'cast')
       }
      }
     }
    } else if (isLib && L > 3.2){
     // BESPOKE BEHRUZ & ALTUĞ ÇİNİCİ ODTÜ MERKEZ KÜTÜPHANESİ (1966–1967) FACADE!
     const isWestAlle = Math.abs(x - X) < 1.5 && ((x + X) * 0.5) < 76
     b(0, 1.95, 0, L - 0.5, 3.55, 0.24, 'glass', isWestAlle ? 0x3b4844 : 0x263438)
     for (let k = 0; k <= L; k += 3.2){
      b(k - L / 2, 1.95, 0, 0.52, 3.9, 1.15, 'cast', 0xd6d0c4)
     }
     for (const ty of [4.0, 7.6, 11.2]){
      b(0, ty, 0, L + 0.36, 0.44, 1.08, 'cast', 0xdfd9cc)
      b(0, ty + 0.25, 0, L + 0.42, 0.08, 1.16, 'paint', iron)
     }
     for (const fy of [5.8, 9.4, 12.4]){
      const wh = fy > 11.5 ? 1.85 : 2.95
      b(0, fy, 0, L - 0.55, wh, 0.22, 'glass', pick([0x22333a, 0x2b3e46, 0x30444c]))
      b(0, fy - wh * 0.52, 0, L - 0.5, 0.14, 0.52, 'paint', 0x5d615c)
      for (let k = 1.6; k < L - 0.8; k += 2.4){
       b(k - L / 2, fy, 0, 0.075, wh + 0.04, 0.30, 'paint', frame)
      }
     }
     if (L > 6){
      for (let k = 1.6; k < L - 0.8; k += 2.4){
       b(k - L / 2, 8.8, 0, 0.30, 9.6, 1.28, 'cast', 0xdcd6c9)
      }
     }
     if (L > 10){
      for (let k = 5; k < L - 3; k += 9.6){
       b(k - L / 2, h + 0.18, 0, 0.34, 0.24, 1.85, 'cast', 0xc9c3b6)
      }
     }
     if (((z + Z) * 0.5) > -86 && L > 8 && L < 22){
      b(0, 6.8, 0, 4.4, h - 0.6, 0.28, 'brick')
     }
    } else if (!isGreen && L > 4.5){
     // Authentic terracotta brick end-walls on narrow science wings
     if ((isSci || isKaf) && L < 14.5 && L > 5.5){
      b(0, h / 2, 0, L - 0.8, h - 0.4, 0.20, 'brick')
     } else {
      const stepF = isMM && !nearHero ? 2 : 1
      for (let fl = 0; fl < floors; fl += stepF){
       const fy = 2.15 + fl * (h / floors)
       if (fy > h - 1.0) continue
       const winH = isLib ? 1.85 : isCafe ? 2.8 : 2.05
       b(0, fy, 0, L - 0.65, winH, 0.24, 'glass', pick(isMM || isRect ? [0x243b48, 0x2d4654] : [0x2e4147, 0x3a4d52, 0x25363c]))
       // Projecting horizontal floor slab + sill
       b(0, fy - winH * 0.52, 0, L + 0.14, 0.26, 0.56, 'cast', 0xe2ddd2)
       b(0, fy - winH * 0.52 + 0.15, 0, L - 0.6, 0.08, 0.38, 'paint', iron)
       // Vertical aluminum window mullions (gives real crisp architectural rhythm!)
       if (nearHero && L > 7){
        const mStep = isMM ? 3.2 : 2.8
        for (let k = mStep; k < L - 1.2; k += mStep){
         b(k - L / 2, fy, 0, 0.08, winH + 0.06, 0.30, 'paint', frame)
        }
       }
      }
      // Behruz Çinici projecting concrete vertical brise-soleil fins!
      if (isMM || isRect || isLib || (isSci && nearHero && L > 12)){
       const finStep = isMM ? 4.2 : isRect ? 3.6 : isLib ? 3.8 : 5.6
       for (let k = finStep; k < L - 1.6; k += finStep){
        b(k - L / 2, h / 2, 0, 0.34, h, isMM || isLib ? 0.86 : 0.66, 'cast', 0xdfd9cd)
       }
      }
     }
     // Warm brick spandrel accent panels on long science facades
     if (isSci && L > 18){
      b(-L * 0.34, h / 2, 0, 4.2, h - 0.4, 0.22, 'brick')
      b(L * 0.34, h / 2, 0, 4.2, h - 0.4, 0.22, 'brick')
     }
    }
   }
   if (isMath && bake){
    bake(bParent, cx, cz)
    const rubble = new T.Group(); rubble.position.set(cx, bBase, cz); rubble.visible = false
    const mRub = new T.MeshStandardMaterial({ color: 0x6f6a62, roughness: 0.96 })
    const mRubD = new T.MeshStandardMaterial({ color: 0x3b3834, roughness: 0.96 })
    for (let k = 0; k < 42; k++){
     const rx = (rand() - 0.5) * (maxX - minX) * 0.85, rz = (rand() - 0.5) * (maxZ - minZ) * 0.85
     if (!inside(cx + rx, cz + rz, p)) continue
     const sl = new T.Mesh(new T.BoxGeometry(2.8 + rand() * 5.2, 0.9 + rand() * 2.2, 2.4 + rand() * 4.8), k % 3 === 0 ? mRubD : mRub)
     sl.position.set(rx, 0.4 + rand() * 1.4, rz)
     sl.rotation.set((rand() - 0.5) * 0.7, rand() * pi, (rand() - 0.5) * 0.7)
     sl.receiveShadow = true; rubble.add(sl)
    }
    scene.add(rubble)
    collapsibleMap.set(name, { grp: bParent, rubble, ap: apEntry, h, state: 'idle', t: 0, cx, cz })
   }
  }
 }
 setBase(0)

 // Instance solar panel arrays
 if (solarItems.length){
  const sm = new T.InstancedMesh(new T.BoxGeometry(2.2, 0.08, 1.3), matSolar, solarItems.length)
  const dm = new T.Object3D()
  solarItems.forEach(([x, y, z], i) => {
   dm.position.set(x, y, z); dm.rotation.set(0.46, 0, 0); dm.updateMatrix(); sm.setMatrixAt(i, dm.matrix)
  })
  sm.castShadow = true; sm.receiveShadow = true; scene.add(sm)
 }

 // Bespoke ODTÜ Kütüphane Monumental Entrance Portico, Signage & North-Light Sawtooth Roof Skylights!
 {
  const libY = level(70, -126)
  const can = new T.Mesh(new T.BoxGeometry(12.2, 0.68, 20.5), mats.castSolid)
  can.position.set(66.1, libY + 4.35, -127.0); can.castShadow = true; can.receiveShadow = true; scene.add(can)
  const canTrim = new T.Mesh(new T.BoxGeometry(12.4, 0.14, 20.7), mAnthracite)
  canTrim.position.set(66.1, libY + 4.74, -127.0); scene.add(canTrim)
  const canRoof = new T.Mesh(new T.BoxGeometry(11.6, 0.08, 19.9), matRoof)
  canRoof.position.set(66.1, libY + 4.82, -127.0); canRoof.receiveShadow = true; scene.add(canRoof)
  for (const cz of [-136.0, -130.0, -124.0, -118.0]){
   const col = new T.Mesh(new T.CylinderGeometry(0.38, 0.42, 4.35, 14), mats.castSolid)
   col.position.set(60.8, libY + 2.18, cz); col.castShadow = true; scene.add(col)
  }
  for (const cz of [-133, -127, -121]){
   const gl = new T.Mesh(new T.BoxGeometry(8.5, 0.06, 0.32), new T.MeshBasicMaterial({ color: 0xffecc2 }))
   gl.position.set(66.2, libY + 3.98, cz); scene.add(gl)
  }
  const lq = mkCtx(1024, 192)
  lq.fillStyle = '#1e2226'; lq.fillRect(0, 0, 1024, 192)
  lq.fillStyle = '#c81e26'; lq.fillRect(0, 0, 16, 192); lq.fillRect(1008, 0, 16, 192)
  lq.fillStyle = '#f2eee6'; lq.font = '800 68px -apple-system,Arial'; lq.textAlign = 'center'
  lq.fillText('KÜTÜPHANE  ·  LIBRARY', 512, 98)
  lq.fillStyle = '#ffd670'; lq.font = '700 32px ui-monospace,monospace'
  lq.fillText('ODTÜ  ·  24 / 7  AÇIK  ·  A & B BLOK', 512, 152)
  const lSign = new T.Mesh(new T.BoxGeometry(0.16, 1.65, 10.6), new T.MeshStandardMaterial({ map: mkTex(lq), roughness: 0.36, metalness: 0.35 }))
  lSign.position.set(59.95, libY + 5.65, -127.0); scene.add(lSign)
  for (let st = 0; st < 4; st++){
   const sm = new T.Mesh(new T.BoxGeometry(0.55, 0.16 * (st + 1), 19.6), mats.castSolid)
   sm.position.set(58.4 + st * 0.52, libY + 0.08 * (st + 1) - 0.15, -127.0); sm.receiveShadow = true; scene.add(sm)
  }
  const lRoofY = level(79.9, -97.6) + 13.65
  const skyGlass = new T.MeshStandardMaterial({ color: 0x5c8498, roughness: 0.12, metalness: 0.4, envMapIntensity: 1.6 })
  for (let sz = -168; sz <= -108; sz += 14){
   const baseM = new T.Mesh(new T.BoxGeometry(14.5, 1.35, 5.2), mats.castSolid)
   baseM.position.set(86.2, lRoofY + 0.68, sz); baseM.castShadow = true; scene.add(baseM)
   const glassM = new T.Mesh(new T.BoxGeometry(13.8, 1.1, 0.18), skyGlass)
   glassM.position.set(86.2, lRoofY + 1.12, sz - 2.62); glassM.rotation.x = -0.25; scene.add(glassM)
   const hood = new T.Mesh(new T.BoxGeometry(15.0, 0.22, 5.8), mats.castSolid)
   hood.position.set(86.2, lRoofY + 1.52, sz); hood.rotation.x = 0.22; hood.castShadow = true; scene.add(hood)
  }
  const pyr = new T.Mesh(new T.ConeGeometry(7.2, 2.8, 4), skyGlass)
  pyr.position.set(81.0, lRoofY + 1.4, -63.0); pyr.rotation.y = pi / 4; pyr.castShadow = true; scene.add(pyr)
  const cy = level(64.8, -91.3)
  const cpQ = mkCtx(256, 64); cpQ.fillStyle = '#19324a'; cpQ.fillRect(0, 0, 256, 64)
  cpQ.fillStyle = '#ffe07a'; cpQ.font = '800 24px Arial'; cpQ.textAlign = 'center'; cpQ.fillText('CAMPUS COPYSHOP', 128, 42, 236)
  const cpS = new T.Mesh(new T.PlaneGeometry(2.5, 0.68), new T.MeshStandardMaterial({ map: mkTex(cpQ), roughness: 0.4 }))
  cpS.position.set(63.45, cy + 3.52, -91.4); cpS.rotation.y = -pi / 2; scene.add(cpS)
 }

 // --- 5. BUILD ROADS, ALLE, CURBSTONES, CENTERLINES & 60 REAL STAIRCASES ---
 const lampCoords = []
 const lampSet = new Set()
 const allePlanters = []
 function tryAddLamp(x, z, grid = 14){
  if (Math.hypot(x + 20, z - 10) > 265) return
  if (isClear(x, z, 0.35) === 1) return
  // Keep Kütüphane entrance canopy overhang & Fizik-Alle pergola clear of lamp poles!
  if (x > 55 && x < 74 && z > -140 && z < -114) return
  if (x > 18 && x < 44 && z > -4.8 && z < 2.8) return
  const key = Math.round(x / grid) + ',' + Math.round(z / grid)
  if (lampSet.has(key)) return
  lampSet.add(key); lampCoords.push([x, z])
 }

 for (const row of plan){
  const [name, , road, p] = row
  if (!road || p.length < 2) continue
  // The shortcut across Fizik Çimleri is worn turf, not a raised concrete sidewalk.
  if(road==='footway' && p.some(([x,z])=>x===74.14 && z===6.74))continue
  const isAsph = ['secondary', 'tertiary', 'primary', 'residential', 'unclassified', 'service'].includes(road)
  const isMajor = ['secondary', 'tertiary', 'primary', 'residential'].includes(road)
  const isSteps = road === 'steps'
  const isAlle = name === 'Alle'
  const isPed = road === 'pedestrian'
  const rw = road === 'secondary' || road === 'primary' ? 8.2
   : road === 'tertiary' || road === 'residential' || road === 'unclassified' ? 6.6
   : road === 'service' ? 4.4
   : isAlle && isSteps ? 10.2
   : isAlle ? 9.6
   : isPed ? 5.8
   : isSteps ? 2.6 : 2.35

  let uAcc = 0, distSinceLamp = 0
  for (let j = 1; j < p.length; j++){
   const [x0, z0] = p[j - 1], [x1, z1] = p[j]
   const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2
   const L = Math.hypot(x1 - x0, z1 - z0)
   if (L < 0.25) continue
   // Never lay roads/walkways inside Fizik's walkable 5-story interior, P1 Amfi, or Kantin!
   if (inFizikInt(mx, mz) && inFizikInt(x0, z0) && inFizikInt(x1, z1)) continue
   const distC = Math.hypot(mx + 30, mz - 20)
   if (distC > 340) continue

   // Mark occupancy mask so trees/grass NEVER grow on any road or walkway!
   markSeg(occMask, x0, z0, x1, z1, rw * 0.5 + 0.55, 2)

   if (isAsph){
    uAcc = addTerrainStrip(aspBuf, x0, z0, x1, z1, rw, 0.052, 0.20, 0.20, uAcc)
    // Raised granite curbstones along both edges of asphalt roads!
    if (distC < 260){
     addCurb(x0, z0, x1, z1, -(rw * 0.5 + 0.08), 0.032, 0.13, 0.19)
     addCurb(x0, z0, x1, z1,  (rw * 0.5 + 0.08), 0.032, 0.13, 0.19)
    }
    // Crisp dashed white centerline on major & residential campus roads
    if (isMajor){
     const tx = (x1 - x0) / L, tz = (z1 - z0) / L
     for (let d = 1.0; d < L - 1.5; d += 6.2){
      const dEnd = Math.min(L - 0.5, d + 2.8)
      addTerrainStrip(strBuf, x0 + tx * d, z0 + tz * d, x0 + tx * dEnd, z0 + tz * dEnd, 0.15, 0.076)
     }
    }
   } else if (isSteps && distC < 240){
    // Real stepped concrete staircase following SRTM elevation!
    const y0 = level(x0, z0), y1 = level(x1, z1)
    const stepsN = Math.max(3, Math.min(28, Math.round(L / 0.34)))
    const ang = Math.atan2(z0 - z1, x1 - x0)
    const run = L / stepsN
    for (let st = 0; st < stepsN; st++){
     const t = (st + 0.5) / stepsN
     const sx = x0 + (x1 - x0) * t, sz = z0 + (z1 - z0) * t
     const sy = y0 + (y1 - y0) * t
     box(sx, sy + 0.06, sz, run + 0.06, 0.16, rw, 'cast', st % 2 ? 0xdad5ca : 0xd0cbc0, ang)
    }
    // Monumental Alle side cheek-walls with wide concrete caps
    const skipStepCurb = (x, z) => inTartanPlaza(x, z, -0.3) || inFizikInt(x, z)
    addCurb(x0, z0, x1, z1, -(rw * 0.5 + 0.14), 0.04, isAlle ? 0.38 : 0.22, isAlle ? 0.34 : 0.18, skipStepCurb)
    addCurb(x0, z0, x1, z1,  (rw * 0.5 + 0.14), 0.04, isAlle ? 0.38 : 0.22, isAlle ? 0.34 : 0.18, skipStepCurb)
   } else if (isAlle || isPed){
    // Iconic Behruz Çinici ODTÜ Alle tartan wash-beton & pale concrete ribbon boulevard!
    // World-space UVs align seamlessly with the broad tartan plazas; skip sub-quads & curbs inside plazas!
    const skipP = (x, z) => inTartanPlaza(x, z, 0.35) || inFizikInt(x, z)
    addTerrainStrip(alleBuf, x0, z0, x1, z1, rw, 0.068, 0.28, 0.28, 0, true, skipP)
    addCurb(x0, z0, x1, z1, -(rw * 0.5 + 0.12), 0.03, 0.14, 0.24, (x, z) => inTartanPlaza(x, z, 0.5) || inFizikInt(x, z))
    addCurb(x0, z0, x1, z1,  (rw * 0.5 + 0.12), 0.03, 0.14, 0.24, (x, z) => inTartanPlaza(x, z, 0.5) || inFizikInt(x, z))
    distSinceLamp += L
    if (distSinceLamp > 15 && distC < 250){
     distSinceLamp = 0
     const tx = (x1 - x0) / L, tz = (z1 - z0) / L
     tryAddLamp(mx - tz * (rw * 0.5 + 0.85), mz + tx * (rw * 0.5 + 0.85), 11)
     tryAddLamp(mx + tz * (rw * 0.5 + 0.85), mz - tx * (rw * 0.5 + 0.85), 11)
    }
   } else {
    // Subdivide narrow OSM footways so no sliver pokes across tartan Alle plazas or Fizik's walkable interior!
    const ns = Math.max(1, Math.ceil(L / 2.8))
    const ang = Math.atan2(z0 - z1, x1 - x0)
    const skipF = (x, z) => inTartanPlaza(x, z, 0.55) || inFizikInt(x, z)
    for (let si = 0; si < ns; si++){
     const ax = x0 + (x1 - x0) * (si / ns), az = z0 + (z1 - z0) * (si / ns)
     const bx = x0 + (x1 - x0) * ((si + 1) / ns), bz = z0 + (z1 - z0) * ((si + 1) / ns)
     const smx = (ax + bx) * 0.5, smz = (az + bz) * 0.5
     if (skipF(smx, smz)) continue
     box(smx, 0.015 + (j % 3) * 0.004, smz, L / ns + 0.18, 0.09, rw, 'path', 0xdcd7cc, ang)
     if (distC < 155){
      addCurb(ax, az, bx, bz, -(rw * 0.5 + 0.07), 0.015, 0.085, 0.14, skipF)
      addCurb(ax, az, bx, bz,  (rw * 0.5 + 0.07), 0.015, 0.085, 0.14, skipF)
     }
    }
    distSinceLamp += L
    if (distSinceLamp > 24 && distC < 175){
     distSinceLamp = 0
     const tx = (x1 - x0) / L, tz = (z1 - z0) / L
     tryAddLamp(mx - tz * (rw * 0.5 + 0.65), mz + tx * (rw * 0.5 + 0.65))
    }
   }
  }
 }

 // Also add crisp curbs on the hardcoded Fizik courtyard walkways (skipping interior spine & corridor!)
 for (const [x0, z0, x1, z1, w] of [
  [-80, -18, -80, 70, 2.7], [-21, -18, -21, 70, 2.7],
  [-80, 32, -20, 32, 2.45], [-80, 58, -20, 58, 2.45], [-80, -4, -20, -4, 2.45]
 ]){
  addCurb(x0, z0, x1, z1, -(w * 0.5 + 0.07), 0.015, 0.09, 0.14, inFizikInt)
  addCurb(x0, z0, x1, z1,  (w * 0.5 + 0.07), 0.015, 0.09, 0.14, inFizikInt)
 }

 // --- 6. BUILD 21 REAL OSM PARKING LOTS (Subdivided terrain-conforming asphalt -> ZERO grass poking through!) ---
 for (const poly of (osmDetails.parkings || [])){
  if (poly.length < 4) continue
  let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9
  for (const [x, z] of poly){ if (x < minX) minX = x; if (x > maxX) maxX = x; if (z < minZ) minZ = z; if (z > maxZ) maxZ = z }
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2
  if (Math.hypot(cx + 30, cz - 20) > 325) continue
  markPoly(occMask, poly, 2)
  // Fine 1.6m terrain-conforming asphalt grid + smooth edge-aligned inward border strip (ZERO sawtooth & ZERO grass poking through!)
  const stepP = 1.6
  for (let gx = minX; gx < maxX; gx += stepP){
   for (let gz = minZ; gz < maxZ; gz += stepP){
    const mx = gx + stepP * 0.5, mz = gz + stepP * 0.5
    if (!inside(mx, mz, poly)) continue
    const x1 = gx + stepP + 0.08, z1 = gz + stepP + 0.08
    const p00 = [gx, level(gx, gz) + 0.048, gz]
    const p10 = [x1, level(x1, gz) + 0.048, gz]
    const p11 = [x1, level(x1, z1) + 0.048, z1]
    const p01 = [gx, level(gx, z1) + 0.048, z1]
    pushQuad(aspBuf, p00, p10, p11, p01, gx * 0.18, x1 * 0.18, gz * 0.18, z1 * 0.18)
   }
  }
  // Crisp border curb, inward edge-flush asphalt skirt & painted white parking stall stripes
  for (let i = 1; i < poly.length; i++){
   const [x0, z0] = poly[i - 1], [x1, z1] = poly[i], L = Math.hypot(x1 - x0, z1 - z0)
   addCurb(x0, z0, x1, z1, 0, 0.04, 0.12, 0.18)
   if (L > 1.0){
    const tx = (x1 - x0) / L, tz = (z1 - z0) / L
    const nx = -tz, nz = tx
    const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2
    const sign = inside(mx + nx * 1.4, mz + nz * 1.4, poly) ? 1 : inside(mx - nx * 1.4, mz - nz * 1.4, poly) ? -1 : 0
    if (sign !== 0){
     addTerrainStrip(aspBuf, x0 + nx * sign * 0.95, z0 + nz * sign * 0.95, x1 + nx * sign * 0.95, z1 + nz * sign * 0.95, 2.0, 0.049, 0.18, 0.18)
     if (L > 10){
      for (let d = 2.6; d < L - 2.0; d += 2.7){
       const sx = x0 + tx * d, sz = z0 + tz * d
       addTerrainStrip(strBuf, sx, sz, sx + nx * sign * 4.4, sz + nz * sign * 4.4, 0.12, 0.078)
      }
     }
    }
   }
  }
 }

 // --- 7. RETAINING WALLS & REFLECTIVE POND ---
 for (const wall of (osmDetails.walls || [])){
  for (let i = 1; i < wall.length; i++){
   const [x0, z0] = wall[i - 1], [x1, z1] = wall[i], L = Math.hypot(x1 - x0, z1 - z0)
   if (L < 0.8) continue
   const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, ang = Math.atan2(z0 - z1, x1 - x0)
   const wm = new T.Mesh(new T.BoxGeometry(L, 1.35, 0.45), matStone)
   wm.position.set(mx, level(mx, mz) + 0.62, mz); wm.rotation.y = ang; wm.castShadow = true; wm.receiveShadow = true; scene.add(wm)
   const cap = new T.Mesh(new T.BoxGeometry(L + 0.08, 0.12, 0.56), mCurb)
   cap.position.set(mx, level(mx, mz) + 1.34, mz); cap.rotation.y = ang; cap.castShadow = true; scene.add(cap)
   markSeg(occMask, x0, z0, x1, z1, 0.8, 2)
  }
 }

 for (const wp of (osmDetails.water || [])){
  if (wp.length < 4) continue
  markPoly(occMask, wp, 3)
  let avgY = 0; for (const [x, z] of wp) avgY += level(x, z); avgY /= wp.length
  const shape = new T.Shape(wp.slice(0, -1).map(([x, z]) => new T.Vector2(x, -z)))
  const wg = new T.ShapeGeometry(shape, 4); wg.rotateX(-pi / 2)
  const wm = new T.Mesh(wg, matWater); wm.position.y = avgY + 0.14; wm.receiveShadow = true; scene.add(wm)
  for (let i = 1; i < wp.length; i++) addCurb(wp[i - 1][0], wp[i - 1][1], wp[i][0], wp[i][1], 0, 0.02, 0.34, 0.38)
 }

 // --- 5b. BROAD CEREMONIAL ALLE PLAZAS, PLANTER BEDS, SITTING WALLS & KEMAL KURDAŞ ANITI ---
 const isPlazaSeam = (x, z) => (Math.abs(x - 45) < 0.35 && z > -9.6 && z < 7.6)
  || (x > 46.8 && x < 57.6 && (Math.abs(z + 48) < 0.35 || Math.abs(z - 22) < 0.35 || Math.abs(z + 74) < 0.35 || Math.abs(z + 158) < 0.35))
 function addTartanPlaza(x0, z0, x1, z1, yOff = 0.070){
  const st = 1.8
  for (let gx = x0; gx < x1; gx += st) for (let gz = z0; gz < z1; gz += st){
   const nx = Math.min(x1, gx + st), nz = Math.min(z1, gz + st)
   const mx = (gx + nx) * 0.5, mz = (gz + nz) * 0.5
   if (isClear(mx, mz, 0.2) === 1) continue
   pushQuad(alleBuf,
    [gx, level(gx, gz) + yOff, gz], [nx, level(nx, gz) + yOff, gz],
    [nx, level(nx, nz) + yOff, nz], [gx, level(gx, nz) + yOff, nz],
    gx * 0.28, nx * 0.28, gz * 0.28, nz * 0.28)
  }
  markRect(occMask, x0, z0, x1, z1, 2)
  addCurb(x0, z0, x1, z0, 0, 0.04, 0.12, 0.20, isPlazaSeam); addCurb(x1, z0, x1, z1, 0, 0.04, 0.12, 0.20, isPlazaSeam)
  addCurb(x1, z1, x0, z1, 0, 0.04, 0.12, 0.20, isPlazaSeam); addCurb(x0, z1, x0, z0, 0, 0.04, 0.12, 0.20, isPlazaSeam)
 }
 addTartanPlaza(44, -158, 72, -74, 0.070)  // ODTÜ Kütüphane Forecourt Plaza
 addTartanPlaza(45, -48, 63, 22, 0.070)    // Fizik Çimleri West Alle Terrace
 addTartanPlaza(17.5, -10, 45, 8, 0.070)   // Fizik Entrance → Alle Forecourt

 const soilMat = new T.MeshStandardMaterial({ color: 0x3f3124, roughness: 0.96 })
 for (const [px, pz, pw, pd] of [
  [54.5, -148, 2.2, 4.8], [54.5, -110, 2.2, 4.8], [54.5, -88, 2.2, 4.4],
  [45.8, -138, 2.0, 4.2], [45.8, -116, 2.0, 4.2], [45.8, -96, 2.0, 4.2],
  [58.5, -36, 2.2, 4.6], [58.5, -18, 2.2, 4.6], [58.5, 10, 2.2, 4.6],
  [45.2, -32, 2.0, 4.2], [45.2, 12, 2.0, 4.2], [32.0, -7.8, 4.6, 2.0], [32.0, 6.2, 4.6, 2.0]
 ]){
  const gy = level(px, pz)
  const boxM = new T.Mesh(new T.BoxGeometry(pw, 0.62, pd), mats.castSolid)
  boxM.position.set(px, gy + 0.31, pz); boxM.castShadow = true; boxM.receiveShadow = true; scene.add(boxM)
  const cap = new T.Mesh(new T.BoxGeometry(pw + 0.14, 0.08, pd + 0.14), mCurb)
  cap.position.set(px, gy + 0.65, pz); cap.castShadow = true; scene.add(cap)
  const sl = new T.Mesh(new T.BoxGeometry(pw - 0.28, 0.06, pd - 0.28), soilMat)
  sl.position.set(px, gy + 0.62, pz); scene.add(sl)
  allePlanters.push([px, gy + 0.64, pz, Math.min(pw, pd) * 0.42])
  const bx = pw < pd ? px - pw * 0.5 - 0.55 : px
  const bz = pw < pd ? pz : pz - pd * 0.5 - 0.55
  setBase(gy); bench(bx, bz, pw < pd ? pi / 2 : 0); setBase(0)
 }
 // Clean Behruz Çinici concrete pergola canopy linking Fizik Entrance Forecourt to Alle (x: 20..42, z: -1)
 {
  const py = level(31, -1)
  const beamL = new T.Mesh(new T.BoxGeometry(22, 0.34, 0.42), mats.castSolid); beamL.position.set(31, py + 3.85, -3.1); beamL.castShadow = true; scene.add(beamL)
  const beamR = beamL.clone(); beamR.position.z = 1.1; scene.add(beamR)
  for (let lx = 20.5; lx <= 41.5; lx += 0.95){
   const rib = new T.Mesh(new T.BoxGeometry(0.16, 0.24, 4.8), mats.castSolid)
   rib.position.set(lx, py + 4.10, -1.0); rib.castShadow = true; scene.add(rib)
  }
  for (const cx of [21, 28, 35, 41]) for (const cz of [-3.0, 1.0]){
   const col = new T.Mesh(new T.BoxGeometry(0.36, 3.85, 0.36), mats.castSolid)
   col.position.set(cx, py + 1.92, cz); col.castShadow = true; scene.add(col)
  }
 }
 // Kemal Kurdaş Anıtı (exact OSM (58.3, 32.0) angled concrete memorial wall!)
 {
  const ky = level(58.3, 32.0)
  const kw = new T.Mesh(new T.BoxGeometry(7.6, 2.2, 0.72), mats.castSolid)
  kw.position.set(58.3, ky + 1.1, 32.0); kw.rotation.y = -0.17; kw.castShadow = true; scene.add(kw)
  const kq = mkCtx(512, 128); kq.fillStyle = '#25292c'; kq.fillRect(0, 0, 512, 128)
  kq.fillStyle = '#f2e8cc'; kq.font = '800 32px Georgia,serif'; kq.textAlign = 'center'; kq.fillText('KEMAL KURDAŞ', 256, 56)
  kq.font = '600 20px Arial'; kq.fillStyle = '#d4b468'; kq.fillText('1920 – 2011  ·  ODTÜ Rektörü', 256, 94)
  const kp = new T.Mesh(new T.PlaneGeometry(3.8, 0.95), new T.MeshStandardMaterial({ map: mkTex(kq), roughness: 0.4 }))
  kp.position.set(58.2, ky + 1.15, 31.6); kp.rotation.y = pi - 0.17; scene.add(kp)
 }

 flushBuf(aspBuf, matAsphalt, false)
 flushBuf(alleBuf, matAlle, false)
 flushBuf(strBuf, mStripe, false)
 flushBuf(curbBuf, mCurb, true)

 // --- 8. REAL OSM STREET FURNITURE (69 nodes: bus stops, benches, bike racks, bins, picnic tables, fountain, clock!) ---
 function addBusShelter(x, z, label){
  if (isClear(x, z, 0.5) === 1) return
  const gy = level(x, z), g = new T.Group(); g.position.set(x, gy, z)
  const roof = new T.Mesh(new T.BoxGeometry(3.8, 0.12, 1.55), mAnthracite); roof.position.set(0, 2.38, 0); roof.castShadow = true; g.add(roof)
  for (const sx of [-1.75, 1.75]){
   const post = new T.Mesh(new T.BoxGeometry(0.10, 2.38, 0.10), mAnthracite); post.position.set(sx, 1.19, -0.62); post.castShadow = true; g.add(post)
   const sideG = new T.Mesh(new T.BoxGeometry(0.05, 1.85, 1.25), mShelterGlass); sideG.position.set(sx, 1.22, 0); g.add(sideG)
  }
  const backG = new T.Mesh(new T.BoxGeometry(3.4, 1.85, 0.05), mShelterGlass); backG.position.set(0, 1.22, -0.62); g.add(backG)
  const seat = new T.Mesh(new T.BoxGeometry(2.6, 0.08, 0.42), mOak); seat.position.set(0, 0.48, -0.26); seat.castShadow = true; g.add(seat)
  // Iconic red-white ODTÜ Ring stop totem
  const pole = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 2.85, 8), mSteel); pole.position.set(2.25, 1.42, 0.35); g.add(pole)
  const badge = new T.Mesh(new T.BoxGeometry(0.55, 0.68, 0.06), mRed); badge.position.set(2.25, 2.48, 0.35); g.add(badge)
  scene.add(g)
 }

 function addPicnicTable(x, z){
  if (isClear(x, z, 0.6) === 1) return
  const gy = level(x, z), g = new T.Group(); g.position.set(x, gy, z); g.rotation.y = rand() * pi
  const top = new T.Mesh(new T.BoxGeometry(1.9, 0.07, 0.85), mOak); top.position.y = 0.74; top.castShadow = true; top.receiveShadow = true; g.add(top)
  for (const sz of [-0.68, 0.68]){
   const s = new T.Mesh(new T.BoxGeometry(1.9, 0.06, 0.28), mOak); s.position.set(0, 0.44, sz); s.castShadow = true; g.add(s)
  }
  for (const sx of [-0.68, 0.68]) for (const a of [-0.45, 0.45]){
   const leg = new T.Mesh(new T.BoxGeometry(0.08, 0.88, 0.08), mAnthracite); leg.position.set(sx, 0.36, 0); leg.rotation.x = a; g.add(leg)
  }
  scene.add(g)
 }

 const osmTrees = []
 for (const [kind, x, z, label] of (osmDetails.nodes || [])){
  if (Math.hypot(x + 30, z - 20) > 290) continue
  if (kind === 'tree'){ osmTrees.push([kind, x, z, label]); continue }
  if (isClear(x, z, 0.4) === 1) continue
  const gy = level(x, z)
  if (kind === 'bus_stop' || kind === 'shelter') addBusShelter(x, z, label)
  else if (kind === 'bench'){ setBase(gy); bench(x, z, rand() * tau); setBase(0) }
  else if (kind === 'picnic_table') addPicnicTable(x, z)
  else if (kind === 'waste_basket'){
   const bin = new T.Mesh(new T.BoxGeometry(0.42, 0.98, 0.42), mSteel); bin.position.set(x, gy + 0.49, z); bin.castShadow = true; scene.add(bin)
   const lid = new T.Mesh(new T.BoxGeometry(0.45, 0.08, 0.45), mAnthracite); lid.position.set(x, gy + 1.0, z); scene.add(lid)
  } else if (kind === 'bicycle_parking'){
   for (let k = -1; k <= 1; k++){
    const hoop = new T.Mesh(new T.TorusGeometry(0.36, 0.028, 6, 12, pi), mSteel); hoop.position.set(x + k * 0.72, gy + 0.02, z); hoop.rotation.y = pi / 2; scene.add(hoop)
   }
  } else if (kind === 'fountain'){
   const basin = new T.Mesh(new T.CylinderGeometry(1.8, 1.5, 0.55, 16), mCurb); basin.position.set(x, gy + 0.28, z); basin.castShadow = true; scene.add(basin)
   const w = new T.Mesh(new T.CylinderGeometry(1.58, 1.58, 0.08, 16), matWater); w.position.set(x, gy + 0.48, z); scene.add(w)
   const jet = new T.Mesh(new T.CylinderGeometry(0.18, 0.26, 1.25, 10), mCurb); jet.position.set(x, gy + 0.9, z); scene.add(jet)
  } else if (kind === 'clock'){
   const tw = new T.Mesh(new T.BoxGeometry(0.68, 4.4, 0.68), mAnthracite); tw.position.set(x, gy + 2.2, z); tw.castShadow = true; scene.add(tw)
   const baseC = new T.Mesh(new T.BoxGeometry(1.15, 0.24, 1.15), mCurb); baseC.position.set(x, gy + 0.12, z); scene.add(baseC)
   const bezel = new T.Mesh(new T.CylinderGeometry(0.56, 0.56, 0.78, 24), mAnthracite); bezel.position.set(x, gy + 4.15, z); bezel.rotation.x = pi / 2; scene.add(bezel)
   const cq = mkCtx(256); cq.fillStyle = '#efe9dc'; cq.beginPath(); cq.arc(128, 128, 122, 0, tau); cq.fill()
   cq.strokeStyle = '#1d2124'; cq.lineWidth = 10; cq.stroke()
   for (let h = 0; h < 12; h++){
    const a = h * tau / 12 - pi / 2, r0 = h % 3 === 0 ? 78 : 94
    cq.lineWidth = h % 3 === 0 ? 11 : 5; cq.beginPath()
    cq.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); cq.lineTo(128 + Math.cos(a) * 112, 128 + Math.sin(a) * 112); cq.stroke()
   }
   cq.lineCap = 'round'; cq.lineWidth = 14; cq.beginPath(); cq.moveTo(128, 128); cq.lineTo(128 - 48, 128 - 34); cq.stroke()
   cq.lineWidth = 9; cq.beginPath(); cq.moveTo(128, 128); cq.lineTo(128 + 42, 128 - 68); cq.stroke()
   cq.fillStyle = '#c8372d'; cq.beginPath(); cq.arc(128, 128, 9, 0, tau); cq.fill()
   const cMat = new T.MeshStandardMaterial({ map: mkTex(cq, true), roughness: 0.35 })
   for (const sz of [-0.40, 0.40]){
    const cf = new T.Mesh(new T.CircleGeometry(0.49, 24), cMat)
    cf.position.set(x, gy + 4.15, z + sz); if (sz < 0) cf.rotation.y = pi; scene.add(cf)
   }
  } else if (kind === 'bust'){
   const g = new T.Group(); g.position.set(x, gy, z)
   const ped = new T.Mesh(new T.CylinderGeometry(0.32, 0.42, 1.38, 8), mats.castSolid); ped.position.y = 0.69; ped.castShadow = true; g.add(ped)
   const cap = new T.Mesh(new T.BoxGeometry(0.68, 0.08, 0.68), mCurb); cap.position.y = 1.40; g.add(cap)
   const mBrz = new T.MeshStandardMaterial({ color: 0x3b352c, roughness: 0.36, metalness: 0.68 })
   const sh = new T.Mesh(new T.BoxGeometry(0.46, 0.28, 0.24), mBrz); sh.position.y = 1.58; sh.castShadow = true; g.add(sh)
   const hd = new T.Mesh(new T.SphereGeometry(0.145, 12, 10), mBrz); hd.position.y = 1.84; hd.scale.set(0.88, 1.12, 0.96); hd.castShadow = true; g.add(hd)
   if (label){
    const bq = mkCtx(256, 64); bq.fillStyle = '#bfa04e'; bq.fillRect(0, 0, 256, 64)
    bq.fillStyle = '#1b1508'; bq.font = '800 18px Georgia,serif'; bq.textAlign = 'center'; bq.fillText(label.toUpperCase(), 128, 40, 236)
    const bp = new T.Mesh(new T.PlaneGeometry(0.50, 0.14), new T.MeshStandardMaterial({ map: mkTex(bq), roughness: 0.3, metalness: 0.72 }))
    bp.position.set(0, 1.16, 0.35); g.add(bp)
   }
   scene.add(g)
  } else if (kind === 'artwork' || kind === 'monument' || kind === 'memorial'){
   const ped = new T.Mesh(new T.BoxGeometry(1.4, 0.85, 1.4), mats.castSolid); ped.position.set(x, gy + 0.42, z); ped.castShadow = true; scene.add(ped)
   const sc = new T.Mesh(new T.OctahedronGeometry(0.62, 0), new T.MeshStandardMaterial({ color: 0x6b5744, roughness: 0.42, metalness: 0.55 })); sc.position.set(x, gy + 1.48, z); sc.castShadow = true; scene.add(sc)
  }
 }
 setBase(0)

 // --- 9. INSTANCED ODTÜ MERIDIAN-CAGED GLOBE LAMPS (slide12_0.jpg) ---
 // Always include the classic courtyard/Fizik lamps
 for (const x of [-80, -21]) for (const z of [13, 39, 61, -13]) tryAddLamp(x + 1.72, z)
 for (const [lx, lz] of [[19.5, 4.8], [19.5, -5.2], [8.5, -6.5], [-4, -12], [-44, 66], [-58, 66], [-45, -39]]) tryAddLamp(lx, lz)
 const lampGlowMat = new T.MeshBasicMaterial({ color: 0xfff0c8 })
 if (lampCoords.length){
  const nL = lampCoords.length
  const poles = new T.InstancedMesh(new T.CylinderGeometry(0.048, 0.068, 3.45, 7), mAnthracite, nL)
  const globes = new T.InstancedMesh(new T.SphereGeometry(0.22, 10, 8), lampGlowMat, nL)
  const cages = new T.InstancedMesh(new T.TorusGeometry(0.29, 0.015, 5, 14), mAnthracite, nL * 2)
  const dm = new T.Object3D()
  lampCoords.forEach(([x, z], i) => {
   const gy = level(x, z)
   dm.position.set(x, gy + 1.72, z); dm.rotation.set(0, 0, 0); dm.updateMatrix(); poles.setMatrixAt(i, dm.matrix)
   dm.position.set(x, gy + 3.52, z); dm.updateMatrix(); globes.setMatrixAt(i, dm.matrix)
   dm.rotation.set(0, 0, 0); dm.updateMatrix(); cages.setMatrixAt(i * 2, dm.matrix)
   dm.rotation.set(0, pi / 2, 0); dm.updateMatrix(); cages.setMatrixAt(i * 2 + 1, dm.matrix)
  })
  poles.castShadow = true; scene.add(poles, globes, cages)
 }

 // Also render subtle dark circular concrete tree-grates around entrance lamps/benches? Kept clean!
 const origAsphCol = matAsphalt.color.clone(), origRoofCol = matRoof.color.clone(), origAlleCol = matAlle.color.clone()
 function setWeather(rainOn, snowOn){
  matAsphalt.roughness = rainOn ? 0.16 : 0.88
  matAsphalt.metalness = rainOn ? 0.36 : 0.03
  matAsphalt.color.copy(snowOn ? new C(0xcbd6e2) : origAsphCol)
  matAlle.roughness = rainOn ? 0.22 : 0.92
  matAlle.color.copy(snowOn ? new C(0xdce6f0) : origAlleCol)
  matRoof.color.copy(snowOn ? new C(0xe6eef6) : origRoofCol)
 }
 function collapseBuilding(name){
  const cb = collapsibleMap.get(name)
  if (!cb || cb.state !== 'idle') return false
  cb.state = 'falling'; cb.t = 0; cb.rubble.visible = true
  if (cb.ap) cb.ap.yTop = cb.ap.minY + 1.2
  onShadowDirty?.(); return true
 }
 function restoreBuildings(){
  let dirty = false
  for (const cb of collapsibleMap.values()){
   if (cb.state === 'idle') continue
   cb.state = 'idle'; cb.t = 0
   cb.grp.position.set(cb.cx, 0, cb.cz); cb.grp.rotation.set(0, 0, 0); cb.grp.visible = true
   cb.rubble.visible = false
   if (cb.ap) cb.ap.yTop = cb.ap.origYTop
   dirty = true
  }
  if (dirty) onShadowDirty?.()
 }
 function update(dt, evening){
  uWater.uTime.value += dt
  lampGlowMat.color.setHex(evening ? 0xffd27a : 0xfff4d8)
  for (const cb of collapsibleMap.values()){
   if (cb.state === 'falling'){
    cb.t = Math.min(1, cb.t + dt * 0.42)
    const e = cb.t * cb.t * (3 - 2 * cb.t)
    const jitter = (1 - cb.t) * 0.45
    cb.grp.position.set(cb.cx + Math.sin(cb.t * 48) * jitter, -e * (cb.h + 4.2), cb.cz + Math.cos(cb.t * 39) * jitter)
    cb.grp.rotation.set(-e * 0.09, 0, e * 0.13)
    if (cb.t >= 1){ cb.state = 'down'; cb.grp.visible = false; onShadowDirty?.() }
   }
  }
 }

 return { isClear, isInForest, isOpenLawn, osmTrees, allePlanters, setWeather, update, collapseBuilding, restoreBuildings, lampCount: lampCoords.length }
}
