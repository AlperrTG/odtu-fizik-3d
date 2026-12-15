// Physics Lab State (Gravity & Time Scale) + Roaming 3D Campus Tornado
export function createPhysicsLab({T,scene,level,vfx,playAudio,onToast}){
 const V=T.Vector3,pi=Math.PI,tau=pi*2

 const phys={gravity:1.0,timeScale:1.0,tornadoOn:false,tornadoPos:new V(-32,0,48)}

 // 3D Roaming Campus Tornado (16-tier smooth funnel + orbiting debris + ground dust!)
 const tornGrp=new T.Group();tornGrp.visible=false;scene.add(tornGrp)
 const tornRings=[]
 const tornMat=new T.MeshStandardMaterial({color:0x4b535a,roughness:.95,transparent:true,opacity:.38,side:T.DoubleSide,depthWrite:false})
 for(let i=0;i<16;i++){
  const u=i/15
  const rBot=1.3+Math.pow(u,1.55)*13.2,rTop=1.3+Math.pow(Math.min(1,u+1/15),1.55)*13.2
  const ring=new T.Mesh(new T.CylinderGeometry(rTop,rBot,4.2,22,1,true),tornMat.clone())
  ring.material.opacity=.46-u*.18
  ring.position.y=2.1+i*3.85
  tornGrp.add(ring)
  tornRings.push({mesh:ring,u,ph:i*.55})
 }
 const tornDebris=[]
 const debMat=new T.MeshStandardMaterial({color:0x2b2d2f,roughness:.9})
 for(let i=0;i<28;i++){
  const d=new T.Mesh(new T.BoxGeometry(.45+Math.random()*.85,.35+Math.random()*.5,.4+Math.random()*.7),debMat)
  tornGrp.add(d)
  tornDebris.push({m:d,a:Math.random()*tau,h:1+Math.random()*48,r:2+Math.random()*9,spd:3.6+Math.random()*4.2})
 }
 const tornPath=[[-28,54],[-16,22],[-20,-18],[-52,-32],[-72,18],[-62,62]]
 let tornU=0,tornDustT=0

 function toggleTornado(){
  phys.tornadoOn=!phys.tornadoOn
  tornGrp.visible=phys.tornadoOn
  if(phys.tornadoOn){
   onToast?.('🌪 KAMPÜS HORTUMU AKTİF! UÇAĞI VE ARAÇLARI İÇİNE ÇEKER!',true,2.8)
   playAudio?.('boom')
  }else{
   onToast?.('HORTUM DAĞILDI',false,1.6)
  }
  return phys.tornadoOn
 }

 let tClock=0
 function update(dt,pullCars){
  const sdt=dt*phys.timeScale
  tClock+=sdt
  if(!phys.tornadoOn)return
  tornU=(tornU+sdt*.018)%1
  const n=tornPath.length,s=tornU*n,i=Math.floor(s),f=s-i
  const a=tornPath[i],b=tornPath[(i+1)%n]
  const tx=a[0]+(b[0]-a[0])*f,tz=a[1]+(b[1]-a[1])*f,ty=level(tx,tz)
  phys.tornadoPos.set(tx,ty,tz)
  tornGrp.position.set(tx,ty,tz)
  for(let tr of tornRings){
   tr.mesh.rotation.y+=sdt*(5.8-tr.u*3.2)
   tr.mesh.position.x=Math.sin(tClock*2.8+tr.ph)*(tr.u*3.0)
   tr.mesh.position.z=Math.cos(tClock*2.3+tr.ph)*(tr.u*3.0)
  }
  for(let d of tornDebris){
   d.a+=sdt*d.spd;d.h=(d.h+sdt*6.2)%52
   const rad=2.2+(d.h/52)*11.5
   d.m.position.set(Math.cos(d.a)*rad,d.h,Math.sin(d.a)*rad)
   d.m.rotation.x+=sdt*5;d.m.rotation.y+=sdt*4
  }
  tornDustT+=sdt*22
  while(tornDustT>=1){
   tornDustT-=1
   const a2=Math.random()*tau
   vfx.emitSmoke(new V(tx+Math.cos(a2)*5.5,ty+1.2,tz+Math.sin(a2)*5.5),new V(-Math.sin(a2)*7,9,Math.cos(a2)*7),2.6,7.8,1.9,0x78746d,0x3a3e42,.48,.9,.6,1.1)
  }
  pullCars?.(new V(tx,ty+11,tz),sdt*1.35)
 }

 return {
  phys,update,toggleTornado,
  getState:()=>({tornadoOn:phys.tornadoOn,gravity:phys.gravity,timeScale:phys.timeScale})
 }
}
