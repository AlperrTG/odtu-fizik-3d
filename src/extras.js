// Ground FPS Combat (Stinger MANPADS + Laser Designator), Driveable ODTÜ 4×4 Jeep, and Toppling Campus Structures
export function createExtras({T,scene,cam,level,blocked,vfx,playAudio,onToast,onCallStrike,onFireStinger,getAirTargets,getPhysics}){
 const pi=Math.PI,tau=pi*2,V=T.Vector3,clamp=T.MathUtils.clamp

 // --- 1. TOPPLING STRUCTURES (24m Lattice Radio Tower + Pressurized Fuel Silos) ---
 const toppleGrp=new T.Group();scene.add(toppleGrp)
 const topples=[]
 const mTowerRed=new T.MeshStandardMaterial({color:0xc82c24,roughness:.5,metalness:.4})
 const mTowerWht=new T.MeshStandardMaterial({color:0xeceee8,roughness:.5,metalness:.35})
 const mSilo=new T.MeshStandardMaterial({color:0xb8c0c4,roughness:.38,metalness:.55})
 const mDark=new T.MeshStandardMaterial({color:0x25282b,roughness:.75})
 const mBeacon=new T.MeshBasicMaterial({color:0xff2828})

 function buildTopples(){
  while(toppleGrp.children.length)toppleGrp.remove(toppleGrp.children[0])
  topples.length=0

  // A) 24m Red-White ODTÜ Radio/Comm Lattice Tower near Fizik Courtyard
  {
   const tx=-24,tz=16,ty=level(tx,tz)
   const pivot=new T.Group();pivot.position.set(tx,ty,tz)
   const segs=8
   for(let i=0;i<segs;i++){
    const y0=i*2.8,r0=1.35*(1-i/segs*.72),r1=1.35*(1-(i+1)/segs*.72)
    const mat=i%2===0?mTowerRed:mTowerWht
    for(let c=0;c<4;c++){
     const a=c*pi/2+pi/4
     const leg=new T.Mesh(new T.CylinderGeometry(.075,.09,2.9,5),mat)
     leg.position.set(Math.cos(a)*(r0+r1)*.5,y0+1.4,Math.sin(a)*(r0+r1)*.5)
     leg.castShadow=true;pivot.add(leg)
    }
    const ring=new T.Mesh(new T.BoxGeometry(r0*1.5,.12,r0*1.5),mat)
    ring.position.y=y0+2.75;pivot.add(ring)
   }
   const spire=new T.Mesh(new T.CylinderGeometry(.04,.12,3.2,6),mTowerWht);spire.position.y=23.5;pivot.add(spire)
   const lamp=new T.Mesh(new T.SphereGeometry(.26,8,8),mBeacon);lamp.position.y=25.2;pivot.add(lamp)
   toppleGrp.add(pivot)
   topples.push({name:'ODTÜ İletişim Kulesi',pivot,origin:new V(tx,ty,tz),h:24,hp:45,falling:false,fallen:false,angle:0,angVel:0,fallDir:0,lamp})
  }

  // B) Twin Pressurized Fuel / Cryo Silo Tower near P Binası
  {
   const sx=-62,sz=-14,sy=level(sx,sz)
   const pivot=new T.Group();pivot.position.set(sx,sy,sz)
   const base=new T.Mesh(new T.CylinderGeometry(2.3,2.5,1.2,12),mDark);base.position.y=.6;pivot.add(base)
   const tank=new T.Mesh(new T.CylinderGeometry(2.0,2.0,11.5,14),mSilo);tank.position.y=6.8;tank.castShadow=true;pivot.add(tank)
   const stripe=new T.Mesh(new T.CylinderGeometry(2.04,2.04,1.2,14),mTowerRed);stripe.position.y=9.6;pivot.add(stripe)
   const cap=new T.Mesh(new T.SphereGeometry(2.0,14,8,0,tau,0,pi/2),mSilo);cap.position.y=12.5;pivot.add(cap)
   toppleGrp.add(pivot)
   topples.push({name:'P Binası Yakıt Silosu',pivot,origin:new V(sx,sy,sz),h:14,hp:40,falling:false,fallen:false,angle:0,angVel:0,fallDir:0,isFuel:true})
  }
 }
 buildTopples()

 function blastTopples(point,scale=1){
  for(let tp of topples){
   if(tp.falling||tp.fallen)continue
   const mid=tp.origin.clone().add(new V(0,tp.h*.45,0))
   const d=Math.min(tp.origin.distanceTo(point),mid.distanceTo(point))
   if(d<14*scale+6){
    tp.hp-=32*scale
    if(tp.hp<=0){
     tp.falling=true
     tp.fallDir=Math.atan2(tp.origin.x-point.x,tp.origin.z-point.z)
     tp.angVel=.28
     playAudio?.('boom')
     onToast?.('🏗 '+tp.name.toUpperCase()+' DEVRİLİYOR!',true,2.2)
    }
   }
  }
 }

 // --- 2. DRIVEABLE ODTÜ FİZİK 4×4 SERVİS CİPİ ---
 const carGrp=new T.Group();scene.add(carGrp)
 const carBodyPivot=new T.Group();carGrp.add(carBodyPivot)
 const mCarRed=new T.MeshStandardMaterial({color:0xb82822,roughness:.3,metalness:.45})
 const mCarWht=new T.MeshStandardMaterial({color:0xf2f0e8,roughness:.35,metalness:.25})
 const mCarGlass=new T.MeshStandardMaterial({color:0x1b2c36,roughness:.12,metalness:.5})
 const mTire=new T.MeshStandardMaterial({color:0x1a1c1e,roughness:.85})
 const mHead=new T.MeshBasicMaterial({color:0xfff5d4})
 const mBrake=new T.MeshBasicMaterial({color:0xff2820})

 // SUV Chassis + Cabin + Roof Rack + Headlights
 const cBase=new T.Mesh(new T.BoxGeometry(1.92,.64,4.25),mCarRed);cBase.position.y=.68;cBase.castShadow=cBase.receiveShadow=true;carBodyPivot.add(cBase)
 const cStripe=new T.Mesh(new T.BoxGeometry(1.95,.14,4.28),mCarWht);cStripe.position.y=.72;carBodyPivot.add(cStripe)
 const cCab=new T.Mesh(new T.BoxGeometry(1.74,.68,2.2),mCarWht);cCab.position.set(0,1.32,.15);cCab.castShadow=true;carBodyPivot.add(cCab)
 const cWin=new T.Mesh(new T.BoxGeometry(1.78,.52,2.04),mCarGlass);cWin.position.set(0,1.32,.15);carBodyPivot.add(cWin)
 const cRack=new T.Mesh(new T.BoxGeometry(1.5,.08,1.8),mDark);cRack.position.set(0,1.7,.18);carBodyPivot.add(cRack)
 const cBumpF=new T.Mesh(new T.BoxGeometry(1.96,.22,.22),mDark);cBumpF.position.set(0,.46,-2.16);carBodyPivot.add(cBumpF)
 const cBumpR=new T.Mesh(new T.BoxGeometry(1.96,.22,.22),mDark);cBumpR.position.set(0,.46,2.16);carBodyPivot.add(cBumpR)
 // Headlights & Brake lights
 for(let s of [-.68,.68]){
  const hl=new T.Mesh(new T.BoxGeometry(.34,.18,.06),mHead);hl.position.set(s,.76,-2.14);carBodyPivot.add(hl)
  const bl=new T.Mesh(new T.BoxGeometry(.32,.16,.06),mBrake);bl.position.set(s,.76,2.14);carBodyPivot.add(bl)
 }
 const headBeam=new T.SpotLight(0xfff1c4,0,42,.55,.55,1.2)
 headBeam.position.set(0,.95,-2.1)
 headBeam.target.position.set(0,.2,-18)
 carBodyPivot.add(headBeam,headBeam.target)

 const wheels=[]
 for(let [sx,sz,front] of [[-.94,-1.3,true],[.94,-1.3,true],[-.94,1.3,false],[.94,1.3,false]]){
  const wp=new T.Group();wp.position.set(sx,.38,sz);carGrp.add(wp)
  const wm=new T.Mesh(new T.CylinderGeometry(.38,.38,.28,14),mTire);wm.rotation.z=pi/2;wm.castShadow=true;wp.add(wm)
  const hub=new T.Mesh(new T.CylinderGeometry(.2,.2,.3,8),mSilo);hub.rotation.z=pi/2;wp.add(hub)
  wheels.push({wp,wm,front})
 }

 const carPos=new V(10,level(10,12),12)
 let carYaw=pi*.15,carSpeed=0,carSteer=0,carVelY=0,carAir=false,driving=false,driftT=0
 carGrp.position.copy(carPos);carGrp.rotation.y=carYaw

 function resetCar(){
  carPos.set(10,level(10,12),12);carYaw=pi*.15;carSpeed=0;carSteer=0;carVelY=0;carAir=false;driving=false
  carGrp.position.copy(carPos);carGrp.rotation.y=carYaw;carBodyPivot.rotation.set(0,0,0)
 }

 // --- 3. GROUND FPS WEAPON VIEWMODELS (Stinger MANPADS & Laser Designator) ---
 // 0: Gezi, 1: Stinger, 2: Lazer İşaretleyici
 let groundTool=0,stingerCd=0,laserCd=0,groundLock=null
 const vmGrp=new T.Group();vmGrp.visible=false;cam.add(vmGrp)
 scene.add(cam) // ensures cam children render cleanly!

 // Stinger Tube Viewmodel (bottom-right)
 const stingerVM=new T.Group();stingerVM.position.set(.34,-.24,-.48);vmGrp.add(stingerVM)
 const sTube=new T.Mesh(new T.CylinderGeometry(.055,.058,.86,10),new T.MeshStandardMaterial({color:0x465238,roughness:.75}))
 sTube.rotation.x=pi/2;stingerVM.add(sTube)
 const sGrip=new T.Mesh(new T.BoxGeometry(.05,.16,.07),mDark);sGrip.position.set(0,-.1,.12);stingerVM.add(sGrip)
 const sSight=new T.Mesh(new T.BoxGeometry(.07,.06,.12),mDark);sSight.position.set(-.07,.05,.04);stingerVM.add(sSight)
 const sLed=new T.Mesh(new T.SphereGeometry(.014,6,6),new T.MeshBasicMaterial({color:0x42ff78}))
 sLed.position.set(-.07,.05,.11);stingerVM.add(sLed)

 // Laser Designator Viewmodel
 const laserVM=new T.Group();laserVM.position.set(.26,-.22,-.42);vmGrp.add(laserVM)
 const lBody=new T.Mesh(new T.BoxGeometry(.14,.09,.24),mDark);laserVM.add(lBody)
 const lLens=new T.Mesh(new T.CylinderGeometry(.028,.028,.06,10),new T.MeshBasicMaterial({color:0xff2842}))
 lLens.rotation.x=pi/2;lLens.position.set(0,0,-.13);laserVM.add(lLens)

 // Visible 3D Red Laser Beam & Ground Target Dot in World Space
 const laserPts=new Float32Array(6)
 const laserGeo=new T.BufferGeometry();laserGeo.setAttribute('position',new T.BufferAttribute(laserPts,3))
 const laserLine=new T.Line(laserGeo,new T.LineBasicMaterial({color:0xff2442,transparent:true,opacity:.85}))
 laserLine.visible=false;laserLine.frustumCulled=false;scene.add(laserLine)
 const laserDot=new T.Mesh(new T.SphereGeometry(.38,10,10),new T.MeshBasicMaterial({color:0xff3048}))
 laserDot.visible=false;scene.add(laserDot)
 const laserHitPt=new V()
 let hasLaserHit=false

 function setGroundTool(idx){
  groundTool=clamp(idx,0,2)
  stingerVM.visible=groundTool===1
  laserVM.visible=groundTool===2
  if(groundTool!==2){laserLine.visible=false;laserDot.visible=false}
  return groundTool
 }

 function fireGround(walking){
  if(!walking||driving||groundTool===0)return false
  const dir=cam.getWorldDirection(new V()).normalize()
  const origin=cam.position.clone().addScaledVector(dir,.85)
  if(groundTool===1){
   if(stingerCd>0)return true
   stingerCd=1.35
   onFireStinger?.(origin,dir,groundLock)
   playAudio?.('rocket')
   onToast?.(groundLock?'🚀 STINGER KİLİTLENDİ → '+groundLock.name.toUpperCase():'🚀 STINGER FÜZESİ ATEŞLENDİ!',false,1.4)
   return true
  }
  if(groundTool===2){
   if(laserCd>0||!hasLaserHit)return true
   laserCd=3.2
   onCallStrike?.(laserHitPt.clone())
   playAudio?.('lock')
   onToast?.('🎯 LAZER HAVA SALDIRISI ÇAĞRILDI!',false,2.0)
   return true
  }
  return false
 }

 function toggleDrive(walking,camPos){
  if(driving){
   driving=false
   carSpeed=0
   return {entered:false,exitPos:carPos.clone().add(new V(2.4,0,0)),yaw:carYaw}
  }
  if(!walking)return null
  const dist=Math.hypot(camPos.x-carPos.x,camPos.z-carPos.z)
  if(dist>14){
   // If far away, still allow quick-teleport into the jeep when clicking button!
   driving=true;carSpeed=0;setGroundTool(0)
   onToast?.('🚙 ODTÜ 4×4 CİPİNE BİNDİN! WASD: Sür · Boşluk: Drift · E: İn',false,2.6)
   return {entered:true}
  }
  driving=true;carSpeed=0;setGroundTool(0)
  onToast?.('🚙 ODTÜ 4×4 CİPİNE BİNDİN! WASD: Sür · Boşluk: Drift · E: İn',false,2.6)
  return {entered:true}
 }

 let tClock=0
 function update(dt,walking,flying,evening,keys){
  tClock+=dt
  if(stingerCd>0)stingerCd=Math.max(0,stingerCd-dt)
  if(laserCd>0)laserCd=Math.max(0,laserCd-dt)

  // Animate toppling towers/silos
  for(let tp of topples){
   if(tp.lamp)tp.lamp.visible=(tClock%1.2)<.55&&!tp.fallen
   if(tp.falling&&!tp.fallen){
    tp.angVel+=dt*1.9
    tp.angle+=tp.angVel*dt
    const axis=new V(Math.cos(tp.fallDir),0,-Math.sin(tp.fallDir)).normalize()
    tp.pivot.quaternion.setFromAxisAngle(axis,Math.min(pi/2-.04,tp.angle))
    if(tp.angle>=pi/2-.04){
     tp.falling=false;tp.fallen=true
     const impactPt=tp.origin.clone().add(new V(Math.sin(tp.fallDir)*tp.h*.55,.5,Math.cos(tp.fallDir)*tp.h*.55))
     impactPt.y=level(impactPt.x,impactPt.z)+.5
     vfx.spawnExplosion(impactPt,new V(0,1,0),tp.isFuel?1.75:1.25,true)
     vfx.addDamageSite(impactPt,new V(0,1,0),true,tp.name,tp.isFuel?1.35:1.05)
     playAudio?.(tp.isFuel?'bigboom':'boom')
    }
   }
  }

  // Headlights in evening
  headBeam.intensity=evening&&driving?22:evening?8:0

  // Driveable ODTÜ Jeep Physics & Chase Camera
  if(driving&&!flying){
   const phys=getPhysics?.()||{gravity:1,timeScale:1,tornadoOn:false,tornadoPos:new V()}
   const sdt=dt*phys.timeScale
   const fwdIn=(+(!!keys.KeyW||!!keys.ArrowUp)-+(!!keys.KeyS||!!keys.ArrowDown))
   const strIn=(+(!!keys.KeyA||!!keys.ArrowLeft)-+(!!keys.KeyD||!!keys.ArrowRight))
   const handbrake=!!keys.Space
   const accel=fwdIn>0?20:fwdIn<0?-14:0
   if(!carAir){
    carSpeed+=accel*sdt
    carSpeed*=Math.max(0,1-(handbrake?3.2:1.1)*sdt)
   }
   carSpeed=clamp(carSpeed,-12,28)
   carSteer+=(strIn*.58-carSteer)*Math.min(1,sdt*8)
   const turnRate=carSteer*(handbrake?2.8:1.95)*clamp(Math.abs(carSpeed)/4,0,1.25)*(carSpeed>=0?1:-1)
   carYaw+=turnRate*sdt

   const dx=-Math.sin(carYaw)*carSpeed*sdt,dz=-Math.cos(carYaw)*carSpeed*sdt
   const nx=carPos.x+dx,nz=carPos.z+dz
   if(carAir||!blocked(nx,nz)){carPos.x=nx;carPos.z=nz}
   else carSpeed*=-.3
   // Ground elevation, gravity & tornado lift!
   const floorY=level(carPos.x,carPos.z)
   if(phys.tornadoOn){
    const dT=Math.hypot(carPos.x-phys.tornadoPos.x,carPos.z-phys.tornadoPos.z)
    if(dT<28){carVelY+=(1-dT/28)*24*sdt;carAir=true;carYaw+=sdt*2.6}
   }
   carVelY-=16*phys.gravity*sdt
   carPos.y+=carVelY*sdt
   if(carPos.y<=floorY){carPos.y=floorY;carVelY=0;carAir=false}
   else if(carPos.y>floorY+.35)carAir=true
   if(carPos.y>48){carPos.y=48;carVelY=Math.min(0,carVelY)}
   carGrp.position.copy(carPos);carGrp.rotation.y=carYaw
   carBodyPivot.rotation.z+=(-carSteer*clamp(carSpeed/14,-1,1)*.11-carBodyPivot.rotation.z)*Math.min(1,sdt*8)
   carBodyPivot.rotation.x+=(carAir?clamp(carVelY*.04,-.35,.35):-fwdIn*.035-carBodyPivot.rotation.x)*Math.min(1,sdt*8)

   for(let w of wheels){
    if(w.front)w.wp.rotation.y=carSteer
    w.wm.rotation.x-=carSpeed*dt*2.4
   }
   // Tire smoke while drifting with Space!
   if(handbrake&&Math.abs(carSpeed)>5){
    driftT+=dt*32
    while(driftT>=1){
     driftT-=1
     const rear=carPos.clone().add(new V(Math.sin(carYaw)*1.5,.25,Math.cos(carYaw)*1.5))
     vfx.emitSmoke(rear,new V((Math.random()-.5)*1.2,.9,(Math.random()-.5)*1.2),.45,1.8,1.1,0xd8dad6,0x9ca09c,.42,1.1,.25,.4)
    }
   }

   // Smooth Third-Person Car Chase Camera
   const camWant=new V(carPos.x+Math.sin(carYaw)*7.4,carPos.y+3.35,carPos.z+Math.cos(carYaw)*7.4)
   camWant.y=Math.max(level(camWant.x,camWant.z)+1.1,camWant.y)
   cam.position.lerp(camWant,1-Math.exp(-7.5*dt))
   cam.lookAt(carPos.x-Math.sin(carYaw)*4,carPos.y+1.25,carPos.z-Math.cos(carYaw)*4)
  }

  // Ground FPS Weapon Viewmodels, Stinger Lock-On & Laser Beam Raymarch
  const showVM=walking&&!flying&&!driving&&groundTool>0
  vmGrp.visible=showVM
  if(showVM){
   const bob=Math.sin(tClock*5)*.006
   stingerVM.position.y=-.24+bob
   laserVM.position.y=-.22+bob
  }
  groundLock=null
  if(showVM&&groundTool===1){
   const dir=cam.getWorldDirection(new V()).normalize()
   const list=getAirTargets?.()||[]
   let best=null,bestScore=1e9
   for(let c of list){
    const to=c.pos.clone().sub(cam.position),d=to.length()
    if(d<8||d>240)continue
    const cosA=to.normalize().dot(dir)
    if(cosA>.91){
     const sc=(1-cosA)*100+d*.2
     if(sc<bestScore){bestScore=sc;best=c}
    }
   }
   groundLock=best
   sLed.material.color.set(groundLock?0xff2828:0x42ff78)
  }
  if(showVM&&groundTool===2){
   const dir=cam.getWorldDirection(new V()).normalize()
   // Raymarch along view ray to find ground/building point
   const p=cam.position.clone()
   hasLaserHit=false
   for(let s=2;s<160;s+=1.5){
    const pt=p.clone().addScaledVector(dir,s)
    const gy=level(pt.x,pt.z)
    if(pt.y<=gy+.15||blocked(pt.x,pt.z)&&pt.y<gy+18){
     laserHitPt.copy(pt);if(pt.y<=gy+.15)laserHitPt.y=gy+.15
     hasLaserHit=true;break
    }
   }
   if(hasLaserHit){
    const start=cam.position.clone().addScaledVector(dir,.5).add(new V(0,-.15,0))
    laserPts[0]=start.x;laserPts[1]=start.y;laserPts[2]=start.z
    laserPts[3]=laserHitPt.x;laserPts[4]=laserHitPt.y;laserPts[5]=laserHitPt.z
    laserGeo.attributes.position.needsUpdate=true
    laserLine.visible=true;laserDot.visible=true;laserDot.position.copy(laserHitPt)
   }else{laserLine.visible=false;laserDot.visible=false}
  }else{laserLine.visible=false;laserDot.visible=false}
 }

 function repairAll(){buildTopples();resetCar()}

 return {
  update,blastTopples,setGroundTool,fireGround,toggleDrive,repairAll,
  getState:()=>({driving,carSpeedKmh:Math.round(Math.abs(carSpeed)*3.6),groundTool,groundLock,carPos})
 }
}
