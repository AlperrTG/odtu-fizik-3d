// Multi-Floor Walkable Architectural Interior of ODTÜ Fizik Bölümü
// Grounded directly in Behruz & Altuğ Çinici's design and real archival/department photos:
//   ref0 (entrance), slide12 (corridor/stair), slide13 (cylindrical columns, sloped concrete stair,
//   slatted warm-amber benches, rose-taupe terrazzo), slideinonu1/2 (Erdal İnönü study table,
//   crimson wire-leg armchairs, salmon brick wall, cast-iron radiators, roller blinds),
//   slide17 (archival reading lounge & slanted periodical rack), OSM exact Bizim Kantin (-5.1, 6.0).
//
// Spaces:
//   G  (y=1.85): Entrance Gallery (x:-44..0, z:-2.9..2.9), Bizim Kantin (x:-10..-1.8, z:3..9.5),
//                Split-level Atrium Mezzanine Bridge (x:-56.4..-44.2, z:-5.8..12)
//   P  (y=-0.8..2.4): Grand double-height P1 Büyük Amfi inside P Binası (x:-50..-32, z:-25..-7)
//   Z  (y=0.0):  Atrium lower hall, PHYS 105/106 General Physics Lab (LAB-Z1), courtyard corridor
//   1  (y=4.0):  Erdal İnönü Okuma & Çalışma Salonu, Bölüm Başkanlığı & Sekreterlik (101-106)
//   2  (y=8.0):  Interactive Modern Physics & Optics/Laser Lab (LAB-21, +400P & VDG), Offices (201-208)
//   3  (y=12.0): Cavit Erginsoy Seminer Salonu (C.ERG.SEM.), Theoretical Physics Lounge, Offices (301-308)
//   4  (y=16.0): Astrophysics & Observatory Gallery (panoramic campus views, brass telescope, Bohr atom)

import { addPottedFicus } from './foliage.js'

