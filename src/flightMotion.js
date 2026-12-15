// Shared arcade animation for non-player aircraft. Angles are in radians.
const limit=(n,max)=>Math.max(-max,Math.min(max,n))
export function initMotion(vel,group,gentle=false){
 const yaw=Math.atan2(-vel.x,-vel.z)
 group.rotation.set(0,yaw,0,'YXZ')
 return {gentle,yaw,pitch:0,roll:0,turn:0,climb:0}
}
export function moveAircraft(air,point,dt,level){
 const {pos,vel,grp,motion:m}=air
 if(!(dt>0))return
 const speed=m.gentle?17:23
 const steps=Math.ceil(dt*90), h=dt/steps
 // Integrate with short steps so the same curve is drawn on slower displays.
 for(let i=0;i<steps;i++){
  const dx=point.x-pos.x,dz=point.z-pos.z,r=Math.hypot(dx,dz)
  const yaw=Math.atan2(-vel.x,-vel.z)
  if(Math.hypot(vel.x,vel.z)>.01)m.yaw=yaw
  let delta=r<.1?0:Math.atan2(-dx,-dz)-m.yaw
  delta=Math.atan2(Math.sin(delta),Math.cos(delta))
  // Keep the turn direction stable when the next point is directly behind.
  if(Math.abs(delta)>2.78 && Math.abs(m.turn)>.08)delta=Math.sign(m.turn)*Math.abs(delta)
  const rise=limit(Math.atan2(point.y-pos.y,Math.max(12,r)),.56)
  if(m.gentle){
   // Sadi: absorb abrupt changes in the animation waypoint, including reversals.
   const nextTurn=limit(delta*.86,.56)
   m.turn+=limit((nextTurn-m.turn)*(-Math.expm1(-2.8*h)),.52*h)
   const nextClimb=limit((rise-m.pitch)*1.25,.29)
   m.climb+=limit((nextClimb-m.climb)*(-Math.expm1(-3*h)),.46*h)
  }else{
   m.turn+=(limit(delta*1.35,1.22)-m.turn)*(-Math.expm1(-5*h))
   m.climb+=(limit((rise-m.pitch)*1.85,.67)-m.climb)*(-Math.expm1(-5*h))
  }
  m.yaw+=m.turn*h
  m.pitch=limit(m.pitch+m.climb*h,.6)
  // Bank follows angular velocity, not the difference between two frames.
  const bankStep=(Math.atan(m.turn*1.15)-m.roll)*(-Math.expm1(-6*h))
  m.roll+=m.gentle?limit(bankStep,.48*h):bankStep
  const horizontal=speed*Math.cos(m.pitch)
  vel.set(-Math.sin(m.yaw)*horizontal,speed*Math.sin(m.pitch),-Math.cos(m.yaw)*horizontal)
  pos.addScaledVector(vel,h)
  const floor=level(pos.x,pos.z)+22
  if(pos.y<floor){
   pos.y=floor;vel.y=Math.max(0,vel.y)
   m.climb=Math.max(0,m.climb)
   if(m.gentle)m.pitch-=limit(m.pitch,.28*h)
   else m.pitch*=Math.exp(-8*h)
  }
 }
 grp.position.copy(pos)
 grp.rotation.set(m.pitch,m.yaw,m.roll,'YXZ')
}
