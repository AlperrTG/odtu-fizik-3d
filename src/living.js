// Living ODTÜ Campus: Boid Bird Flocks, Iconic ODTÜ Ring Bus & Friendly Campus Dogs
export function createLivingCampus({T,scene,level}){
 const V=T.Vector3,pi=Math.PI,tau=pi*2,clamp=T.MathUtils.clamp
 const grp=new T.Group()
 scene.add(grp)

 // --- 1. BIRD FLOCKS (32 flapping 3D birds with boid flocking + plane scatter!) ---
 const birds=[]
 const mBird=new T.MeshStandardMaterial({color:0x2b3136,roughness:.75,side:T.DoubleSide})
 const mWing=new T.MeshStandardMaterial({color:0x464e54,roughness:.7,side:T.DoubleSide})
 for(let i=0;i<32;i++){
  const bg=new T.Group()
  const body=new T.Mesh(new T.ConeGeometry(.12,.48,5),mBird);body.rotation.x=pi/2;bg.add(body)
  const wL=new T.Mesh(new T.PlaneGeometry(.46,.18),mWing);wL.position.set(-.23,0,.04);wL.rotation.x=-pi/2;bg.add(wL)
  const wR=new T.Mesh(new T.PlaneGeometry(.46,.18),mWing);wR.position.set(.23,0,.04);wR.rotation.x=-pi/2;bg.add(wR)
  const flock=i<16?0:1
  const cx=flock?-45:12,cz=flock?25:-20
  const pos=new V(cx+(Math.random()-.5)*40,26+Math.random()*14,cz+(Math.random()-.5)*40)
  const vel=new V((Math.random()-.5)*8,0,(Math.random()-.5)*8)
  if(vel.length()<3)vel.set(5,0,4)
  bg.position.copy(pos);grp.add(bg)
  birds.push({grp:bg,wL,wR,pos,vel,flock,ph:Math.random()*tau})
 }

 // --- 2. ODTÜ RING OTOBÜSÜ (Cruising campus road & pausing at stops!) ---
 const busGrp=new T.Group();grp.add(busGrp)
 const mBusYel=new T.MeshStandardMaterial({color:0xe8b024,roughness:.32,metalness:.35})
 const mBusBlu=new T.MeshStandardMaterial({color:0x1b4578,roughness:.35,metalness:.3})
 const mBusWht=new T.MeshStandardMaterial({color:0xf2f2ec,roughness:.35})
 const mBusGlass=new T.MeshStandardMaterial({color:0x1a2c38,roughness:.12,metalness:.5})
 const mTire=new T.MeshStandardMaterial({color:0x1a1c1e,roughness:.88})
 const mHead=new T.MeshBasicMaterial({color:0xfff4d0})
 const mTail=new T.MeshBasicMaterial({color:0xff2824})

 const bLow=new T.Mesh(new T.BoxGeometry(2.55,1.15,9.6),mBusYel);bLow.position.y=1.18;bLow.castShadow=bLow.receiveShadow=true;busGrp.add(bLow)
 const bMid=new T.Mesh(new T.BoxGeometry(2.58,.32,9.64),mBusBlu);bMid.position.y=1.82;busGrp.add(bMid)
 const bTop=new T.Mesh(new T.BoxGeometry(2.48,1.25,9.4),mBusWht);bTop.position.y=2.55;bTop.castShadow=true;busGrp.add(bTop)
 const bWin=new T.Mesh(new T.BoxGeometry(2.52,.88,8.7),mBusGlass);bWin.position.y=2.48;busGrp.add(bWin)
 // Illuminated LED Route Sign ("ODTÜ RİNG · FİZİK")
 {
  const c=document.createElement('canvas');c.width=256;c.height=48
  const q=c.getContext('2d');q.fillStyle='#101418';q.fillRect(0,0,256,48)
  q.fillStyle='#ffbf38';q.font='700 22px monospace';q.textAlign='center';q.fillText('ODTÜ RİNG · FİZİK',128,31)
  const st=new T.CanvasTexture(c);st.colorSpace=T.SRGBColorSpace
  const sMesh=new T.Mesh(new T.PlaneGeometry(1.75,.34),new T.MeshBasicMaterial({map:st}))
  sMesh.position.set(0,3.02,-4.72);sMesh.rotation.y=pi;busGrp.add(sMesh)
 }
 for(let s of [-.88,.88]){
  const hl=new T.Mesh(new T.BoxGeometry(.38,.2,.08),mHead);hl.position.set(s,.95,-4.82);busGrp.add(hl)
  const tl=new T.Mesh(new T.BoxGeometry(.36,.2,.08),mTail);tl.position.set(s,.95,4.82);busGrp.add(tl)
 }
 const busWheels=[]
 for(let sx of [-1.22,1.22])for(let sz of [-3.1,2.9]){
  const w=new T.Mesh(new T.CylinderGeometry(.52,.52,.32,14),mTire);w.rotation.z=pi/2;w.position.set(sx,.52,sz);w.castShadow=true;busGrp.add(w)
  busWheels.push(w)
 }
 const busLight=new T.SpotLight(0xfff1c4,0,38,.55,.55,1.2)
 busLight.position.set(0,1.2,-4.8);busLight.target.position.set(0,.2,-20);busGrp.add(busLight,busLight.target)

 // Real 5. Yol (Mimarlık - Bölümler Yolu) campus road west of Fizik (100% clear of all buildings & walkways!)
 const busPath=[[-94,160],[-89,68],[-89,-52],[-108,-144],[-114,-144],[-94,-52],[-94,68],[-99,160]]
 const busStops=[0.16,0.42,0.78] // Pauses briefly near Fizik & Yuva real Ring bus stops!
 let busU=.10,busWait=0,lastStopIdx=-1

 // --- 3. FRIENDLY ODTÜ CAMPUS DOGS (4 animated dogs that wag & greet you in Walk mode!) ---
 const dogs=[]
 const dogDefs=[
  {x:8.5,z:6.2,col:0xc98c48,ear:0x6e4322},
  {x:-16,z:62,col:0x36322e,ear:0x1b1918},
  {x:-34,z:34,col:0xd8b88a,ear:0x8a5e34},
  {x:22,z:18,col:0x8a5632,ear:0x422614}
 ]
 for(let d of dogDefs){
  const dg=new T.Group()
  const mFur=new T.MeshStandardMaterial({color:d.col,roughness:.88})
  const mEar=new T.MeshStandardMaterial({color:d.ear,roughness:.85})
  const body=new T.Mesh(new T.BoxGeometry(.38,.34,.78),mFur);body.position.y=.42;body.castShadow=true;dg.add(body)
  const head=new T.Mesh(new T.BoxGeometry(.28,.26,.32),mFur);head.position.set(0,.62,-.44);head.castShadow=true;dg.add(head)
  const snout=new T.Mesh(new T.BoxGeometry(.16,.14,.18),mEar);snout.position.set(0,.56,-.64);dg.add(snout)
  for(let s of [-.12,.12]){const ear=new T.Mesh(new T.BoxGeometry(.07,.16,.1),mEar);ear.position.set(s,.68,-.38);dg.add(ear)}
  const tail=new T.Mesh(new T.BoxGeometry(.07,.07,.32),mFur);tail.position.set(0,.52,.44);tail.rotation.x=.55;dg.add(tail)
  const legs=[]
  for(let [lx,lz] of [[-.12,-.25],[.12,-.25],[-.12,.25],[.12,.25]]){
   const lg=new T.Mesh(new T.BoxGeometry(.09,.32,.09),mFur);lg.position.set(lx,.16,lz);dg.add(lg);legs.push(lg)
  }
  const home=new V(d.x,level(d.x,d.z),d.z)
  dg.position.copy(home);grp.add(dg)
  dogs.push({grp:dg,tail,legs,pos:home.clone(),home,target:home.clone(),yaw:Math.random()*tau,waitT:1+Math.random()*3,ph:Math.random()*tau})
 }

 let tClock=0
 function update(dt,camPos,walking,flying,evening,planePos,tornadoOn,tornadoPos){
  tClock+=dt

  // 1) Animate Bird Flocks (Boids + plane scatter)
  for(let b of birds){
   const cx=(b.flock?-48:18)+Math.sin(tClock*.18+b.flock*2)*32
   const cz=(b.flock?28:-22)+Math.cos(tClock*.15+b.flock*2)*32
   const cy=28+Math.sin(tClock*.4+b.ph)*5
   const toCenter=new V(cx-b.pos.x,cy-b.pos.y,cz-b.pos.z)
   b.vel.addScaledVector(toCenter,dt*.18)
   // Scatter away from player's plane or tornado!
   if(flying&&planePos&&b.pos.distanceTo(planePos)<34){
    const away=b.pos.clone().sub(planePos).normalize()
    b.vel.addScaledVector(away,dt*36)
   }
   if(tornadoOn&&tornadoPos&&b.pos.distanceTo(tornadoPos)<42){
    const away=b.pos.clone().sub(tornadoPos).normalize()
    b.vel.addScaledVector(away,dt*28)
   }
   const spd=clamp(b.vel.length(),7,19)
   b.vel.setLength(spd)
   b.pos.addScaledVector(b.vel,dt)
   const minY=level(b.pos.x,b.pos.z)+14
   if(b.pos.y<minY){b.pos.y=minY;b.vel.y=Math.abs(b.vel.y)+1}
   b.grp.position.copy(b.pos)
   b.grp.lookAt(b.pos.clone().add(b.vel))
   const flap=Math.sin(tClock*13+b.ph)*.65
   b.wL.rotation.z=flap;b.wR.rotation.z=-flap
  }

  // 2) Animate ODTÜ Ring Bus
  busLight.intensity=evening?24:0
  if(busWait>0){
   busWait-=dt
  }else{
   busU=(busU+dt*.016)%1
   busStops.forEach((st,idx)=>{
    if(Math.abs(busU-st)<.004&&lastStopIdx!==idx){busWait=2.4;lastStopIdx=idx}
   })
   const n=busPath.length,s=busU*n,i=Math.floor(s),f=s-i
   const a=busPath[i],b=busPath[(i+1)%n]
   const bx=a[0]+(b[0]-a[0])*f,bz=a[1]+(b[1]-a[1])*f
   const yaw=Math.atan2(a[0]-b[0],a[1]-b[1])
   busGrp.position.set(bx,level(bx,bz),bz)
   busGrp.rotation.y=yaw
   for(let w of busWheels)w.rotation.x-=dt*6.5
  }

  // 3) Animate Friendly ODTÜ Campus Dogs
  for(let dg of dogs){
   let moving=false,speed=2.4
   if(tornadoOn&&tornadoPos&&dg.pos.distanceTo(tornadoPos)<45){
    // Run to safe pine grove!
    dg.target.copy(dg.pos).add(dg.pos.clone().sub(tornadoPos).normalize().multiplyScalar(14))
    speed=5.5
   }else if(walking&&!flying&&camPos&&camPos.x>-1&&dg.pos.distanceTo(camPos)<18){
    // Friendly greeting: trot toward player & stop 2.2m away wagging tail!
    const dist=dg.pos.distanceTo(camPos)
    if(dist>2.4){dg.target.set(camPos.x,level(camPos.x,camPos.z),camPos.z);speed=3.4}
    else{dg.target.copy(dg.pos);dg.yaw=Math.atan2(dg.pos.x-camPos.x,dg.pos.z-camPos.z)}
   }else{
    dg.waitT-=dt
    if(dg.waitT<=0){
     dg.waitT=3+Math.random()*4
     dg.target.set(dg.home.x+(Math.random()-.5)*14,0,dg.home.z+(Math.random()-.5)*14)
    }
   }
   const dx=dg.target.x-dg.pos.x,dz=dg.target.z-dg.pos.z,d=Math.hypot(dx,dz)
   if(d>.45){
    moving=true
    dg.pos.x+=dx/d*speed*dt;dg.pos.z+=dz/d*speed*dt
    dg.yaw=Math.atan2(-dx,-dz)
   }
   dg.pos.y=level(dg.pos.x,dg.pos.z)
   dg.grp.position.copy(dg.pos);dg.grp.rotation.y=dg.yaw
   // Happy wagging tail & trotting paws!
   dg.tail.rotation.z=Math.sin(tClock*(walking&&camPos&&dg.pos.distanceTo(camPos)<8?16:7)+dg.ph)*.55
   dg.legs.forEach((lg,idx)=>{
    lg.rotation.x=moving?Math.sin(tClock*11+dg.ph+(idx%2?pi:0))*.55:0
   })
  }
 }

 return {update}
}
