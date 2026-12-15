export function createVFXSystem({T,scene,level,onBlastWave}){
 const V=T.Vector3,C=T.Color,pi=Math.PI,tau=pi*2,clamp=T.MathUtils.clamp

 function makeGlowTex(hex,inner='#ffffff'){
  const c=document.createElement('canvas');c.width=c.height=64
  const g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32)
  gr.addColorStop(0,inner);gr.addColorStop(.28,hex);gr.addColorStop(1,'rgba(0,0,0,0)')
  g.fillStyle=gr;g.fillRect(0,0,64,64)
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
 }

 // Procedural organic multi-lobe volumetric smoke/fire cloud sprite
 function makeCloudTex(){
  const c=document.createElement('canvas');c.width=c.height=128
  const g=c.getContext('2d')
  const lobes=[
   [64,64,52,.55],[46,54,34,.42],[82,56,33,.4],[56,78,35,.38],[76,76,30,.36],
   [64,44,28,.35],[42,72,26,.3],[86,68,25,.28]
  ]
  for(let [x,y,r,a] of lobes){
   const gr=g.createRadialGradient(x,y,r*.08,x,y,r)
   gr.addColorStop(0,`rgba(255,255,255,${a})`)
   gr.addColorStop(.55,`rgba(240,240,240,${a*.55})`)
   gr.addColorStop(1,'rgba(255,255,255,0)')
   g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,tau);g.fill()
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
 }

 // High-detail 512x512 structural breach / crater decal with fractured edges & glowing core
 function makeBlastTex(isGround){
  const c=document.createElement('canvas');c.width=c.height=512
  const g=c.getContext('2d')
  // Outer soot corona
  const gr=g.createRadialGradient(256,256,28,256,256,248)
  gr.addColorStop(0,'rgba(7,6,6,0.99)')
  gr.addColorStop(.28,'rgba(16,13,11,0.95)')
  gr.addColorStop(.52,'rgba(28,23,19,0.68)')
  gr.addColorStop(.78,'rgba(36,30,25,0.22)')
  gr.addColorStop(1,'rgba(0,0,0,0)')
  g.fillStyle=gr;g.fillRect(0,0,512,512)
  // Directional soot streaks
  for(let i=0;i<56;i++){
   const a=i/56*tau+Math.sin(i*9.1)*.11,len=115+(i*53%120)
   g.strokeStyle=i%3?'rgba(12,10,9,0.48)':'rgba(45,36,28,0.34)'
   g.lineWidth=4+(i%11)
   g.beginPath();g.moveTo(256,256);g.lineTo(256+Math.cos(a)*len,256+Math.sin(a)*len);g.stroke()
  }
  // Spalled concrete / chipped masonry halo
  for(let i=0;i<26;i++){
   const a=i/26*tau,rad=96+(i*31%38)
   g.fillStyle=isGround?'rgba(62,54,44,0.65)':'rgba(125,118,108,0.55)'
   g.beginPath();g.arc(256+Math.cos(a)*rad,256+Math.sin(a)*rad,12+(i%14),0,tau);g.fill()
  }
  // Spidering structural fracture cracks
  for(let i=0;i<20;i++){
   let a=i/20*tau+.1,x=256,y=256
   g.strokeStyle='rgba(6,5,5,0.9)';g.lineWidth=3.2
   g.beginPath();g.moveTo(x,y)
   for(let s=0;s<5;s++){
    a+=(Math.sin(i*17+s*7)*.42)
    x+=Math.cos(a)*(26+s*11);y+=Math.sin(a)*(26+s*11)
    g.lineTo(x,y)
   }
   g.stroke()
  }
  // Deep jagged breach cavity
  g.fillStyle=isGround?'#110d0a':'#060505'
  g.beginPath()
  for(let i=0;i<=32;i++){
   const a=i/32*tau,rad=(isGround?92:82)+Math.sin(i*5.3)*18+Math.cos(i*3.9)*12
   const px=256+Math.cos(a)*rad,py=256+Math.sin(a)*rad
   i?g.lineTo(px,py):g.moveTo(px,py)
  }
  g.closePath();g.fill()
  // Warm interior ember glow
  const eg=g.createRadialGradient(256,256,10,256,256,88)
  eg.addColorStop(0,'rgba(255,155,48,0.62)')
  eg.addColorStop(.45,'rgba(215,58,18,0.34)')
  eg.addColorStop(1,'rgba(0,0,0,0)')
  g.fillStyle=eg;g.beginPath();g.arc(256,256,92,0,tau);g.fill()
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
 }

 // Vertical upward fire soot stain above wall hits!
 function makeSootPlumeTex(){
  const c=document.createElement('canvas');c.width=128;c.height=256
  const g=c.getContext('2d')
  const gr=g.createLinearGradient(0,256,0,0)
  gr.addColorStop(0,'rgba(12,10,9,0.78)')
  gr.addColorStop(.45,'rgba(18,15,13,0.48)')
  gr.addColorStop(1,'rgba(22,19,17,0)')
  g.fillStyle=gr
  g.beginPath();g.moveTo(32,256);g.quadraticCurveTo(10,120,26,0);g.lineTo(102,0);g.quadraticCurveTo(118,120,96,256);g.closePath();g.fill()
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
 }

 const cloudTex=makeCloudTex()
 const flameTex=makeGlowTex('rgba(255,98,18,0.92)','#fff5c4')
 const wallBlastMat=new T.MeshBasicMaterial({map:makeBlastTex(false),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 const groundBlastMat=new T.MeshBasicMaterial({map:makeBlastTex(true),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
 const sootPlumeMat=new T.MeshBasicMaterial({map:makeSootPlumeTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 const matRubble=new T.MeshStandardMaterial({color:0x4e4841,roughness:.96})
 const matBrickDebris=new T.MeshStandardMaterial({color:0x8a3e28,roughness:.92})
 const matChar=new T.MeshStandardMaterial({color:0x1d1a18,roughness:.94})
 const matRebar=new T.MeshStandardMaterial({color:0x3b2c25,roughness:.7,metalness:.55})
 const matEmber=new T.MeshBasicMaterial({color:0xff751a})
 const matGlassShard=new T.MeshPhongMaterial({color:0x7aa7bc,specular:0xffffff,shininess:150,transparent:true,opacity:.86,side:T.DoubleSide})
 const matOliveDebris=new T.MeshStandardMaterial({color:0x4a573e,roughness:.65})
 const matRedDebris=new T.MeshStandardMaterial({color:0xcf3426,roughness:.48})

 // --- VOLUMETRIC SOFT-CLOUD PARTICLE POOLS (2 SINGLE-DRAW-CALL THREE.Points LAYERS) ---
 function makeParticleLayer(maxCount,additive){
  const posArr=new Float32Array(maxCount*3)
  const colArr=new Float32Array(maxCount*3)
  const sizeArr=new Float32Array(maxCount)
  const alphaArr=new Float32Array(maxCount)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(posArr,3))
  geo.setAttribute('aColor',new T.BufferAttribute(colArr,3))
  geo.setAttribute('aSize',new T.BufferAttribute(sizeArr,1))
  geo.setAttribute('aAlpha',new T.BufferAttribute(alphaArr,1))
  const mat=new T.ShaderMaterial({
   uniforms:{uMap:{value:cloudTex},uScale:{value:innerHeight*.58}},
   transparent:true,depthWrite:false,
   blending:additive?T.AdditiveBlending:T.NormalBlending,
   vertexShader:`
    attribute vec3 aColor;
    attribute float aSize;
    attribute float aAlpha;
    uniform float uScale;
    varying vec3 vColor;
    varying float vAlpha;
    void main(){
     vColor=aColor;vAlpha=aAlpha;
     vec4 mv=modelViewMatrix*vec4(position,1.0);
     gl_PointSize=clamp(aSize*uScale/max(1.2,-mv.z),0.0,320.0);
     gl_Position=projectionMatrix*mv;
    }`,
   fragmentShader:`
    uniform sampler2D uMap;
    varying vec3 vColor;
    varying float vAlpha;
    void main(){
     if(vAlpha<=0.005)discard;
     vec4 tex=texture2D(uMap,gl_PointCoord);
     float a=tex.a*vAlpha;
     if(a<=0.004)discard;
     gl_FragColor=vec4(vColor*tex.rgb,a);
    }`
  })
  const pts=new T.Points(geo,mat)
  pts.frustumCulled=false
  scene.add(pts)
  const pool=Array.from({length:maxCount},()=>({
   life:0,max:1,pos:new V(),vel:new V(),
   s0:1,s1:3,a0:.8,drag:1.1,rise:.5,wind:1,
   c0:new C(1,1,1),c1:new C(1,1,1)
  }))
  return {pts,geo,mat,posArr,colArr,sizeArr,alphaArr,pool,idx:0,maxCount}
 }

 const smokeLayer=makeParticleLayer(560,false)
 const fireLayer=makeParticleLayer(380,true)
 addEventListener('resize',()=>{
  smokeLayer.mat.uniforms.uScale.value=innerHeight*.58
  fireLayer.mat.uniforms.uScale.value=innerHeight*.58
 })

 function emit(layer,p,v,s0,s1,maxLife,c0Hex,c1Hex=c0Hex,a0=.85,drag=1.1,rise=.5,wind=1){
  const f=layer.pool[layer.idx];layer.idx=(layer.idx+1)%layer.maxCount
  f.life=maxLife;f.max=maxLife;f.pos.copy(p);f.vel.copy(v)
  f.s0=s0;f.s1=s1;f.a0=a0;f.drag=drag;f.rise=rise;f.wind=wind
  f.c0.set(c0Hex);f.c1.set(c1Hex)
 }

 // Backwards-compatible helper used by plane.js & combat.js
 function spawnPuff(p,v,size,maxLife,hex=0xffffff,grow=2.2,rise=.35){
  const col=new C(hex)
  const isBright=(col.r>.75&&col.g>.35&&col.b<.55)||(col.b>.85&&col.g>.78&&col.r<.6)
  const layer=isBright&&size<1.6?fireLayer:smokeLayer
  emit(layer,p,v,size*.85,size*(.85+grow*.95),maxLife,hex,hex,isBright?.88:.62,1.15,rise,isBright?.25:.9)
 }

 const damageGroup=new T.Group()
 scene.add(damageGroup)

 const blastLight=new T.PointLight(0xff9436,0,98,1.2)
 const fireLight=new T.PointLight(0xff6b1c,0,46,1.35)
 scene.add(blastLight,fireLight)
 let blastLightLife=0,blastLightPeak=75,clockTime=0

 const blasts=[],debris=[],fireSites=[],damageEntries=[]
 const wind=new V(1.35,0,-.75) // Gentle ODTÜ campus breeze drifting smoke columns!

 function clearPuffs(){
  for(let layer of [smokeLayer,fireLayer]){
   for(let i=0;i<layer.maxCount;i++){layer.pool[i].life=0;layer.alphaArr[i]=0;layer.sizeArr[i]=0}
   layer.geo.attributes.aAlpha.needsUpdate=true;layer.geo.attributes.aSize.needsUpdate=true
  }
 }

 function spawnShards(point,normal,count=14,hex=0x7aa7bc){
  const mat=hex===0x7aa7bc?matGlassShard:new T.MeshPhongMaterial({color:hex,emissive:0x1b6d8a,specular:0xffffff,shininess:150,transparent:true,opacity:.88,side:T.DoubleSide})
  for(let i=0;i<count;i++){
   if(debris.length>200)break
   const m=new T.Mesh(new T.PlaneGeometry(.18+Math.random()*.32,.14+Math.random()*.28),mat)
   m.position.copy(point).addScaledVector(normal,.35)
   const v=new V(Math.random()-.5,Math.random()*.75+.2,Math.random()-.5).normalize().addScaledVector(normal,.85).normalize().multiplyScalar(5.5+Math.random()*15)
   const rot=new V((Math.random()-.5)*19,(Math.random()-.5)*19,(Math.random()-.5)*19)
   scene.add(m)
   debris.push({m,v,rot,life:2.3+Math.random()*1.1,bounced:false,isGlass:true,dustT:0})
  }
 }

 function spawnGlass(point,normal,count=12){spawnShards(point,normal,count,0x7aa7bc)}

 // Realistic Persistent Structural Damage Site (Wall/Roof Breach + Upward Soot Plume + Rubble + Flames)
 function addDamageSite(point,normal,isGround,zoneName,sc=1){
  const grp=new T.Group()
  grp.position.copy(point)
  grp.quaternion.setFromUnitVectors(new V(0,0,1),normal)

  // 1. High-detail charred breach/crater decal
  const sz=(isGround?6.4:5.5)*sc
  const dec=new T.Mesh(new T.PlaneGeometry(sz,sz),isGround?groundBlastMat:wallBlastMat)
  dec.position.z=.09;dec.rotation.z=Math.random()*tau;grp.add(dec)

  // 2. Vertical upward rising fire soot stain on walls!
  if(!isGround&&Math.abs(normal.y)<.45){
   const soot=new T.Mesh(new T.PlaneGeometry(4.2*sc,6.4*sc),sootPlumeMat)
   // Align soot strictly upward along world +Y projected onto wall plane
   soot.position.set(0,0,0)
   const sootHolder=new T.Group()
   sootHolder.position.copy(point).addScaledVector(normal,.07).add(new V(0,2.7*sc,0))
   sootHolder.lookAt(sootHolder.position.clone().add(normal))
   sootHolder.add(soot)
   damageGroup.add(sootHolder)
   grp.userData.sootHolder=sootHolder
  }

  // 3. Recessed dark blast hole + jagged fractured concrete/brick rim + rebar
  const core=new T.Mesh(new T.CylinderGeometry((isGround?1.35:1.15)*sc,(isGround?1.7:1.45)*sc,.24*sc,12),matChar)
  core.rotation.x=pi/2;core.position.z=.04;grp.add(core)

  const rimCount=Math.round((isGround?12:10)*clamp(sc,.6,1.35))
  for(let i=0;i<rimCount;i++){
   const a=i/rimCount*tau+Math.random()*.35,rad=((isGround?1.45:1.25)+Math.random()*.55)*sc
   const mat=i%4===0&&!isGround?matBrickDebris:i%3?matRubble:matChar
   const chunk=new T.Mesh(new T.DodecahedronGeometry((.24+Math.random()*.32)*sc,0),mat)
   chunk.position.set(Math.cos(a)*rad,Math.sin(a)*rad,.12+Math.random()*.18)
   chunk.scale.set(1.25,.8+Math.random()*.6,.65+Math.random()*.5)
   chunk.rotation.set(Math.random()*pi,Math.random()*pi,Math.random()*pi)
   grp.add(chunk)
  }

  if(!isGround){
   for(let i=0;i<Math.round(6*clamp(sc,.6,1.3));i++){
    const a=Math.random()*tau,rad=(.45+Math.random()*.8)*sc
    const rod=new T.Mesh(new T.CylinderGeometry(.024,.024,(.9+Math.random()*.75)*sc,5),matRebar)
    rod.position.set(Math.cos(a)*rad,Math.sin(a)*rad,.3)
    rod.rotation.set(pi/2+(Math.random()-.5)*.95,(Math.random()-.5)*.95,0)
    grp.add(rod)
   }
  }

  // Glowing coal/ember interior chunks
  for(let i=0;i<4;i++){
   const emb=new T.Mesh(new T.BoxGeometry(.24*sc,.18*sc,.14),matEmber)
   emb.position.set((Math.random()-.5)*1.1*sc,(Math.random()-.5)*1.1*sc,.16);emb.rotation.z=Math.random()*pi
   grp.add(emb)
  }

  // Flickering layered flame sprites
  const flames=[]
  for(let i=0;i<3;i++){
   const sp=new T.Sprite(new T.SpriteMaterial({map:flameTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.9}))
   sp.position.set((Math.random()-.5)*.85*sc,(Math.random()-.5)*.85*sc,(.55+i*.34)*sc)
   const baseSc=(1.6+Math.random()*.75)*sc
   sp.scale.set(baseSc,baseSc*1.3,1);grp.add(sp)
   flames.push({sp,baseSc,phase:Math.random()*tau})
  }
  damageGroup.add(grp)

  // Fallen concrete/brick rubble pile on the ground directly beneath wall hits!
  let rubbleGrp=null
  const gyBelow=level(point.x+normal.x*1.5,point.z+normal.z*1.5)
  if(!isGround&&point.y>gyBelow+2.2&&sc>=.6){
   rubbleGrp=new T.Group()
   rubbleGrp.position.set(point.x+normal.x*1.6,gyBelow+.06,point.z+normal.z*1.6)
   const stain=new T.Mesh(new T.PlaneGeometry(4.6*sc,4.6*sc),groundBlastMat)
   stain.rotation.x=-pi/2;stain.position.y=.04;rubbleGrp.add(stain)
   for(let i=0;i<11;i++){
    const a=Math.random()*tau,rad=Math.random()*2.1*sc
    const blk=new T.Mesh(new T.BoxGeometry((.34+Math.random()*.55)*sc,(.2+Math.random()*.34)*sc,(.3+Math.random()*.5)*sc),i%3===0?matBrickDebris:i%2?matRubble:matChar)
    blk.position.set(Math.cos(a)*rad,.12+Math.random()*.16,Math.sin(a)*rad)
    blk.rotation.set(Math.random()*pi,Math.random()*pi,Math.random()*pi)
    rubbleGrp.add(blk)
   }
   damageGroup.add(rubbleGrp)
  }

  const entry={grp,rubbleGrp,sootHolder:grp.userData.sootHolder,pos:point.clone().addScaledVector(normal,.45),normal:normal.clone(),flames,smokeT:0,zoneName}
  damageEntries.push(entry);fireSites.push(entry)
  if(fireSites.length>12){const old=fireSites.shift();old.flames.forEach(f=>f.sp.visible=false)}
  if(damageEntries.length>40){
   const old=damageEntries.shift()
   damageGroup.remove(old.grp)
   if(old.rubbleGrp)damageGroup.remove(old.rubbleGrp)
   if(old.sootHolder)damageGroup.remove(old.sootHolder)
  }
 }

 // ULTRA-REALISTIC MULTI-PHASE DETONATION!
 function spawnExplosion(point,normal,sc=1,applyImpulse=true){
  if(sc>=.65)onBlastWave?.(point,sc)
  // 1. Intense dynamic orange flash light illuminating facades
  if(sc>=.4){
   blastLight.position.copy(point).addScaledVector(normal,2.2)
   blastLightPeak=85*sc;blastLight.intensity=blastLightPeak;blastLightLife=.78*clamp(sc,.5,1.45)
  }

  // 2. White-hot flash core + Mach condensation dome + surface shockwave ring
  if(sc>=.35){
   const core=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshBasicMaterial({color:0xfff9db,transparent:true,opacity:1,blending:T.AdditiveBlending,depthWrite:false}))
   core.position.copy(point).addScaledVector(normal,.5);scene.add(core)
   const shell=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshBasicMaterial({color:0xff771c,transparent:true,opacity:.78,blending:T.AdditiveBlending,depthWrite:false}))
   shell.position.copy(core.position);scene.add(shell)
   const ring=new T.Mesh(new T.RingGeometry(.80,1,36),new T.MeshBasicMaterial({color:0xffe4b8,transparent:true,opacity:.75,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}))
   ring.position.copy(point).addScaledVector(normal,.32);ring.quaternion.setFromUnitVectors(new V(0,0,1),normal);scene.add(ring)
   blasts.push({core,shell,ring,t:0,dur:.6*clamp(sc,.6,1.4),sc})
  }

  // 2b. Fast Surface-Skimming Blast Dust Wave Ring (hugging pavement/roof/wall!)
  if(sc>=.6){
   const t1=Math.abs(normal.y)>.8?new V(1,0,0):new V(-normal.z,0,normal.x).normalize()
   const t2=normal.clone().cross(t1).normalize()
   for(let i=0;i<18;i++){
    const a=i/18*tau+Math.random()*.18
    const radial=t1.clone().multiplyScalar(Math.cos(a)).addScaledVector(t2,Math.sin(a))
    const p=point.clone().addScaledVector(normal,.4).addScaledVector(radial,1.1*sc)
    const v=radial.multiplyScalar((12+Math.random()*7)*sc).addScaledVector(normal,(1.2+Math.random()*1.8)*sc)
    emit(smokeLayer,p,v,1.1*sc,4.4*sc,1.15+Math.random()*.55,0xb3a796,0x6e665c,.46,1.9,.45,.6)
   }
  }

  // 3. Rising Thermal Mushroom Stem + Turbulent Volumetric Fireball Cap!
  const nFire=Math.round(26*sc)
  for(let i=0;i<nFire;i++){
   const isCap=i<10
   const dir=isCap
    ?new V((Math.random()-.5)*.45,1.15+Math.random()*.55,(Math.random()-.5)*.45).normalize()
    :new V(Math.random()-.5,Math.random()*.85+.18,Math.random()-.5).normalize().addScaledVector(normal,.55).normalize()
   const spd=(isCap?5.5+Math.random()*6.5:2.5+Math.random()*10.5)*sc
   emit(fireLayer,point.clone().addScaledVector(normal,.35),dir.multiplyScalar(spd),1.2*sc,(isCap?5.6:4.6)*sc,(isCap?.78:.48)+Math.random()*.48,i%3===0?0xfff4c2:0xff9624,0xa81c0a,.92,1.65,isCap?4.2:2.8,.22)
  }

  // 4. Incandescent High-Velocity Sparks & Floating Ash Embers!
  const nSparks=Math.round(36*sc)
  for(let i=0;i<nSparks;i++){
   const isAsh=i%4===0
   const dir=new V(Math.random()-.5,Math.random()*.95+.2,Math.random()-.5).normalize().addScaledVector(normal,.6).normalize()
   const spd=(isAsh?3+Math.random()*7:10+Math.random()*23)*clamp(sc,.6,1.35)
   emit(fireLayer,point.clone().addScaledVector(normal,.25),dir.multiplyScalar(spd),(isAsh?.22:.34)*sc,.06,isAsh?1.8+Math.random()*1.2:.55+Math.random()*.7,0xfff2a8,0xff4e12,1.0,isAsh?.6:.9,isAsh?.9:-8.8,isAsh?1.4:.1)
  }

  // 5. Rolling Black Oily Mushroom Cloud + Tan/Grey Concrete Dust Plume (Normal-blended volumetric clouds!)
  const nSmoke=Math.round(28*sc)
  for(let i=0;i<nSmoke;i++){
   const isDust=i%3===0
   const dir=new V(Math.random()-.5,Math.random()*.95+.25,Math.random()-.5).normalize().addScaledVector(normal,.45).normalize()
   const spd=(1.8+Math.random()*8.5)*sc
   emit(
    smokeLayer,
    point.clone().addScaledVector(normal,.4),
    dir.multiplyScalar(spd),
    1.5*sc,
    (isDust?5.6:6.8)*sc,
    2.2+Math.random()*2.0,
    isDust?0x9e9384:0x2b2522,
    isDust?0x6e665c:0x141211,
    isDust?.52:.78,
    1.25,
    isDust?.8:2.5,
    1.0
   )
  }

  // 6. Real Radial Shockwave Blast Impulse on Existing Nearby Debris!
  if(applyImpulse&&sc>=.45){
   const blastR=18*sc
   for(let d of debris){
    const diff=d.m.position.clone().sub(point)
    const dist=diff.length()
    if(dist<blastR&&dist>.05){
     const force=(1-dist/blastR)*19*sc
     d.v.addScaledVector(diff.normalize(),force)
     d.v.y+=force*.62
     d.bounced=false
    }
   }
  }

  // 7. Heavy Tumbling Masonry / Concrete / Plane Shrapnel (trails dust as it flies!)
  const nDeb=Math.min(30,Math.round(20*sc))
  for(let i=0;i<nDeb;i++){
   if(debris.length>200)break
   const mat=i%5===0?matRedDebris:i%4===0?matOliveDebris:i%3===0?matBrickDebris:i%2?matRubble:matChar
   const m=new T.Mesh(new T.BoxGeometry((.16+Math.random()*.32)*clamp(sc,.5,1.35),(.08+Math.random()*.18)*clamp(sc,.5,1.35),(.15+Math.random()*.34)*clamp(sc,.5,1.35)),mat)
   m.position.copy(point).addScaledVector(normal,.45)
   const v=new V(Math.random()-.5,Math.random()*.9+.35,Math.random()-.5).normalize().addScaledVector(normal,.68).normalize().multiplyScalar((7+Math.random()*17)*clamp(sc,.6,1.35))
   const rot=new V((Math.random()-.5)*14,(Math.random()-.5)*14,(Math.random()-.5)*14)
   scene.add(m)
   debris.push({m,v,rot,life:2.6+Math.random()*1.5,bounced:false,dustT:0,trails:i<10})
  }
 }

 function updateLayer(layer,dt){
  const {pool,posArr,colArr,sizeArr,alphaArr,geo,maxCount}=layer
  const tmpC=new C()
  for(let i=0;i<maxCount;i++){
   const f=pool[i]
   if(f.life>0){
    f.life-=dt
    if(f.life<=0){alphaArr[i]=0;sizeArr[i]=0;continue}
    const u=1-f.life/f.max
    f.pos.addScaledVector(f.vel,dt)
    if(f.wind)f.pos.addScaledVector(wind,dt*f.wind*u)
    f.vel.multiplyScalar(Math.max(0,1-dt*f.drag))
    f.vel.y+=dt*f.rise
    posArr[i*3]=f.pos.x;posArr[i*3+1]=f.pos.y;posArr[i*3+2]=f.pos.z
    tmpC.copy(f.c0).lerp(f.c1,u)
    colArr[i*3]=tmpC.r;colArr[i*3+1]=tmpC.g;colArr[i*3+2]=tmpC.b
    sizeArr[i]=f.s0+(f.s1-f.s0)*Math.sqrt(u)
    // Smooth fade-in then long organic fade-out
    const fadeIn=Math.min(1,u*7)
    alphaArr[i]=f.a0*fadeIn*(1-u)*(1-u*.35)
   }else{
    alphaArr[i]=0;sizeArr[i]=0
   }
  }
  geo.attributes.position.needsUpdate=true
  geo.attributes.aColor.needsUpdate=true
  geo.attributes.aSize.needsUpdate=true
  geo.attributes.aAlpha.needsUpdate=true
 }

 function update(dt){
  clockTime+=dt
  if(blastLightLife>0){
   blastLightLife=Math.max(0,blastLightLife-dt)
   blastLight.intensity=blastLightPeak*(blastLightLife/.72)**2
  }
  for(let i=blasts.length-1;i>=0;i--){
   const b=blasts[i];b.t+=dt
   const u=clamp(b.t/b.dur,0,1)
   if(u>=1){
    scene.remove(b.core,b.shell,b.ring)
    b.core.geometry.dispose();b.core.material.dispose()
    b.shell.geometry.dispose();b.shell.material.dispose()
    b.ring.geometry.dispose();b.ring.material.dispose()
    blasts.splice(i,1);continue
   }
   const ease=1-(1-u)**3
   b.core.scale.setScalar((.6+ease*4.2)*b.sc);b.core.material.opacity=(1-u)**2
   b.shell.scale.setScalar((.8+ease*6.8)*b.sc);b.shell.material.opacity=(1-u)**1.5*.78
   b.ring.scale.setScalar((.8+ease*14.0)*b.sc);b.ring.material.opacity=(1-u)**1.4*.75
  }
  for(let i=debris.length-1;i>=0;i--){
   const d=debris[i];d.life-=dt
   if(d.life<=0){scene.remove(d.m);d.m.geometry.dispose();debris.splice(i,1);continue}
   d.v.y-=(d.isGlass?11.5:14.8)*dt
   d.m.position.addScaledVector(d.v,dt)
   d.m.rotation.x+=d.rot.x*dt;d.m.rotation.y+=d.rot.y*dt;d.m.rotation.z+=d.rot.z*dt
   if(d.trails&&!d.bounced){
    d.dustT+=dt*22
    if(d.dustT>=1){d.dustT=0;emit(smokeLayer,d.m.position,new V(0,.3,0),.32,1.25,.85,0x6e645a,0x3c3733,.32,1.6,.2,.6)}
   }
   const gy=level(d.m.position.x,d.m.position.z)+.1
   if(d.m.position.y<gy){
    d.m.position.y=gy
    if(!d.bounced){
     if(!d.isGlass&&Math.abs(d.v.y)>4)emit(smokeLayer,d.m.position,new V(0,1.2,0),.65,2.2,.9,0x8f8576,0x5e574e,.38,1.5,.3,.5)
     d.v.y=Math.abs(d.v.y)*.32;d.v.x*=.45;d.v.z*=.45;d.rot.multiplyScalar(.4);d.bounced=true
    }else{d.v.multiplyScalar(.6);d.rot.multiplyScalar(.5)}
   }
   if(d.life<.5)d.m.scale.setScalar(d.life/.5)
  }
  if(fireSites.length){
   const latest=fireSites[fireSites.length-1]
   fireLight.position.copy(latest.pos).addScaledVector(latest.normal,1.6)
   fireLight.intensity=20+9*Math.sin(clockTime*17)+5*Math.sin(clockTime*31)
  }else{
   fireLight.intensity=0
  }
  for(let s of fireSites){
   for(let f of s.flames){
    const flk=.78+.34*Math.sin(clockTime*13+f.phase)+.16*Math.sin(clockTime*23+f.phase*2)
    f.sp.scale.set(f.baseSc*flk,f.baseSc*1.3*(.85+.3*flk),1)
    f.sp.material.opacity=.62+.28*Math.sin(clockTime*11+f.phase)
   }
   s.smokeT+=dt*6.5
   if(s.smokeT>=1){
    s.smokeT-=1
    const isEmber=Math.random()<.22
    const p=s.pos.clone().add(new V((Math.random()-.5)*.9,Math.random()*.45,(Math.random()-.5)*.9))
    if(isEmber){
     emit(fireLayer,p,new V((Math.random()-.5)*1.8,3.2+Math.random()*3,(Math.random()-.5)*1.8),.28,.08,1.1,0xffb84a,0xff4410,.95,.8,.9,.5)
    }else{
     emit(smokeLayer,p,new V((Math.random()-.5)*1.1,2.6+Math.random()*2.2,(Math.random()-.5)*1.1),1.2,5.2,3.4+Math.random()*1.4,0x272320,0x121010,.64,.75,1.2,1.25)
    }
   }
  }
  updateLayer(smokeLayer,dt)
  updateLayer(fireLayer,dt)
 }

 function repairAll(){
  for(let e of damageEntries){
   damageGroup.remove(e.grp)
   if(e.rubbleGrp)damageGroup.remove(e.rubbleGrp)
   if(e.sootHolder)damageGroup.remove(e.sootHolder)
  }
  damageEntries.length=0;fireSites.length=0
  clearPuffs()
 }

 return {
  makeGlowTex,spawnPuff,spawnExplosion,addDamageSite,spawnGlass,spawnShards,
  emitFire:(...a)=>emit(fireLayer,...a),
  emitSmoke:(...a)=>emit(smokeLayer,...a),
  update,repairAll,clearPuffs,fireSites
 }
}
