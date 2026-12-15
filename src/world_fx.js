export function createWorldFX({T,scene,cam,level,mats,groundMat,pineMat,sky,vfx,playAudio,onToast}){
 const V=T.Vector3,pi=Math.PI,tau=pi*2,clamp=T.MathUtils.clamp
 const fxGroup=new T.Group()
 scene.add(fxGroup)

 // --- 1. REAL ODTÜ LANDMARKS: MEŞALE (TORCH) & BİLİM AĞACI (TREE OF SCIENCE) ---
 const matCast=mats.castSolid||new T.MeshStandardMaterial({map:mats.cast.map,bumpMap:mats.cast.bumpMap,bumpScale:.04,color:0xd8d2c6,roughness:.85})
 const matDark=new T.MeshStandardMaterial({color:0x24282b,roughness:.75})
 const matPole=new T.MeshStandardMaterial({color:0xc8ced2,roughness:.3,metalness:.75})
 const flameTex=vfx.makeGlowTex('rgba(255,112,24,0.92)','#fff7cc')

 // ODTÜ Meşalesi (South Plaza — inspired by slide14_1.jpg)
 const torchPos=new V(-18,level(-18,69),69)
 const torchGrp=new T.Group();torchGrp.position.copy(torchPos)
 // Ribbed brutalist concrete pedestal
 const tBase=new T.Mesh(new T.CylinderGeometry(2.3,2.6,1.35,10),matCast);tBase.position.y=.68;tBase.castShadow=tBase.receiveShadow=true;torchGrp.add(tBase)
 for(let i=0;i<8;i++){
  const a=i/8*tau,rib=new T.Mesh(new T.BoxGeometry(.75,1.45,.95),matCast)
  rib.position.set(Math.cos(a)*2.1,.72,Math.sin(a)*2.1);rib.rotation.y=-a;rib.castShadow=true;torchGrp.add(rib)
 }
 const tCap=new T.Mesh(new T.BoxGeometry(2.6,.28,2.6),matCast);tCap.position.y=1.42;tCap.rotation.y=.35;torchGrp.add(tCap)
 const tBowl=new T.Mesh(new T.CylinderGeometry(.55,.38,.32,12),matDark);tBowl.position.y=1.65;torchGrp.add(tBowl)
 const torchFlames=[]
 for(let i=0;i<3;i++){
  const sp=new T.Sprite(new T.SpriteMaterial({map:flameTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.92}))
  sp.position.set((i-1)*.16,2.35+i*.25,0);const sc=1.45-i*.22;sp.scale.set(sc,sc*1.55,1);torchGrp.add(sp)
  torchFlames.push({sp,sc,ph:i*2.1})
 }
 const torchLight=new T.PointLight(0xff8428,12,22,1.6)
 torchLight.position.set(0,2.7,0);torchGrp.add(torchLight)
 fxGroup.add(torchGrp)

 // ODTÜ Bilim Ağacı Monument & Flagpoles (East Plaza — inspired by slide15_0.jpg)
 const sciPos=new V(23,level(23,-4),-4)
 const sciGrp=new T.Group();sciGrp.position.copy(sciPos);sciGrp.rotation.y=-pi/2
 // Long brutalist concrete base wall with plaque
 const plinth=new T.Mesh(new T.BoxGeometry(9.6,1.55,1.35),matCast);plinth.position.y=.78;plinth.castShadow=plinth.receiveShadow=true;sciGrp.add(plinth)
 const pqCan=document.createElement('canvas');pqCan.width=1024;pqCan.height=192
 const pq=pqCan.getContext('2d')
 pq.fillStyle='#aba69a';pq.fillRect(0,0,1024,192)
 pq.beginPath();pq.arc(92,96,52,0,tau);pq.fillStyle='#c91e26';pq.fill()
 pq.beginPath();pq.ellipse(92,96,21,51,0,0,tau);pq.fillStyle='#fff';pq.fill()
 pq.fillStyle='#2a2c2b';pq.font='700 54px -apple-system,Arial';pq.fillText('ORTA DOĞU TEKNİK ÜNİVERSİTESİ',172,88,820)
 pq.font='600 44px -apple-system,Arial';pq.fillText('MIDDLE EAST TECHNICAL UNIVERSITY',172,152,820)
 const pqTex=new T.CanvasTexture(pqCan);pqTex.colorSpace=T.SRGBColorSpace
 const pqMesh=new T.Mesh(new T.PlaneGeometry(8.8,1.35),new T.MeshStandardMaterial({map:pqTex,roughness:.85}))
 pqMesh.position.set(0,.82,.69);sciGrp.add(pqMesh)
 // Sculpted concrete Tree of Science trunk & upward branching arms
 const stem=new T.Mesh(new T.CylinderGeometry(.42,.62,2.4,8),matCast);stem.position.y=2.65;stem.castShadow=true;sciGrp.add(stem)
 for(let [ang,len,h] of [[0,2.6,1.8],[.95,2.2,2.5],[2.1,2.4,1.5],[3.14,2.5,2.2],[4.3,2.1,1.7],[5.3,2.3,2.7]]){
  const armGrp=new T.Group();armGrp.position.set(0,3.6,0);armGrp.rotation.y=ang
  const hor=new T.Mesh(new T.BoxGeometry(len,.38,.36),matCast);hor.position.set(len/2,0,0);hor.castShadow=true;armGrp.add(hor)
  const tip=new T.Mesh(new T.BoxGeometry(.34,h,.34),matCast);tip.position.set(len-.12,h/2,0);tip.castShadow=true;armGrp.add(tip)
  sciGrp.add(armGrp)
 }
 // Two waving flagpoles beside Bilim Ağacı
 const flags=[]
 for(let [fx,col] of [[5.6,0xd41c24],[7.1,0xf4f4f0]]){
  const pole=new T.Mesh(new T.CylinderGeometry(.055,.08,9.5,8),matPole);pole.position.set(fx,4.75,0);sciGrp.add(pole)
  const fl=new T.Mesh(new T.PlaneGeometry(2.1,1.3,6,2),new T.MeshStandardMaterial({color:col,roughness:.7,side:T.DoubleSide}))
  fl.position.set(fx+1.05,8.7,0);sciGrp.add(fl);flags.push(fl)
 }
 fxGroup.add(sciGrp)

 // --- 2. INTERACTIVE DESTRUCTIBLE PARKED CAMPUS CARS (physics launch on nearby explosions!) ---
 const cars=[]
 const carDefs=[
  [-19.5,22,0,0xdbe0e4],[-19.5,16,0,0x334152],[-19.5,6.5,0,0x912d28],
  [-19.5,-9,0,0xeae6dc],[-58,-44.5,pi/2,0x495156],[-51,-44.5,pi/2,0xc7ccd0]
 ]
 const matCharCar=new T.MeshStandardMaterial({color:0x1f1d1b,roughness:.95})
 function buildCars(){
  for(let c of cars)fxGroup.remove(c.grp)
  cars.length=0
  for(let [cx,cz,ca,cc] of carDefs){
   const gy=level(cx,cz),g=new T.Group();g.position.set(cx,gy,cz);g.rotation.y=ca
   const mBody=new T.MeshStandardMaterial({color:cc,roughness:.28,metalness:.48})
   const mGlass=new T.MeshStandardMaterial({color:0x1b2a34,roughness:.12,metalness:.45})
   const mTire=new T.MeshStandardMaterial({color:0x1b1e20,roughness:.85})
   const b1=new T.Mesh(new T.BoxGeometry(1.75,.58,4.15),mBody);b1.position.y=.54;b1.castShadow=b1.receiveShadow=true;g.add(b1)
   const b2=new T.Mesh(new T.BoxGeometry(1.52,.52,2.1),mBody);b2.position.set(0,1.04,-.2);b2.castShadow=true;g.add(b2)
   const gl=new T.Mesh(new T.BoxGeometry(1.56,.42,1.95),mGlass);gl.position.set(0,1.03,-.2);g.add(gl)
   for(let sx of [-.84,.84])for(let sz of [-1.25,1.25]){
    const w=new T.Mesh(new T.CylinderGeometry(.32,.32,.22,12),mTire);w.rotation.z=pi/2;w.position.set(sx,.32,sz);g.add(w)
   }
   fxGroup.add(g)
   cars.push({grp:g,b1,b2,pos:new V(cx,gy,cz),vel:new V(),rotV:new V(),wrecked:false,flying:false,fireT:0})
  }
 }
 buildCars()

 function blastCars(point,scale){
  const rad=13*scale
  for(let c of cars){
   const d=c.pos.distanceTo(point)
   if(d<rad){
    const f=(1-d/rad)*16*scale
    const dir=c.pos.clone().sub(point).normalize()
    c.vel.addScaledVector(dir,f);c.vel.y+=5+f*.65
    c.rotV.set((Math.random()-.5)*6,(Math.random()-.5)*6,(Math.random()-.5)*6)
    c.flying=true
    if(!c.wrecked&&scale>=.65){
     c.wrecked=true;c.b1.material=matCharCar;c.b2.material=matCharCar
     vfx.spawnExplosion(c.pos.clone().add(new V(0,.9,0)),new V(0,1,0),.95,false)
     playAudio?.('boom')
    }
   }
  }
 }

 function pullCars(center,dt){
  for(let c of cars){
   const to=center.clone().sub(c.pos),d=to.length()
   if(d<36&&d>1.2){
    const pull=(1-d/36)*42
    to.normalize()
    c.vel.addScaledVector(to,pull*dt)
    c.vel.y+=12*dt
    c.rotV.set(3.5,4.2,-2.8)
    c.flying=true
   }
  }
 }

 // --- 3. 3D RAIN / STORM & ODTÜ KIŞI (SNOW) SYSTEM ---
 const RAIN_N=900
 const rainArr=new Float32Array(RAIN_N*6)
 const rainGeo=new T.BufferGeometry()
 rainGeo.setAttribute('position',new T.BufferAttribute(rainArr,3))
 const rainMat=new T.LineBasicMaterial({color:0xc9def2,transparent:true,opacity:.48})
 const rainMesh=new T.LineSegments(rainGeo,rainMat)
 rainMesh.frustumCulled=false;rainMesh.visible=false;scene.add(rainMesh)
 const drops=Array.from({length:RAIN_N},()=>({x:(Math.random()-.5)*74,y:Math.random()*44,z:(Math.random()-.5)*74,v:28+Math.random()*14}))
 let rainOn=false,stormFlash=0,nextThunder=5

 // 3D Falling Snowflakes (ODTÜ Kışı)
 const SNOW_N=850
 const snowArr=new Float32Array(SNOW_N*3)
 const snowGeo=new T.BufferGeometry()
 snowGeo.setAttribute('position',new T.BufferAttribute(snowArr,3))
 const snowTex=vfx.makeGlowTex('rgba(255,255,255,0.95)','#ffffff')
 const snowMat=new T.PointsMaterial({map:snowTex,color:0xf4f9ff,size:.55,transparent:true,opacity:.88,depthWrite:false})
 const snowMesh=new T.Points(snowGeo,snowMat)
 snowMesh.frustumCulled=false;snowMesh.visible=false;scene.add(snowMesh)
 const flakes=Array.from({length:SNOW_N},()=>({x:(Math.random()-.5)*80,y:Math.random()*44,z:(Math.random()-.5)*80,v:2.6+Math.random()*2.4,ph:Math.random()*tau}))
 let snowOn=false
 const origPathCol=mats.path.color.clone(),origCapCol=mats.cap.color.clone()
 const origGroundCol=groundMat?groundMat.color.clone():null
 const origPineCol=pineMat?pineMat.color.clone():null
 const origGroundMap=groundMat?groundMat.map:null

 function toggleRain(){
  rainOn=!rainOn
  if(rainOn&&snowOn)toggleSnow(true)
  rainMesh.visible=rainOn
  mats.path.roughness=rainOn?.16:.86
  mats.path.metalness=rainOn?.32:.03
  mats.cast.roughness=rainOn?.48:.84
  mats.brick.roughness=rainOn?.55:.88
  onToast?.(rainOn?'YAĞMUR & FIRTINA AKTİF · ZEMİN ISLAK':'HAVA AÇILDI',false,1.8)
  return rainOn
 }

 function toggleSnow(silent=false){
  snowOn=!snowOn
  if(snowOn&&rainOn){rainOn=false;rainMesh.visible=false;mats.path.roughness=.86;mats.path.metalness=.03;mats.cast.roughness=.84;mats.brick.roughness=.88}
  snowMesh.visible=snowOn
  mats.path.color.copy(snowOn?new T.Color(0xdbe6f0):origPathCol)
  mats.cap.color.copy(snowOn?new T.Color(0xe6eef6):origCapCol)
  if(groundMat){
   groundMat.color.copy(snowOn?new T.Color(0xeef4fa):origGroundCol)
  }
  if(pineMat)pineMat.color.copy(snowOn?new T.Color(0xcce0ee):origPineCol)
  if(!silent)onToast?.(snowOn?'❄ ODTÜ KIŞI AKTİF · KAR FIRTINASI':'KAR ERİDİ · BAHAR HAVASI',false,1.8)
  return snowOn
 }

 // --- 4. NIGHT RAID SWEEPING SEARCHLIGHTS ---
 const searchGrp=new T.Group();searchGrp.visible=false;scene.add(searchGrp)
 const slDefs=[
  [-50.5,20.5,46.9,0],[-50.5,20.5,18.5,2.1],[14,level(14,-30)+13,-30,4.2]
 ]
 const searchlights=[]
 const beamMat=new T.MeshBasicMaterial({color:0xdceeff,transparent:true,opacity:.13,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false})
 for(let [sx,sy,sz,ph] of slDefs){
  const pivot=new T.Group();pivot.position.set(sx,sy,sz)
  const cone=new T.Mesh(new T.ConeGeometry(8.5,115,16,1,true),beamMat)
  cone.position.y=57.5;cone.rotation.x=pi;pivot.add(cone)
  const bulb=new T.Sprite(new T.SpriteMaterial({map:vfx.makeGlowTex('rgba(220,240,255,0.95)'),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  bulb.scale.set(2.4,2.4,1);pivot.add(bulb)
  searchGrp.add(pivot)
  searchlights.push({pivot,origin:new V(sx,sy,sz),ph,alertCd:0})
 }

 // --- 5. TIMED AEROBATIC RING COURSE (PARKUR MODU) ---
 const ringCoords=[
  [-12,level(-12,74)+18,74,0],
  [-24,13,33,pi/2],
  [-37,12,33,pi/2],
  [-50,28,18,0],
  [-44,16,-20,.2],
  [10,22,-28,pi/2],
  [12,11,0,0],
  [20,16,24,.3]
 ]
 const courseGrp=new T.Group();courseGrp.visible=false;scene.add(courseGrp)
 const rings=[]
 for(let i=0;i<ringCoords.length;i++){
  const [rx,ry,rz,ra]=ringCoords[i]
  const m=new T.MeshStandardMaterial({color:0x42e8ff,emissive:0x1b8ca8,emissiveIntensity:.9,roughness:.25,transparent:true,opacity:.78})
  const mesh=new T.Mesh(new T.TorusGeometry(5.8,.32,10,32),m)
  mesh.position.set(rx,ry,rz);mesh.rotation.y=ra;courseGrp.add(mesh)
  rings.push({mesh,pos:new V(rx,ry,rz),mat:m})
 }
 let courseOn=false,ringIdx=0,courseTime=0,bestCourse=0
 try{bestCourse=parseFloat(localStorage.getItem('odtu_fizik_ring')||'0')||0}catch{}

 function toggleCourse(){
  courseOn=!courseOn
  courseGrp.visible=courseOn
  if(courseOn){
   ringIdx=0;courseTime=0;syncRings()
   onToast?.('AKROBASİ PARKURU BAŞLADI! 8 HALKADAN GEÇ!',false,2.5)
  }
  return courseOn
 }
 function syncRings(){
  rings.forEach((r,i)=>{
   r.mesh.visible=i>=ringIdx&&i<=ringIdx+2
   const isCur=i===ringIdx
   r.mat.color.set(isCur?0xffd84d:0x42e8ff)
   r.mat.emissive.set(isCur?0xff8c1a:0x1b8ca8)
   r.mat.opacity=isCur?.92:.42
   r.mesh.scale.setScalar(isCur?1.08:.9)
  })
 }

 // --- 6. CAMERA OPTICS MODE (0: Normal, 1: FLIR Termal, 2: NVG Gece Görüş) ---
 let optics=0
 function cycleOptics(){optics=(optics+1)%3;return optics}

 let tClock=0
 function update(dt,isFlying,isEvening,planePos,isCrashed){
  tClock+=dt

  // Animate ODTÜ Meşale flames & waving Bilim Ağacı flags
  for(let f of torchFlames){
   const flk=.84+.24*Math.sin(tClock*14+f.ph)+.12*Math.sin(tClock*25+f.ph)
   f.sp.scale.set(f.sc*flk,f.sc*1.55*(.9+.2*flk),1)
  }
  torchLight.intensity=(isEvening?22:10)+4*Math.sin(tClock*16)
  for(let i=0;i<flags.length;i++)flags[i].rotation.y=Math.sin(tClock*4.2+i)*.18

  // Animate flying / burning parked cars
  for(let c of cars){
   if(c.flying){
    c.vel.y-=14.5*dt;c.pos.addScaledVector(c.vel,dt)
    c.grp.rotation.x+=c.rotV.x*dt;c.grp.rotation.y+=c.rotV.y*dt;c.grp.rotation.z+=c.rotV.z*dt
    const gy=level(c.pos.x,c.pos.z)+.22
    if(c.pos.y<=gy){
     c.pos.y=gy;c.vel.y=Math.abs(c.vel.y)*.25;c.vel.x*=.45;c.vel.z*=.45;c.rotV.multiplyScalar(.4)
     if(c.vel.length()<.8){c.vel.set(0,0,0);c.rotV.set(0,0,0);c.flying=false}
    }
    c.grp.position.copy(c.pos)
   }
   if(c.wrecked){
    c.fireT+=dt*5
    if(c.fireT>=1){
     c.fireT=0
     vfx.emitSmoke(c.pos.clone().add(new V(0,.9,0)),new V(0,2.2,0),.8,3.2,2.4,0x252220,0x111010,.62,.9,1.1,1.1)
     if(Math.random()<.4)vfx.emitFire(c.pos.clone().add(new V(0,.8,0)),new V(0,1.4,0),.6,.2,.4,0xffb440,0xd92810,.9,1.4,.7,.2)
    }
   }
  }

  // Update 3D Rain Curtain & Storm Lightning
  if(rainOn){
   const cp=cam.position
   for(let i=0;i<RAIN_N;i++){
    const d=drops[i]
    d.y-=d.v*dt;d.x+=dt*3.5
    if(d.y<-8){d.y=36;d.x=(Math.random()-.5)*74;d.z=(Math.random()-.5)*74}
    const wx=cp.x+d.x,wy=cp.y-12+d.y,wz=cp.z+d.z
    rainArr[i*6]=wx;rainArr[i*6+1]=wy;rainArr[i*6+2]=wz
    rainArr[i*6+3]=wx-.18;rainArr[i*6+4]=wy+1.15;rainArr[i*6+5]=wz
   }
   rainGeo.attributes.position.needsUpdate=true
   nextThunder-=dt
   if(nextThunder<=0){
    nextThunder=7+Math.random()*9
    stormFlash=1.0
    playAudio?.('boom')
   }
   if(stormFlash>0)stormFlash=Math.max(0,stormFlash-dt*4.5)
  }else stormFlash=0

  // Update 3D Swirling Snowflakes (ODTÜ Kışı)
  if(snowOn){
   const cp=cam.position
   for(let i=0;i<SNOW_N;i++){
    const f=flakes[i]
    f.y-=f.v*dt;f.x+=Math.sin(tClock*1.4+f.ph)*1.8*dt;f.z+=Math.cos(tClock*1.1+f.ph)*1.4*dt
    if(f.y<-10){f.y=34;f.x=(Math.random()-.5)*80;f.z=(Math.random()-.5)*80}
    snowArr[i*3]=cp.x+f.x;snowArr[i*3+1]=cp.y-10+f.y;snowArr[i*3+2]=cp.z+f.z
   }
   snowGeo.attributes.position.needsUpdate=true
  }

  // Update Night Raid Searchlights
  const showSL=isFlying&&isEvening
  searchGrp.visible=showSL
  if(showSL&&planePos){
   for(let sl of searchlights){
    if(sl.alertCd>0)sl.alertCd-=dt
    const toP=planePos.clone().sub(sl.origin),dist=toP.length()
    let tx=Math.sin(tClock*.55+sl.ph)*.58,tz=Math.cos(tClock*.42+sl.ph)*.58
    if(!isCrashed&&dist<130&&planePos.y>sl.origin.y+6){
     const dir=toP.normalize()
     // Gently sweep toward plane when nearby
     const beamDir=new V(Math.sin(tx),Math.cos(tx)*Math.cos(tz),Math.sin(tz)).normalize()
     if(dir.dot(beamDir)>.91){
      sl.pivot.quaternion.setFromUnitVectors(new V(0,1,0),dir)
      if(sl.alertCd<=0){sl.alertCd=6;onToast?.('⚠ GECE PROJEKTÖRÜNE YAKALANDIN!',true,1.8)}
      continue
     }
    }
    sl.pivot.rotation.set(tx,0,tz)
   }
  }

  // Update Aerobatic Ring Course
  if(courseOn&&isFlying&&!isCrashed&&planePos){
   courseTime+=dt
   const cur=rings[ringIdx]
   if(cur){
    cur.mesh.rotation.z+=dt*1.8
    if(planePos.distanceTo(cur.pos)<7.2){
     ringIdx++
     playAudio?.('fanfare')
     if(ringIdx>=rings.length){
      const fin=courseTime.toFixed(1)
      if(!bestCourse||courseTime<bestCourse){bestCourse=courseTime;try{localStorage.setItem('odtu_fizik_ring',String(bestCourse))}catch{}}
      onToast?.('🏆 PARKUR TAMAMLANDI! SÜRE: '+fin+'s (EN İYİ: '+bestCourse.toFixed(1)+'s)',false,3.5)
      ringIdx=0;courseTime=0
     }else{
      onToast?.('HALKA '+ringIdx+'/'+rings.length+' GEÇİLDİ!',false,1.2)
     }
     syncRings()
    }
   }
  }
 }

 function repairAll(){buildCars()}

 return {
  update,blastCars,pullCars,toggleRain,toggleSnow,toggleCourse,cycleOptics,repairAll,
  getState:()=>({rainOn,snowOn,stormFlash,optics,courseOn,ringIdx,ringTotal:rings.length,courseTime,bestCourse})
 }
}
