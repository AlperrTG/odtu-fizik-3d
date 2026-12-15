// Detailed Walkable Architectural Interior of ODTÜ Fizik Bölümü (Behruz Çinici Brutalist Style)
// Zone A: Entrance Foyer & Reception (x: -13.6..0)
// Zone B: Interactive P1 Lecture Hall, Optics Laser Table & Van de Graaff Lab (x: -28..-14)
// Zone C: Main Corridor, Study Lounge, Library, 3D Atom Model, Office Doors & Elevator Core (x: -43.6..-28.2)
export function createFizikInterior({T,scene,mats,colliders,playAudio,onToast,onEarnPoints}){
 const V=T.Vector3,pi=Math.PI,tau=pi*2
 const base=1.85
 const grp=new T.Group()
 scene.add(grp)

 function mkCtx(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
 function mkTex(q){const t=new T.CanvasTexture(q.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}

 // High-craft interior materials (terrazzo tile, warm oak, walnut, brushed steel, cork, brass)
 const terQ=mkCtx(512)
 terQ.fillStyle='#d5d0c4';terQ.fillRect(0,0,512,512)
 terQ.strokeStyle='rgba(95,90,82,0.28)';terQ.lineWidth=3
 for(let i=0;i<=512;i+=128){terQ.beginPath();terQ.moveTo(i,0);terQ.lineTo(i,512);terQ.moveTo(0,i);terQ.lineTo(512,i);terQ.stroke()}
 for(let i=0;i<900;i++){
  terQ.fillStyle=i%3===0?'rgba(145,138,125,0.35)':i%3===1?'rgba(245,242,235,0.45)':'rgba(90,86,78,0.28)'
  terQ.fillRect((i*73)%510,(i*137)%510,2+(i%3),2+((i*5)%3))
 }
 const terTex=mkTex(terQ);terTex.wrapS=terTex.wrapT=T.RepeatWrapping;terTex.repeat.set(16,3)
 const mFloor=new T.MeshStandardMaterial({map:terTex,roughness:.36,metalness:.06})
 const mCast=new T.MeshStandardMaterial({map:mats.cast.map,color:0xdad4c8,roughness:.86,metalness:.03})
 const mOak=new T.MeshStandardMaterial({color:0x9b643b,roughness:.62,metalness:.05})
 const mWalnut=new T.MeshStandardMaterial({color:0x5a3822,roughness:.58,metalness:.06})
 const mDark=new T.MeshStandardMaterial({color:0x222629,roughness:.68,metalness:.25})
 const mSteel=new T.MeshStandardMaterial({color:0xc4cbd0,roughness:.28,metalness:.78})
 const mChrome=new T.MeshStandardMaterial({color:0xe8eef2,roughness:.12,metalness:.92})
 const mBrass=new T.MeshStandardMaterial({color:0xd8ae48,roughness:.26,metalness:.84})
 const mGlass=new T.MeshStandardMaterial({color:0x9ec8d8,roughness:.08,metalness:.2,transparent:true,opacity:.32})
 const mGlowWarm=new T.MeshBasicMaterial({color:0xfff4d6})
 const mRed=new T.MeshStandardMaterial({color:0xc22822,roughness:.45})
 const mGreen=new T.MeshStandardMaterial({color:0x2f5e3e,roughness:.8})
 const mWhite=new T.MeshStandardMaterial({color:0xf0ede6,roughness:.75})
 const mScreen=new T.MeshBasicMaterial({color:0x4ce2ff})

 function addBox(x,y,z,w,h,d,mat,ry=0,cast=true){
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat)
  m.position.set(x,base+y,z);m.rotation.y=ry
  m.castShadow=cast;m.receiveShadow=true
  grp.add(m);return m
 }

 // --- STRUCTURAL SHELL (x: -43.8 .. 0, z: -2.85 .. 2.85, ceiling height 4.0m) ---
 addBox(-21.9,.07,0,43.9,.14,5.7,mFloor,0,false)
 // Exposed Çinici ribbed concrete ceiling beams + recessed linear LED troffers (no overlapping ceiling slab!)
 for(let bx=-2;bx>=-42;bx-=3.6){
  addBox(bx,3.84,0,.28,.24,5.6,mCast,0,false)
  if(Math.abs(bx)%7.2<3.8)addBox(bx-1.8,3.94,0,1.7,.04,.34,mGlowWarm,0,false)
 }
 // Warm interior PointLights for genuine lived-in lighting & depth!
 for(let [lx,lz,int] of [[-5.5,0,11],[-18.5,0,12],[-25.2,0,12],[-35.5,0,12]]){
  const pl=new T.PointLight(0xffeed0,int,19,1.35)
  pl.position.set(lx,base+3.55,lz);grp.add(pl)
 }
 // Partition Wall 1 (Lobby <-> P1 Amfi at x = -13.85, open doorway z in [-1.15, 1.15])
 addBox(-13.85,2.05,-2.02,.32,4.1,1.72,mCast);addBox(-13.85,2.05,2.02,.32,4.1,1.72,mCast)
 addBox(-13.85,3.5,0,.32,1.15,2.34,mCast)
 // Partition Wall 2 (P1 Amfi <-> Main Corridor/Study Hall at x = -28.1, open doorway z in [-2.55, -1.25])
 addBox(-28.1,2.05,.72,.32,4.1,4.06,mCast)
 addBox(-28.1,3.5,-1.9,.32,1.15,1.42,mCast)
 // West end wall (Elevator & Stair Core at x = -43.75)
 addBox(-43.75,2.05,0,.35,4.1,5.7,mCast)

 // =========================================================================
 // ZONE A: ANA GİRİŞ FUAYESİ & DANIŞMA (x: -13.6 .. 0)
 // =========================================================================
 // Entrance doormat
 addBox(-.9,.145,1.35,1.25,.02,1.65,mDark,0,false)
 // Reception / Security Desk with glowing monitor & desk lamp
 addBox(-3.9,.55,-1.85,2.4,1.02,.85,mWalnut)
 addBox(-3.9,1.08,-1.85,2.5,.07,.95,mWhite)
 addBox(-4.9,.55,-1.3,.32,1.02,.55,mWalnut)
 addBox(-3.8,1.36,-1.95,.54,.34,.04,mDark);addBox(-3.8,1.36,-1.92,.48,.28,.02,mScreen)
 addBox(-3.8,1.15,-1.95,.14,.14,.12,mDark)
 addBox(-3.1,1.32,-1.7,.06,.42,.06,mBrass);addBox(-3.1,1.52,-1.7,.22,.1,.22,mGlowWarm)
 // Illuminated ODTÜ Fizik Bulletin Board (Duyuru Panosu) with colorful seminar flyers!
 {
  const bq=mkCtx(768,384)
  bq.fillStyle='#a87a4c';bq.fillRect(0,0,768,384)
  bq.strokeStyle='#4a2f1c';bq.lineWidth=16;bq.strokeRect(8,8,752,368)
  const posters=[
   [32,36,160,150,'#fffdf5','#b81d24','FİZİK SEMİNERİ','Kuantum Dolanıklık','Çarşamba 15:40 · P1'],
   [212,42,155,140,'#eef7ff','#1d4e89','PHYS 105 / 106','Lab Programı','Zemin Kat · Lab B'],
   [388,34,165,155,'#fff7e0','#c96a14','CERN YAZ OKULU','Başvurular Açık','Son Gün: 15 Mart'],
   [574,40,160,145,'#f4eeff','#5a2896','ODTÜ FİZİK TOP.','Gözlem Gecesi','Teleskop · 21:00'],
   [48,208,210,140,'#f2fbf4','#226b3c','BÖLÜM DUYURULARI','Danışmanlık Saatleri','Oda 101 · Sekreterlik'],
   [290,205,215,142,'#fff0f0','#9e1b22','ODTÜ 1960','Fizik Bölümü Arşivi','Behruz Çinici Mirası'],
   [535,212,192,132,'#eef2f5','#2c3e50','SINAV TAKVİMİ','P1 · P2 · U-3','Güncel Listeler']
  ]
  for(let [px,py,pw,ph,bg,hd,t1,t2,t3] of posters){
   bq.fillStyle=bg;bq.fillRect(px,py,pw,ph)
   bq.fillStyle=hd;bq.fillRect(px,py,pw,28)
   bq.fillStyle='#fff';bq.font='700 13px Arial';bq.fillText(t1,px+8,py+19,pw-16)
   bq.fillStyle='#222';bq.font='600 13px Arial';bq.fillText(t2,px+8,py+62,pw-16)
   bq.fillStyle='#555';bq.font='12px Arial';bq.fillText(t3,px+8,py+96,pw-16)
   bq.fillStyle='#e02828';bq.beginPath();bq.arc(px+pw/2,py+6,4.5,0,tau);bq.fill()
  }
  const board=new T.Mesh(new T.PlaneGeometry(3.5,1.55),new T.MeshStandardMaterial({map:mkTex(bq),roughness:.82}))
  board.position.set(-8.6,base+2.05,-2.66);grp.add(board)
 }
 // Illuminated Museum Display Case (antique brass telescope & glass prism with sleek corner frame!)
 addBox(-6.2,.48,2.32,1.9,.86,.72,mWalnut)
 addBox(-6.2,1.38,2.32,1.86,.96,.68,mGlass)
 addBox(-6.2,1.9,2.32,1.92,.08,.74,mDark)
 for(let fx of [-.92,.92])for(let fz of [-.33,.33])addBox(-6.2+fx,1.38,2.32+fz,.04,.98,.04,mDark)
 {
  const scope=new T.Mesh(new T.CylinderGeometry(.06,.09,1.05,12),mBrass)
  scope.position.set(-6.5,base+1.26,2.32);scope.rotation.z=pi/2-.24;grp.add(scope)
  const prism=new T.Mesh(new T.ConeGeometry(.18,.32,3),mChrome)
  prism.position.set(-5.7,base+1.1,2.32);grp.add(prism)
 }
 // Glowing Coffee & Snack Vending Machine (Otomat)
 addBox(-11.4,1.08,2.28,1.08,2.04,.84,mDark)
 addBox(-11.4,1.22,1.85,.78,1.25,.04,new T.MeshBasicMaterial({color:0xfff0cc}))
 for(let r=0;r<4;r++)addBox(-11.4,.75+r*.28,1.83,.72,.08,.05,r%2?mRed:mSteel)
 addBox(-11.4,.38,1.85,.68,.24,.06,mDark)
 // Lobby wooden bench & potted ficus plants
 addBox(-11.4,.42,-2.2,2.2,.08,.55,mOak);addBox(-12.2,.2,-2.2,.1,.42,.5,mDark);addBox(-10.6,.2,-2.2,.1,.42,.5,mDark)
 for(let [px,pz] of [[-1.5,-2.2],[-13.1,2.2],[-27.4,-2.4]]){
  const pot=new T.Mesh(new T.CylinderGeometry(.26,.2,.46,10),mWalnut);pot.position.set(px,base+.34,pz);grp.add(pot)
  const bush=new T.Mesh(new T.DodecahedronGeometry(.44,1),mGreen);bush.position.set(px,base+.92,pz);grp.add(bush)
 }
 // Hanging Corridor Direction Sign (Yönlendirme Tabelası)
 {
  const sq=mkCtx(512,128)
  sq.fillStyle='#192228';sq.fillRect(0,0,512,128);sq.strokeStyle='#ffd466';sq.lineWidth=6;sq.strokeRect(4,4,504,120)
  sq.fillStyle='#ffffff';sq.font='700 28px -apple-system,Arial';sq.textAlign='center'
  sq.fillText('← P1 AMFİ · OPTİK LAB · KİTAPLIK',256,74)
  const sign=new T.Mesh(new T.BoxGeometry(.06,.48,2.1),new T.MeshStandardMaterial({map:mkTex(sq),roughness:.4}))
  sign.position.set(-12.2,base+3.28,0);grp.add(sign)
 }

 // =========================================================================
 // ZONE B: İNTERAKTİF P1 FİZİK AMFİSİ & OPTİK/ELEKTRİK LABI (x: -28 .. -14)
 // =========================================================================
 const SLIDES=[
  {title:'PHYS 202 · KUANTUM & ELEKTROMANYETİZMA',lines:['iℏ ∂ψ/∂t = [ -(ℏ²/2m) ∇² + V(r) ] ψ','∇ · E = ρ / ε₀      ∇ × B = μ₀J + μ₀ε₀ ∂E/∂t','G_μν + Λ g_μν = (8πG / c⁴) T_μν','F = q ( E + v × B )    E² = (pc)² + (m₀c²)²'],note:'ψ(x,t) dalga paketi · [F] Slayt Değiştir',col:'#8ef4ff'},
  {title:'PHYS 301 · KLASİK MEKANİK & LAGRANGE',lines:['L(q, q̇, t) = T - V      S = ∫ L dt','d/dt (∂L / ∂q̇_i) - ∂L / ∂q_i = 0','H = Σ p_i q̇_i - L      {q_i, p_j} = δ_ij','ω₀ = √(k / m)      E = ½ m v² + ½ k x²'],note:'Harmonik Osilatör Faz Uzayı · [F] Slayt',col:'#ffd978'},
  {title:'PHYS 431 · ASTROFİZİK & KARA DELİKLER',lines:['r_s = 2 G M / c²   (Schwarzschild Yarıçapı)','ds² = -(1 - r_s/r)c²dt² + (1 - r_s/r)⁻¹dr² + r²dΩ²','v = H₀ · d     (Hubble Genişleme Yasası)','T_H = ℏ c³ / (8 π G M k_B)   (Hawking Işıması)'],note:'Olay Ufku & Yörünge Eğriliği · [F] Slayt',col:'#e6a8ff'},
  {title:'PHYS 405 · PARÇACIK FİZİĞİ STANDART MODELİ',lines:['Kuarklar: (u, d)  (c, s)  (t, b)  ·  Renk Yükü (QCD)','Leptonlar: (e⁻, ν_e)  (μ⁻, ν_μ)  (τ⁻, ν_τ)','Ayar Bozonları: γ (Foton) · g (Gluon) · W±, Z⁰','Higgs Alanı: V(φ) = -μ²|φ|² + λ|φ|⁴  (m_H ≈ 125 GeV)'],note:'Feynman Etkileşim Diyagramı · [F] Slayt',col:'#8cffb4'}
 ]
 let slideIdx=0
 const boardCan=document.createElement('canvas');boardCan.width=1024;boardCan.height=512
 const boardCtx=boardCan.getContext('2d')
 const boardTex=new T.CanvasTexture(boardCan);boardTex.colorSpace=T.SRGBColorSpace
 function drawBoard(){
  const q=boardCtx,sl=SLIDES[slideIdx]
  q.fillStyle='#193628';q.fillRect(0,0,1024,512)
  // Subtle chalk dust texture
  q.fillStyle='rgba(255,255,255,0.03)';for(let i=0;i<18;i++)q.fillRect((i*97)%960,(i*53)%450,110,42)
  q.strokeStyle='#8c6239';q.lineWidth=18;q.strokeRect(9,9,1006,494)
  q.fillStyle='#fff6df';q.font='700 30px -apple-system,Arial';q.fillText(sl.title,40,60)
  q.strokeStyle='rgba(255,255,255,0.35)';q.lineWidth=2;q.beginPath();q.moveTo(40,76);q.lineTo(980,76);q.stroke()
  q.fillStyle='rgba(248,252,246,0.95)';q.font='600 32px Georgia,serif'
  sl.lines.forEach((ln,i)=>q.fillText(ln,44,142+i*66,936))
  // Chalk diagram bottom-right
  q.strokeStyle=sl.col;q.lineWidth=3.5;q.beginPath()
  for(let x=0;x<280;x++){
   const u=(x-140)/45
   const y=slideIdx===2?425-Math.sin(x*.04)*28:428-Math.exp(-u*u)*Math.cos(u*(6+slideIdx*2))*40
   if(x===0)q.moveTo(680+x,y);else q.lineTo(680+x,y)
  }
  q.stroke()
  q.fillStyle='#ffe89c';q.font='600 22px monospace';q.fillText(sl.note,44,476)
  boardTex.needsUpdate=true
 }
 drawBoard()
 // Placed cleanly on west partition wall (z in [-1.05, 2.55], leaving doorway open at z in [-2.55, -1.25]!)
 const chalkBoard=new T.Mesh(new T.PlaneGeometry(3.6,1.95),new T.MeshStandardMaterial({map:boardTex,roughness:.85}))
 chalkBoard.position.set(-27.9,base+2.12,.75);chalkBoard.rotation.y=pi/2;grp.add(chalkBoard)
 // Chalk tray
 addBox(-27.84,1.12,.75,.14,.06,3.5,mOak)

 // 4 Tiered Wooden Amfi Lecture Rows (with notebooks & glowing student laptops!)
 for(let row=0;row<4;row++){
  const rx=-15.6-row*2.15,tier=(3-row)*.11
  for(let s of [-1,1]){
   const rz=s*1.58
   addBox(rx,tier+.76,rz,.54,.07,1.95,mOak)
   addBox(rx+.28,tier+.38,rz,.42,.44,1.9,mDark)
   addBox(rx-.18,tier+.4,rz,.08,.68,1.88,mDark)
   // Student notebook or open laptop on select desks!
   if((row+s)%2===0){
    addBox(rx-.04,tier+.81,rz-.32,.26,.02,.34,mWhite,.12)
   }else if(row===1&&s===1||row===2&&s===-1){
    addBox(rx-.02,tier+.81,rz+.2,.28,.025,.38,mDark)
    const lid=addBox(rx-.14,tier+.94,rz+.2,.02,.24,.36,mDark);lid.rotation.z=.22
    const scr=addBox(rx-.125,tier+.94,rz+.2,.01,.2,.32,mScreen);scr.rotation.z=.22
   }
  }
 }
 // Lecturer Podium + Microphone + Overhead Projector
 addBox(-25.4,.62,-.35,.78,1.14,1.05,mWalnut)
 addBox(-25.4,1.22,-.35,.86,.06,1.12,mOak)
 addBox(-25.15,1.4,-.35,.03,.32,.03,mDark)
 addBox(-20.5,3.55,.4,.48,.22,.46,mDark)
 addBox(-20.5,3.78,.4,.06,.45,.06,mSteel)

 // --- INTERACTIVE OPTICS LASER BENCH (G key rotates mirror to hit detector -> +400 pts!) ---
 addBox(-25.4,.48,1.82,1.85,.92,.88,mDark)
 addBox(-25.4,.96,1.82,1.92,.06,.94,mSteel)
 // He-Ne Laser emitter box
 addBox(-24.75,1.09,1.82,.42,.16,.16,mRed)
 // Rotatable Mirror Mount (pivot!)
 const mirrorPivot=new T.Group();mirrorPivot.position.set(-26.05,base+1.12,1.82);grp.add(mirrorPivot)
 const mirStand=new T.Mesh(new T.CylinderGeometry(.03,.05,.24,8),mDark);mirStand.position.y=-.08;mirrorPivot.add(mirStand)
 const mirPlate=new T.Mesh(new T.BoxGeometry(.05,.24,.28),mChrome);mirrorPivot.add(mirPlate)
 // Target Photodetector Sensor on side of bench
 const detScreenMat=new T.MeshBasicMaterial({color:0xff4438})
 addBox(-25.25,1.12,1.42,.26,.24,.12,mDark)
 const detFace=addBox(-25.25,1.12,1.49,.18,.16,.02,detScreenMat)
 // Live 3D Red Laser Ray (updates dynamically as player rotates mirror!)
 const laserPosArr=new Float32Array(9)
 const laserGeo=new T.BufferGeometry();laserGeo.setAttribute('position',new T.BufferAttribute(laserPosArr,3))
 const laserLine=new T.Line(laserGeo,new T.LineBasicMaterial({color:0xff2040}))
 grp.add(laserLine)
 const laserDot=new T.Mesh(new T.SphereGeometry(.045,8,8),new T.MeshBasicMaterial({color:0xff3050}))
 grp.add(laserDot)

 let mirrorAngle=.58,puzzleSolved=false
 const targetAngle=.22 // aligning near 0.22 rad hits detector!
 function updateLaser(){
  mirrorPivot.rotation.y=mirrorAngle
  const p0=new V(-24.96,base+1.12,1.82)
  const p1=new V(-26.05,base+1.12,1.82)
  // Reflected ray direction based on mirrorAngle
  const reflYaw=mirrorAngle*2
  const dir=new V(Math.cos(reflYaw),0,-Math.sin(reflYaw)).normalize()
  const p2=p1.clone().addScaledVector(dir,1.05)
  laserPosArr[0]=p0.x;laserPosArr[1]=p0.y;laserPosArr[2]=p0.z
  laserPosArr[3]=p1.x;laserPosArr[4]=p1.y;laserPosArr[5]=p1.z
  laserPosArr[6]=p2.x;laserPosArr[7]=p2.y;laserPosArr[8]=p2.z
  laserGeo.attributes.position.needsUpdate=true
  laserDot.position.copy(p2)
  const aligned=Math.abs(mirrorAngle-targetAngle)<.07
  detScreenMat.color.set(aligned?0x38ff82:0xff4438)
  if(aligned&&!puzzleSolved){
   puzzleSolved=true
   onEarnPoints?.(400)
   playAudio?.('fanfare')
   onToast?.('🔬 OPTİK LAZER DENEYİ BAŞARILI! (+400 PUAN HANGARA EKLENDİ!)',false,3.5)
  }
 }
 updateLaser()

 // --- INTERACTIVE VAN DE GRAAFF ELECTROSTATIC GENERATOR (x: -26.7, z: -2.25) ---
 addBox(-26.7,.45,-2.25,.58,.86,.58,mDark)
 const vdgCol=new T.Mesh(new T.CylinderGeometry(.09,.09,.95,12),mWhite);vdgCol.position.set(-26.7,base+1.35,-2.25);grp.add(vdgCol)
 const vdgDome=new T.Mesh(new T.SphereGeometry(.32,18,14),mChrome);vdgDome.position.set(-26.7,base+2.0,-2.25);grp.add(vdgDome)
 const vdgSparks=[]
 const sparkMat=new T.LineBasicMaterial({color:0x7ceeff,transparent:true,opacity:.95})
 function fireVDGSpark(){
  const c=new V(-26.7,base+2.0,-2.25)
  for(let k=0;k<4;k++){
   const pts=[c.clone()],a=Math.random()*tau,el=(Math.random()-.3)*1.2
   for(let s=1;s<=5;s++){
    const r=s*.19
    pts.push(c.clone().add(new V(Math.cos(a)*r+(Math.random()-.5)*.12,Math.sin(el)*r+(Math.random()-.5)*.12,Math.sin(a)*r+(Math.random()-.5)*.12)))
   }
   const ln=new T.Line(new T.BufferGeometry().setFromPoints(pts),sparkMat)
   grp.add(ln);vdgSparks.push({ln,t:.18+Math.random()*.12})
  }
 }

 // =========================================================================
 // ZONE C: ANA KORİDOR, ÇALIŞMA SALONU, KİTAPLIK & ASANSÖR ÇEKİRDEĞİ (x: -43.6 .. -28.2)
 // =========================================================================
 // Solid Concrete Partition Backing Wall for Faculty Offices along south side of Zone C
 addBox(-35.9,2.0,-2.76,15.6,3.95,.18,mCast,0,false)
 // Faculty Office Doors & Nameplates along the south wall
 const doorLabels=['ODA 101 · BÖLÜM SEKRETERLİĞİ','ODA 102 · KURAMSAL FİZİK','ODA 103 · YÜKSEK ENERJİ LAB']
 doorLabels.forEach((lbl,idx)=>{
  const dx=-30.4-idx*3.6
  addBox(dx,1.16,-2.66,1.26,2.34,.08,mDark)
  addBox(dx,1.14,-2.62,1.12,2.22,.08,mWalnut)
  addBox(dx+.42,1.08,-2.56,.06,.16,.06,mBrass)
  const dq=mkCtx(256,64);dq.fillStyle='#1d2428';dq.fillRect(0,0,256,64)
  dq.fillStyle='#f4e8c8';dq.font='700 16px Arial';dq.textAlign='center';dq.fillText(lbl,128,38,240)
  const pl=new T.Mesh(new T.PlaneGeometry(.76,.2),new T.MeshStandardMaterial({map:mkTex(dq),roughness:.4}))
  pl.position.set(dx,base+1.72,-2.56);grp.add(pl)
 })
 // Full-height Wooden Physics Library Bookshelves (north side x = -30..-37, z = 2.42)
 for(let bx of [-30.6,-33.2,-35.8]){
  addBox(bx,1.25,2.45,2.2,2.35,.46,mWalnut)
  for(let sh=0;sh<5;sh++){
   const sy=.38+sh*.42
   addBox(bx,sy,2.36,2.08,.05,.42,mOak)
   // Colorful physics textbook spines!
   for(let b=0;b<10;b++){
    const bcol=b%4===0?mRed:b%4===1?mGreen:b%4===2?mDark:mBrass
    addBox(bx-.9+b*.2,sy+.17,2.32,.14,.28,.3,bcol)
   }
  }
 }
 // Study Tables, Chairs & Warm Desk Lamps in the Student Study Lounge
 for(let tx of [-31.8,-36.2]){
  addBox(tx,.76,.55,2.4,.08,1.15,mOak)
  for(let sx of [-1.05,1.05])for(let sz of [-.45,.45])addBox(tx+sx,.38,.55+sz,.08,.74,.08,mDark)
  addBox(tx,.96,.55,.12,.38,.12,mBrass);addBox(tx,1.18,.55,.28,.1,.28,mGlowWarm)
  addBox(tx-.55,.82,.28,.28,.03,.36,mWhite,.18)
  for(let cx of [-.65,.65])for(let cz of [-.8,.8]){
   addBox(tx+cx,.46,.55+cz,.42,.06,.42,mDark);addBox(tx+cx,.74,.55+cz*1.25,.42,.48,.06,mDark)
  }
 }
 // Animated Rotating 3D Bohr Atom Model Sculpture on Pedestal (x: -39.6, z: 1.5)
 addBox(-39.6,.56,1.5,.85,1.04,.85,mCast)
 const atomPivot=new T.Group();atomPivot.position.set(-39.6,base+1.78,1.5);grp.add(atomPivot)
 atomPivot.add(new T.Mesh(new T.SphereGeometry(.18,14,14),new T.MeshBasicMaterial({color:0xff5838})))
 const atomRings=[]
 for(let i=0;i<3;i++){
  const rg=new T.Group();rg.rotation.set(i*pi/3,.4*i,i*.7)
  const tr=new T.Mesh(new T.TorusGeometry(.52,.016,8,28),mScreen)
  const el=new T.Mesh(new T.SphereGeometry(.055,8,8),mGlowWarm);el.position.x=.52
  rg.add(tr,el);atomPivot.add(rg);atomRings.push(rg)
 }
 // Fire Cabinet & Water Cooler
 addBox(-39.8,1.35,-2.65,.58,.78,.2,mRed)
 addBox(-41.4,.52,2.2,.44,.95,.44,mWhite);addBox(-41.4,1.2,2.2,.36,.42,.36,mGlass)
 // Elevator Core & Stairwell Head at West End (x = -43.5)
 addBox(-43.52,1.22,-.95,.12,2.35,1.8,mSteel)
 addBox(-43.45,1.22,-.95,.04,2.35,.04,mDark)
 addBox(-43.52,2.62,-.95,.08,.24,.85,mDark)
 addBox(-43.47,2.62,-.95,.03,.12,.55,new T.MeshBasicMaterial({color:0xffaa28}))
 // Concrete Staircase Flights rising up along north-west corner (x: -43.2..-40.4, z: 0.4..2.4)
 for(let st=0;st<8;st++){
  addBox(-43.1+st*.34,.22+st*.24,1.35,.36,.24,1.55,mCast)
 }

 // Interior Walk Colliders (leave open doorways at x=0 z=[.42..2.52], x=-13.85 z=[-1.15..1.15], x=-28.1 z=[-2.55..-1.25]!)
 colliders.push(
  [-44,-3,-43.3,3],            // West elevator wall
  [-44,-3.1,.3,-2.52],         // South glass wall
  [-44,2.52,.3,3.1],           // North glass wall
  [-14.05,-3,-13.65,-1.18],    // Partition 1 south
  [-14.05,1.18,-13.65,3],      // Partition 1 north
  [-28.3,-1.22,-27.9,3],       // Partition 2 north (chalkboard wall)
  [-.25,-3,.3,.42],            // Entrance plaque right wall
  [-10.4,3,-1.35,9.9]          // Annex wing exterior
 )

 // --- INTERACTIVE PROXIMITY & ACTIONS ---
 function nextSlide(){
  slideIdx=(slideIdx+1)%SLIDES.length
  drawBoard();playAudio?.('lock')
  onToast?.('📋 TAHTA: '+SLIDES[slideIdx].title,false,2.0)
 }
 function rotateMirror(){
  mirrorAngle=((mirrorAngle+.12+pi/2)%pi)-pi/2
  // Snap cleanly through targetAngle so player can always align it!
  if(Math.abs(mirrorAngle-targetAngle)<.08)mirrorAngle=targetAngle
  updateLaser();playAudio?.('hit')
 }
 function triggerVDG(){
  fireVDGSpark();playAudio?.('emp')
  onToast?.('⚡ VAN DE GRAAFF JENERATÖRÜ · 250.000 VOLT DEŞARJ!',false,1.8)
 }

 let vdgAutoT=0
 function update(dt,camPos,walking){
  // Animate 3D Bohr Atom Sculpture & Van de Graaff sparks
  atomPivot.rotation.y+=dt*.65
  atomRings.forEach((rg,i)=>{rg.rotation.z+=dt*(1.8+i*.55)})
  for(let i=vdgSparks.length-1;i>=0;i--){
   vdgSparks[i].t-=dt
   if(vdgSparks[i].t<=0){grp.remove(vdgSparks[i].ln);vdgSparks[i].ln.geometry.dispose();vdgSparks.splice(i,1)}
  }
  if(camPos&&camPos.x<-21&&camPos.x>-29&&Math.abs(camPos.z)<3.2){
   vdgAutoT+=dt
   if(vdgAutoT>2.4){vdgAutoT=0;fireVDGSpark()}
  }
  // Return contextual lab interaction prompt when walking inside P1 Amfi!
  if(walking&&camPos&&camPos.x<-14&&camPos.x>-28.2&&Math.abs(camPos.z)<3.0){
   return {
    inLab:true,
    solved:puzzleSolved,
    hint:puzzleSolved?'🔬 P1 AMFİ & LAB · [F] Tahta Slaytı Değiştir · [G] Lazer Aynası (Hizalandı ✓) · [V] Van de Graaff':'🔬 P1 AMFİ & LAB · [F] Tahta Slaytı · [G] Lazer Aynasını Döndür (+400 P) · [V] Van de Graaff'
   }
  }
  return {inLab:false,solved:puzzleSolved,hint:''}
 }

 return {update,nextSlide,rotateMirror,triggerVDG}
}
