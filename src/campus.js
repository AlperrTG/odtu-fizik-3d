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
 box, obj, local, setBase, inside, footprints, airPolys, colliders,
 bench, rand, pick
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

 // Mark forest polygons
 for (const fp of (osmDetails.forests || [])) markPoly(forMask, fp, 1)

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

 // --- 3. MERGED TERRAIN-CONFORMING STRIP BUILDER (for ultra-crisp asphalt, stripes & curbs!) ---
 const aspBuf = { p: [], n: [], uv: [] }
 const strBuf = { p: [], n: [], uv: [] }
 const curbBuf = { p: [], n: [], uv: [] }
 function pushQuad(buf, a, b, c, d, u0, u1, v0, v1, nx = 0, ny = 1, nz = 0){
  buf.p.push(a[0], a[1], a[2], c[0], c[1], c[2], b[0], b[1], b[2], a[0], a[1], a[2], d[0], d[1], d[2], c[0], c[1], c[2])
  for (let k = 0; k < 6; k++) buf.n.push(nx, ny, nz)
  buf.uv.push(u0, v0, u1, v1, u1, v0, u0, v0, u0, v1, u1, v1)
 }
 function addTerrainStrip(buf, x0, z0, x1, z1, width, yOff, uScale = 0.25, vScale = 0.25, uStart = 0){
  const L = Math.hypot(x1 - x0, z1 - z0)
  if (L < 0.15) return uStart
  const segs = Math.max(1, Math.ceil(L / 3.0))
  const tx = (x1 - x0) / L, tz = (z1 - z0) / L
  const rx = -tz * (width * 0.5), rz = tx * (width * 0.5)
  let prev = null, prevU = uStart
  for (let s = 0; s <= segs; s++){
   const t = s / segs
   const cx = x0 + (x1 - x0) * t, cz = z0 + (z1 - z0) * t
   const lx = cx - rx, lz = cz - rz, rxx = cx + rx, rzz = cz + rz
   const cur = [[lx, level(lx, lz) + yOff, lz], [rxx, level(rxx, rzz) + yOff, rzz]]
   const cu = uStart + t * L * uScale
   if (prev) pushQuad(buf, prev[0], cur[0], cur[1], prev[1], prevU, cu, 0, width * vScale)
   prev = cur; prevU = cu
  }
  return prevU
 }
 function addCurb(x0, z0, x1, z1, sideOffset, yBase = 0.04, h = 0.12, w = 0.18){
  const L = Math.hypot(x1 - x0, z1 - z0)
  if (L < 0.35) return
  const segs = Math.max(1, Math.ceil(L / 4.0))
  const tx = (x1 - x0) / L, tz = (z1 - z0) / L
  const nx = -tz, nz = tx
  const s = sideOffset >= 0 ? 1 : -1
  let prev = null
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
   if (prev){
    pushQuad(curbBuf, prev.it, cur.it, cur.ot, prev.ot, 0, 1, 0, 1, 0, 1, 0) // top
    pushQuad(curbBuf, prev.ib, cur.ib, cur.it, prev.it, 0, 1, 0, 1, -nx, 0, -nz) // inner face
    pushQuad(curbBuf, prev.ot, cur.ot, cur.ob, prev.ob, 0, 1, 0, 1, nx, 0, nz) // outer face
   }
   prev = cur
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
 const solarItems = []
 const roofEquipMat = new T.MeshStandardMaterial({ color: 0xa6a59a, roughness: 0.72, metalness: 0.18 })
 const roofDarkMat = new T.MeshStandardMaterial({ color: 0x35393d, roughness: 0.65, metalness: 0.42 })

 for (const row of plan){
  const [name, type, road, p, lv = 0] = row
  if (type && name !== 'Fizik Bölümü' && type !== 'roof' && p.length >= 4){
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
   const h = P ? 9.2 : isMM ? 39 : isRect ? 19 : isLib ? 16 : isGreen ? 5.0 : close ? 12.2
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
   const geo = new T.ExtrudeGeometry(shape, { depth: h + depthPad, bevelEnabled: false })
   geo.rotateX(-pi / 2)
   const bCol = P ? 0xb56347 : isMM ? 0xc2beb2 : isLib ? 0xb5afa3 : isRect ? 0xd0cbc0
    : isYuva ? 0xdccbb2 : isCafe ? 0xc4b096 : isSci ? 0xc0b7a8 : close ? 0xb8ad9c : 0xc0bcb0
   const bMesh = obj(geo, isGreen ? mGreenhouse : getWallMat(bCol), 0, bBase - depthPad, 0)
   bMesh.castShadow = true; bMesh.receiveShadow = true

   // Textured gravel ballast roof membrane (no flat grey plastic!)
   if (!isGreen){
    const topGeo = new T.ShapeGeometry(shape); topGeo.rotateX(-pi / 2)
    const tm = obj(topGeo, matRoof, 0, bBase + h + 0.05, 0)
    tm.castShadow = false; tm.receiveShadow = true
   }

   footprints.push(p)
   markPoly(occMask, p, 1)
   // Protect Yuva ve Anaokulu so it can never be targeted or damaged!
   if (!isYuva) airPolys.push({ poly: p, yTop: bBase + h + (P ? 0.9 : 0.45), name: name || 'Kampüs Binası' })

   setBase(bBase)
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
   } else if (Math.hypot(cx + 30, cz - 20) < 340){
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
       hu.position.set(sx, bBase + h + 0.62, sz); hu.castShadow = true; hu.receiveShadow = true; scene.add(hu)
       for (const fs of [-0.62, 0.62]){
        const fan = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.14, 10), roofDarkMat)
        fan.position.set(sx + fs, bBase + h + 1.24, sz); scene.add(fan)
       }
       placedPts.push([sx, sz]); hvacN++; continue
      }
     }
     // Sleek angled photovoltaic solar panel rows on major flat roofs!
     if ((isSci || isLib || isKaf || isMM || isRect) && areaApprox > 450){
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
      b(0, h / 2, 0, L, h - 0.55, 0.18, 'brick')
      b(0, h - 1.12, 0, L, 0.98, 0.22, 'glass', 0x3b5458)
      b(0, h - 1.66, 0, L, 0.20, 0.54, 'cast')
      for (let k = 0.6; k < L; k += 1.5) b(k - L / 2, h - 1.12, 0, 0.08, 1.02, 0.28, 'paint', frame)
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

 // --- 5. BUILD ROADS, ALLE, CURBSTONES, CENTERLINES & 60 REAL STAIRCASES ---
 const lampCoords = []
 const lampSet = new Set()
 function tryAddLamp(x, z){
  if (Math.hypot(x + 30, z - 20) > 185) return
  if (isClear(x, z, 0.4) === 1) return
  const key = Math.round(x / 14) + ',' + Math.round(z / 14)
  if (lampSet.has(key)) return
  lampSet.add(key); lampCoords.push([x, z])
 }

 for (const row of plan){
  const [name, , road, p] = row
  if (!road || p.length < 2) continue
  const isAsph = ['secondary', 'tertiary', 'primary', 'residential', 'unclassified', 'service'].includes(road)
  const isMajor = ['secondary', 'tertiary', 'primary', 'residential'].includes(road)
  const isSteps = road === 'steps'
  const isAlle = name === 'Alle' || road === 'pedestrian'
  const rw = road === 'secondary' || road === 'primary' ? 8.2
   : road === 'tertiary' || road === 'residential' || road === 'unclassified' ? 6.6
   : road === 'service' ? 4.4
   : isAlle ? 5.2
   : isSteps ? 2.6 : 2.35

  let uAcc = 0, distSinceLamp = 0
  for (let j = 1; j < p.length; j++){
   const [x0, z0] = p[j - 1], [x1, z1] = p[j]
   const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2
   const L = Math.hypot(x1 - x0, z1 - z0)
   if (L < 0.25) continue
   // Never lay roads through the Fizik interior corridor!
   if (mx < 0.8 && mx > -55 && mz > -4.2 && mz < 4.2) continue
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
    // Crisp low concrete side cheek-walls
    addCurb(x0, z0, x1, z1, -(rw * 0.5 + 0.09), 0.04, 0.22, 0.18)
    addCurb(x0, z0, x1, z1,  (rw * 0.5 + 0.09), 0.04, 0.22, 0.18)
   } else {
    // Interlocking ODTÜ walkway / Alle paving
    const col = isAlle ? 0xe4dfd4 : 0xdcd7cc
    box(mx, 0.015 + (j % 3) * 0.004, mz, L + 0.32, 0.09, rw, 'path', col, Math.atan2(z0 - z1, x1 - x0))
    if (isAlle || distC < 155){
     addCurb(x0, z0, x1, z1, -(rw * 0.5 + 0.07), 0.015, 0.085, 0.14)
     addCurb(x0, z0, x1, z1,  (rw * 0.5 + 0.07), 0.015, 0.085, 0.14)
    }
    // Distribute ODTÜ meridian globe lamps neatly along Alle & primary walkways
    distSinceLamp += L
    if (distSinceLamp > (isAlle ? 16 : 24) && distC < 175){
     distSinceLamp = 0
     const tx = (x1 - x0) / L, tz = (z1 - z0) / L
     tryAddLamp(mx - tz * (rw * 0.5 + 0.65), mz + tx * (rw * 0.5 + 0.65))
    }
   }
  }
 }

 // Also add crisp curbs on the hardcoded Fizik courtyard walkways
 for (const [x0, z0, x1, z1, w] of [
  [-80, -18, -80, 70, 2.7], [-21, -18, -21, 70, 2.7],
  [-80, 32, -20, 32, 2.45], [-80, 58, -20, 58, 2.45], [-80, -4, -20, -4, 2.45]
 ]){
  addCurb(x0, z0, x1, z1, -(w * 0.5 + 0.07), 0.015, 0.09, 0.14)
  addCurb(x0, z0, x1, z1,  (w * 0.5 + 0.07), 0.015, 0.09, 0.14)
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

 flushBuf(aspBuf, matAsphalt, false)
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
   const tw = new T.Mesh(new T.BoxGeometry(0.75, 4.4, 0.75), mAnthracite); tw.position.set(x, gy + 2.2, z); tw.castShadow = true; scene.add(tw)
   const face = new T.Mesh(new T.CylinderGeometry(0.52, 0.52, 0.82, 16), new T.MeshBasicMaterial({ color: 0xfff8e4 })); face.position.set(x, gy + 4.1, z); face.rotation.x = pi / 2; scene.add(face)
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
 const origAsphCol = matAsphalt.color.clone(), origRoofCol = matRoof.color.clone()
 function setWeather(rainOn, snowOn){
  matAsphalt.roughness = rainOn ? 0.16 : 0.88
  matAsphalt.metalness = rainOn ? 0.36 : 0.03
  matAsphalt.color.copy(snowOn ? new C(0xcbd6e2) : origAsphCol)
  matRoof.color.copy(snowOn ? new C(0xe6eef6) : origRoofCol)
 }
 function update(dt, evening){
  uWater.uTime.value += dt
  lampGlowMat.color.setHex(evening ? 0xffd27a : 0xfff4d8)
 }

 return { isClear, isInForest, osmTrees, setWeather, update, lampCount: lampCoords.length }
}