export function createFizikInterior({ T, scene, mats, colliders, playAudio, onToast, onEarnPoints }){
 const V = T.Vector3, C = T.Color, pi = Math.PI, tau = pi * 2
 const grp = new T.Group()
 scene.add(grp)

 // Deterministic PRNG
 let seed = 1960105
 const rand = () => ((seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296)
 const pick = a => a[Math.floor(rand() * a.length)]

 function mkCtx(w, h = w){ const c = document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d') }
 function mkTex(q, srgb = true, repX = 1, repY = 1){
  const t = new T.CanvasTexture(q.canvas)
  if (srgb) t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 8
  if (repX !== 1 || repY !== 1){ t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(repX, repY) }
  return t
 }

 // --- 1. HIGH-CRAFT PROCEDURAL PBR INTERIOR TEXTURES ---
 // 1a. Warm Rose-Taupe Mottled ODTÜ Terrazzo with Brass Expansion Strips (slide13_0.jpg!)
 function makeTerrazzo(rx, ry, tint = '#b7aba3'){
  const q = mkCtx(512)
  q.fillStyle = tint; q.fillRect(0, 0, 512, 512)
  // Soft mottled tonal clouds
  for (let i = 0; i < 14; i++){
   const gx = rand() * 512, gy = rand() * 512, gr = 60 + rand() * 140
   const gd = q.createRadialGradient(gx, gy, 5, gx, gy, gr)
   gd.addColorStop(0, rand() < 0.5 ? 'rgba(130,96,92,0.12)' : 'rgba(235,228,218,0.14)')
   gd.addColorStop(1, 'rgba(0,0,0,0)')
   q.fillStyle = gd; q.beginPath(); q.arc(gx, gy, gr, 0, tau); q.fill()
  }
  // Fine marble aggregate chips
  const chips = ['#766963','#dfd8ce','#8e6f66','#5e5855','#c9bfb3','#efeae2','#6f5954']
  for (let i = 0; i < 1600; i++){
   q.fillStyle = pick(chips)
   q.fillRect(rand() * 510, rand() * 510, 1.5 + rand() * 3.8, 1.5 + rand() * 3.5)
  }
  // Gleaming subtle brass expansion divider grid (pirinç derz)
  q.strokeStyle = 'rgba(182,150,86,0.52)'; q.lineWidth = 2.5
  for (let i = 0; i <= 512; i += 170.6){
   q.beginPath(); q.moveTo(i, 0); q.lineTo(i, 512); q.moveTo(0, i); q.lineTo(512, i); q.stroke()
  }
  const t = mkTex(q, true, rx, ry)
  return new T.MeshStandardMaterial({ map: t, roughness: 0.64, metalness: 0.02, envMapIntensity: 0.42 })
 }

 // 1b. Fibrous Wood-Grain PBR Texture (Oak / Warm Amber Teak / Dark Walnut)
 function makeWood(baseHex, grainA, grainB, rough = 0.44){
  const q = mkCtx(256, 256), bq = mkCtx(256, 256)
  q.fillStyle = baseHex; q.fillRect(0, 0, 256, 256)
  bq.fillStyle = '#808080'; bq.fillRect(0, 0, 256, 256)
  for (let y = 0; y < 256; y += 2){
   const w = Math.sin(y * 0.14) * 3
   q.fillStyle = y % 6 === 0 ? grainA : grainB
   q.fillRect(0, y, 256, 1 + (y % 3 === 0 ? 1 : 0))
   bq.fillStyle = y % 6 === 0 ? '#686868' : '#949494'
   bq.fillRect(0, y, 256, 1)
   if (rand() < 0.06){ q.fillStyle = 'rgba(28,14,6,0.12)'; q.fillRect(rand() * 200, y, 30 + rand() * 60, 2) }
  }
  const map = mkTex(q, true, 1, 1); map.wrapS = map.wrapT = T.RepeatWrapping
  const bump = mkTex(bq, false, 1, 1); bump.wrapS = bump.wrapT = T.RepeatWrapping
  return new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.012, roughness: rough, metalness: 0.04 })
 }

 // 1c. Acoustic Vertical Oak Slats over Dark Felt (P1 Amfi & Cavit Erginsoy!)
 function makeAcousticSlats(rx = 4, ry = 1){
  const q = mkCtx(256, 256), bq = mkCtx(256, 256)
  q.fillStyle = '#1b1a18'; q.fillRect(0, 0, 256, 256)
  bq.fillStyle = '#181818'; bq.fillRect(0, 0, 256, 256)
  for (let x = 0; x < 256; x += 16){
   q.fillStyle = pick(['#a66b3c','#9b6134','#b07444','#8e572d'])
   q.fillRect(x + 2, 0, 11, 256)
   q.fillStyle = 'rgba(255,235,205,0.12)'; q.fillRect(x + 2, 0, 2, 256)
   bq.fillStyle = '#dcdcdc'; bq.fillRect(x + 2, 0, 11, 256)
  }
  const map = mkTex(q, true, rx, ry), bump = mkTex(bq, false, rx, ry)
  return new T.MeshStandardMaterial({ map, bumpMap: bump, bumpScale: 0.048, roughness: 0.56 })
 }

 // 1d. Warm Salmon-Terracotta Exposed Interior Brick (slideinonu1_0.jpg!)
 function makeInteriorBrick(rx = 3, ry = 1.6){
  const q = mkCtx(512, 512), bq = mkCtx(512, 512)
  q.fillStyle = '#b9afa2'; q.fillRect(0, 0, 512, 512)
  bq.fillStyle = '#2c2c2c'; bq.fillRect(0, 0, 512, 512)
  const rows = 20, cols = 7, rh = 512 / rows, cw = 512 / cols
  for (let r = 0; r < rows; r++) for (let c = -1; c <= cols; c++){
   const x = c * cw + (r % 2) * cw * 0.5, y = r * rh
   q.fillStyle = pick(['#c68068','#ba735c','#cf8a72','#b16a54','#c27a62','#c9836a'])
   q.fillRect(x + 2, y + 2, cw - 4, rh - 3.5)
   bq.fillStyle = pick(['#c4c4c4','#d8d8d8','#b8b8b8'])
   bq.fillRect(x + 2.5, y + 2.5, cw - 5, rh - 4.5)
  }
  return new T.MeshStandardMaterial({ map: mkTex(q, true, rx, ry), bumpMap: mkTex(bq, false, rx, ry), bumpScale: 0.036, roughness: 0.86 })
 }

 // 1e. Woven Upholstery Fabric (Crimson Red slideinonu1_0 & Charcoal Tweed)
 function makeFabric(hex, shade){
  const q = mkCtx(128)
  q.fillStyle = hex; q.fillRect(0, 0, 128, 128)
  q.fillStyle = shade
  for (let y = 0; y < 128; y += 4) for (let x = (y % 8) / 2; x < 128; x += 4) q.fillRect(x, y, 2, 2)
  const t = mkTex(q, true, 2, 2)
  return new T.MeshStandardMaterial({ map: t, roughness: 0.88, metalness: 0.02 })
 }

 // 1f. Soft Floor Contact-Shadow AO Decal (grounds every single piece of furniture!)
 const aoQ = mkCtx(128)
 const aoG = aoQ.createRadialGradient(64, 64, 10, 64, 64, 62)
 aoG.addColorStop(0, 'rgba(14,12,10,0.42)')
 aoG.addColorStop(0.65, 'rgba(14,12,10,0.18)')
 aoG.addColorStop(1, 'rgba(14,12,10,0)')
 aoQ.fillStyle = aoG; aoQ.fillRect(0, 0, 128, 128)
 const mAO = new T.MeshBasicMaterial({ map: mkTex(aoQ, true), transparent: true, depthWrite: false })
 const geoAO = new T.PlaneGeometry(1, 1); geoAO.rotateX(-pi / 2)

 // Shared Materials
 const mCastInt = new T.MeshStandardMaterial({ map: mats.cast.map, bumpMap: mats.cast.bumpMap, bumpScale: 0.038, color: 0xc9c2b4, roughness: 0.94, metalness: 0.01 })
 const mCastDark = new T.MeshStandardMaterial({ map: mats.cast.map, bumpMap: mats.cast.bumpMap, bumpScale: 0.04, color: 0x9e978a, roughness: 0.88, metalness: 0.03 })
 const mCeil = new T.MeshStandardMaterial({ color: 0xd6d1c6, roughness: 0.90 })
 const mPlaster = new T.MeshStandardMaterial({ color: 0xe6e1d6, roughness: 0.88 })
 const mOak = makeWood('#b27948', 'rgba(84,48,18,0.18)', 'rgba(235,198,154,0.08)', 0.42)
 const mTeak = makeWood('#964b22', 'rgba(54,22,6,0.22)', 'rgba(220,145,86,0.10)', 0.34) // slide13 warm amber bench!
 const mWalnut = makeWood('#583721', 'rgba(28,14,6,0.26)', 'rgba(145,98,62,0.10)', 0.46)
 const mAmber = makeWood('#c07d34', 'rgba(72,38,8,0.20)', 'rgba(248,210,148,0.12)', 0.28) // slideinonu1/2 table!
 const mAcoustic = makeAcousticSlats(5, 1)
 const mAcousticCeil = makeAcousticSlats(6, 4)
 const mBrickSalmon = makeInteriorBrick(3.6, 1.5)
 const mCrimson = makeFabric('#8f2028', 'rgba(42,6,10,0.22)') // slideinonu1 red chair!
 const mCharcoal = makeFabric('#3b3e42', 'rgba(18,20,22,0.24)')
 const mPlaid = makeFabric('#5a5650', 'rgba(240,235,225,0.18)')
 const mBronze = new T.MeshStandardMaterial({ color: 0x2d2926, roughness: 0.48, metalness: 0.55 })
 const mDark = new T.MeshStandardMaterial({ color: 0x1e2124, roughness: 0.62, metalness: 0.32 })
 const mEpoxy = new T.MeshStandardMaterial({ color: 0x1d2022, roughness: 0.32, metalness: 0.14 }) // Lab benchtop
 const mSteel = new T.MeshStandardMaterial({ color: 0xc2c8cc, roughness: 0.28, metalness: 0.78 })
 const mChrome = new T.MeshStandardMaterial({ color: 0xe8eef2, roughness: 0.12, metalness: 0.92 })
 const mBrass = new T.MeshStandardMaterial({ color: 0xd6ad4a, roughness: 0.26, metalness: 0.84 })
 const mBlind = new T.MeshStandardMaterial({ color: 0xc8bfb0, roughness: 0.86 }) // slideinonu roller blind!
 const mGlass = new T.MeshStandardMaterial({ color: 0x9ec6d4, roughness: 0.08, metalness: 0.22, transparent: true, opacity: 0.28 })
 const mGlassTable = new T.MeshStandardMaterial({ color: 0xd4e8ee, roughness: 0.06, metalness: 0.25, transparent: true, opacity: 0.36 })
 const mFrost = new T.MeshStandardMaterial({ color: 0xdce4e6, roughness: 0.42, transparent: true, opacity: 0.58 })
 const mGlowWarm = new T.MeshBasicMaterial({ color: 0xfff0cc })
 const mGlowSoft = new T.MeshBasicMaterial({ color: 0xffe4ad })
 const mGlowExit = new T.MeshBasicMaterial({ color: 0x28e06c })
 const mScreen = new T.MeshBasicMaterial({ color: 0x52dcff })
 const mWhite = new T.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.72 })
 const mRed = new T.MeshStandardMaterial({ color: 0xb82226, roughness: 0.44 })
 const mBanker = new T.MeshStandardMaterial({ color: 0x1e6b40, roughness: 0.28, emissive: 0x0b361c, emissiveIntensity: 0.5 })

 // Floor terrazzo variants
 const mTerHall = makeTerrazzo(14, 2.2, '#bab0a8')
 const mTerAtrium = makeTerrazzo(4.5, 6.2, '#b5a79f')
 const mTerRoom = makeTerrazzo(4.5, 5.8, '#c2b9b0')
 const mSlabRoom = [mCastInt, mCastInt, mTerRoom, mCastInt, mCastInt, mCastInt]
 const mSlabAtrium = [mCastInt, mCastInt, mTerAtrium, mCastInt, mCastInt, mCastInt]
 const mTerKantin = makeTerrazzo(3.2, 2.6, '#c7bfb2')
 const mCarpetAmfi = makeFabric('#453532', 'rgba(28,18,16,0.28)')
 const mCarpetSem = makeFabric('#34383e', 'rgba(18,20,24,0.28)')

 // --- 2. GEOMETRY & FURNITURE HELPERS (world-space Y!) ---
 function box(x, y, z, w, h, d, mat, ry = 0, cast = true, parent = grp){
  const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat)
  m.position.set(x, y, z); m.rotation.y = ry
  m.castShadow = cast; m.receiveShadow = true
  parent.add(m); return m
 }
 function addAO(x, y, z, w, d, ry = 0){
  const m = new T.Mesh(geoAO, mAO)
  m.position.set(x, y + 0.012, z); m.scale.set(w, 1, d); m.rotation.y = ry
  grp.add(m); return m
 }
 function addLight(x, y, z, col = 0xffe4b8, intensity = 9, dist = 18){
  const pl = new T.PointLight(col, intensity * 0.56, dist + 4, 1.12)
  pl.position.set(x, y - 0.52, z); grp.add(pl); return pl
 }

 // Iconic slide13_0 warm reddish-amber slatted built-in bench
 function addSlattedBench(x, y, z, len = 2.6, ry = 0){
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry
  for (let i = 0; i < 4; i++) box(0, 0.44, -0.17 + i * 0.115, len, 0.04, 0.09, mTeak, 0, true, g)
  for (let i = 0; i < 3; i++){
   const sl = box(0, 0.62 + i * 0.115, -0.26 - i * 0.02, len, 0.085, 0.035, mTeak, 0, true, g)
   sl.rotation.x = -0.14
  }
  const legs = len > 3.2 ? [-len * 0.42, 0, len * 0.42] : [-len * 0.40, len * 0.40]
  for (const lx of legs){
   box(lx, 0.22, 0, 0.06, 0.44, 0.44, mDark, 0, true, g)
   box(lx, 0.62, -0.28, 0.05, 0.62, 0.045, mDark, 0, true, g)
  }
  grp.add(g); addAO(x, y, z, len + 0.35, 0.85, ry)
 }

 // Iconic slideinonu1_0 curved crimson armchair on slender chrome wire legs (or wood-framed charcoal chair)
 function addInonuArmchair(x, y, z, ry = 0, isRed = true){
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry
  const mf = isRed ? mCrimson : mCharcoal
  const mLeg = isRed ? mChrome : mOak
  const lr = isRed ? 0.012 : 0.024
  // Seat cushion & tapered backrest
  box(0, 0.44, 0.02, 0.54, 0.10, 0.50, mf, 0, true, g)
  const back = box(0, 0.72, -0.21, 0.54, 0.46, 0.09, mf, 0, true, g); back.rotation.x = -0.14
  // Swept armrests
  for (const s of [-1, 1]){
   if (isRed){
    box(s * 0.26, 0.58, -0.02, 0.065, 0.24, 0.44, mf, 0, true, g)
   } else {
    box(s * 0.26, 0.64, -0.02, 0.04, 0.04, 0.46, mOak, 0, true, g)
    box(s * 0.26, 0.54, 0.18, 0.035, 0.22, 0.035, mOak, 0, true, g)
   }
   for (const sz of [-0.19, 0.19]){
    const leg = new T.Mesh(new T.CylinderGeometry(lr, lr * 0.8, 0.44, 6), mLeg)
    leg.position.set(s * 0.22, 0.21, sz); leg.rotation.z = s * (isRed ? 0.10 : 0.02); g.add(leg)
   }
  }
  grp.add(g); addAO(x, y, z, 0.78, 0.78, ry)
 }

 // Mid-century ribbed cast-iron dark radiator (slideinonu1_0!)
 function addRadiator(x, y, z, len = 1.65, ry = 0){
  const g = new T.Group(); g.position.set(x, y + 0.46, z); g.rotation.y = ry
  const fins = Math.max(8, Math.round(len / 0.085))
  for (let i = 0; i < fins; i++){
   box(-len * 0.5 + (i + 0.5) * (len / fins), 0, 0, 0.042, 0.68, 0.11, mDark, 0, false, g)
  }
  box(0, 0.28, 0, len, 0.045, 0.05, mDark, 0, false, g)
  box(0, -0.28, 0, len, 0.045, 0.05, mDark, 0, false, g)
  grp.add(g)
 }

 // Recessed walnut office/lab door with bronze frame, frosted glass vision strip, transom & brass/dark plaque
 function addOfficeDoor(x, y, z, ry, code, title, width = 1.18){
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry
  box(0, 1.48, 0, width + 0.18, 2.96, 0.16, mBronze, 0, false, g)
  box(0, 1.09, 0.03, width, 2.16, 0.08, mWalnut, 0, true, g)
  box(width * 0.28, 1.24, 0.075, 0.18, 1.38, 0.02, mFrost, 0, false, g) // vertical glass vision strip
  box(0, 2.54, 0.03, width - 0.04, 0.62, 0.04, mFrost, 0, false, g) // glazed transom above
  box(-width * 0.36, 1.04, 0.11, 0.14, 0.035, 0.06, mSteel, 0, false, g) // lever handle
  // Room nameplate
  const pq = mkCtx(256, 80)
  pq.fillStyle = '#1b2024'; pq.fillRect(0, 0, 256, 80)
  pq.fillStyle = '#d6ad4a'; pq.fillRect(0, 0, 10, 80)
  pq.fillStyle = '#ffe8a8'; pq.font = '800 22px -apple-system,Arial'; pq.fillText(code, 22, 32)
  pq.fillStyle = '#f0ece4'; pq.font = '600 17px -apple-system,Arial'; pq.fillText(title, 22, 60, 220)
  const pm = new T.Mesh(new T.PlaneGeometry(0.56, 0.18), new T.MeshStandardMaterial({ map: mkTex(pq), roughness: 0.4 }))
  pm.position.set(-width * 0.5 - 0.38, 1.56, 0.09); g.add(pm)
  // Light switch below plaque
  box(-width * 0.5 - 0.22, 1.18, 0.09, 0.09, 0.09, 0.02, mWhite, 0, false, g)
  grp.add(g)
 }

 // Sculpted walnut bookcase with naturally varied, slightly tilted academic books (+ optional slide17 slanted periodical rack)
 const bookMats = [0x1c3554,0x6e2026,0x244c34,0x8f6b2a,0x2f353b,0xd8cfb8,0x285a62,0x7c3d28,0x463858,0x9e7d44].map(c => new T.MeshStandardMaterial({ color: c, roughness: 0.76 }))
 function addBookshelf(x, y, z, ry = 0, w = 2.1, h = 2.25, slanted = false){
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry
  box(0, h * 0.5, -0.20, w, h, 0.04, mWalnut, 0, true, g)
  for (const s of [-1, 1]) box(s * (w * 0.5 - 0.025), h * 0.5, 0, 0.05, h, 0.44, mWalnut, 0, true, g)
  box(0, 0.05, 0, w, 0.10, 0.44, mWalnut, 0, false, g)
  if (!slanted) box(0, h - 0.03, 0, w + 0.04, 0.06, 0.48, mWalnut, 0, false, g)
  const shelves = slanted ? 3 : 5
  const topY = slanted ? h - 0.45 : h - 0.12
  for (let sh = 0; sh < shelves; sh++){
   const sy = 0.18 + (sh / shelves) * (topY - 0.18)
   box(0, sy, 0, w - 0.08, 0.035, 0.40, mOak, 0, false, g)
   let cx = -w * 0.5 + 0.10
   while (cx < w * 0.5 - 0.14){
    if (rand() < 0.11){ cx += 0.08 + rand() * 0.12; continue }
    const bw = 0.042 + rand() * 0.052, bh = 0.21 + rand() * 0.12, bd = 0.22 + rand() * 0.10
    const tilt = rand() < 0.08 ? (rand() < 0.5 ? 0.13 : -0.13) : 0
    const bm = box(cx + bw * 0.5, sy + 0.02 + bh * 0.5, 0.04 - (0.30 - bd) * 0.4, bw, bh, bd, pick(bookMats), 0, true, g)
    bm.rotation.z = tilt
    cx += bw + 0.008 + Math.abs(tilt) * 0.18
   }
  }
  if (slanted){
   // Iconic slide17_0 slanted top periodical/journal display shelf!
   const sl = box(0, h - 0.22, 0, w - 0.06, 0.04, 0.52, mOak, 0, false, g); sl.rotation.x = 0.52
   for (let j = -2; j <= 2; j++){
    const mag = box(j * 0.36, h - 0.18, 0.04, 0.24, 0.02, 0.32, pick([mWhite, mCrimson, mBanker, mPlaid]), 0, false, g)
    mag.rotation.x = 0.52
   }
  }
  grp.add(g); addAO(x, y, z, w + 0.2, 0.72, ry)
 }

 // Study table with slender brushed-steel legs, optional laptop, notebook & banker lamp
 function addStudyTable(x, y, z, w = 2.0, d = 1.0, ry = 0, { laptop = false, lamp = false, note = true } = {}){
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry
  box(0, 0.75, 0, w, 0.05, d, mOak, 0, true, g)
  box(0, 0.70, 0, w - 0.16, 0.045, d - 0.16, mBronze, 0, false, g)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]){
   box(sx * (w * 0.5 - 0.08), 0.36, sz * (d * 0.5 - 0.08), 0.042, 0.72, 0.042, mSteel, 0, true, g)
  }
  if (note) box(-w * 0.24, 0.785, 0.18, 0.24, 0.015, 0.32, mWhite, 0.18, false, g)
  if (laptop){
   box(w * 0.18, 0.785, -0.10, 0.34, 0.016, 0.24, mDark, -0.22, false, g)
   const lid = box(w * 0.20, 0.89, -0.22, 0.34, 0.22, 0.014, mDark, -0.22, false, g); lid.rotation.x = -0.22
   const scr = box(w * 0.20, 0.89, -0.21, 0.30, 0.18, 0.008, mScreen, -0.22, false, g); scr.rotation.x = -0.22
  }
  if (lamp){
   box(0, 0.79, 0, 0.16, 0.03, 0.16, mBrass, 0, false, g)
   const st = new T.Mesh(new T.CylinderGeometry(0.014, 0.018, 0.36, 8), mBrass); st.position.set(0, 0.96, 0); g.add(st)
   const sh = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.24, 10, 1, false, 0, pi), mBanker)
   sh.rotation.z = pi / 2; sh.position.set(0, 1.15, 0); g.add(sh)
  }
  grp.add(g); addAO(x, y, z, w + 0.3, d + 0.3, ry)
 }

 // Sculpted solid exposed-concrete staircase flight (slide12_0 & slide13_0!)
 function addStairFlight(x, y0, z0, y1, z1, width, steps, wallL = true, wallR = true){
  const dz = z1 - z0, dy = y1 - y0, L = Math.hypot(dz, dy)
  const slope = Math.atan2(dy, Math.abs(dz)) * Math.sign(dz) // keeps +Y always pointing UP even when dz < 0!
  const run = Math.abs(dz) / steps, rise = Math.abs(dy) / steps
  for (let i = 0; i < steps; i++){
   const t = (i + 0.5) / steps
   const sy = y0 + dy * t, sz = z0 + dz * t
   box(x, sy - rise * 0.5, sz, width, rise + 0.02, run + 0.04, mCastInt, 0, true)
   box(x, sy + 0.01, sz, width - 0.02, 0.025, run + 0.03, mTerAtrium, 0, false)
   box(x, sy + 0.024, sz - Math.sign(dz) * (run * 0.45), width - 0.04, 0.008, 0.035, mDark, 0, false)
  }
  const waist = box(x, (y0 + y1) * 0.5 - 0.22, (z0 + z1) * 0.5, width, 0.28, L, mCastDark, 0, true)
  waist.rotation.x = -slope
  for (const [s, on] of [[-1, wallL], [1, wallR]]){
   if (!on) continue
   const par = box(x + s * (width * 0.5 + 0.08), (y0 + y1) * 0.5 + 0.48, (z0 + z1) * 0.5, 0.16, 1.05, L, mCastInt, 0, true)
   par.rotation.x = -slope
   const rail = box(x + s * (width * 0.5 + 0.08), (y0 + y1) * 0.5 + 1.03, (z0 + z1) * 0.5, 0.20, 0.06, L + 0.06, mWalnut, 0, true)
   rail.rotation.x = -slope
  }
 }

 // Framed physicist tribute poster
 function addPoster(x, y, z, ry, name, years, sub, eq, bg, w = 0.78, h = 1.02){
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry
  box(0, 0, -0.02, w + 0.08, h + 0.08, 0.05, mWalnut, 0, true, g)
  const pq = mkCtx(256, 336); pq.fillStyle = '#f3eee2'; pq.fillRect(0, 0, 256, 336)
  pq.fillStyle = bg; pq.fillRect(18, 18, 220, 178)
  pq.fillStyle = '#f7e5b2'; pq.font = 'italic 700 24px Georgia,serif'; pq.textAlign = 'center'; pq.fillText(eq, 128, 118, 196)
  pq.fillStyle = '#1b2024'; pq.font = '800 21px -apple-system,Arial'; pq.fillText(name, 128, 240, 220)
  pq.fillStyle = '#5c554b'; pq.font = '600 14px Arial'; pq.fillText(years, 128, 266)
  pq.fillStyle = '#8b2428'; pq.font = '600 13.5px Arial'; pq.fillText(sub, 128, 296, 220)
  const pm = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: mkTex(pq), roughness: 0.52 }))
  pm.position.z = 0.01; g.add(pm); grp.add(g)
 }

 // Hanging matte-anthracite & brass directional corridor sign
 function addHangSign(x, y, z, ry, text, w = 2.2){
  const sq = mkCtx(512, 112)
  sq.fillStyle = '#181e22'; sq.fillRect(0, 0, 512, 112)
  sq.strokeStyle = '#d6ad4a'; sq.lineWidth = 5; sq.strokeRect(4, 4, 504, 104)
  sq.fillStyle = '#f8f5ee'; sq.font = '700 25px -apple-system,Arial'; sq.textAlign = 'center'
  sq.fillText(text, 256, 66, 476)
  const sign = new T.Mesh(new T.BoxGeometry(w, 0.44, 0.06), new T.MeshStandardMaterial({ map: mkTex(sq), roughness: 0.38 }))
  sign.position.set(x, y, z); sign.rotation.y = ry; grp.add(sign)
  for (const s of [-0.75, 0.75]) box(x + Math.cos(ry) * s, y + 0.34, z - Math.sin(ry) * s, 0.025, 0.28, 0.025, mSteel, 0, false)
 }

 // Shared detailed CRT oscilloscope front panel texture (graticule, sine trace, rotary knobs, BNC jacks)
 const oscQ = mkCtx(256, 160)
 oscQ.fillStyle = '#c8c3b8'; oscQ.fillRect(0, 0, 256, 160)
 oscQ.strokeStyle = '#5c5952'; oscQ.lineWidth = 4; oscQ.strokeRect(4, 4, 248, 152)
 oscQ.fillStyle = '#25292c'; oscQ.fillRect(14, 16, 134, 108)
 oscQ.fillStyle = '#0e281b'; oscQ.fillRect(20, 22, 122, 96)
 oscQ.strokeStyle = 'rgba(84,180,120,0.25)'; oscQ.lineWidth = 1
 for (let gx = 20; gx <= 142; gx += 15.25){ oscQ.beginPath(); oscQ.moveTo(gx, 22); oscQ.lineTo(gx, 118); oscQ.stroke() }
 for (let gy = 22; gy <= 118; gy += 16){ oscQ.beginPath(); oscQ.moveTo(20, gy); oscQ.lineTo(142, gy); oscQ.stroke() }
 oscQ.strokeStyle = '#4de88c'; oscQ.lineWidth = 2.6; oscQ.beginPath()
 for (let x = 0; x <= 118; x++){
  const y = 70 - Math.sin(x * 0.14) * 28 * Math.exp(-Math.pow((x - 59) / 68, 2))
  if (x === 0) oscQ.moveTo(22 + x, y); else oscQ.lineTo(22 + x, y)
 }
 oscQ.stroke()
 for (const [kx, ky, kr] of [[176, 44, 14], [218, 44, 14], [176, 86, 12], [218, 86, 12]]){
  oscQ.fillStyle = '#24272a'; oscQ.beginPath(); oscQ.arc(kx, ky, kr, 0, tau); oscQ.fill()
  oscQ.strokeStyle = '#8b8d8e'; oscQ.lineWidth = 1.5; oscQ.stroke()
  oscQ.strokeStyle = '#f0ece4'; oscQ.lineWidth = 2; oscQ.beginPath(); oscQ.moveTo(kx, ky); oscQ.lineTo(kx + kr * 0.65, ky - kr * 0.45); oscQ.stroke()
 }
 for (const bx of [168, 198, 226]){
  oscQ.fillStyle = '#7c8082'; oscQ.beginPath(); oscQ.arc(bx, 124, 6, 0, tau); oscQ.fill()
  oscQ.fillStyle = '#181a1c'; oscQ.beginPath(); oscQ.arc(bx, 124, 2.5, 0, tau); oscQ.fill()
 }
 oscQ.fillStyle = '#333638'; oscQ.font = '700 10px monospace'; oscQ.fillText('CH1   CH2   TRIG', 158, 144)
 oscQ.fillStyle = '#404448'; oscQ.fillText('20 MHz OSCILLOSCOPE', 18, 142)
 const mOscFace = new T.MeshStandardMaterial({ map: mkTex(oscQ, true), roughness: 0.42, metalness: 0.18 })
 const mOscBody = new T.MeshStandardMaterial({ color: 0xd4cec2, roughness: 0.56, metalness: 0.15 })
 function addOscilloscope(x, y, z, ry = 0){
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry
  box(0, 0.13, 0, 0.38, 0.24, 0.28, mOscBody, 0, true, g)
  box(0, 0.255, 0, 0.34, 0.015, 0.24, mDark, 0, false, g)
  const face = new T.Mesh(new T.PlaneGeometry(0.35, 0.215), mOscFace)
  face.position.set(0, 0.13, 0.142); g.add(face)
  grp.add(g)
 }

 // Glass & bronze gallery railing (for atrium balconies on Floors 1-4)
 function addGalleryRail(x0, z0, x1, z1, y){
  const L = Math.hypot(x1 - x0, z1 - z0), ang = Math.atan2(z0 - z1, x1 - x0)
  const mx = (x0 + x1) * 0.5, mz = (z0 + z1) * 0.5
  box(mx, y + 0.52, mz, L, 0.96, 0.04, mGlass, ang, false)
  box(mx, y + 1.03, mz, L + 0.06, 0.06, 0.09, mWalnut, ang, true)
  const posts = Math.max(2, Math.round(L / 1.8))
  for (let i = 0; i <= posts; i++){
   const t = i / posts
   box(x0 + (x1 - x0) * t, y + 0.52, z0 + (z1 - z0) * t, 0.05, 1.04, 0.05, mBronze, ang, false)
  }
 }

 // Shared 4-slide chalkboard texture (P1 Amfi & Cavit Erginsoy!)
 const SLIDES = [
  { title: 'PHYS 202 · KUANTUM & ELEKTROMANYETİZMA', lines: ['iℏ ∂ψ/∂t = [ −(ℏ²/2m) ∇² + V(r) ] ψ', '∇ · E = ρ / ε₀      ∇ × B = μ₀J + μ₀ε₀ ∂E/∂t', 'G_μν + Λ g_μν = (8πG / c⁴) T_μν', 'F = q ( E + v × B )    E² = (pc)² + (m₀c²)²'], note: 'ψ(x,t) dalga paketi · [F] Slayt Değiştir', col: '#8ef4ff' },
  { title: 'PHYS 301 · KLASİK MEKANİK & LAGRANGE', lines: ['L(q, q̇, t) = T − V      S = ∫ L dt', 'd/dt (∂L / ∂q̇ᵢ) − ∂L / ∂qᵢ = 0', 'H = Σ pᵢ q̇ᵢ − L      {qᵢ, pⱼ} = δᵢⱼ', 'ω₀ = √(k / m)      E = ½ m v² + ½ k x²'], note: 'Harmonik Osilatör Faz Uzayı · [F] Slayt', col: '#ffd978' },
  { title: 'PHYS 431 · ASTROFİZİK & KARA DELİKLER', lines: ['rₛ = 2 G M / c²   (Schwarzschild Yarıçapı)', 'ds² = −(1 − rₛ/r)c²dt² + (1 − rₛ/r)⁻¹dr² + r²dΩ²', 'v = H₀ · d     (Hubble Genişleme Yasası)', 'T_H = ℏ c³ / (8 π G M k_B)   (Hawking Işıması)'], note: 'Olay Ufku & Yörünge Eğriliği · [F] Slayt', col: '#e6a8ff' },
  { title: 'PHYS 405 · PARÇACIK FİZİĞİ STANDART MODELİ', lines: ['Kuarklar: (u, d)  (c, s)  (t, b)  ·  Renk Yükü (QCD)', 'Leptonlar: (e⁻, νₑ)  (μ⁻, ν_μ)  (τ⁻, ν_τ)', 'Ayar Bozonları: γ (Foton) · g (Gluon) · W±, Z⁰', 'Higgs Alanı: V(φ) = −μ²|φ|² + λ|φ|⁴  (m_H ≈ 125 GeV)'], note: 'Feynman Etkileşim Diyagramı · [F] Slayt', col: '#8cffb4' }
 ]
 let slideIdx = 0
 const boardCan = document.createElement('canvas'); boardCan.width = 1024; boardCan.height = 512
 const boardCtx = boardCan.getContext('2d')
 const boardTex = new T.CanvasTexture(boardCan); boardTex.colorSpace = T.SRGBColorSpace
 function drawBoard(){
  const q = boardCtx, sl = SLIDES[slideIdx]
  q.fillStyle = '#173326'; q.fillRect(0, 0, 1024, 512)
  q.fillStyle = 'rgba(255,255,255,0.028)'; for (let i = 0; i < 20; i++) q.fillRect((i * 97) % 960, (i * 53) % 450, 110, 42)
  q.strokeStyle = '#7c5530'; q.lineWidth = 18; q.strokeRect(9, 9, 1006, 494)
  q.fillStyle = '#fff5dc'; q.font = '700 30px -apple-system,Arial'; q.fillText(sl.title, 40, 62)
  q.strokeStyle = 'rgba(255,255,255,0.34)'; q.lineWidth = 2; q.beginPath(); q.moveTo(40, 78); q.lineTo(980, 78); q.stroke()
  q.fillStyle = 'rgba(248,252,246,0.95)'; q.font = '600 31px Georgia,serif'
  sl.lines.forEach((ln, i) => q.fillText(ln, 44, 144 + i * 66, 936))
  q.strokeStyle = sl.col; q.lineWidth = 3.5; q.beginPath()
  for (let x = 0; x < 280; x++){
   const u = (x - 140) / 45
   const y = slideIdx === 2 ? 425 - Math.sin(x * 0.04) * 28 : 428 - Math.exp(-u * u) * Math.cos(u * (6 + slideIdx * 2)) * 40
   if (x === 0) q.moveTo(680 + x, y); else q.lineTo(680 + x, y)
  }
  q.stroke()
  q.fillStyle = '#ffe89c'; q.font = '600 22px monospace'; q.fillText(sl.note, 44, 476)
  boardTex.needsUpdate = true
 }
 drawBoard()

 // Live-ticking wall clocks array
 const clocks = []
 function addWallClock(x, y, z, ry){
  const cg = new T.Group(); cg.position.set(x, y, z); cg.rotation.y = ry
  const rim = new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.04, 20), mDark); rim.rotation.x = pi / 2; cg.add(rim)
  const face = new T.Mesh(new T.CircleGeometry(0.21, 20), new T.MeshBasicMaterial({ color: 0xf6f3ea })); face.position.z = 0.022; cg.add(face)
  const hr = new T.Mesh(new T.BoxGeometry(0.02, 0.11, 0.01), mDark); hr.position.set(0.03, 0.02, 0.028); hr.rotation.z = -1.0; cg.add(hr)
  const mn = new T.Mesh(new T.BoxGeometry(0.014, 0.16, 0.01), mDark); mn.position.set(0, 0.05, 0.031); cg.add(mn)
  const sc = new T.Mesh(new T.BoxGeometry(0.008, 0.18, 0.01), mRed); sc.position.set(0, 0.04, 0.035); cg.add(sc)
  grp.add(cg); clocks.push({ mn, sc })
 }

 // =========================================================================
 // PART A: ENTRANCE CONNECTOR GALLERY (y = 1.85, x: -44.2..0, z: -2.9..2.9)
 // Authentic bright sunlit gallery (ref0.jpg!) — NOT a crammed mini-amfi!
 // =========================================================================
 const YG = 1.85
 box(-22.1, YG - 0.06, 0, 44.4, 0.14, 5.8, mTerHall, 0, false)
 // Exposed Çinici ribbed concrete ceiling beams + recessed warm LED troffers
 for (let bx = -2; bx >= -42; bx -= 3.8){
  box(bx, YG + 3.84, 0, 0.30, 0.24, 5.65, mCastInt, 0, false)
  if (Math.abs(bx) % 7.6 < 3.9) box(bx - 1.9, YG + 3.94, 0, 1.8, 0.04, 0.34, mGlowWarm, 0, false)
 }
 // Warm welcoming entrance lighting
 for (const lx of [-6, -16, -26, -36]) addLight(lx, YG + 3.5, 0, 0xffe6bc, 8.5, 16)
 // Dark doormat inside parted sliding doors
 box(-0.9, YG + 0.015, 1.35, 1.3, 0.02, 1.65, mDark, 0, false)
 // Reception / Security Desk (Danışma)
 box(-3.9, YG + 0.52, -1.88, 2.5, 1.02, 0.84, mWalnut)
 box(-3.9, YG + 1.06, -1.88, 2.62, 0.07, 0.96, mWhite)
 box(-5.0, YG + 0.52, -1.32, 0.32, 1.02, 0.52, mWalnut)
 box(-3.8, YG + 1.34, -1.96, 0.52, 0.32, 0.04, mDark)
 box(-3.8, YG + 1.34, -1.93, 0.46, 0.26, 0.02, mScreen, 0, false)
 box(-3.1, YG + 1.28, -1.72, 0.04, 0.40, 0.04, mBrass)
 box(-3.1, YG + 1.48, -1.72, 0.22, 0.08, 0.22, mGlowSoft, 0, false)
 addAO(-3.9, YG, -1.82, 2.9, 1.3)
 // Rich ODTÜ Fizik Bulletin Board (Duyuru Panosu)
 {
  const bq = mkCtx(768, 360)
  bq.fillStyle = '#9c7146'; bq.fillRect(0, 0, 768, 360)
  bq.strokeStyle = '#472c18'; bq.lineWidth = 14; bq.strokeRect(7, 7, 754, 346)
  const posters = [
   [30,32,162,140,'#fffdf5','#a81c24','FİZİK SEMİNERİ','Kuantum Dolanıklık','Çarşamba 15:40 · C.Erg.'],
   [212,38,156,134,'#eef7ff','#1b4b84','PHYS 105 / 106','Lab Programı','Zemin Kat · LAB-Z1'],
   [388,30,166,144,'#fff7e0','#c26412','CERN YAZ OKULU','Başvurular Açık','Son Gün: 15 Mart'],
   [574,36,160,136,'#f4eeff','#55248e','ODTÜ FİZİK TOP.','Gözlem Gecesi','4. Kat · 21:00'],
   [46,196,210,132,'#f2fbf4','#1f6438','ERDAL İNÖNÜ SALONU','Sessiz Okuma','1. Kat · Doğu Koridor'],
   [288,194,216,134,'#fff0f0','#961920','ODTÜ 1960','Behruz Çinici Mirası','Fizik Bölümü Arşivi'],
   [534,198,192,126,'#eef2f5','#283848','BİZİM KANTİN','Taze Çay & Tost','Giriş · Güney Kanat']
  ]
  for (const [px,py,pw,ph,bg,hd,t1,t2,t3] of posters){
   bq.fillStyle = bg; bq.fillRect(px, py, pw, ph)
   bq.fillStyle = hd; bq.fillRect(px, py, pw, 26)
   bq.fillStyle = '#fff'; bq.font = '700 13px Arial'; bq.fillText(t1, px + 8, py + 18, pw - 16)
   bq.fillStyle = '#222'; bq.font = '600 13px Arial'; bq.fillText(t2, px + 8, py + 58, pw - 16)
   bq.fillStyle = '#555'; bq.font = '12px Arial'; bq.fillText(t3, px + 8, py + 92, pw - 16)
  }
  const bm = new T.Mesh(new T.PlaneGeometry(3.6, 1.5), new T.MeshStandardMaterial({ map: mkTex(bq), roughness: 0.82 }))
  bm.position.set(-10.0, YG + 1.98, -2.72); grp.add(bm)
 }
 // Museum Exhibition Vitrine (antique brass telescope, prism & vintage oscilloscope)
 box(-15.5, YG + 0.44, 2.24, 2.2, 0.86, 0.72, mWalnut)
 box(-15.5, YG + 1.36, 2.24, 2.12, 0.96, 0.66, mGlass, 0, false)
 box(-15.5, YG + 1.88, 2.24, 2.24, 0.08, 0.74, mBronze)
 for (const fx of [-1.06, 1.06]) for (const fz of [-0.32, 0.32]) box(-15.5 + fx, YG + 1.36, 2.24 + fz, 0.04, 0.98, 0.04, mBronze)
 const vitScope = new T.Mesh(new T.CylinderGeometry(0.055, 0.085, 1.0, 12), mBrass)
 vitScope.position.set(-15.9, YG + 1.24, 2.24); vitScope.rotation.z = pi / 2 - 0.24; grp.add(vitScope)
 const vitPrism = new T.Mesh(new T.ConeGeometry(0.16, 0.28, 3), mChrome)
 vitPrism.position.set(-15.0, YG + 1.08, 2.24); grp.add(vitPrism)
 addAO(-15.5, YG, 2.24, 2.45, 0.95)
 // Coffee & Snack Vending Machine (Otomat)
 box(-12.2, YG + 1.04, 2.28, 1.08, 2.04, 0.82, mDark)
 box(-12.2, YG + 1.18, 1.86, 0.78, 1.24, 0.03, new T.MeshBasicMaterial({ color: 0xffeec8 }), 0, false)
 for (let r = 0; r < 4; r++) box(-12.2, YG + 0.72 + r * 0.28, 1.84, 0.72, 0.07, 0.04, r % 2 ? mRed : mSteel)
 addAO(-12.2, YG, 2.28, 1.35, 1.05)
 // Warm slide13 slatted teak benches & student study tables along the bright sunlit gallery!
 addSlattedBench(-19.5, YG, -2.18, 2.8, 0)
 addSlattedBench(-25.5, YG, -2.18, 2.8, 0)
 addStudyTable(-22.5, YG, 1.95, 2.1, 0.88, 0, { laptop: true, note: true })
 addInonuArmchair(-22.5, YG, 1.25, pi, false)
 addStudyTable(-28.8, YG, 1.95, 2.1, 0.88, 0, { note: true })
 addInonuArmchair(-28.8, YG, 1.25, pi, true)
 addSlattedBench(-38.8, YG, 2.18, 2.6, pi)
 addSlattedBench(-39.5, YG, -2.18, 2.6, 0)
 // Dark cast-iron radiators along corridor sills & potted ficus plants (individually modeled 3D leaves!)
 for (const rx of [-15.5, -29.5]) addRadiator(rx, YG, -2.68, 1.6, 0)
 for (const rx of [-18.8, -32.8]) addRadiator(rx, YG, 2.68, 1.6, pi)
 addPottedFicus(T, grp, -1.45, YG + 0.01, -2.2, 1.08)
 addPottedFicus(T, grp, -13.6, YG + 0.01, 2.25, 1.15)
 addPottedFicus(T, grp, -31.0, YG + 0.01, -2.25, 1.08)
 addPottedFicus(T, grp, -42.6, YG + 0.01, 2.25, 1.18)
 // Hanging brass-bordered directional signs
 addHangSign(-6.0, YG + 3.22, 1.95, 0, '↓ BİZİM KANTİN (FİZİK KANTİNİ)', 2.15)
 addHangSign(-17.0, YG + 3.22, 0, pi / 2, '← ANA BİNA · Z–4. KAT · P1 AMFİ', 2.35)
 addHangSign(-34.0, YG + 3.22, -1.95, 0, '↑ P BİNASI · P1 BÜYÜK AMFİ', 2.05)
 addHangSign(-42.0, YG + 3.22, 0, pi / 2, '← MERDİVENLER · ASANSÖR · KATLAR', 2.45)

 // =========================================================================
 // PART B: BİZİM KANTİN / FİZİK KANTİNİ (Exact OSM (-5.1, 6.0)!)
 // Walk right in from Entrance Gallery at x ∈ [-7.4, -4.6], z = 2.95!
 // =========================================================================
 {
  const kx = -5.9, kz = 6.3, kw = 8.4, kd = 6.6
  box(kx, YG - 0.06, kz, kw, 0.14, kd, mTerKantin, 0, false)
  box(kx, YG + 3.92, kz, kw, 0.18, kd, mCeil, 0, false)
  // Solid interior brick & concrete perimeter walls (sunlit south window + open north entry!)
  box(-10.0, YG + 1.95, kz, 0.18, 3.9, kd, mBrickSalmon) // west accent brick wall
  box(-1.8, YG + 1.95, kz, 0.18, 3.9, kd, mCastInt) // east concrete wall
  // South wall with wide sunlit window
  box(kx, YG + 0.55, 9.52, kw, 1.1, 0.18, mCastInt)
  box(kx, YG + 3.45, 9.52, kw, 0.9, 0.18, mCastInt)
  box(-9.2, YG + 2.0, 9.52, 1.6, 2.2, 0.18, mCastInt)
  box(-2.6, YG + 2.0, 9.52, 1.6, 2.2, 0.18, mCastInt)
  box(kx, YG + 2.0, 9.52, 5.2, 2.0, 0.06, mGlass, 0, false)
  for (const mx of [-7.2, -5.9, -4.6]) box(mx, YG + 2.0, 9.50, 0.06, 2.0, 0.09, mBronze)
  // Service counter along west brick wall (espresso, brass semaver, glass pastry/tost case!)
  box(-8.55, YG + 0.50, kz + 0.2, 1.05, 1.0, 4.4, mWalnut)
  box(-8.55, YG + 1.04, kz + 0.2, 1.18, 0.07, 4.5, mOak)
  box(-8.55, YG + 1.38, kz + 1.35, 0.72, 0.62, 1.45, mGlass, 0, false) // pastry display
  const mCrust = new T.MeshStandardMaterial({ color: 0xb8742a, roughness: 0.78 })
  for (let p = 0; p < 3; p++){
   box(-8.55, YG + 1.18 + p * 0.16, kz + 1.35, 0.52, 0.03, 1.15, mAmber, 0, false)
   for (let k = -2; k <= 2; k++){
    const it = p === 0
     ? new T.Mesh(new T.TorusGeometry(0.065, 0.024, 6, 12), mCrust)
     : new T.Mesh(new T.SphereGeometry(0.055, 8, 6), p === 1 ? mCrust : mAmber)
    it.position.set(-8.55 + (k % 2) * 0.08, YG + 1.225 + p * 0.16, kz + 1.35 + k * 0.21)
    if (p === 0) it.rotation.x = pi / 2; else it.scale.set(1.2, 0.65, 1.0)
    grp.add(it)
   }
  }
  // Brass tea semaver (base rim, lid, porcelain teapot with lid/handle/spout, faucet) + detailed espresso machine
  const semBase = new T.Mesh(new T.CylinderGeometry(0.19, 0.21, 0.08, 16), mBronze); semBase.position.set(-8.55, YG + 1.11, kz - 0.8); grp.add(semBase)
  const sem = new T.Mesh(new T.CylinderGeometry(0.17, 0.16, 0.52, 16), mBrass); sem.position.set(-8.55, YG + 1.40, kz - 0.8); grp.add(sem)
  const semRim = new T.Mesh(new T.CylinderGeometry(0.185, 0.185, 0.04, 16), mBronze); semRim.position.set(-8.55, YG + 1.66, kz - 0.8); grp.add(semRim)
  for (const sz of [-0.99, -0.61]) box(-8.55, YG + 1.44, kz + sz, 0.04, 0.14, 0.04, mDark, 0, false)
  const pot = new T.Mesh(new T.SphereGeometry(0.105, 14, 10), mWhite); pot.scale.set(1.05, 0.78, 1.05); pot.position.set(-8.55, YG + 1.75, kz - 0.8); grp.add(pot)
  const potLid = new T.Mesh(new T.CylinderGeometry(0.065, 0.075, 0.025, 12), mBronze); potLid.position.set(-8.55, YG + 1.83, kz - 0.8); grp.add(potLid)
  const potH = new T.Mesh(new T.TorusGeometry(0.055, 0.014, 6, 10, pi), mWhite); potH.position.set(-8.65, YG + 1.75, kz - 0.8); potH.rotation.z = pi / 2; grp.add(potH)
  box(-8.44, YG + 1.77, kz - 0.8, 0.07, 0.022, 0.022, mWhite, 0.35, false)
  box(-8.36, YG + 1.24, kz - 0.8, 0.09, 0.025, 0.025, mBronze, 0, false)
  box(-8.33, YG + 1.28, kz - 0.8, 0.025, 0.055, 0.025, mDark, 0, false)
  box(-8.55, YG + 1.32, kz - 1.55, 0.54, 0.48, 0.68, mSteel)
  box(-8.55, YG + 1.58, kz - 1.55, 0.50, 0.04, 0.64, mBronze) // cup-warmer rail
  for (let mc = -1; mc <= 1; mc++){
   const mug = new T.Mesh(new T.CylinderGeometry(0.036, 0.03, 0.075, 10), mWhite); mug.position.set(-8.52, YG + 1.64, kz - 1.55 + mc * 0.14); grp.add(mug)
  }
  box(-8.27, YG + 1.28, kz - 1.55, 0.03, 0.32, 0.58, mDark, 0, false)
  box(-8.22, YG + 1.11, kz - 1.55, 0.14, 0.035, 0.60, mChrome, 0, false)
  for (const ez of [-1.70, -1.40]){
   const grpH = new T.Mesh(new T.CylinderGeometry(0.045, 0.04, 0.05, 10), mChrome); grpH.position.set(-8.24, YG + 1.34, kz + ez); grp.add(grpH)
   box(-8.15, YG + 1.32, kz + ez, 0.14, 0.024, 0.024, mDark, 0, false)
  }
  const eGauge = new T.Mesh(new T.CylinderGeometry(0.032, 0.032, 0.02, 10), mWhite); eGauge.rotation.z = pi / 2; eGauge.position.set(-8.26, YG + 1.48, kz - 1.55); grp.add(eGauge)
  // Walnut wall shelf with tea canisters & ceramic mugs behind counter
  box(-9.76, YG + 1.72, kz + 1.95, 0.28, 0.04, 1.15, mWalnut)
  for (let k = 0; k < 4; k++){
   const can = new T.Mesh(new T.CylinderGeometry(0.065, 0.065, 0.18, 10), k % 2 ? mRed : mBronze)
   can.position.set(-9.74, YG + 1.83, kz + 1.55 + k * 0.24); grp.add(can)
  }
  // Chalkboard menu on west wall
  const mq = mkCtx(512, 256)
  mq.fillStyle = '#191d1c'; mq.fillRect(0, 0, 512, 256); mq.strokeStyle = '#c88c42'; mq.lineWidth = 10; mq.strokeRect(5, 5, 502, 246)
  mq.fillStyle = '#ffd984'; mq.font = '800 32px Georgia,serif'; mq.textAlign = 'center'; mq.fillText('BİZİM KANTİN · FİZİK', 256, 52)
  const menuRows = [
   ['Çay / Fincan Çay', 'Taze Dem'],
   ['Türk Kahvesi / Filtre', 'Sıcak'],
   ['Kaşarlı / Karışık Tost', 'Izgara'],
   ['Simit · Poğaça · Börek', 'Fırından']
  ]
  menuRows.forEach(([lt, rt], i) => {
   const yy = 108 + i * 38
   mq.fillStyle = '#f2eee6'; mq.font = '600 22px monospace'; mq.textAlign = 'left'; mq.fillText(lt, 38, yy)
   mq.fillStyle = '#f5c96b'; mq.font = '600 20px monospace'; mq.textAlign = 'right'; mq.fillText(rt, 474, yy)
  })
  const mm = new T.Mesh(new T.PlaneGeometry(2.6, 1.3), new T.MeshStandardMaterial({ map: mkTex(mq), roughness: 0.7 }))
  mm.position.set(-9.86, YG + 2.28, kz); mm.rotation.y = pi / 2; grp.add(mm)
  // Warm pendant lamps & 3 round bistro tables with crimson/wood chairs
  for (const [tx, tz] of [[-4.2, 5.2], [-3.8, 7.8], [-6.2, 8.0]]){
   const top = new T.Mesh(new T.CylinderGeometry(0.56, 0.56, 0.05, 16), mOak); top.position.set(tx, YG + 0.74, tz); top.castShadow = true; grp.add(top)
   const cup = new T.Mesh(new T.CylinderGeometry(0.038, 0.032, 0.075, 10), mWhite); cup.position.set(tx + 0.16, YG + 0.80, tz - 0.10); grp.add(cup)
   const ped = new T.Mesh(new T.CylinderGeometry(0.045, 0.045, 0.72, 8), mDark); ped.position.set(tx, YG + 0.36, tz); grp.add(ped)
   const foot = new T.Mesh(new T.CylinderGeometry(0.26, 0.28, 0.04, 12), mDark); foot.position.set(tx, YG + 0.02, tz); grp.add(foot)
   addAO(tx, YG, tz, 1.35, 1.35)
   addInonuArmchair(tx - 0.68, YG, tz, pi / 2, true)
   addInonuArmchair(tx + 0.68, YG, tz, -pi / 2, false)
   // Warm pendant bulb hanging above each table
   box(tx, YG + 3.25, tz, 0.018, 1.25, 0.018, mDark, 0, false)
   const sh = new T.Mesh(new T.ConeGeometry(0.24, 0.22, 12, 1, true), mBronze); sh.position.set(tx, YG + 2.62, tz); grp.add(sh)
   const bb = new T.Mesh(new T.SphereGeometry(0.08, 8, 8), mGlowWarm); bb.position.set(tx, YG + 2.54, tz); grp.add(bb)
  }
  addLight(kx, YG + 3.1, kz, 0xffd79a, 11, 13)
  addPottedFicus(T, grp, -2.55, YG + 0.01, 4.0, 1.0)
 }

 // =========================================================================
 // PART C: P BİNASI → GRAND DOUBLE-HEIGHT P1 BÜYÜK AMFİ (x:-50..-32, z:-30..-12)
 // 100% cleanly inside P Binası's exact OSM core, clear of the south notch at z=-10.5!
 // =========================================================================
 // Glazed connector bridge + P-foyer (x: -35.8..-32.2, z: -12.2..-2.95, y = 1.85)
 box(-34.0, YG - 0.06, -7.55, 3.6, 0.14, 9.4, mTerHall, 0, false)
 box(-34.0, YG + 3.65, -7.55, 3.8, 0.18, 9.4, mCastInt, 0, false)
 for (const sx of [-35.75, -32.25]){
  box(sx, YG + 0.45, -7.55, 0.16, 0.9, 9.2, mBrickSalmon)
  box(sx, YG + 2.25, -7.55, 0.06, 2.7, 9.2, mGlass, 0, false)
 }
 {
  const ax = -41.0, zOff = -5.0, yPit = -0.85, yTop = 1.85, yCeil = 7.35
  box(-50.0, 3.25, -16.0 + zOff, 0.24, 8.4, 18.2, mAcoustic)
  box(-32.0, 3.25, -16.0 + zOff, 0.24, 8.4, 18.2, mAcoustic)
  box(ax, 3.25, -25.0 + zOff, 18.2, 8.4, 0.24, mBrickSalmon)
  box(-43.0, 3.25, -7.0 + zOff, 14.2, 8.4, 0.24, mCastInt)
  box(-34.0, 6.2, -7.0 + zOff, 3.8, 2.4, 0.24, mCastInt)
  box(ax, yCeil, -16.0 + zOff, 18.2, 0.24, 18.2, mAcousticCeil, 0, false)
  for (const [sx, sz] of [[-46, -12], [-36, -12], [-46, -20], [-36, -20]]){
   box(sx, yCeil - 0.16, sz + zOff, 3.6, 0.28, 3.6, mCastInt, 0, false)
   box(sx, yCeil - 0.10, sz + zOff, 3.1, 0.05, 3.1, mGlowWarm, 0, false)
  }
  box(ax, yTop - 0.08, -8.4 + zOff, 18.0, 0.18, 2.9, mTerRoom, 0, false)
  box(ax, yPit - 0.08, -22.4 + zOff, 18.0, 0.18, 5.4, mTerRoom, 0, false)
  const ROWS = 8
  for (let r = 0; r < ROWS; r++){
   const rz = -10.4 - r * 1.28 + zOff
   const ry = yTop - 0.30 - r * 0.32
   box(ax, ry - 0.22, rz, 17.8, 0.44, 1.30, mCarpetAmfi, 0, false)
   box(ax, ry + 0.01, rz - 0.62, 17.8, 0.015, 0.05, mBrass, 0, false)
   const blocks = [[-46.8, 4.8], [-41.0, 5.2], [-35.2, 4.8]]
   for (const [bx, bw] of blocks){
    box(bx, ry + 0.74, rz - 0.34, bw, 0.06, 0.44, mOak)
    box(bx, ry + 0.40, rz - 0.50, bw, 0.66, 0.05, mWalnut)
    for (let sx of [-bw * 0.44, 0, bw * 0.44]) box(bx + sx, ry + 0.36, rz - 0.34, 0.05, 0.72, 0.05, mDark)
    const seats = Math.floor(bw / 0.66)
    for (let s = 0; s < seats; s++){
     const sx = bx - bw * 0.5 + (s + 0.5) * (bw / seats)
     box(sx, ry + 0.42, rz + 0.22, 0.48, 0.08, 0.42, mCrimson)
     const bk = box(sx, ry + 0.72, rz + 0.40, 0.48, 0.48, 0.07, mCrimson); bk.rotation.x = 0.14
     box(sx, ry + 0.22, rz + 0.28, 0.05, 0.42, 0.05, mDark)
     if ((r * 7 + s * 3 + Math.round(bx)) % 11 === 0) box(sx, ry + 0.785, rz - 0.30, 0.22, 0.015, 0.28, mWhite, 0.12, false)
     if ((r === 4 && s === 2 && Math.abs(bx + 41) < 1) || (r === 2 && s === 1 && bx < -44)){
      box(sx, ry + 0.785, rz - 0.30, 0.32, 0.015, 0.22, mDark, 0, false)
      const ld = box(sx, ry + 0.89, rz - 0.40, 0.32, 0.20, 0.012, mDark, 0, false); ld.rotation.x = -0.22
     }
    }
   }
  }
  const p1Board = new T.Mesh(new T.PlaneGeometry(7.2, 3.1), new T.MeshStandardMaterial({ map: boardTex, roughness: 0.84 }))
  p1Board.position.set(ax, yPit + 2.55, -24.82 + zOff); grp.add(p1Board)
  box(ax, yPit + 0.96, -24.72 + zOff, 7.1, 0.08, 0.18, mOak)
  box(ax, yPit + 5.18, -24.76 + zOff, 5.2, 1.62, 0.06, mWhite, 0, false)
  box(ax, yPit + 6.04, -24.73 + zOff, 5.45, 0.14, 0.18, mDark, 0, false)
  addWallClock(ax + 5.4, yPit + 4.8, -24.82 + zOff, 0)
  addPoster(ax - 6.2, yPit + 3.0, -24.82 + zOff, 0, 'FEZA GÜRSEY', '1921 – 1992', 'SU(6) · E₆ · ODTÜ Fizik', 'ψ → exp(iγ₅α) ψ', '#1c2c3c', 1.1, 1.45)
  addPoster(ax + 6.2, yPit + 3.0, -24.82 + zOff, 0, 'ERDAL İNÖNÜ', '1926 – 2007', 'İnönü-Wigner · Kurucu', '[J, P] → 0', '#362124', 1.1, 1.45)
  box(ax - 1.2, yPit + 0.62, -22.2 + zOff, 0.92, 1.24, 0.78, mWalnut)
  box(ax - 1.2, yPit + 1.28, -22.2 + zOff, 1.02, 0.06, 0.88, mOak)
  box(ax - 1.2, yPit + 1.48, -22.0 + zOff, 0.025, 0.34, 0.025, mDark)
  box(ax + 2.2, yPit + 0.46, -22.4 + zOff, 3.2, 0.92, 0.92, mEpoxy)
  addOscilloscope(ax + 1.6, yPit + 0.92, -22.4 + zOff, 0)
  box(-34.0, yTop + 3.15, -7.18 + zOff, 0.72, 0.24, 0.04, mGlowExit, 0, false)
  addLight(ax, yPit + 5.8, -21.5 + zOff, 0xfff0d0, 18, 22)
  addLight(ax - 4.5, 5.8, -14.0 + zOff, 0xffe2b4, 14, 20)
  addLight(ax + 4.5, 5.8, -14.0 + zOff, 0xffe2b4, 14, 20)
 }

 // =========================================================================
 // PART D: MAIN BUILDING 5-STORY CENTRAL SPINE (x: -56.6..-44.3, z: -6..40.5)
 // Floors: Z=0.0, 1=4.0, 2=8.0, 3=12.0, 4=16.0 (each 4.0m floor-to-floor!)
 // =========================================================================
 const SX = -50.45, SW = 12.2 // spine center & width (x: -56.55..-44.35)

 // D1. GRAND ATRIUM & SCULPTURAL STAIRCASE CORE (z: -5.8..12.0, inspired by slide13_0.jpg!)
 // Floor Z (y=0.0) solid base slab across full spine
 box(SX, -0.10, 17.2, SW, 0.20, 46.6, mTerAtrium, 0, false)
 // Monumental round cylindrical exposed concrete columns rising through ALL 5 FLOORS (slide13_0.jpg!)
 for (const cx of [-53.8, -47.2]) for (const cz of [-2.8, 3.8, 10.6]){
  const col = new T.Mesh(new T.CylinderGeometry(0.38, 0.40, 19.9, 18), mCastInt)
  col.position.set(cx, 9.95, cz); col.castShadow = true; col.receiveShadow = true; grp.add(col)
  addAO(cx, 0, cz, 1.35, 1.35)
 }
 // Tall multi-floor Atrium West/East multi-pane bronze window mullions + perimeter baseboards
 box(SX, 10.0, -5.9, SW, 20.0, 0.22, mCastInt) // north tower wall
 box(SX, 10.0, 40.5, SW, 20.0, 0.24, mCastInt) // south end wall
 // Solid board-formed concrete elevator shaft wall behind twin elevators + office backing on west atrium!
 box(-56.42, 10.0, 0.0, 0.26, 20.0, 6.2, mCastInt)
 box(-56.42, 12.0, 7.8, 0.22, 16.0, 6.4, mCastInt) // backing wall for office doors 101/102..401/402!
 // Twin stainless-steel Elevator Core (west side of atrium at x = -56.2, z = 0.0, ALL 5 floors!)
 for (const fy of [0, 4, 8, 12, 16]){
  for (const ez of [-1.25, 1.25]){
   box(-56.22, fy + 1.20, ez, 0.12, 2.38, 1.75, mSteel)
   box(-56.14, fy + 1.20, ez, 0.03, 2.38, 0.03, mDark)
   box(-56.22, fy + 2.58, ez, 0.08, 0.24, 0.72, mDark)
   box(-56.16, fy + 2.58, ez, 0.02, 0.12, 0.44, new T.MeshBasicMaterial({ color: 0xffaa28 }), 0, false)
  }
  // Floor number monumental typography sign painted directly onto the north concrete core wall!
  const fq = mkCtx(256, 128)
  fq.fillStyle = '#c9c2b4'; fq.fillRect(0, 0, 256, 128)
  const fName = fy === 0 ? 'Z' : String(fy / 4)
  const fSub = fy === 0 ? 'LAB-Z1' : fy === 4 ? 'ERDAL İNÖNÜ' : fy === 8 ? 'MODERN LAB' : fy === 12 ? 'C. ERGİNSOY' : 'ASTROFİZİK'
  fq.fillStyle = '#8f2028'; fq.font = '800 68px -apple-system,Arial'; fq.fillText(fName, 18, 78)
  fq.fillStyle = '#1f2326'; fq.font = '700 22px -apple-system,Arial'; fq.fillText(fSub, 86, 54, 158)
  fq.fillStyle = '#4f4a42'; fq.font = '600 16px Arial'; fq.fillText('FİZİK BÖLÜMÜ', 86, 82)
  const fm = new T.Mesh(new T.PlaneGeometry(1.75, 0.88), new T.MeshStandardMaterial({ map: mkTex(fq), roughness: 0.75 }))
  fm.position.set(-53.2, fy + 2.15, -5.75); grp.add(fm)
 }
 // Mezzanine Entrance Bridge Landing (y = 1.85, x: -49.2..-44.2, z: -3.2..3.2) receiving Entrance Gallery!
 box(-46.7, YG - 0.10, 0, 5.2, 0.20, 6.4, mSlabAtrium, 0, false)
 addGalleryRail(-49.2, -3.2, -49.2, 3.2, YG)
 // Split-level sculptural stairs from Mezzanine (y=1.85):
 //   North flight: goes DOWN from z=-3.2 (y=1.85) to z=-5.6 (y=0.0) -> Zemin Kat!
 //   South flight: goes UP   from z=+3.2 (y=1.85) to z=+6.6 (y=4.0) -> 1. Kat!
 addStairFlight(-46.8, YG, -3.1, 0.0, -5.6, 2.35, 10, true, true)
 addStairFlight(-46.8, YG,  3.1, 4.0,  6.6, 2.35, 11, true, true)

 // Upper floor slabs (1=4.0, 2=8.0, 3=12.0, 4=16.0) with open double-height Atrium Gallery Void!
 // Atrium stairwell opening on x ∈ [-52.6, -48.2], z ∈ [-2.2, 7.2] so you look UP & DOWN through ALL 5 floors!
 for (let fl = 1; fl <= 4; fl++){
  const fy = fl * 4.0
  // Full hall south of atrium (terrazzo top + clean board-formed concrete ceiling underside!)
  box(SX, fy - 0.12, 25.65, SW, 0.24, 29.8, mSlabRoom, 0, false)
  // Atrium west balcony (x: -56.55..-52.6, z: -5.8..10.8) — elevator lobby!
  box(-54.58, fy - 0.12, 2.5, 3.95, 0.24, 16.8, mSlabAtrium, 0, false)
  // Atrium east balcony (x: -48.2..-44.35, z: -5.8..10.8) — sunlit window gallery!
  if (fl === 1){
   // Leave landing open for south split-level stair arriving at z = 6.6!
   box(-46.28, fy - 0.12, 8.7, 3.85, 0.24, 4.3, mSlabAtrium, 0, false)
   box(-46.28, fy - 0.12, -4.4, 3.85, 0.24, 2.8, mSlabAtrium, 0, false)
  } else {
   box(-46.28, fy - 0.12, 2.5, 3.85, 0.24, 16.8, mSlabAtrium, 0, false)
  }
  // Atrium north landing (x: -52.6..-48.2, z: -5.8..-2.2) & south landing (z: 7.2..10.8)
  box(-50.4, fy - 0.12, -4.0, 4.5, 0.24, 3.6, mSlabAtrium, 0, false)
  box(-50.4, fy - 0.12, 9.0, 4.5, 0.24, 3.6, mSlabAtrium, 0, false)
  // Sleek glass & walnut atrium gallery railings around central void!
  addGalleryRail(-52.6, -2.2, -52.6, 7.2, fy)
  if (fl >= 2) addGalleryRail(-48.2, -2.2, -48.2, 7.2, fy)
  addGalleryRail(-52.6, -2.2, -48.2, -2.2, fy)
  // Inter-floor sculptural concrete staircase (1→2, 2→3, 3→4) with half-landing!
  if (fl < 4){
   addStairFlight(-51.4, fy, 7.2, fy + 2.0, 2.2, 1.9, 11, true, true)
   box(-50.4, fy + 1.90, 1.1, 4.1, 0.20, 2.2, mCastInt, 0, true) // mid-landing
   addStairFlight(-49.3, fy + 2.0, 2.2, fy + 4.0, 7.2, 1.9, 11, true, true)
  }
  // Exposed ceiling beams & recessed warm LED strips + atrium light
  for (let bz = 14; bz <= 38; bz += 4.2){
   box(SX, fy + 3.74, bz, SW - 0.3, 0.26, 0.30, mCastInt, 0, false)
   box(SX, fy + 3.84, bz - 2.1, 2.6, 0.04, 0.34, mGlowWarm, 0, false)
  }
  // Solid interior walls separating North Wing junctions (z: 12.0..25.0 + corner returns sealing facade seam!)
  for (const wx of [-56.48, -44.42]){
   box(wx, fy + 1.94, 18.5, 0.22, 3.88, 13.0, fl === 1 ? mBrickSalmon : mCastInt)
   box(wx < -50 ? -56.65 : -44.25, fy + 1.94, 24.88, 0.56, 3.88, 0.28, mCastInt)
  }
  // Translucent beige roller blinds (slideinonu1_0!) along sunlit courtyard windows (z: 25..40)
  for (const wx of [-56.35, -44.55]){
   box(wx, fy + 3.45, 32.8, 0.08, 0.42, 14.8, mBlind, 0, false)
  }
 }
 // Top ceiling over 4th floor (y = 19.9)
 box(SX, 19.88, 17.2, SW, 0.20, 46.6, mCeil, 0, false)
 // Giant sunlit atrium skylight in 4th floor roof pouring daylight down the entire 5-story stair void!
 box(-50.4, 19.82, 2.5, 4.4, 0.10, 9.2, mGlowWarm, 0, false)
 // Zemin Kat wing walls & ceiling beams
 for (let bz = 14; bz <= 38; bz += 4.2){
  box(SX, 3.74, bz, SW - 0.3, 0.26, 0.30, mCastInt, 0, false)
  box(SX, 3.84, bz - 2.1, 2.6, 0.04, 0.34, mGlowWarm, 0, false)
 }
 for (const wx of [-56.48, -44.42]){
  box(wx, 1.94, 18.5, 0.22, 3.88, 13.0, mCastInt)
  box(wx < -50 ? -56.65 : -44.25, 1.94, 24.88, 0.56, 3.88, 0.28, mCastInt)
 }

 // Iconic slide13_0 Atrium Ground-Floor Built-in Benches & Student Study Tables!
 addSlattedBench(-51.6, 0, 8.8, 3.6, pi)
 addStudyTable(-54.2, 0, 6.2, 1.8, 0.9, pi / 2, { laptop: true })
 addInonuArmchair(-53.4, 0, 6.2, -pi / 2, false)
 addPottedFicus(T, grp, -55.4, 0.01, -4.5, 1.25)
 addPottedFicus(T, grp, -45.6, 0.01, 10.2, 1.20)
 addLight(-50.4, 3.4, 2.5, 0xffe4b5, 11, 16)
 addLight(-50.4, 11.4, 2.5, 0xffe6bc, 12, 18)
 addLight(-50.4, 19.0, 2.5, 0xfff2d8, 15, 20)

 // =========================================================================
 // FLOOR Z (y = 0.0): PHYS 105/106 GENEL FİZİK ÖĞRENCİ LABI (LAB-Z1)
 // =========================================================================
 {
  const fy = 0.0
  // Glazed glass-and-brick partition with open doorway at z = 12.0
  box(-53.6, fy + 1.94, 11.8, 5.6, 3.88, 0.18, mCastInt)
  box(-47.2, fy + 1.94, 11.8, 5.6, 3.88, 0.18, mCastInt)
  box(SX, fy + 3.35, 11.8, 1.8, 1.05, 0.18, mCastInt)
  addHangSign(SX, fy + 3.25, 11.2, 0, 'LAB-Z1 · PHYS 105 / 106 GENEL FİZİK', 2.8)
  // 6 long black-epoxy student lab benches with air tracks, power supplies, oscilloscopes & stools!
  for (let r = 0; r < 3; r++) for (const bx of [-53.4, -47.5]){
   const bz = 16.5 + r * 4.6
   box(bx, fy + 0.45, bz, 3.4, 0.88, 1.15, mWalnut)
   box(bx, fy + 0.92, bz, 3.55, 0.06, 1.25, mEpoxy)
   addAO(bx, fy, bz, 3.8, 1.5)
   // Aluminum air-track rail
   box(bx + 0.5, fy + 0.99, bz, 1.65, 0.06, 0.08, mSteel)
   addOscilloscope(bx - 1.0, fy + 0.95, bz, pi)
   for (const sx of [-1.1, 0, 1.1]) for (const sz of [-0.95, 0.95]){
    const st = new T.Mesh(new T.CylinderGeometry(0.18, 0.18, 0.05, 12), mDark); st.position.set(bx + sx, fy + 0.62, bz + sz); grp.add(st)
    const lg = new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 0.60, 8), mSteel); lg.position.set(bx + sx, fy + 0.30, bz + sz); grp.add(lg)
   }
  }
  // Chalkboard & student lockers along sunlit south courtyard lounge (z: 30..40)
  const zb = new T.Mesh(new T.PlaneGeometry(4.4, 1.85), new T.MeshStandardMaterial({ map: boardTex, roughness: 0.85 }))
  zb.position.set(SX, fy + 2.1, 40.3); zb.rotation.y = pi; grp.add(zb)
  addSlattedBench(-55.6, fy, 33.0, 4.2, pi / 2)
  addSlattedBench(-45.3, fy, 33.0, 4.2, -pi / 2)
  addLight(SX, fy + 3.5, 20.0, 0xfff0d4, 12, 18)
  addLight(SX, fy + 3.5, 33.5, 0xffe8c2, 11, 18)
 }

 // =========================================================================
 // FLOOR 1 (y = 4.0): ERDAL İNÖNÜ ÇALIŞMA & OKUMA SALONU (slideinonu1/2!)
 // + Bölüm Başkanlığı & Sekreterlik (101-106)
 // =========================================================================
 {
  const fy = 4.0
  // Atrium office doors (west wall)
  addOfficeDoor(-56.42, fy, 6.2, pi / 2, '101', 'BÖLÜM BAŞKANLIĞI')
  addOfficeDoor(-56.42, fy, 9.2, pi / 2, '102', 'SEKRETERLİK')
  addHangSign(SX, fy + 3.25, 11.4, 0, 'ERDAL İNÖNÜ ÇALIŞMA VE OKUMA SALONU', 3.1)
  // HERO PIECE: Prof. Dr. Erdal İnönü's sculpted warm-amber pedestal table with glass top & brass plaque (slideinonu1/2!)
  const tx = SX, tz = 28.5
  box(tx, fy + 0.75, tz, 4.2, 0.14, 1.55, mAmber)
  box(tx, fy + 0.83, tz, 4.18, 0.02, 1.53, mGlassTable, 0, false) // gleaming glass sheet
  for (const px of [-1.25, 1.25]){
   // Flared sculpted mid-century wooden pedestal legs
   const ped = new T.Mesh(new T.CylinderGeometry(0.46, 0.30, 0.68, 12), mAmber)
   ped.position.set(tx + px, fy + 0.36, tz); ped.scale.set(1, 1, 0.72); ped.castShadow = true; grp.add(ped)
   box(tx + px, fy + 0.04, tz, 1.05, 0.08, 0.72, mWalnut)
  }
  addAO(tx, fy, tz, 4.8, 2.2)
  // Readable authentic brass dedication plaque (slideinonu2.jpg!)
  {
   const pq = mkCtx(384, 160)
   pq.fillStyle = '#c8a248'; pq.fillRect(0, 0, 384, 160)
   pq.strokeStyle = '#785a1c'; pq.lineWidth = 6; pq.strokeRect(4, 4, 376, 152)
   pq.fillStyle = '#1d1608'; pq.font = '700 22px Georgia,serif'; pq.textAlign = 'center'
   pq.fillText("Prof. Dr. Erdal İnönü'nün", 192, 52)
   pq.fillText('Çalışma Masası', 192, 92)
   pq.fillText('(1926-2007)', 192, 132)
   const pm = new T.Mesh(new T.PlaneGeometry(0.48, 0.18), new T.MeshStandardMaterial({ map: mkTex(pq), roughness: 0.28, metalness: 0.78 }))
   pm.position.set(tx + 0.6, fy + 0.75, tz - 0.785); pm.rotation.y = pi; grp.add(pm)
   const pm2 = pm.clone(); pm2.position.z = tz + 0.785; pm2.rotation.y = 0; grp.add(pm2)
  }
  // Notebooks, open laptop & water bottle on Erdal İnönü's table
  box(tx - 0.8, fy + 0.855, tz + 0.2, 0.34, 0.016, 0.24, mDark, 0.25, false)
  const ilid = box(tx - 0.84, fy + 0.96, tz + 0.32, 0.34, 0.22, 0.014, mDark, 0.25, false); ilid.rotation.x = 0.22
  box(tx + 0.4, fy + 0.855, tz - 0.15, 0.26, 0.015, 0.34, mWhite, -0.15, false)
  // Iconic curved crimson-red chrome-wire-leg armchairs & wood-framed charcoal end chairs (slideinonu1_0!)
  for (const ax of [-1.25, 0, 1.25]){
   addInonuArmchair(tx + ax, fy, tz - 1.18, 0, true)
   addInonuArmchair(tx + ax, fy, tz + 1.18, pi, true)
  }
  addInonuArmchair(tx - 2.52, fy, tz, pi / 2, false)
  addInonuArmchair(tx + 2.52, fy, tz, -pi / 2, false)

  // Secondary reading tables with green banker lamps (z: 18 & 36)
  for (const [rx, rz] of [[-53.6, 35.5], [-47.3, 35.5], [-53.6, 19.5], [-47.3, 19.5]]){
   addStudyTable(rx, fy, rz, 2.2, 1.05, 0, { lamp: true, laptop: rz < 25 })
   addInonuArmchair(rx - 0.5, fy, rz - 0.88, 0, true)
   addInonuArmchair(rx + 0.5, fy, rz + 0.88, pi, false)
  }
  // Tall walnut physics bookshelves & slide17_0 slanted periodical display racks against salmon brick walls!
  addBookshelf(-56.05, fy, 15.6, pi / 2, 2.3, 2.35, false)
  addBookshelf(-56.05, fy, 18.6, pi / 2, 2.3, 2.35, false)
  addBookshelf(-56.05, fy, 21.8, pi / 2, 2.1, 1.65, true) // slanted magazine rack!
  addBookshelf(-44.85, fy, 15.6, -pi / 2, 2.3, 2.35, false)
  addBookshelf(-44.85, fy, 18.6, -pi / 2, 2.3, 2.35, false)
  addBookshelf(-44.85, fy, 21.8, -pi / 2, 2.1, 1.65, true)
  // Dark cast-iron radiators (slideinonu1_0 right wall!)
  addRadiator(-44.75, fy, 27.5, 1.85, -pi / 2)
  addRadiator(-56.15, fy, 27.5, 1.85, pi / 2)
  // South brick/concrete tribute gallery wall (Feza Gürsey, Erdal İnönü, Cavit Erginsoy, Nebula photo from slide17!)
  addPoster(SX - 3.0, fy + 2.15, 40.32, pi, 'FEZA GÜRSEY', '1921 – 1992', 'SU(6) · E₆ · ODTÜ Fizik', 'ψ → exp(iγ₅α) ψ', '#1c2c3c', 1.05, 1.38)
  addPoster(SX, fy + 2.15, 40.32, pi, 'ERDAL İNÖNÜ', '1926 – 2007', 'İnönü-Wigner · Kurucu', '[J, P] → 0', '#362124', 1.15, 1.48)
  addPoster(SX + 3.0, fy + 2.15, 40.32, pi, 'CAVİT ERGİNSOY', '1924 – 1967', 'Katıhal · Kanal Olayı', 'nᵢ → e⁻ + h⁺', '#1f332c', 1.05, 1.38)
  // Low mid-century credenza cabinet under the tribute posters with curated books & desk lamp
  box(SX, fy + 0.44, 39.8, 3.8, 0.86, 0.58, mWalnut)
  box(SX, fy + 0.885, 39.8, 3.88, 0.04, 0.62, mOak)
  for (let b = 0; b < 3; b++) box(SX - 1.25, fy + 0.925 + b * 0.038, 39.78, 0.28 - b * 0.02, 0.032, 0.22, b === 0 ? mCrimson : b === 1 ? mCharcoal : mAmber, b * 0.08, false)
  for (let b = 0; b < 4; b++) box(SX + 1.05 + b * 0.048, fy + 1.04, 39.78, 0.038, 0.26, 0.20, b % 2 ? mCharcoal : mCrimson, 0, false)
  box(SX, fy + 0.99, 39.76, 0.36, 0.20, 0.04, mBronze, 0, false) // framed archival photograph stand
  addAO(SX, fy, 39.8, 4.1, 0.85)
  addPottedFicus(T, grp, -55.4, fy + 0.01, 39.2, 1.25)
  addPottedFicus(T, grp, -45.5, fy + 0.01, 39.2, 1.25)
  addWallClock(SX, fy + 3.25, 12.0, pi)
  addLight(SX, fy + 3.4, 19.5, 0xffe4b6, 12, 18)
  addLight(SX, fy + 3.4, 29.5, 0xffdfaa, 14, 18)
  addLight(SX, fy + 3.4, 37.5, 0xffe6bc, 10, 16)
 }

 // =========================================================================
 // FLOOR 2 (y = 8.0): INTERACTIVE MODERN PHYSICS & OPTICS/LAZER LAB (LAB-21)
 // =========================================================================
 const fy2 = 8.0
 addOfficeDoor(-56.42, fy2, 6.2, pi / 2, '201', 'OPTİK & FOTONİK')
 addOfficeDoor(-56.42, fy2, 9.2, pi / 2, '202', 'YOĞUN MADDE')
 addHangSign(SX, fy2 + 3.25, 11.4, 0, 'LAB-21 · MODERN FİZİK & OPTİK LAZER', 3.0)

 // Centerpiece Optical Isolation Breadboard Bench with 4 pneumatic chrome legs & grid pattern!
 const lx = -50.4, lz = 23.0
 const bbQ = mkCtx(256, 128); bbQ.fillStyle = '#c8cfd4'; bbQ.fillRect(0, 0, 256, 128); bbQ.fillStyle = '#50565c'
 for (let gx = 8; gx < 256; gx += 12) for (let gy = 8; gy < 128; gy += 12) bbQ.fillRect(gx, gy, 3, 3)
 const mBread = new T.MeshStandardMaterial({ map: mkTex(bbQ), roughness: 0.30, metalness: 0.72 })
 box(lx, fy2 + 0.88, lz, 4.35, 0.18, 1.78, mDark)
 box(lx, fy2 + 0.99, lz, 4.30, 0.04, 1.72, mBread)
 for (const px of [-1.75, 1.75]) for (const pz of [-0.62, 0.62]){
  const leg = new T.Mesh(new T.CylinderGeometry(0.11, 0.13, 0.80, 12), mDark); leg.position.set(lx + px, fy2 + 0.40, lz + pz); grp.add(leg)
  const collar = new T.Mesh(new T.CylinderGeometry(0.14, 0.14, 0.10, 12), mChrome); collar.position.set(lx + px, fy2 + 0.72, lz + pz); grp.add(collar)
 }
 // Extra glass beamsplitter cube & optical prism props on breadboard
 const prismP = new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.16, 3), mGlassTable); prismP.position.set(lx - 0.15, fy2 + 1.12, lz + 0.35); grp.add(prismP)
 addOscilloscope(lx + 1.55, fy2 + 1.01, lz - 0.48, 2.65)
 addAO(lx, fy2, lz, 4.8, 2.2)
 // He-Ne Laser emitter
 box(lx - 1.45, fy2 + 1.12, lz, 0.56, 0.18, 0.18, mRed)
 // Rotatable mirror mount (pivot)
 const mirrorPivot = new T.Group(); mirrorPivot.position.set(lx + 0.75, fy2 + 1.15, lz); grp.add(mirrorPivot)
 const mirStand = new T.Mesh(new T.CylinderGeometry(0.035, 0.06, 0.28, 10), mDark); mirStand.position.y = -0.09; mirrorPivot.add(mirStand)
 const mirPlate = new T.Mesh(new T.BoxGeometry(0.06, 0.30, 0.36), mChrome); mirrorPivot.add(mirPlate)
 // Photodetector target sensor
 const detScreenMat = new T.MeshBasicMaterial({ color: 0xff4438 })
 box(lx - 0.55, fy2 + 1.16, lz - 0.62, 0.34, 0.28, 0.14, mDark)
 box(lx - 0.55, fy2 + 1.16, lz - 0.54, 0.24, 0.18, 0.02, detScreenMat, 0, false)
 // Glowing 3D Cylinder Laser Rays
 const mLaserBeam = new T.MeshBasicMaterial({ color: 0xff2244 })
 const beamGeo = new T.CylinderGeometry(0.016, 0.016, 1, 8); beamGeo.rotateX(pi / 2)
 const beam1 = new T.Mesh(beamGeo, mLaserBeam); grp.add(beam1)
 const beam2 = new T.Mesh(beamGeo, mLaserBeam); grp.add(beam2)
 const laserDot = new T.Mesh(new T.SphereGeometry(0.052, 10, 8), new T.MeshBasicMaterial({ color: 0xff5570 })); grp.add(laserDot)
 function placeBeam(m, a, b){ m.position.copy(a).add(b).multiplyScalar(0.5); m.scale.set(1, 1, a.distanceTo(b)); m.lookAt(b) }

 let mirrorAngle = 0.62, puzzleSolved = false
 const targetAngle = 0.22
 function updateLaser(){
  mirrorPivot.rotation.y = mirrorAngle
  const p0 = new V(lx - 1.16, fy2 + 1.15, lz)
  const p1 = new V(lx + 0.75, fy2 + 1.15, lz)
  const reflYaw = pi + mirrorAngle * 2
  const dir = new V(Math.cos(reflYaw), 0, -Math.sin(reflYaw)).normalize()
  const p2 = p1.clone().addScaledVector(dir, 1.55)
  placeBeam(beam1, p0, p1); placeBeam(beam2, p1, p2)
  laserDot.position.copy(p2)
  const aligned = Math.abs(mirrorAngle - targetAngle) < 0.07
  detScreenMat.color.set(aligned ? 0x38ff82 : 0xff4438)
  mLaserBeam.color.set(aligned ? 0x2eff88 : 0xff2244)
  laserDot.material.color.set(aligned ? 0x88ffbb : 0xff5570)
  if (aligned && !puzzleSolved){
   puzzleSolved = true
   onEarnPoints?.(400)
   playAudio?.('fanfare')
   onToast?.('Optik lazer deneyi tamamlandı (+400 puan)', false, 3.2)
  }
 }
 updateLaser()

 // Interactive Van de Graaff Electrostatic Generator (flanged base, control panel, acrylic column)
 const vx = -48.3, vz = 28.5
 box(vx, fy2 + 0.05, vz, 0.96, 0.10, 0.96, mBronze)
 box(vx, fy2 + 0.50, vz, 0.74, 0.86, 0.74, mDark)
 box(vx, fy2 + 0.56, vz - 0.375, 0.44, 0.28, 0.02, mSteel, 0, false)
 box(vx - 0.10, fy2 + 0.56, vz - 0.39, 0.12, 0.10, 0.015, mOscFace, 0, false)
 const vdgCollar = new T.Mesh(new T.CylinderGeometry(0.20, 0.24, 0.10, 16), mChrome); vdgCollar.position.set(vx, fy2 + 0.97, vz); grp.add(vdgCollar)
 const vdgBelt = new T.Mesh(new T.BoxGeometry(0.09, 1.12, 0.025), mPlaid); vdgBelt.position.set(vx, fy2 + 1.54, vz); grp.add(vdgBelt)
 const vdgCol = new T.Mesh(new T.CylinderGeometry(0.125, 0.125, 1.15, 16), mGlassTable); vdgCol.position.set(vx, fy2 + 1.54, vz); grp.add(vdgCol)
 const vdgDome = new T.Mesh(new T.SphereGeometry(0.42, 22, 18), mChrome); vdgDome.position.set(vx, fy2 + 2.30, vz); grp.add(vdgDome)
 addAO(vx, fy2, vz, 1.25, 1.25)
 const vdgSparks = []
 const sparkMat = new T.LineBasicMaterial({ color: 0x7ceeff, transparent: true, opacity: 0.95 })
 function fireVDGSpark(){
  const c = new V(vx, fy2 + 2.30, vz)
  for (let k = 0; k < 5; k++){
   const pts = [c.clone()], a = Math.random() * tau, el = (Math.random() - 0.3) * 1.2
   for (let s = 1; s <= 5; s++){
    const r = s * 0.24
    pts.push(c.clone().add(new V(Math.cos(a) * r + (Math.random() - 0.5) * 0.14, Math.sin(el) * r + (Math.random() - 0.5) * 0.14, Math.sin(a) * r + (Math.random() - 0.5) * 0.14)))
   }
   const ln = new T.Line(new T.BufferGeometry().setFromPoints(pts), sparkMat)
   grp.add(ln); vdgSparks.push({ ln, t: 0.22 + Math.random() * 0.14 })
  }
 }

 // Stainless-steel Vacuum Cryostat Chamber + Instrumentation Rack + Wall Equipment Cabinet
 const mBrushed = new T.MeshStandardMaterial({ color: 0xb4bcc0, roughness: 0.34, metalness: 0.72 })
 const cryo = new T.Mesh(new T.CylinderGeometry(0.56, 0.60, 2.25, 22), mBrushed); cryo.position.set(-54.0, fy2 + 1.14, 28.5); cryo.castShadow = true; grp.add(cryo)
 const cryoTop = new T.Mesh(new T.CylinderGeometry(0.70, 0.70, 0.14, 22), mSteel); cryoTop.position.set(-54.0, fy2 + 2.30, 28.5); grp.add(cryoTop)
 for (const ry of [0.42, 1.24, 1.94]){
  const flg = new T.Mesh(new T.CylinderGeometry(0.65, 0.65, 0.08, 22), mBronze); flg.position.set(-54.0, fy2 + ry, 28.5); grp.add(flg)
 }
 const vpRim = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.07, 14), mDark); vpRim.position.set(-53.42, fy2 + 1.58, 28.1); vpRim.rotation.z = pi / 2; grp.add(vpRim)
 const gauge = new T.Mesh(new T.CylinderGeometry(0.095, 0.095, 0.08, 14), mWhite); gauge.position.set(-53.40, fy2 + 1.58, 28.1); gauge.rotation.z = pi / 2; grp.add(gauge)
 box(-54.0, fy2 + 2.65, 28.5, 0.10, 0.60, 0.10, mSteel)
 addAO(-54.0, fy2, 28.5, 1.7, 1.7)
 box(-54.2, fy2 + 1.05, 19.5, 0.85, 2.08, 0.85, mDark)
 for (let k = 0; k < 4; k++) box(-53.75, fy2 + 0.45 + k * 0.42, 19.5, 0.03, 0.26, 0.68, k % 2 ? mOscFace : mSteel, 0, false)
 // Steel optical storage cabinet along south-west wall + laser safety sign
 box(-55.7, fy2 + 1.02, 35.0, 0.72, 2.04, 2.2, mDark)
 box(-55.32, fy2 + 1.02, 35.0, 0.04, 1.90, 2.04, mSteel)
 addAO(-55.7, fy2, 35.0, 1.1, 2.5)
 addPoster(-46.8, fy2 + 2.15, 40.32, pi, 'SINIF 3B LAZER', '632.8 nm · He-Ne', 'LAB-21 Optik Güvenlik', 'Koruyucu gözlük takın', '#2a1c1a', 0.92, 1.18)
 addStudyTable(-47.4, fy2, 18.0, 2.2, 1.0, 0, { laptop: true })
 addOscilloscope(-46.8, fy2 + 0.78, 18.0, pi)
 const l2Board = new T.Mesh(new T.PlaneGeometry(4.8, 2.0), new T.MeshStandardMaterial({ map: boardTex, roughness: 0.84 }))
 l2Board.position.set(SX, fy2 + 2.15, 40.3); l2Board.rotation.y = pi; grp.add(l2Board)
 addLight(SX, fy2 + 3.4, 23.0, 0xe8f2ff, 13, 18)
 addLight(SX, fy2 + 3.4, 33.5, 0xffe8c6, 10, 18)

 // =========================================================================
 // FLOOR 3 (y = 12.0): CAVİT ERGİNSOY SEMİNER SALONU (C.ERG.SEM.) & KURAMSAL LOUNGE
 // =========================================================================
 {
  const fy = 12.0
  addOfficeDoor(-56.42, fy, 6.2, pi / 2, '301', 'KURAMSAL FİZİK')
  addOfficeDoor(-56.42, fy, 9.2, pi / 2, '302', 'YÜKSEK ENERJİ FİZİĞİ')
  addHangSign(SX, fy + 3.25, 11.4, 0, 'CAVİT ERGİNSOY SEMİNER SALONU', 3.0)
  // Acoustic warm oak slatted walls inside seminar bay (z: 12.2..29.0)
  box(-56.3, fy + 1.94, 18.5, 0.14, 3.8, 12.2, mAcoustic)
  box(-44.6, fy + 1.94, 18.5, 0.14, 3.8, 12.2, mAcoustic)
  box(SX, fy + 0.015, 22.0, SW - 0.5, 0.03, 16.0, mCarpetSem, 0, false)
  // 5 tidy rows of crimson seminar chairs facing the north-south seminar chalkboard (z = 29.0)
  for (let r = 0; r < 5; r++){
   const rz = 16.2 + r * 1.95
   for (let c = -3; c <= 3; c++){
    if (c === 0) continue // central aisle
    addInonuArmchair(SX + c * 1.15, fy + 0.03, rz, 0, true)
   }
  }
  // Seminar partition wall with chalkboard ([F] switchable!) + podium + portraits
  box(SX, fy + 1.94, 29.4, SW - 3.4, 3.88, 0.18, mCastInt) // open side passages!
  const sBoard = new T.Mesh(new T.PlaneGeometry(5.0, 2.05), new T.MeshStandardMaterial({ map: boardTex, roughness: 0.84 }))
  sBoard.position.set(SX, fy + 2.15, 29.26); sBoard.rotation.y = pi; grp.add(sBoard)
  box(SX + 1.8, fy + 0.58, 27.6, 0.78, 1.16, 0.65, mWalnut)
  box(SX + 1.8, fy + 1.19, 27.58, 0.84, 0.06, 0.72, mOak)
  const mic = new T.Mesh(new T.CylinderGeometry(0.01, 0.014, 0.34, 8), mDark); mic.position.set(SX + 1.65, fy + 1.36, 27.72); mic.rotation.x = 0.28; grp.add(mic)
  addPoster(SX - 3.6, fy + 2.15, 29.26, pi, 'CAVİT ERGİNSOY', '1924 – 1967', 'ODTÜ Fizik · Kuramsal', 'E(k) = ℏ²k²/2m*', '#1f332c')
  addPoster(SX + 3.6, fy + 2.15, 29.26, pi, 'FEZA GÜRSEY', '1921 – 1992', 'ODTÜ · Yale · Wigner', 'E₆ ⊃ SU(3)³', '#1c2c3c')
  // Theoretical Physics Discussion Lounge south of seminar wall (z: 31..40, inspired by slide17_0!)
  for (const [ax, az, ary] of [[-52.6, 34.8, 0.7], [-48.2, 34.8, -0.7], [-52.6, 37.8, 2.4], [-48.2, 37.8, -2.4]]){
   addInonuArmchair(ax, fy, az, ary, false)
  }
  box(SX, fy + 0.42, 36.3, 1.8, 0.06, 1.1, mWalnut) // low coffee table
  box(SX, fy + 0.21, 36.3, 1.5, 0.40, 0.8, mDark)
  addAO(SX, fy, 36.3, 2.2, 1.5)
  addPottedFicus(T, grp, -55.4, fy + 0.01, 39.2, 1.2)
  addPottedFicus(T, grp, -45.5, fy + 0.01, 39.2, 1.2)
  addLight(SX, fy + 3.4, 21.0, 0xffe4b6, 13, 18)
  addLight(SX, fy + 3.4, 35.5, 0xffdfaa, 12, 16)
 }

 // =========================================================================
 // FLOOR 4 (y = 16.0): ASTROFİZİK & GÖZLEM GALERİSİ (Panoramic Top Floor!)
 // =========================================================================
 let atomPivot, atomRings = []
 {
  const fy = 16.0
  addOfficeDoor(-56.42, fy, 6.2, pi / 2, '401', 'ASTROFİZİK & KOZMOLOJİ')
  addOfficeDoor(-56.42, fy, 9.2, pi / 2, '402', 'GÖZLEMEVİ GRUBU')
  addHangSign(SX, fy + 3.25, 11.4, 0, '4. KAT · ASTROFİZİK & GÖZLEM GALERİSİ', 3.1)
  // Refined Brushed-Brass & Oxidized-Bronze Armillary / Bohr Sculpture on Brutalist Pedestal
  box(SX, fy + 0.56, 22.0, 1.15, 1.12, 1.15, mCastInt)
  box(SX, fy + 1.15, 22.0, 1.24, 0.06, 1.24, mBronze)
  const atomRod = new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 0.86, 10), mBronze); atomRod.position.set(SX, fy + 1.60, 22.0); grp.add(atomRod)
  addAO(SX, fy, 22.0, 1.65, 1.65)
  const mCopper = new T.MeshStandardMaterial({ color: 0x9c4a2d, roughness: 0.34, metalness: 0.76 })
  const mRingBrass = new T.MeshStandardMaterial({ color: 0xc8a458, roughness: 0.30, metalness: 0.82 })
  const mRingSteel = new T.MeshStandardMaterial({ color: 0x6c7276, roughness: 0.32, metalness: 0.80 })
  atomPivot = new T.Group(); atomPivot.position.set(SX, fy + 2.05, 22.0); grp.add(atomPivot)
  atomPivot.add(new T.Mesh(new T.SphereGeometry(0.20, 20, 16), mCopper))
  for (let i = 0; i < 3; i++){
   const rg = new T.Group(); rg.rotation.set(i * pi / 3, 0.4 * i, i * 0.7)
   const tr = new T.Mesh(new T.TorusGeometry(0.68, 0.016, 10, 40), i === 1 ? mRingSteel : mRingBrass)
   const el = new T.Mesh(new T.SphereGeometry(0.048, 12, 10), mBrass); el.position.x = 0.68
   rg.add(tr, el); atomPivot.add(rg); atomRings.push(rg)
  }
  // Brass Equatorial Refracting Telescope with fork mount, counterweight & finder scope
  const tx = -46.8, tz = 31.5
  for (let i = 0; i < 3; i++){
   const a = (i / 3) * tau
   const leg = new T.Mesh(new T.CylinderGeometry(0.025, 0.035, 1.55, 8), mWalnut)
   leg.position.set(tx + Math.cos(a) * 0.34, fy + 0.72, tz + Math.sin(a) * 0.34)
   leg.rotation.set(Math.sin(a) * 0.36, 0, -Math.cos(a) * 0.36); grp.add(leg)
  }
  const eqHead = new T.Mesh(new T.CylinderGeometry(0.12, 0.14, 0.24, 14), mBronze); eqHead.position.set(tx, fy + 1.52, tz); grp.add(eqHead)
  const cwBar = new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.45, 8), mSteel); cwBar.position.set(tx - 0.16, fy + 1.44, tz - 0.10); cwBar.rotation.z = 0.9; grp.add(cwBar)
  const cw = new T.Mesh(new T.CylinderGeometry(0.085, 0.085, 0.09, 12), mDark); cw.position.set(tx - 0.32, fy + 1.32, tz - 0.10); cw.rotation.z = 0.9; grp.add(cw)
  const tGrp = new T.Group(); tGrp.position.set(tx, fy + 1.82, tz); tGrp.rotation.set(0.55, 0.6, 0.35)
  tGrp.add(new T.Mesh(new T.CylinderGeometry(0.105, 0.135, 2.25, 18), mBrass))
  const dew = new T.Mesh(new T.CylinderGeometry(0.15, 0.142, 0.34, 18), mBronze); dew.position.y = -1.24; tGrp.add(dew)
  const eye = new T.Mesh(new T.CylinderGeometry(0.045, 0.07, 0.28, 12), mDark); eye.position.y = 1.24; tGrp.add(eye)
  const finder = new T.Mesh(new T.CylinderGeometry(0.028, 0.032, 0.72, 10), mBronze); finder.position.set(0.16, 0.25, 0.08); tGrp.add(finder)
  grp.add(tGrp)
  addAO(tx, fy, tz, 1.4, 1.4)
  // Study tables & slide17_0 framed deep-space galaxy posters
  addStudyTable(-53.2, fy, 32.0, 2.4, 1.1, pi / 2, { lamp: true, laptop: true })
  addInonuArmchair(-52.2, fy, 32.0, -pi / 2, true)
  addPoster(SX - 2.6, fy + 2.15, 40.32, pi, 'M31 ANDROMEDA', '2.5 Milyon Işık Yılı', 'ODTÜ Gözlemevi Arşivi', 'v(r) ≈ const', '#0b1024', 1.1, 1.42)
  addPoster(SX, fy + 2.15, 40.32, pi, 'MARIE CURIE', '1867 – 1934', 'Radyoaktivite · 2× Nobel', '⁸⁸Ra · ⁸⁴Po', '#1f2e28', 1.1, 1.42)
  addPoster(SX + 2.6, fy + 2.15, 40.32, pi, 'RICHARD FEYNMAN', '1918 – 1988', 'Kuantum Elektrodinamik', '∫ Dφ exp(iS/ℏ)', '#281c2e', 1.1, 1.42)
  addPottedFicus(T, grp, -55.4, fy + 0.01, 39.2, 1.25)
  addLight(SX, fy + 3.4, 22.0, 0xffe8c2, 13, 18)
  addLight(SX, fy + 3.4, 33.5, 0xfff0d4, 12, 18)
 }

 // --- 3. FLOOR-BY-FLOOR WALK COLLIDERS (clean outer enclosure, open doorways!) ---
 colliders.push(
  [-44.0, -3.1, -35.8, -2.55], // Entrance north wall (west of P1 bridge)
  [-32.2, -3.1,  0.3,  -2.55], // Entrance north wall (east of P1 bridge)
  [-44.0,  2.55, -7.4,  3.1],  // Entrance south wall (west of Bizim Kantin)
  [ -4.6,  2.55,  0.3,  3.1],  // Entrance south wall (east of Bizim Kantin)
  [-0.25, -3.0,   0.3,  0.42], // Entrance plaque right wall
  [-10.4,  2.9,  -9.7,  9.8],  // Bizim Kantin west wall
  [ -2.1,  2.9,  -1.4,  9.8],  // Bizim Kantin east wall
  [-10.4,  9.3,  -1.4,  9.9],  // Bizim Kantin south wall
  [-56.9, -6.4, -56.2, 41.0],  // Main spine west wall
  [-44.6,  3.1, -43.9, 41.0],  // Main spine east wall (south of entrance)
  [-44.6, -6.4, -43.9, -3.1],  // Main spine east wall (north of entrance)
  [-56.9, -6.4, -43.9, -5.6],  // Main spine north wall
  [-56.9, 40.2, -43.9, 41.0],  // Main spine south wall
  [-56.9, 40.8, -43.9, 65.2],  // Non-walkable far south spine core
  [-36.1, -12.2, -35.6, -2.9], // P1 bridge west
  [-32.4, -12.2, -31.9, -2.9], // P1 bridge east
  [-50.3, -30.3, -49.7, -11.8],// P1 west wall
  [-32.3, -30.3, -31.7, -11.8],// P1 east wall
  [-50.3, -30.3, -31.7, -29.7] // P1 north chalkboard wall
 )

 // --- 4. MULTI-FLOOR WALK HEIGHT RESOLVER & FLOOR JUMP PRESETS ---
 function getFloorY(x, z, curY = 1.85){
  // Entrance connector & Bizim Kantin
  if (x > -44.2 && x < 17.5 && z > -3.1 && z < 3.1) return YG
  if (x > -10.3 && x < -1.5 && z >= 2.9 && z < 9.7) return YG
  // P1 Amfi glazed bridge
  if (x > -36.0 && x < -32.0 && z >= -12.2 && z <= -2.9) return YG
  // P1 Büyük Amfi raked floor
  if (x > -50.2 && x < -31.8 && z > -30.2 && z < -11.8){
   if (z >= -14.8) return YG
   if (z <= -25.0) return -0.85
   const t = (-14.8 - z) / (-14.8 - (-25.0))
   return YG + (-0.85 - YG) * t
  }
  // Main building 5-story spine (x: -56.6..-44.2, z: -6..40.5)
  if (x > -56.6 && x <= -44.2 && z > -6.0 && z < 40.5){
   // Entrance mezzanine landing (y=1.85) & split-level stairs
   if (curY < 4.5 && x > -49.2){
    if (z >= -3.1 && z <= 3.1 && curY > 0.75) return YG
    if (z < -3.1 && z >= -5.6 && x > -48.2 && curY > -0.2 && curY < 2.5){
     return YG * (1 - (-3.1 - z) / 2.5)
    }
    if (z > 3.1 && z <= 6.6 && x > -48.2 && curY > 1.0){
     return YG + (4.0 - YG) * ((z - 3.1) / 3.5)
    }
   }
   // Inter-floor central staircase (1->2, 2->3, 3->4)
   if (curY >= 3.2 && x > -52.5 && x < -48.2 && z >= 0.0 && z <= 7.2){
    const baseFl = Math.max(1, Math.min(3, Math.floor((curY - 3.2) / 4.0) + 1)) * 4.0
    if (z <= 2.2) return baseFl + 2.0
    if (x < -50.4) return baseFl + 2.0 * ((7.2 - z) / 5.0)
    return baseFl + 2.0 + 2.0 * ((z - 2.2) / 5.0)
   }
   // Snap to nearest of the 5 floors (0, 4, 8, 12, 16)
   const fl = Math.max(0, Math.min(4, Math.round(curY / 4.0)))
   return fl * 4.0
  }
  return null // outside building -> use SRTM level(x, z)
 }

 // Curated interior architectural camera viewpoints for #floorbar (P, Z, G, 1, 2, 3, 4)
 const FLOOR_VIEWS = {
  P: { label: 'P1 Amfi',       pos: [-41.0, 3.88, -12.9], target: [-41.0, 1.55, -29.5], floorY: 1.85 },
  Z: { label: 'Z · Lab Z1',    pos: [-50.4, 1.72, 13.0],  target: [-50.4, 1.5, 29.0],  floorY: 0.0  },
  G: { label: 'G · Giriş',     pos: [-2.6,  3.56, 0.2],   target: [-16.0, 3.4, 0.0],   floorY: 1.85 },
  K: { label: 'Kantin',        pos: [-2.8,  3.56, 4.3],   target: [-8.6,  3.25, 6.8],  floorY: 1.85 },
  A: { label: 'Atriyum',       pos: [-45.6, 3.58, 0.2],   target: [-53.8, 4.0, 1.2],   floorY: 1.85 },
  1: { label: '1 · E. İnönü',  pos: [-46.2, 5.72, 22.8],  target: [-51.0, 5.2, 32.5],  floorY: 4.0  },
  2: { label: '2 · Optik Lab', pos: [-47.0, 10.15, 18.6], target: [-51.0, 9.1, 24.5],  floorY: 8.0  },
  3: { label: '3 · C.Erg.',    pos: [-50.4, 13.72, 13.8], target: [-50.4, 13.8, 28.8], floorY: 12.0 },
  4: { label: '4 · Astrofizik',pos: [-50.4, 17.72, 16.5], target: [-49.5, 17.6, 32.0], floorY: 16.0 }
 }

 // --- 5. INTERACTIVE ACTIONS ---
 function nextSlide(){
  slideIdx = (slideIdx + 1) % SLIDES.length
  drawBoard(); playAudio?.('lock')
  onToast?.('Tahta: ' + SLIDES[slideIdx].title, false, 1.8)
 }
 function rotateMirror(){
  mirrorAngle = ((mirrorAngle + 0.12 + pi / 2) % pi) - pi / 2
  if (Math.abs(mirrorAngle - targetAngle) < 0.08) mirrorAngle = targetAngle
  updateLaser(); playAudio?.('hit')
 }
 function triggerVDG(){
  fireVDGSpark(); playAudio?.('emp')
  onToast?.('Van de Graaff · 250.000 V deşarj', false, 1.8)
 }

 let vdgAutoT = 0
 function update(dt, camPos, walking){
  if (atomPivot){
   atomPivot.rotation.y += dt * 0.65
   atomRings.forEach((rg, i) => { rg.rotation.z += dt * (1.8 + i * 0.55) })
  }
  const nowS = performance.now() * 0.001
  for (const cl of clocks){ cl.sc.rotation.z = -(nowS % 60) / 60 * tau; cl.mn.rotation.z = -((nowS / 60) % 60) / 60 * tau }
  for (let i = vdgSparks.length - 1; i >= 0; i--){
   vdgSparks[i].t -= dt
   if (vdgSparks[i].t <= 0){ grp.remove(vdgSparks[i].ln); vdgSparks[i].ln.geometry.dispose(); vdgSparks.splice(i, 1) }
  }
  if (!camPos) return { insideBuilding: false, inLab: false, activeFloor: null, hint: '' }
  const { x, y, z } = camPos
  const inConn = x > -44.3 && x < 0.5 && z > -3.2 && z < 3.2 && y > 1.2 && y < 6.0
  const inKantin = x > -10.5 && x < -1.4 && z >= 2.8 && z < 9.8 && y > 1.2 && y < 6.0
  const inP1 = x > -50.5 && x < -31.5 && z > -30.5 && z <= -3.0 && y > -1.4 && y < 7.6
  const inSpine = x > -56.9 && x <= -44.0 && z > -6.5 && z < 41.0 && y > -0.5 && y < 20.2
  const insideBuilding = inConn || inKantin || inP1 || inSpine
  const inOptics = inSpine && y >= 7.2 && y < 12.0 && z > 12.0
  if (inOptics){ vdgAutoT += dt; if (vdgAutoT > 2.4){ vdgAutoT = 0; fireVDGSpark() } }
  const inBoard = inP1 || (inSpine && y >= 11.2 && y < 16.0)
  const inLab = inOptics || inBoard
  let activeFloor = null
  if (inP1) activeFloor = 'P'
  else if (inKantin) activeFloor = 'K'
  else if (inConn) activeFloor = 'G'
  else if (inSpine && z < 7.0 && y > 1.8 && y < 4.5) activeFloor = 'A'
  else if (inSpine){
   const fl = Math.max(0, Math.min(4, Math.round((y - 1.5) / 4.0)))
   activeFloor = fl === 0 ? 'Z' : String(fl)
  }
  const hint = inOptics
   ? (puzzleSolved ? 'LAB-21 Optik · [F] Tahta · [G] Ayna (Hizalandı) · [V] Van de Graaff' : 'LAB-21 Optik · [F] Tahta · [G] Aynayı döndür (+400 puan) · [V] Van de Graaff')
   : inP1 ? 'P1 Büyük Amfi · [F] Tahta slaytını değiştir · Sol menüden tüm katlara geç'
   : inBoard ? 'Cavit Erginsoy Seminer Salonu · [F] Tahta slaytını değiştir' : ''
  return { insideBuilding, inLab, inOptics, activeFloor, hint }
 }

 // Instance static furniture by material and room. Preserve dynamic transforms
 // for instruments, clocks, slides, and interactive laboratory equipment.
 const live=new Set([mirrorPivot,atomPivot,beam1,beam2,laserDot,...clocks.flatMap(c=>[c.sc,c.mn])])
 const lights=[],buckets=new Map(),unitBox=new T.BoxGeometry()
 grp.updateMatrixWorld(true)
 function collect(o){
  if(live.has(o))return
  if(o.isPointLight){lights.push(o);return}
  if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&!o.material.transparent&&o.geometry.type==='BoxGeometry'){
   const p=o.matrixWorld.elements
   const id=[o.material.id,o.castShadow,o.receiveShadow,Math.floor(p[13]/4),Math.floor(p[14]/24),Math.floor(p[12]/30)].join(':')
   if(!buckets.has(id))buckets.set(id,[])
   buckets.get(id).push(o)
  }
  for(const child of o.children)collect(child)
 }
 collect(grp)
 for(const items of buckets.values()){
  if(items.length<3)continue
  const first=items[0],batch=new T.InstancedMesh(unitBox,first.material,items.length)
  batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow
  items.forEach((o,i)=>{
   const {width,height,depth}=o.geometry.parameters
   batch.setMatrixAt(i,o.matrixWorld.clone().scale(new V(width,height,depth)))
   o.removeFromParent()
  })
  grp.add(batch)
 }
 for(const l of lights)l.removeFromParent()
 // Fixed-size pool avoids recompiling shaders whenever the camera crosses a room.
 const pool=Array.from({length:3},()=>{const l=new T.PointLight(0xffffff,0,1);scene.add(l);return l})
 // Only submit small fittings in the rooms near the camera. Floors, walls
 // and other large architectural pieces remain visible from outside.
 const details=[]
 grp.updateMatrixWorld(true)
 grp.traverse(o=>{
  if(!o.isMesh||live.has(o))return
  const sphere=new T.Sphere();if(o.isInstancedMesh){
   o.computeBoundingSphere();sphere.copy(o.boundingSphere)
  }else{
   if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere()
   sphere.copy(o.geometry.boundingSphere)
  }
  sphere.applyMatrix4(o.matrixWorld)
  if(sphere.radius<16)details.push([o,sphere.center,(sphere.radius+21)**2])
 })
 const lastEye=new V(1e4,1e4,1e4)
 function prepare(eye){
  if(lastEye.distanceToSquared(eye)<.25)return
  lastEye.copy(eye)
  const d=Math.hypot(Math.max(0,-59-eye.x,eye.x-1),Math.max(0,-33-eye.z,eye.z-43),Math.max(0,eye.y-22,-3-eye.y))
  grp.visible=d<38
  if(grp.visible)for(const [o,p,r2] of details)o.visible=p.distanceToSquared(eye)<r2
  if(d<26)lights.sort((a,b)=>a.position.distanceToSquared(eye)-b.position.distanceToSquared(eye))
  pool.forEach((dst,i)=>{
   const src=lights[i]
   if(!src||d>=26){dst.intensity=0;return}
   dst.position.copy(src.position);dst.color.copy(src.color)
   dst.distance=src.distance;dst.decay=src.decay;dst.intensity=src.intensity
  })
 }
 return { prepare, update, nextSlide, rotateMirror, triggerVDG, getFloorY, FLOOR_VIEWS }
}
