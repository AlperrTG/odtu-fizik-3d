import {createVFXSystem} from './vfx.js'
import {createCombatSystem,WEAPONS,CAMPAIGN_MISSIONS} from './combat.js'
export {WEAPONS,CAMPAIGN_MISSIONS}

export const CRAFTS=[
 {id:'fighter',name:'Avcı Uçağı',maxHp:100,heli:false,spd:88,arm:62,agi:92,pwr:75,cost:0},
 {id:'bomber',name:'Bombardıman (3×)',maxHp:160,heli:false,spd:72,arm:96,agi:60,pwr:98,cost:1500},
 {id:'heli',name:'Taarruz Helikopteri',maxHp:130,heli:true,spd:64,arm:84,agi:88,pwr:85,cost:2500}
]

export const LIVERIES=[
 {id:'camo',name:'Klasik Kamuflaj',c1:0x4c5941,c2:0x323a35,belly:0x78827d,acc:0xd13628,str:0xe2b43b,hex:'#4c5941',cost:0},
 {id:'odtu',name:'ODTÜ Bordo-Beyaz',c1:0xf2f0eb,c2:0x9e1b22,belly:0xd8d5ce,acc:0xb81d24,str:0xc9242b,hex:'#9e1b22',cost:400},
 {id:'turkyildiz',name:'Türk Yıldızları',c1:0xd41c24,c2:0xf5f5f2,belly:0xf2f2ee,acc:0xffffff,str:0xc8161e,hex:'#d41c24',cost:800},
 {id:'soloturk',name:'SoloTürk Altın',c1:0x1b1e22,c2:0x141618,belly:0x2b2f34,acc:0xf2bc38,str:0xffd452,hex:'#f2bc38',cost:1200},
 {id:'stealth',name:'Gece Hayaleti',c1:0x222c38,c2:0x18202a,belly:0x2e3b4a,acc:0x38e4ff,str:0x5ceeff,hex:'#222c38',cost:1500},
 {id:'neon',name:'Neon Siber',c1:0x2d184a,c2:0x1b0e30,belly:0x3c1e66,acc:0xff2eb8,str:0x38f2ff,hex:'#ff2eb8',cost:2000}
]

export const SMOKE_PRESETS=[
 {id:'white',name:'Beyaz',c1:0xf4f6f4,c2:0xd0d4d2,hex:'#f4f6f4',cost:0},
 {id:'red',name:'Kırmızı',c1:0xff4838,c2:0xc81e18,hex:'#ff4838',cost:250},
 {id:'gold',name:'Altın',c1:0xffd852,c2:0xe09624,hex:'#ffd852',cost:350},
 {id:'cyan',name:'Turkuaz',c1:0x4ceeff,c2:0x1a9ac8,hex:'#4ceeff',cost:400},
 {id:'purple',name:'Mor',c1:0xd462ff,c2:0x6e1ec8,hex:'#d462ff',cost:450},
 {id:'rainbow',name:'Gökkuşağı',c1:0xff4838,c2:0x4ceeff,rainbow:true,hex:'linear-gradient(90deg,#ff4040,#ffd840,#40ff80,#40d8ff,#c848ff)',cost:600}
]

export const MOD_COSTS={engine:700,armor:900,weapons:1100,wings:800}

export function createPlaneSim({T,scene,cam,keys,level,airBoxes,airPolys,inside,treeSpots,onStateChange,onImpact,onLandWalk,onBlastCars,onPullCars,onBlastTopples,getPhysics,onCollapseBuilding,onRestoreBuildings,onMissionEnv}){
 const V=T.Vector3,Q=T.Quaternion,pi=Math.PI,tau=pi*2,clamp=T.MathUtils.clamp,damp=T.MathUtils.damp
 const shockWaves=[]
 const vfx=createVFXSystem({T,scene,level,onBlastWave:(pt,sc)=>{
  onBlastCars?.(pt,sc)
  onBlastTopples?.(pt,sc)
  if(!active)return
  const dist=cam.position.distanceTo(pt)
  if(dist<95*sc){
   shockWaves.push({t:dist/160,pt:pt.clone(),sc})
  }
 }})

 const root=new T.Group()
 root.visible=false
 scene.add(root)

 // Warbird / Combat Model Materials
 const matOlive=new T.MeshStandardMaterial({color:0x4c5941,roughness:.58,metalness:.14})
 const matCamo=new T.MeshStandardMaterial({color:0x323a35,roughness:.62,metalness:.15})
 const matBelly=new T.MeshStandardMaterial({color:0x78827d,roughness:.55,metalness:.12})
 const matRed=new T.MeshStandardMaterial({color:0xd13628,roughness:.4,metalness:.12})
 const matYellow=new T.MeshStandardMaterial({color:0xe2b43b,roughness:.45,metalness:.1})
 const matDark=new T.MeshStandardMaterial({color:0x1e2326,roughness:.55,metalness:.25})
 const matCanopy=new T.MeshPhongMaterial({color:0x182b34,specular:0xbad9ea,shininess:105,transparent:true,opacity:.88})
 const matMetal=new T.MeshStandardMaterial({color:0x9aa3a8,roughness:.32,metalness:.7})
 const matDisc=new T.MeshBasicMaterial({color:0x161b1e,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false})
 const matNavL=new T.MeshBasicMaterial({color:0xff3326})
 const matNavR=new T.MeshBasicMaterial({color:0x29e86c})
 const matStrobe=new T.MeshBasicMaterial({color:0xfff4d4})

 function part(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,parent=root){
  const m=new T.Mesh(geo,mat)
  m.position.set(x,y,z);m.rotation.set(rx,ry,rz)
  m.castShadow=false;m.receiveShadow=true
  parent.add(m);return m
 }

 // Fuselage (-Z forward, +Z tail)
 part(new T.BoxGeometry(.19,.19,.74),matOlive,0,.02,-.24)
 part(new T.BoxGeometry(.188,.055,.73),matBelly,0,-.05,-.24)
 part(new T.BoxGeometry(.17,.175,.18),matRed,0,.015,-.67)
 part(new T.BoxGeometry(.176,.18,.045),matYellow,0,.015,-.56)
 part(new T.CylinderGeometry(.046,.094,.11,12),matRed,0,.015,-.79,pi/2,0,0)
 part(new T.BoxGeometry(.152,.11,.36),matCanopy,0,.135,-.19)
 part(new T.BoxGeometry(.148,.075,.14),matCanopy,0,.115,-.39,.46,0,0)
 part(new T.BoxGeometry(.158,.02,.03),matDark,0,.185,-.24)
 part(new T.CylinderGeometry(.034,.090,.85,8),matOlive,0,.04,.49,pi/2,0,0)
 part(new T.CylinderGeometry(.062,.072,.14,8),matYellow,0,.04,.42,pi/2,0,0)
 part(new T.BoxGeometry(.018,.055,.72),matCamo,0,.085,.45)

 // Wings + Cannons + Missile Pods
 const wingY=.145,wingZ=-.19,dihedral=.055
 const wingL=new T.Group();wingL.position.set(0,wingY,wingZ);wingL.rotation.z=-dihedral;root.add(wingL)
 const wingR=new T.Group();wingR.position.set(0,wingY,wingZ);wingR.rotation.z=dihedral;root.add(wingR)
 for(let [grp,s] of [[wingL,-1],[wingR,1]]){
  part(new T.BoxGeometry(.76,.032,.32),matOlive,s*.38,0,0,0,0,0,grp)
  part(new T.BoxGeometry(.22,.028,.27),matCamo,s*.86,0,.015,0,0,0,grp)
  part(new T.BoxGeometry(.11,.035,.322),matYellow,s*.55,0,0,0,0,0,grp)
  part(new T.BoxGeometry(.08,.035,.275),matRed,s*.92,0,.015,0,0,0,grp)
  part(new T.CylinderGeometry(.007,.007,.42,6),matDark,s*.24,-.11,.02,0,0,s*-1.02,grp)
  part(new T.CylinderGeometry(.012,.014,.28,6),matMetal,s*.44,-.02,-.22,pi/2,0,0,grp)
  for(let k of [.34,.58]){
   part(new T.CylinderGeometry(.018,.018,.26,8),matDark,s*k,-.055,-.02,pi/2,0,0,grp)
   part(new T.ConeGeometry(.018,.06,8),matRed,s*k,-.055,-.18,-pi/2,0,0,grp)
  }
 }
 part(new T.BoxGeometry(.22,.042,.32),matCamo,0,wingY+.003,wingZ)

 // Animated Control Surfaces
 const ailL=new T.Group();ailL.position.set(-.58,0,.16);wingL.add(ailL)
 part(new T.BoxGeometry(.44,.018,.075),matCamo,0,0,.035,0,0,0,ailL)
 const ailR=new T.Group();ailR.position.set(.58,0,.16);wingR.add(ailR)
 part(new T.BoxGeometry(.44,.018,.075),matCamo,0,0,.035,0,0,0,ailR)
 part(new T.BoxGeometry(.66,.022,.16),matOlive,0,.075,.79)
 part(new T.BoxGeometry(.67,.024,.038),matRed,0,.075,.73)
 const elev=new T.Group();elev.position.set(0,.075,.87);root.add(elev)
 part(new T.BoxGeometry(.62,.016,.075),matCamo,0,0,.038,0,0,0,elev)
 part(new T.BoxGeometry(.024,.30,.22),matOlive,0,.205,.77)
 part(new T.BoxGeometry(.026,.075,.225),matRed,0,.315,.77)
 const rudder=new T.Group();rudder.position.set(0,.205,.88);root.add(rudder)
 part(new T.BoxGeometry(.018,.28,.09),matCamo,0,0,.045,0,0,0,rudder)

 // Landing Gear
 for(let s of [-1,1]){
  part(new T.BoxGeometry(.016,.24,.032),matDark,s*.14,-.13,-.36,0,0,s*.48)
  part(new T.CylinderGeometry(.062,.062,.034,14),matDark,s*.22,-.195,-.36,0,0,pi/2)
  part(new T.CylinderGeometry(.026,.026,.038,10),matMetal,s*.22,-.195,-.36,0,0,pi/2)
 }
 part(new T.CylinderGeometry(.024,.024,.016,10),matDark,0,-.02,.83,0,0,pi/2)

 // 3-Blade Propeller
 const prop=new T.Group();prop.position.set(0,.015,-.845);root.add(prop)
 part(new T.ConeGeometry(.046,.095,12),matRed,0,0,-.032,-pi/2,0,0,prop)
 for(let i=0;i<3;i++){
  const a=i*tau/3,bl=new T.Group();bl.rotation.z=a;prop.add(bl)
  part(new T.BoxGeometry(.22,.032,.010),matDark,.11,0,0,0,0,0,bl)
  part(new T.BoxGeometry(.038,.034,.012),matYellow,.205,0,0,0,0,0,bl)
 }
 const propDisc=part(new T.CircleGeometry(.225,24),matDisc,0,0,-.002,0,0,0,prop)

 // Turbo Afterburner Flame Cone at tail & Mach Sonic Boom Vapor Cone!
 const turboFlame=new T.Sprite(new T.SpriteMaterial({map:vfx.makeGlowTex('rgba(80,190,255,0.95)','#fff6cc'),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:0}))
 turboFlame.position.set(0,.03,.98);turboFlame.scale.set(.6,.6,1);root.add(turboFlame)
 const machCone=new T.Mesh(new T.ConeGeometry(1.15,1.45,18,1,true),new T.MeshBasicMaterial({color:0xf2f8ff,transparent:true,opacity:0,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
 machCone.rotation.x=-pi/2;machCone.position.set(0,.05,.18);root.add(machCone)

 // --- EXTRA HANGAR VISUAL ATTACHMENTS (Twin Bomber Engines + Attack Helicopter Rotors) ---
 const bomberGrp=new T.Group();bomberGrp.visible=false;root.add(bomberGrp)
 const bProps=[]
 for(let s of [-1,1]){
  // Extended outer wingtip & twin engine nacelles for Heavy Bomber
  part(new T.BoxGeometry(.48,.03,.32),matOlive,s*1.12,.19,-.19,0,0,s*.055,bomberGrp)
  part(new T.CylinderGeometry(.07,.08,.48,10),matDark,s*.55,.11,-.32,pi/2,0,0,bomberGrp)
  const bp=new T.Group();bp.position.set(s*.55,.11,-.58);bomberGrp.add(bp)
  part(new T.ConeGeometry(.045,.08,8),matRed,0,0,-.02,-pi/2,0,0,bp)
  part(new T.BoxGeometry(.36,.028,.01),matDark,0,0,0,0,0,0,bp)
  part(new T.BoxGeometry(.028,.36,.01),matDark,0,0,0,0,0,0,bp)
  bProps.push(bp)
 }

 const heliGrp=new T.Group();heliGrp.visible=false;root.add(heliGrp)
 const hMainRotor=new T.Group();hMainRotor.position.set(0,.42,-.12);heliGrp.add(hMainRotor)
 part(new T.CylinderGeometry(.055,.075,.28,8),matDark,0,-.12,0,0,0,0,hMainRotor)
 for(let i=0;i<4;i++){
  const bl=new T.Group();bl.rotation.y=i*pi/2;hMainRotor.add(bl)
  part(new T.BoxGeometry(2.5,.018,.095),matDark,0,0,0,0,0,0,bl)
  part(new T.BoxGeometry(.16,.02,.098),matYellow,1.18,0,0,0,0,0,bl)
 }
 const hTailRotor=new T.Group();hTailRotor.position.set(.07,.28,.86);heliGrp.add(hTailRotor)
 part(new T.BoxGeometry(.016,.42,.05),matDark,0,0,0,0,0,0,hTailRotor)
 // Helicopter skids
 for(let s of [-1,1])part(new T.CylinderGeometry(.018,.018,1.1,6),matMetal,s*.24,-.23,-.15,pi/2,0,0,heliGrp)

 // --- INTERACTIVE 3D COCKPIT (visible in FPV camMode === 1!) ---
 const cockpitGrp=new T.Group();cockpitGrp.visible=false;root.add(cockpitGrp)
 // Glare shield & angled canopy frame bars
 part(new T.BoxGeometry(.42,.09,.28),matDark,0,.11,-.56,0,0,0,cockpitGrp)
 for(let s of [-1,1]){
  part(new T.BoxGeometry(.022,.34,.025),matDark,s*.21,.28,-.52,.35,0,s*.14,cockpitGrp)
  part(new T.BoxGeometry(.02,.025,.55),matDark,s*.19,.41,-.28,0,0,0,cockpitGrp)
 }
 part(new T.BoxGeometry(.40,.022,.024),matDark,0,.42,-.47,0,0,0,cockpitGrp)
 // Translucent Green Holographic HUD Combiner Glass + Glowing Instrument Dials
 const hudGlass=new T.Mesh(new T.PlaneGeometry(.22,.14),new T.MeshBasicMaterial({color:0x38ff8c,transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false}))
 hudGlass.position.set(0,.27,-.58);hudGlass.rotation.x=-.22;cockpitGrp.add(hudGlass)
 part(new T.BoxGeometry(.09,.04,.01),new T.MeshBasicMaterial({color:0x22d68a}),-.11,.13,-.42,0,0,0,cockpitGrp)
 part(new T.BoxGeometry(.09,.04,.01),new T.MeshBasicMaterial({color:0xffb844}),.11,.13,-.42,0,0,0,cockpitGrp)
 // Animated 3D Control Stick (Lövye)
 const stickPivot=new T.Group();stickPivot.position.set(0,-.04,-.45);cockpitGrp.add(stickPivot)
 part(new T.CylinderGeometry(.010,.013,.16,6),matDark,0,.08,0,0,0,0,stickPivot)
 part(new T.SphereGeometry(.016,8,8),matRed,0,.165,0,0,0,0,stickPivot)
 // Procedural Cracked Windshield Overlay (appears when planeHP < 65%!)
 function makeCrackTex(){
  const c=document.createElement('canvas');c.width=c.height=256
  const g=c.getContext('2d');g.strokeStyle='rgba(235,248,255,0.85)';g.lineWidth=1.8
  for(let [cx,cy,n] of [[68,85,9],[190,120,7]]){
   for(let i=0;i<n;i++){
    let a=i/n*tau+.2,x=cx,y=cy;g.beginPath();g.moveTo(x,y)
    for(let s=0;s<4;s++){a+=(Math.sin(i*11+s*5)*.45);x+=Math.cos(a)*(12+s*7);y+=Math.sin(a)*(12+s*7);g.lineTo(x,y)}
    g.stroke()
   }
  }
  return new T.CanvasTexture(c)
 }
 const crackGlass=new T.Mesh(new T.PlaneGeometry(.46,.32),new T.MeshBasicMaterial({map:makeCrackTex(),transparent:true,opacity:0,depthWrite:false}))
 crackGlass.position.set(0,.28,-.54);cockpitGrp.add(crackGlass)

 // --- PILOT PARACHUTE (for Ejection Seat J!) ---
 const chuteGrp=new T.Group();chuteGrp.visible=false;scene.add(chuteGrp)
 const pDome=new T.Mesh(new T.SphereGeometry(2.5,18,10,0,tau,0,pi*.52),new T.MeshStandardMaterial({color:0xf8f3e8,roughness:.75,side:T.DoubleSide}))
 pDome.position.y=2.8;chuteGrp.add(pDome)
 const pTrim=new T.Mesh(new T.TorusGeometry(2.45,.11,6,22),matRed);pTrim.rotation.x=pi/2;pTrim.position.y=2.82;chuteGrp.add(pTrim)
 // Pilot body & flight helmet hanging under shroud lines
 part(new T.BoxGeometry(.42,.68,.26),matOlive,0,.15,0,0,0,0,chuteGrp)
 part(new T.SphereGeometry(.19,10,10),matBelly,0,.64,0,0,0,0,chuteGrp)
 part(new T.BoxGeometry(.22,.12,.16),matDark,0,.64,-.11,0,0,0,chuteGrp)
 for(let i=0;i<6;i++){
  const a=i*tau/6,ln=new T.Mesh(new T.CylinderGeometry(.018,.018,2.6,4),matDark)
  ln.position.set(Math.cos(a)*1.05,1.65,Math.sin(a)*1.05);ln.rotation.z=-Math.cos(a)*.42;ln.rotation.x=Math.sin(a)*.42;chuteGrp.add(ln)
 }

 // Nav Lights & Strobe
 const navL=part(new T.SphereGeometry(.024,8,8),matNavL,-.97,.005,-.02,0,0,0,wingL)
 const navR=part(new T.SphereGeometry(.024,8,8),matNavR,.97,.005,-.02,0,0,0,wingR)
 const strobe=part(new T.SphereGeometry(.022,8,8),matStrobe,0,.36,.79)
 const haloL=new T.Sprite(new T.SpriteMaterial({map:vfx.makeGlowTex('rgba(255,55,40,0.85)'),transparent:true,depthWrite:false,opacity:.45}))
 haloL.scale.set(.38,.38,1);navL.add(haloL)
 const haloR=new T.Sprite(new T.SpriteMaterial({map:vfx.makeGlowTex('rgba(40,235,110,0.85)'),transparent:true,depthWrite:false,opacity:.45}))
 haloR.scale.set(.38,.38,1);navR.add(haloR)
 const haloS=new T.Sprite(new T.SpriteMaterial({map:vfx.makeGlowTex('rgba(255,240,200,0.9)'),transparent:true,depthWrite:false,opacity:.55}))
 haloS.scale.set(.42,.42,1);strobe.add(haloS)

 // Ground Shadow Blob
 const shCan=document.createElement('canvas');shCan.width=shCan.height=128
 const shCtx=shCan.getContext('2d')
 const shGr=shCtx.createRadialGradient(64,64,4,64,64,62)
 shGr.addColorStop(0,'rgba(12,16,14,0.58)');shGr.addColorStop(.55,'rgba(12,16,14,0.22)');shGr.addColorStop(1,'rgba(12,16,14,0)')
 shCtx.fillStyle=shGr;shCtx.fillRect(0,0,128,128)
 const groundShadow=new T.Mesh(new T.PlaneGeometry(2.4,2.1),new T.MeshBasicMaterial({map:new T.CanvasTexture(shCan),transparent:true,depthWrite:false}))
 groundShadow.rotation.order='YXZ';groundShadow.rotation.x=-pi/2;groundShadow.visible=false;scene.add(groundShadow)

 // Flight, Turbo & Cinema Slow-Motion State
 const pos=new V(),prevPos=new V(),vel=new V(),quat=new Q(),angVel=new V()
 const fwd=new V(),right=new V(),up=new V(),tmpV=new V(),tmpV2=new V()
 const chaseAnchor=new V(),chaseMotion=new V(),chaseOffset=new V(),worldUp=new V(0,1,0)
 const camPos=new V(),camTarget=new V(),pilotPos=new V(-18,0,78),crashPoint=new V()
 let active=false,showcase=false,evening=false,camMode=0,craftIdx=0,liveryIdx=0,smokeColorIdx=0,frozen=false
 const mods={engine:0,armor:0,weapons:0,wings:0}
 // Persistent Progression Wallet & Unlocks (Starts with ONLY Fighter + Classic Camo + White Smoke!)
 let wallet=0,shopMsg='',shopErr=false,inTornado=false,selectedMission='free'
 const unlocked={crafts:[0],liveries:[0],smokes:[0],mods:[],missions:['free','sadi','math119'],completed:[]}
 try{
  const sv=JSON.parse(localStorage.getItem('odtu_fizik_prog')||'null')
  if(sv&&typeof sv.wallet==='number'){
   wallet=Math.max(0,Math.floor(sv.wallet))
   if(Array.isArray(sv.crafts))unlocked.crafts=[...new Set([0,...sv.crafts])]
   if(Array.isArray(sv.liveries))unlocked.liveries=[...new Set([0,...sv.liveries])]
   if(Array.isArray(sv.smokes))unlocked.smokes=[...new Set([0,...sv.smokes])]
   if(Array.isArray(sv.mods))unlocked.mods=[...new Set(sv.mods)]
   if(Array.isArray(sv.missions))unlocked.missions=[...new Set(['free','sadi','math119',...sv.missions])]
   if(Array.isArray(sv.completed))unlocked.completed=[...new Set(sv.completed)]
   if(typeof sv.selectedMission==='string'&&unlocked.missions.includes(sv.selectedMission))selectedMission=sv.selectedMission
  }
 }catch{}
 function saveProg(){try{localStorage.setItem('odtu_fizik_prog',JSON.stringify({wallet,selectedMission,...unlocked}))}catch{}}
 function earnPoints(pts){if(pts>0){wallet+=Math.round(pts);saveProg()}}
 function markMissionComplete(id){
  if(!unlocked.completed.includes(id)){unlocked.completed.push(id);saveProg()}
 }
 function selectMission(id){
  const m=CAMPAIGN_MISSIONS.find(x=>x.id===id);if(!m)return false
  if(!unlocked.missions.includes(id)){
   if(wallet<m.cost){shopErr=true;shopMsg=m.title+' için '+m.cost+' puan gerekli (Mevcut: '+wallet+')';playAudio('hit');onStateChange?.();return false}
   wallet-=m.cost;unlocked.missions.push(id);playAudio('fanfare')
   shopErr=false;shopMsg=m.title+' açıldı (-'+m.cost+' puan)'
  }else{shopErr=false;shopMsg=''}
  selectedMission=id;saveProg();onStateChange?.();return true
 }
 let throttle=.66,rpm=.66,planeHP=100,maxHP=100,turboFuel=100,turboOn=false
 let onGround=false,crashed=false,stalled=false,outOfBounds=false,smokeOn=false,paused=false
 let ejected=false,ejectT=0,ejectYaw=0
 const ejectPos=new V(),ejectVel=new V(),freePos=new V(),freeSph=new T.Spherical(18,1.15,0),freeTarget=new V()
 let clockTime=0,lookYaw=0,lookPitch=0,pitchIn=0,rollIn=0,yawIn=0,shake=0,crashAge=0,mouseFire=false
 let mouseSteer=true,mouseX=0,mouseY=0,mouseSeen=false
 let lastZone='',toastMsg='',toastTimer=0,toastWarn=false,smokeAccum=0,dmgSmokeAccum=0,turboAccum=0,vortexAccum=0
 let gForce=1,machT=0,wasSupersonic=false,dmgRecentT=0
 const touchIn={pitch:0,roll:0,thr:0,fire:false}
 function syncCraftVisuals(){
  const isB=craftIdx===1,isH=craftIdx===2
  bomberGrp.visible=isB;heliGrp.visible=isH
  wingL.visible=!isH;wingR.visible=!isH;prop.visible=!isH
  maxHP=Math.round(CRAFTS[craftIdx].maxHp*(mods.armor?1.45:1))
  const liv=LIVERIES[liveryIdx]||LIVERIES[0]
  matOlive.color.setHex(liv.c1);matCamo.color.setHex(liv.c2)
  matBelly.color.setHex(liv.belly);matRed.color.setHex(liv.acc);matYellow.color.setHex(liv.str)
 }
 function setCraft(i){
  i=clamp(i,0,CRAFTS.length-1)
  if(!unlocked.crafts.includes(i)){
   const c=CRAFTS[i]
   if(wallet<c.cost){shopErr=true;shopMsg=c.name+' için '+c.cost+' puan gerekli (Mevcut: '+wallet+')';playAudio('hit');onStateChange?.();return false}
   wallet-=c.cost;unlocked.crafts.push(i);saveProg();playAudio('fanfare')
   shopErr=false;shopMsg=c.name+' açıldı (-'+c.cost+' puan)'
  }else{shopErr=false;shopMsg=''}
  craftIdx=i;syncCraftVisuals();planeHP=maxHP;onStateChange?.();return true
 }
 function setLivery(i){
  i=clamp(i,0,LIVERIES.length-1)
  if(!unlocked.liveries.includes(i)){
   const lv=LIVERIES[i]
   if(wallet<lv.cost){shopErr=true;shopMsg=lv.name+' için '+lv.cost+' puan gerekli (Mevcut: '+wallet+')';playAudio('hit');onStateChange?.();return false}
   wallet-=lv.cost;unlocked.liveries.push(i);saveProg();playAudio('fanfare')
   shopErr=false;shopMsg=lv.name+' boyası açıldı (-'+lv.cost+' puan)'
  }else{shopErr=false;shopMsg=''}
  liveryIdx=i;syncCraftVisuals();onStateChange?.();return true
 }
 function setSmokeColor(i){
  i=clamp(i,0,SMOKE_PRESETS.length-1)
  if(!unlocked.smokes.includes(i)){
   const sp=SMOKE_PRESETS[i]
   if(wallet<sp.cost){shopErr=true;shopMsg=sp.name+' dumanı için '+sp.cost+' puan gerekli';playAudio('hit');onStateChange?.();return false}
   wallet-=sp.cost;unlocked.smokes.push(i);saveProg();playAudio('fanfare')
   shopErr=false;shopMsg=sp.name+' dumanı açıldı (-'+sp.cost+' puan)'
  }else{shopErr=false;shopMsg=''}
  smokeColorIdx=i;onStateChange?.();return true
 }
 function setMod(key,val){
  if(!(key in mods))return false
  if(!unlocked.mods.includes(key)){
   const cost=MOD_COSTS[key]||800
   if(wallet<cost){shopErr=true;shopMsg='Bu modifiye için '+cost+' puan gerekli (Mevcut: '+wallet+')';playAudio('hit');onStateChange?.();return false}
   wallet-=cost;unlocked.mods.push(key);mods[key]=1;saveProg();playAudio('fanfare')
   shopErr=false;shopMsg='Modifiye satın alındı (-'+cost+' puan)'
   syncCraftVisuals();planeHP=maxHP;onStateChange?.();return true
  }
  shopErr=false;shopMsg='';mods[key]=val?1:0;syncCraftVisuals();planeHP=maxHP;onStateChange?.();return true
 }
 function setShowcase(v){
  showcase=!!v
  if(showcase){
   syncCraftVisuals();root.visible=true;groundShadow.visible=false;cockpitGrp.visible=false
  }else if(!active){
   root.visible=false
  }
 }
 function updateShowcase(dt){
  if(!showcase)return
  clockTime+=dt
  const pivot=new V(-18,level(-18,74)+19.5,74)
  root.visible=true
  root.position.set(pivot.x,pivot.y+Math.sin(clockTime*1.8)*.16,pivot.z)
  root.rotation.set(Math.sin(clockTime*1.1)*.07,clockTime*.45,Math.cos(clockTime*.9)*.05)
  prop.rotation.z+=dt*32;for(let bp of bProps)bp.rotation.z+=dt*30
  hMainRotor.rotation.y+=dt*14;hTailRotor.rotation.x+=dt*22
  cam.position.set(pivot.x+2.6,pivot.y+.95,pivot.z+3.1)
  cam.up.set(0,1,0);cam.lookAt(pivot.x-.95,pivot.y-.18,pivot.z)
 }
 function cycleCraft(){
  if(unlocked.crafts.length<=1){
   showToast("Diğer uçakları Hangar'dan puanla açabilirsin",false,2.2)
   return
  }
  const curPos=unlocked.crafts.indexOf(craftIdx)
  craftIdx=unlocked.crafts[(curPos+1)%unlocked.crafts.length]
  syncCraftVisuals()
  planeHP=maxHP
  showToast(CRAFTS[craftIdx].name+(craftIdx===1?' · 3× bombardıman':craftIdx===2?' · Dikey askı':''),false,2.2)
  onStateChange?.()
 }
 function eject(){
  if(!active||crashed||ejected||onGround)return
  skipCinema()
  ejected=true;ejectT=0;ejectPos.copy(pos).add(new V(0,.9,0))
  ejectVel.copy(vel).multiplyScalar(.4).add(new V(0,15,0))
  ejectYaw=Math.atan2(-fwd.x,-fwd.z)
  chuteGrp.visible=false
  // Rocket ejection pop!
  vfx.emitFire(ejectPos,new V(0,-4,0),1.2,2.8,.45,0xfff3b8,0xff6218,.95,1.6,.5,.2)
  playAudio('rocket')
  showToast('Fırlatma koltuğu · WASD ile paraşütü yönlendir',false,2.8)
  onStateChange?.()
 }
 function toggleFreeze(){
  if(!active)return
  frozen=!frozen
  if(frozen){
   freeTarget.copy(cine.active?cine.point:crashed?crashPoint:pos)
   freePos.copy(cam.position)
   freeSph.setFromVector3(freePos.clone().sub(freeTarget))
   showToast('Fotoğraf modu · Sürükle/WASD ile gez · [O] devam',false,2.8)
  }
  onStateChange?.()
 }

 // CINEMATIC SLOW-MOTION BOMB & EXPLOSION CAMERA!
 let cinemaEnabled=true
 const cine={
  active:false,mode:'',proj:null,point:new V(),normal:new V(0,1,0),
  t:0,dur:2.4,label:'',angle:0
 }
 function startCineDrop(proj,weaponName){
  if(!cinemaEnabled||!active||crashed)return
  cine.active=true;cine.mode='follow';cine.proj=proj
  cine.t=0;cine.dur=4.5;cine.label='BOMBA TAKİBİ · '+weaponName.toLocaleUpperCase('tr-TR')
  cine.angle=Math.random()*tau
  onStateChange?.()
 }
 function startCineImpact(point,normal,label,dur=2.4){
  if(!cinemaEnabled||!active)return
  cine.active=true;cine.mode='impact';cine.proj=null
  cine.point.copy(point);cine.normal.copy(normal)
  cine.t=0;cine.dur=dur;cine.label='YAVAŞ ÇEKİM · '+label.toLocaleUpperCase('tr-TR')
  // Pick an unobstructed azimuth angle (preferring side toward plane / outward wall normal)
  const baseA=Math.abs(normal.y)<.5?Math.atan2(normal.x,normal.z):Math.atan2(pos.x-point.x,pos.z-point.z)
  let bestA=baseA
  for(let off of [0,.55,-.55,1.15,-1.15,2.1,-2.1,pi]){
   const a=baseA+off
   const testP=new V(point.x+Math.sin(a)*20,Math.max(level(point.x,point.z)+23,point.y+16),point.z+Math.cos(a)*20)
   const midP=point.clone().lerp(testP,.5)
   if(!hitBuilding(testP,point)&&!hitBuilding(midP,point)){bestA=a;break}
  }
  cine.angle=bestA
  onStateChange?.()
 }
 function skipCinema(){
  if(!cine.active)return
  cine.active=false;cine.mode='';cine.proj=null
  // Snap chase camera cleanly back behind plane
  updateBasis()
  syncChase()
  onStateChange?.()
 }

 function showToast(msg,warn=false,dur=2.4){toastMsg=msg;toastWarn=warn;toastTimer=dur}
 function updateBasis(){
  fwd.set(0,0,-1).applyQuaternion(quat).normalize()
  right.set(1,0,0).applyQuaternion(quat).normalize()
  up.set(0,1,0).applyQuaternion(quat).normalize()
 }

 // Procedural Web Audio
 let audio=null,masterGain=null,osc1=null,osc2=null,noiseFilter=null,noiseBuf=null,soundOn=true
 function ensureAudio(){
  if(audio)return
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)return
  audio=new AC()
  masterGain=audio.createGain();masterGain.gain.value=0;masterGain.connect(audio.destination)
  osc1=audio.createOscillator();osc1.type='sawtooth'
  osc2=audio.createOscillator();osc2.type='triangle'
  const oFilter=audio.createBiquadFilter();oFilter.type='bandpass';oFilter.frequency.value=480;oFilter.Q.value=1.3
  const oGain=audio.createGain();oGain.gain.value=.17
  osc1.connect(oFilter);osc2.connect(oFilter);oFilter.connect(oGain).connect(masterGain)
  osc1.start();osc2.start()
  noiseBuf=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate)
  const ch=noiseBuf.getChannelData(0)
  for(let i=0;i<ch.length;i++)ch[i]=Math.random()*2-1
  const noise=audio.createBufferSource();noise.buffer=noiseBuf;noise.loop=true
  noiseFilter=audio.createBiquadFilter();noiseFilter.type='bandpass';noiseFilter.Q.value=.85
  const nGain=audio.createGain();nGain.gain.value=.26
  noise.connect(noiseFilter).connect(nGain).connect(masterGain);noise.start()
 }

 function playAudio(kind){
  if(!soundOn||document.hidden)return
  ensureAudio();if(!audio)return
  audio.resume()
  const now=audio.currentTime
  const slowPitch=cine.active&&cine.mode==='impact'?.55:1
  if(kind==='boom'||kind==='bigboom'){
   const big=kind==='bigboom'
   const sub=audio.createOscillator(),subG=audio.createGain()
   sub.type='sine';sub.frequency.setValueAtTime((big?125:105)*slowPitch,now);sub.frequency.exponentialRampToValueAtTime(18,now+(big?1.1:.65))
   subG.gain.setValueAtTime(big?.62:.44,now);subG.gain.exponentialRampToValueAtTime(.001,now+(big?1.25:.72))
   sub.connect(subG).connect(audio.destination);sub.start(now);sub.stop(now+1.3)
   const src=audio.createBufferSource();src.buffer=noiseBuf
   const flt=audio.createBiquadFilter();flt.type='lowpass'
   flt.frequency.setValueAtTime((big?1350:950)*slowPitch,now);flt.frequency.exponentialRampToValueAtTime(75,now+(big?1.75:1.1))
   const g=audio.createGain();g.gain.setValueAtTime(big?.65:.44,now);g.gain.exponentialRampToValueAtTime(.001,now+(big?1.85:1.15))
   src.connect(flt).connect(g).connect(audio.destination);src.start(now);src.stop(now+1.9)
   // Realistic sharp crackle + falling masonry/glass clatter tail on big explosions!
   if(big){
    const snap=audio.createBufferSource();snap.buffer=noiseBuf
    const hp=audio.createBiquadFilter();hp.type='bandpass';hp.frequency.value=2100;hp.Q.value=.7
    const sg=audio.createGain();sg.gain.setValueAtTime(.38,now);sg.gain.exponentialRampToValueAtTime(.001,now+.22)
    snap.connect(hp).connect(sg).connect(audio.destination);snap.start(now);snap.stop(now+.25)
    for(let k=0;k<4;k++){
     const dtK=.28+k*.18+Math.random()*.1
     const cl=audio.createBufferSource();cl.buffer=noiseBuf
     const bp=audio.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1100+Math.random()*1600;bp.Q.value=2.4
     const cg=audio.createGain();cg.gain.setValueAtTime(.12,now+dtK);cg.gain.exponentialRampToValueAtTime(.001,now+dtK+.14)
     cl.connect(bp).connect(cg).connect(audio.destination);cl.start(now+dtK);cl.stop(now+dtK+.16)
    }
   }
  }else if(kind==='cannon'){
   const o=audio.createOscillator(),g=audio.createGain()
   o.type='sawtooth';o.frequency.setValueAtTime(185,now);o.frequency.exponentialRampToValueAtTime(52,now+.07)
   g.gain.setValueAtTime(.2,now);g.gain.exponentialRampToValueAtTime(.001,now+.08)
   o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.09)
  }else if(kind==='rocket'){
   const src=audio.createBufferSource();src.buffer=noiseBuf
   const flt=audio.createBiquadFilter();flt.type='bandpass';flt.frequency.setValueAtTime(1600,now);flt.frequency.exponentialRampToValueAtTime(360,now+.38)
   const g=audio.createGain();g.gain.setValueAtTime(.28,now);g.gain.exponentialRampToValueAtTime(.001,now+.42)
   src.connect(flt).connect(g).connect(audio.destination);src.start(now);src.stop(now+.44)
  }else if(kind==='drop'){
   const o=audio.createOscillator(),g=audio.createGain()
   o.type='triangle';o.frequency.setValueAtTime(340,now);o.frequency.exponentialRampToValueAtTime(115,now+.24)
   g.gain.setValueAtTime(.18,now);g.gain.exponentialRampToValueAtTime(.001,now+.26)
   o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.28)
  }else if(kind==='flare'){
   const src=audio.createBufferSource();src.buffer=noiseBuf
   const flt=audio.createBiquadFilter();flt.type='highpass';flt.frequency.value=1800
   const g=audio.createGain();g.gain.setValueAtTime(.2,now);g.gain.exponentialRampToValueAtTime(.001,now+.24)
   src.connect(flt).connect(g).connect(audio.destination);src.start(now);src.stop(now+.26)
  }else if(kind==='drill'){
   const o=audio.createOscillator(),g=audio.createGain()
   o.type='sawtooth';o.frequency.setValueAtTime(140,now);o.frequency.exponentialRampToValueAtTime(540,now+.6)
   g.gain.setValueAtTime(.22,now);g.gain.exponentialRampToValueAtTime(.01,now+.64)
   o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.66)
  }else if(kind==='emp'){
   const o=audio.createOscillator(),g=audio.createGain()
   o.type='sine';o.frequency.setValueAtTime(920,now);o.frequency.exponentialRampToValueAtTime(48,now+.78)
   g.gain.setValueAtTime(.42,now);g.gain.exponentialRampToValueAtTime(.001,now+.85)
   o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.88)
  }else if(kind==='cryo'){
   const src=audio.createBufferSource();src.buffer=noiseBuf
   const flt=audio.createBiquadFilter();flt.type='bandpass';flt.frequency.setValueAtTime(2800,now);flt.frequency.exponentialRampToValueAtTime(750,now+.68)
   const g=audio.createGain();g.gain.setValueAtTime(.32,now);g.gain.exponentialRampToValueAtTime(.001,now+.75)
   src.connect(flt).connect(g).connect(audio.destination);src.start(now);src.stop(now+.78)
  }else if(kind==='shatter'){
   const src=audio.createBufferSource();src.buffer=noiseBuf
   const flt=audio.createBiquadFilter();flt.type='highpass';flt.frequency.value=1900
   const g=audio.createGain();g.gain.setValueAtTime(.44,now);g.gain.exponentialRampToValueAtTime(.001,now+.45)
   src.connect(flt).connect(g).connect(audio.destination);src.start(now);src.stop(now+.48)
  }else if(kind==='lock'){
   const o=audio.createOscillator(),g=audio.createGain()
   o.type='sine';o.frequency.setValueAtTime(1380,now)
   g.gain.setValueAtTime(.11,now);g.gain.exponentialRampToValueAtTime(.001,now+.07)
   o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.08)
  }else if(kind==='siren'){
   const o=audio.createOscillator(),g=audio.createGain()
   o.type='square';o.frequency.setValueAtTime(860,now);o.frequency.setValueAtTime(1240,now+.12)
   g.gain.setValueAtTime(.13,now);g.gain.exponentialRampToValueAtTime(.001,now+.28)
   o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.3)
  }else if(kind==='fanfare'){
   for(let [hz,d] of [[523,0],[659,.1],[784,.2],[1046,.32]]){
    const o=audio.createOscillator(),g=audio.createGain()
    o.type='triangle';o.frequency.setValueAtTime(hz,now+d)
    g.gain.setValueAtTime(.16,now+d);g.gain.exponentialRampToValueAtTime(.001,now+d+.35)
    o.connect(g).connect(audio.destination);o.start(now+d);o.stop(now+d+.38)
   }
  }else if(kind==='flak'||kind==='hit'){
   const o=audio.createOscillator(),g=audio.createGain()
   o.type='sine';o.frequency.setValueAtTime(kind==='flak'?120:420,now);o.frequency.exponentialRampToValueAtTime(45,now+.11)
   g.gain.setValueAtTime(kind==='flak'?.11:.09,now);g.gain.exponentialRampToValueAtTime(.001,now+.12)
   o.connect(g).connect(audio.destination);o.start(now);o.stop(now+.14)
  }
 }

 function updateAudio(){
  if(!audio)return
  const t=audio.currentTime
  const play=active&&soundOn&&!paused&&!crashed&&!cine.active&&!document.hidden
  const spd=vel.length()
  const dist=camMode===2?cam.position.distanceTo(pos):4.5
  const distAtt=clamp(12/(dist+7),.14,1)
  const vol=play?(.055+rpm*.15+(turboOn?.1:0)+clamp(spd/45,0,.07))*distAtt:0
  masterGain.gain.setTargetAtTime(vol,t,.09)
  const baseHz=84+rpm*195+(turboOn?95:0)+clamp(spd*1.7,0,65)
  osc1.frequency.setTargetAtTime(baseHz,t,.07)
  osc2.frequency.setTargetAtTime(baseHz*2.01,t,.07)
  noiseFilter.frequency.setTargetAtTime(200+rpm*580+(turboOn?650:0)+spd*14,t,.09)
 }
 document.addEventListener('visibilitychange',updateAudio)

 function hitBuilding(p,prev){
  const r=.55
  for(let b of airBoxes){
   const [x1,z1,x2,z2,yTop,yMin=-10,name='Fizik Bölümü']=b
   if(p.x>x1-r&&p.x<x2+r&&p.z>z1-r&&p.z<z2+r&&p.y<yTop+r&&p.y>yMin-r){
    const pt=new V(clamp(p.x,x1,x2),clamp(p.y,yMin,yTop),clamp(p.z,z1,z2))
    const n=new V(0,1,0)
    if(prev.y>=yTop-.15){pt.y=yTop;n.set(0,1,0)}
    else if(prev.y<=yMin+.15&&yMin>0){pt.y=yMin;n.set(0,-1,0)}
    else{
     const faces=[
      [Math.abs(prev.x-x1),new V(-1,0,0),()=>pt.x=x1],[Math.abs(x2-prev.x),new V(1,0,0),()=>pt.x=x2],
      [Math.abs(prev.z-z1),new V(0,0,-1),()=>pt.z=z1],[Math.abs(z2-prev.z),new V(0,0,1),()=>pt.z=z2],
      [Math.abs(yTop-prev.y),new V(0,1,0),()=>pt.y=yTop]
     ]
     faces.sort((a,b)=>a[0]-b[0]);n.copy(faces[0][1]);faces[0][2]()
    }
    return {point:pt,normal:n,isGround:false,name}
   }
  }
  for(let o of airPolys){
   if(p.y<o.yTop+r&&inside(p.x,p.z,o.poly)){
    if(prev.y>=o.yTop-.2)return {point:new V(p.x,o.yTop,p.z),normal:new V(0,1,0),isGround:false,name:o.name||'Çevre Bina'}
    let bestD=1e9,bestPt=new V(p.x,p.y,p.z),bestN=new V(0,0,1)
    const poly=o.poly
    for(let i=1;i<poly.length;i++){
     const [ax,az]=poly[i-1],[bx,bz]=poly[i],abx=bx-ax,abz=bz-az,len2=abx*abx+abz*abz||1
     const u=clamp(((p.x-ax)*abx+(p.z-az)*abz)/len2,0,1)
     const cx=ax+abx*u,cz=az+abz*u,d=Math.hypot(p.x-cx,p.z-cz)
     if(d<bestD){
      bestD=d;bestPt.set(cx,clamp(p.y,level(cx,cz)+.5,o.yTop-.4),cz)
      const nx=-abz,nz=abx,nl=Math.hypot(nx,nz)||1;bestN.set(nx/nl,0,nz/nl)
      if((prev.x-cx)*bestN.x+(prev.z-cz)*bestN.z<0)bestN.negate()
     }
    }
    return {point:bestPt,normal:bestN,isGround:false,name:o.name||'Çevre Bina'}
   }
  }
  return null
 }

 function triggerExplosion(hit){
  if(crashed)return
  crashed=true;planeHP=0;throttle=0;rpm=0;turboOn=false;crashAge=0;shake=1.15
  root.visible=false;groundShadow.visible=false;crashPoint.copy(hit.point);lastZone=hit.name
  vfx.spawnExplosion(hit.point,hit.normal,1.35,true)
  vfx.addDamageSite(hit.point,hit.normal,hit.isGround,hit.name,1.12)
  if(!hit.isGround)vfx.spawnGlass(hit.point,hit.normal,24)
  combat.splashTargets(hit.point,9.0,58)
  combat.damageZone(hit.name,36,hit.point,hit.normal,true)
  playAudio('bigboom')
  onImpact?.({zone:hit.name,isGround:hit.isGround})
  startCineImpact(hit.point,hit.normal,'UÇAK İNFİLAK ETTİ · '+(hit.name||'HEDEF').toUpperCase(),2.6)
  onStateChange?.()
 }

 function damagePlane(amount,reason){
  if(crashed||!active||cine.active)return
  dmgRecentT=4.5
  planeHP=Math.max(0,planeHP-amount)
  showToast(reason||('Hasar alındı · Zırh %'+Math.round(planeHP/maxHP*100)),true,1.6)
  playAudio('hit')
  onImpact?.({graze:true})
  if(planeHP<=0)triggerExplosion({point:pos.clone(),normal:new V(0,1,0),isGround:false,name:'Hava Sahası'})
 }

 function healPlane(amount){
  planeHP=Math.min(maxHP,planeHP+amount)
 }

 const combat=createCombatSystem({
  T,scene,level,airBoxes,airPolys,hitBuilding,vfx,treeSpots,
  playAudio,
  getPlaneState:()=>({active,crashed,paused:paused||cine.active||frozen,onGround,planeHP,craftIdx,mods,pos,vel,fwd,right,up,quat}),
  damagePlane,healPlane,
  addShake:v=>{shake=Math.max(shake,v)},
  onToast:(m,w,d)=>showToast(m,w,d||2.6),
  onStateChange:()=>onStateChange?.(),
  onCineDrop:startCineDrop,
  onCineImpact:startCineImpact,
  onBlastCars,onPullCars,onBlastTopples,getPhysics,onEarnPoints:earnPoints,
  onCollapseBuilding,onRestoreBuildings,onMissionComplete:markMissionComplete,onMissionEnv
 })

 function reset(mode='air'){
  skipCinema();frozen=false;ejected=false;chuteGrp.visible=false;releaseControls();shake=0;shockWaves.length=0
  syncCraftVisuals()
  crashed=false;planeHP=maxHP;turboFuel=100;turboOn=false;stalled=false;outOfBounds=false;paused=false;crashAge=0
  root.visible=active;groundShadow.visible=active
  angVel.set(0,0,0);lookYaw=0;lookPitch=0
  if(mode==='ground'){
   const gx=-14,gz=86,gy=level(gx,gz)
   pos.set(gx,gy+.26,gz);quat.setFromEuler(new T.Euler(0,.06,0,'YXZ'));updateBasis()
   vel.set(0,0,0);throttle=0;rpm=.12;onGround=true
  }else{
   const mDef=CAMPAIGN_MISSIONS.find(m=>m.id===selectedMission)
   const [sx,sz,syaw]=mDef?.spawn||[-4,92,.34]
   const gy=level(sx,sz)
   pos.set(sx,gy+(selectedMission==='free'?28:selectedMission==='mm_boss'?58:36),sz);quat.setFromEuler(new T.Euler(0,syaw,0,'YXZ'));updateBasis()
   throttle=.66;rpm=.66;onGround=false;vel.copy(fwd).multiplyScalar(18.5)
  }
  combat.refillAmmo?.()
  prevPos.copy(pos);root.position.copy(pos);root.quaternion.copy(quat)
  pilotPos.set(-18,level(-18,78)+1.72,78)
  syncChase()
  onStateChange?.()
 }

 function repairAll(){
  skipCinema()
  vfx.repairAll()
  combat.resetAll()
  planeHP=maxHP;turboFuel=100
  showToast('Kampüs onarıldı · Görev yeniden başlatıldı',false,2.0)
  onStateChange?.()
 }

 function setActive(v){
  if(!v){skipCinema();frozen=false;ejected=false;toastTimer=0;toastMsg='';releaseControls();chuteGrp.visible=false;cockpitGrp.visible=false}
  active=v;root.visible=v&&!crashed;groundShadow.visible=v&&!crashed
  if(v){ensureAudio();audio?.resume();vfx.repairAll();combat.startCampaign(selectedMission);reset('air');cam.fov=60;cam.updateProjectionMatrix()}
  else{cam.fov=56;cam.updateProjectionMatrix();updateAudio()}
  onStateChange?.()
 }
 function canSteer(){return active&&mouseSteer&&!paused&&!frozen&&!crashed&&!ejected&&!cine.active}
 function setMouseInput(nx,ny){if(!canSteer())return;mouseX=clamp(nx,-1,1);mouseY=clamp(ny,-1,1);mouseSeen=true}
 function clearMouseInput(){mouseX=0;mouseY=0;mouseSeen=false}
 function toggleMouseSteer(){
  mouseSteer=!mouseSteer;clearMouseInput()
  showToast(mouseSteer?'Fare açık · Yönlendirmek için fareyi hareket ettir':'Fare kontrolü kapalı · Yalnızca klavye',false,2.0)
  onStateChange?.()
 }
 function syncChase(){
  chaseAnchor.copy(pos)
  camPos.copy(pos).addScaledVector(fwd,-4.35).addScaledVector(up,1.18)
  camTarget.copy(pos).addScaledVector(fwd,4.2).addScaledVector(up,.22)
 }
 function releaseControls(){
  clearMouseInput()
  pitchIn=rollIn=yawIn=0
  mouseFire=false
  Object.assign(touchIn,{pitch:0,roll:0,thr:0,fire:false})
 }
 function cycleCam(){camMode=(camMode+1)%3;if(camMode===0)syncChase();lookYaw=0;lookPitch=0;cam.fov=camMode===1?70:60;cam.updateProjectionMatrix();onStateChange?.()}
 function toggleSmoke(){smokeOn=!smokeOn;onStateChange?.()}
 function toggleSound(){ensureAudio();audio?.resume();soundOn=!soundOn;updateAudio();onStateChange?.()}
 function togglePause(){if(!active)return;paused=!paused;releaseControls();updateAudio();onStateChange?.()}
 function toggleCinema(){cinemaEnabled=!cinemaEnabled;if(!cinemaEnabled)skipCinema();onStateChange?.()}
 function setEvening(v){evening=v;haloL.material.opacity=v?.92:.42;haloR.material.opacity=v?.92:.42;haloS.material.opacity=v?.95:.55}
 function adjustThrottle(delta){
  if(paused)return
  if(frozen){freeSph.radius=clamp(freeSph.radius*Math.exp(-delta*2.5),2.5,140);return}
  if(crashed)return;throttle=clamp(throttle+delta,0,1)
 }
 function dragLook(dx,dy){
  if(frozen){freeSph.theta-=dx*1.4;freeSph.phi=clamp(freeSph.phi-dy*1.4,.08,pi-.1);return}
  if(paused)return
  if(camMode===1&&!crashed&&!cine.active&&!ejected){lookYaw=clamp(lookYaw-dx,-1.65,1.65);lookPitch=clamp(lookPitch-dy,-.75,.95);return}
  if(camMode===0||crashed||cine.active||ejected){lookYaw=clamp(lookYaw-dx,-2.6,2.6);lookPitch=clamp(lookPitch+dy,-.45,.85)}
 }

 function getTelemetry(){
  updateBasis()
  const agl=Math.max(0,(ejected?ejectPos.y:pos.y)-level(ejected?ejectPos.x:pos.x,ejected?ejectPos.z:pos.z)-.26)
  const cs=combat.getState()
  return {
   active,camMode,craftIdx,craft:CRAFTS[craftIdx],liveryIdx,smokeColorIdx,mods:{...mods},
   wallet,selectedMission,unlocked:{crafts:[...unlocked.crafts],liveries:[...unlocked.liveries],smokes:[...unlocked.smokes],mods:[...unlocked.mods],missions:[...unlocked.missions],completed:[...unlocked.completed]},shopMsg,shopErr,inTornado,frozen,ejected,
   smokeOn,soundOn,paused,crashed,stalled,onGround,outOfBounds,mouseSteer,
   cinemaEnabled,cineActive:cine.active,cineLabel:cine.label,cineMode:cine.mode,
   speedKmh:crashed&&!ejected?0:Math.round((ejected?ejectVel.length():vel.length())*3.6),
   agl:crashed&&!ejected?0:Math.round(agl),
   gForce:Math.round(gForce*10)/10,
   throttlePct:Math.round(throttle*100),
   turboPct:Math.round(turboFuel),turboOn,
   planeHP:Math.round(planeHP/maxHP*100),
   pitchAngle:Math.asin(clamp(fwd.y,-1,1)),
   rollAngle:Math.atan2(right.y,up.y),
   pos,lastZone,toastMsg:toastTimer>0?toastMsg:'',toastWarn,
   ...cs
  }
 }

 function updateVFX(dt){
  if(toastTimer>0)toastTimer=Math.max(0,toastTimer-dt)
  vfx.update(dt)
  combat.update(dt,active,!cine.active&&(!!keys.Space||mouseFire||touchIn.fire))
 }

 function update(rawDt,isDragging){
  if(!active){if(!paused)updateVFX(rawDt);return}
  if(paused)return
  // Freeze-Frame Photo Mode [O]: completely pauses physics & VFX while letting user orbit/fly free cam!
  if(frozen){
   const sp=rawDt*18,a=freeSph.theta
   const dx=(+(!!keys.KeyD||!!keys.ArrowRight)-+(!!keys.KeyA||!!keys.ArrowLeft))*sp
   const dz=(+(!!keys.KeyW||!!keys.ArrowUp)-+(!!keys.KeyS||!!keys.ArrowDown))*sp
   const dy=(+(!!keys.KeyE)-+(!!keys.KeyQ))*sp
   freeTarget.x+=dx*Math.cos(a)-dz*Math.sin(a)
   freeTarget.z+=-dz*Math.cos(a)-dx*Math.sin(a)
   freeTarget.y=clamp(freeTarget.y+dy,0,90)
   cam.position.setFromSpherical(freeSph).add(freeTarget)
   cam.position.y=Math.max(level(cam.position.x,cam.position.z)+.6,cam.position.y)
   cam.up.set(0,1,0);cam.lookAt(freeTarget)
   return
  }
  const phys=getPhysics?.()||{gravity:1,timeScale:1,tornadoOn:false,tornadoPos:new V()}
  const tRaw=rawDt*phys.timeScale
  clockTime+=tRaw

  // Determine simulation timeScale (Ultra Slow-Mo during Cinema Impact!)
  let simDt=tRaw
  if(cine.active){
   cine.t+=rawDt
   if(cine.mode==='follow'){
    simDt=tRaw*.58
    // Safety timeout if bomb missed or expired
    if(!cine.proj||cine.proj.life<=0||cine.t>cine.dur)skipCinema()
   }else{
    // Ultra slow motion 0.13x -> ramps gently to 0.42x near end!
    const u=clamp(cine.t/cine.dur,0,1)
    simDt=tRaw*(.13+u*u*.32)
    if(cine.t>=cine.dur)skipCinema()
   }
  }

  if(!paused)updateVFX(simDt)
  // Speed-of-sound concussive blast waves physically jolting the plane & lens!
  for(let i=shockWaves.length-1;i>=0;i--){
   const sw=shockWaves[i];sw.t-=rawDt
   if(sw.t<=0){
    const dPlane=pos.distanceTo(sw.pt),dCam=cam.position.distanceTo(sw.pt)
    const camStr=clamp((1-dCam/(85*sw.sc))*sw.sc,0,1.2)
    if(camStr>.1){shake=Math.max(shake,camStr*.95);onImpact?.({shock:camStr})}
    if(!cine.active&&!crashed&&!onGround&&dPlane<52*sw.sc){
     const push=pos.clone().sub(sw.pt).normalize().multiplyScalar((1-dPlane/(52*sw.sc))*7.5*sw.sc)
     vel.add(push)
     angVel.z+=(Math.random()-.5)*2.6*sw.sc
     angVel.x+=(Math.random()-.5)*1.4*sw.sc
    }
    shockWaves.splice(i,1)
   }
  }

  // Plane Flight Physics (safely suspended during Cinema Slow-Mo so you NEVER crash while watching!)
  if(!paused&&!cine.active){
   const kbPitch=+(!!keys.KeyS||!!keys.ArrowDown)-+(!!keys.KeyW||!!keys.ArrowUp)
   const kbRoll=+(!!keys.KeyA||!!keys.ArrowLeft)-+(!!keys.KeyD||!!keys.ArrowRight)
   const kbYaw=+(!!keys.KeyQ)-+(!!keys.KeyE)
   const dz=.075
   const mCurve=v=>{const a=Math.abs(v);return a<=dz?0:Math.sign(v)*Math.pow((a-dz)/(1-dz),1.15)}
   const mx=mouseSteer&&mouseSeen&&!ejected?mCurve(mouseX):0
   const my=mouseSteer&&mouseSeen&&!ejected?mCurve(mouseY):0
   const isHeliCtl=craftIdx===2&&!ejected
   const mPitch=isHeliCtl?my:-my
   const mRoll=-mx
   const mYaw=-mx*(isHeliCtl?.85:.42)
   const rawPitch=clamp((kbPitch!==0?kbPitch:mPitch)+touchIn.pitch,-1,1)
   const rawRoll=clamp((kbRoll!==0?kbRoll:mRoll)+touchIn.roll,-1,1)
   const rawYaw=clamp(kbYaw!==0?kbYaw:mYaw,-1,1)
   const thrDelta=(+(!!keys.ShiftLeft||!!keys.ShiftRight||!!keys.Equal)-+(!!keys.KeyF||!!keys.Minus))+touchIn.thr
   const stabilize=!!keys.KeyZ

   pitchIn=damp(pitchIn,rawPitch,14,rawDt)
   rollIn=damp(rollIn,rawRoll,14,rawDt)
   yawIn=damp(yawIn,rawYaw,14,rawDt)

   // Afterburner Turbo [B]
   turboOn=!crashed&&!onGround&&!!keys.KeyB&&turboFuel>2
   if(turboOn)turboFuel=Math.max(0,turboFuel-tRaw*(mods.engine?18:28))
   else turboFuel=Math.min(100,turboFuel+tRaw*(mods.engine?22:14))
   turboFlame.material.opacity=turboOn?(.75+.25*Math.sin(clockTime*45)):0
   turboFlame.scale.setScalar(turboOn?(.75+.25*Math.sin(clockTime*55)):.1)

   // Ejected Pilot Parachute Descent -> lands straight into Walk Mode!
   if(ejected){
    ejectT+=rawDt
    if(ejectT>.6){
     chuteGrp.visible=true
     ejectVel.x*=Math.max(0,1-rawDt*2.2);ejectVel.z*=Math.max(0,1-rawDt*2.2)
     ejectVel.y=Math.max(-4.8,ejectVel.y-12*rawDt)
     const steerX=+(!!keys.KeyD||!!keys.ArrowRight)-+(!!keys.KeyA||!!keys.ArrowLeft)
     const steerZ=+(!!keys.KeyW||!!keys.ArrowUp)-+(!!keys.KeyS||!!keys.ArrowDown)
     ejectYaw-=steerX*rawDt*1.5
     ejectVel.x+=-Math.sin(ejectYaw)*steerZ*rawDt*12
     ejectVel.z+=-Math.cos(ejectYaw)*steerZ*rawDt*12
    }else{
     ejectVel.y-=14*rawDt
    }
    ejectPos.addScaledVector(ejectVel,rawDt)
    chuteGrp.position.copy(ejectPos)
    chuteGrp.rotation.set(Math.cos(ejectT*3)*.12,ejectYaw,Math.sin(ejectT*3.5)*.16)
    const gyE=level(ejectPos.x,ejectPos.z)+1.69
    if(ejectPos.y<=gyE){
     ejectPos.y=gyE;ejected=false;chuteGrp.visible=false
     onLandWalk?.(ejectPos.clone(),ejectYaw)
     return
    }
   }

   if(!crashed){
    prevPos.copy(pos)
    if(!ejected){
     if(thrDelta)throttle=clamp(throttle+thrDelta*rawDt*.75,0,1)
     rpm=damp(rpm,turboOn?1.25:throttle,6,rawDt)
    }else{
     // Abandoned unmanned plane spirals down dramatically!
     pitchIn=-.45;rollIn=.75;yawIn=.2;throttle=.2
    }

    updateBasis()
    const gVal=9.81*phys.gravity
    const isHeli=craftIdx===2&&!ejected
    let vFwd=0,liftMag=0,heliColl=0
    if(isHeli){
     // REAL ATTACK HELICOPTER HOVER & TILT FLIGHT PHYSICS!
     stalled=false
     heliColl=(+(!!keys.ShiftLeft||!!keys.ShiftRight||!!keys.Equal)-+(!!keys.KeyF||!!keys.Minus))+touchIn.thr
     const yawNow=Math.atan2(-fwd.x,-fwd.z)+yawIn*(mods.wings?2.0:1.65)*tRaw
     const targetPitch=clamp(-pitchIn*.48,-.48,.48)
     const targetRoll=clamp(rollIn*.52,-.52,.52)
     const targetQ=new Q().setFromEuler(new T.Euler(targetPitch,yawNow,targetRoll,'YXZ'))
     quat.slerp(targetQ,clamp(tRaw*6.5,0,1));updateBasis()
     const accel=new V(0,-gVal,0)
     const liftForce=gVal/Math.max(.55,up.y)+(heliColl*13)+(turboOn?(mods.engine?8:5):0)
     accel.addScaledVector(up,liftForce)
     accel.addScaledVector(vel,-1.25)
     vel.addScaledVector(accel,tRaw)
     const hMax=mods.engine?34:28
     if(vel.length()>hMax)vel.setLength(hMax)
     pos.addScaledVector(vel,tRaw)
    }else{
     vFwd=vel.dot(fwd)
     const vUp=vel.dot(up),vRight=vel.dot(right)
     const airEff=clamp(Math.max(0,vFwd)/13,0,1.3)
     const ctrlEff=clamp(airEff+rpm*.22,.16,1.35)

     if(onGround){
      const steer=(yawIn+rollIn*.65)*clamp(vFwd/4,0,1.15)*1.55
      quat.premultiply(new Q().setFromAxisAngle(new V(0,1,0),steer*tRaw)).normalize()
      if(vFwd>8.5&&pitchIn>.08)quat.multiply(new Q().setFromAxisAngle(new V(1,0,0),pitchIn*1.35*tRaw)).normalize()
      updateBasis()
     }else{
      const agi=(craftIdx===1?.78:1.0)*(mods.wings?1.26:1.0)
      let targetPitchRate=pitchIn*1.98*ctrlEff*agi
      let targetRollRate=rollIn*2.5*ctrlEff*agi
      let targetYawRate=yawIn*1.35*ctrlEff*agi
      if(up.y>.15)targetYawRate+=right.y*.62*clamp(airEff,.2,1)
      // Mouse positions describe a bounded attitude. Keys still allow full rotation.
      const assisted=mouseSteer&&mouseSeen&&!ejected&&!stabilize
      if(assisted&&!kbRoll&&!touchIn.roll){
       const bank=Math.atan2(right.y,up.y)
       const err=-mx*.88-bank
       targetRollRate=clamp(Math.atan2(Math.sin(err),Math.cos(err))*3.6,-2.45,2.45)
      }else if(Math.abs(rawRoll)<.05&&up.y>.55&&Math.abs(right.y)<.6)targetRollRate+=-right.y*(mouseSteer?1.15:.55)
      if(assisted&&!kbPitch&&!touchIn.pitch){
       const tilt=Math.asin(clamp(fwd.y,-1,1))
       targetPitchRate=clamp((-my*.66-tilt)*3.25,-1.7,1.7)
      }
      if(stabilize){
       targetRollRate+=-Math.atan2(right.y,up.y)*3.2
       targetPitchRate+=-Math.asin(clamp(fwd.y,-1,1))*2.6
      }
      stalled=phys.gravity>.3&&(pos.y-level(pos.x,pos.z)>1.4)&&vFwd<7.4
      if(stalled&&fwd.y>-.35)targetPitchRate-=(7.4-Math.max(0,vFwd))*.28

      angVel.x=damp(angVel.x,targetPitchRate,8.5,tRaw)
      angVel.y=damp(angVel.y,targetYawRate,7.5,tRaw)
      angVel.z=damp(angVel.z,targetRollRate,9.5,tRaw)
      quat.multiply(new Q().setFromEuler(new T.Euler(angVel.x*tRaw,angVel.y*tRaw,angVel.z*tRaw,'YXZ'))).normalize()
      updateBasis()
     }

     const accel=new V(0,-gVal,0)
     const engMult=mods.engine?1.26:1.0
     const thrustMag=(turboOn?23.5:13.2)*engMult*Math.min(1.25,rpm)*Math.max(.18,1-Math.max(0,vFwd)/(turboOn?62:46))
     accel.addScaledVector(fwd,thrustMag)

     const aoa=vFwd>1.5?clamp(-Math.atan2(vUp,vFwd),-.65,.65):0
     let cl=.31+aoa*4.1;if(Math.abs(aoa)>.36)cl*=.68;cl=clamp(cl,-1.35,1.45)
     liftMag=.105*Math.max(0,vFwd)*Math.max(0,vFwd)*cl
     accel.addScaledVector(up,liftMag)

     const dragFwd=.0080*vFwd*Math.abs(vFwd)+.018*cl*cl*Math.max(0,vFwd)*Math.max(0,vFwd)
     accel.addScaledVector(fwd,-dragFwd)
     accel.addScaledVector(right,-vRight*(onGround?6.5:2.9))
     accel.addScaledVector(up,-vUp*(onGround?3.5:.65))
     if(onGround)accel.addScaledVector(fwd,-vFwd*.45)

     vel.addScaledVector(accel,tRaw)
     const maxSpd=(turboOn?46:40)*engMult
     if(vel.length()>maxSpd)vel.setLength(maxSpd)
     pos.addScaledVector(vel,tRaw)
    }

    // 3D Tornado Aerodynamic Vortex Suction, Spin & Lift on Player Aircraft!
    inTornado=false
    if(phys.tornadoOn){
     const dxT=pos.x-phys.tornadoPos.x,dzT=pos.z-phys.tornadoPos.z,dT=Math.hypot(dxT,dzT)
     if(dT<62&&pos.y<phys.tornadoPos.y+78){
      inTornado=true
      if(onGround&&dT<35){onGround=false;pos.y+=.5;vel.y=8}
      const f=clamp(1-dT/62,0,1),str=f*f*56+f*18
      const nx=dxT/(dT+.6),nz=dzT/(dT+.6)
      // Strong counter-clockwise tangential swirl + inward pull + dramatic funnel updraft!
      vel.x+=(-nz*str-nx*str*.78)*tRaw
      vel.z+=(nx*str-nz*str*.78)*tRaw
      vel.y+=(str*.85+Math.sin(clockTime*9)*6*f)*tRaw
      // Force chaotic roll, yaw & pitch buffeting right onto the aircraft!
      const torque=f*4.2
      quat.multiply(new Q().setFromEuler(new T.Euler(Math.sin(clockTime*7.5)*torque*.45*tRaw,torque*.9*tRaw,Math.cos(clockTime*6.2)*torque*1.15*tRaw,'YXZ'))).normalize()
      updateBasis()
      shake=Math.max(shake,.65*f+.12)
     }
    }

    const dx=pos.x+45,dz=pos.z-25,dist=Math.hypot(dx,dz)
    outOfBounds=dist>185
    if(dist>225){
     vel.addScaledVector(tmpV.set(-dx,0,-dz).normalize(),rawDt*14)
     pos.x=-45+dx*(225/dist);pos.z=25+dz*(225/dist)
    }
    if(pos.y>145){pos.y=145;if(vel.y>0)vel.y*=.5}

    const bHit=hitBuilding(pos,prevPos)
    if(bHit){
     triggerExplosion(bHit)
    }else{
     const gy=level(pos.x,pos.z),wheelClear=isHeli?.55:.26
     if(pos.y<=gy+wheelClear){
      const hardImpact=isHeli?(vel.y<-6.8||up.y<.45):(!onGround&&(vel.y<-4.6||fwd.y<-.26||up.y<.52||Math.abs(right.y)>.48))
      if(hardImpact){
       pos.y=gy
       const gn=new V(level(pos.x-.6,pos.z)-level(pos.x+.6,pos.z),1.2,level(pos.x,pos.z-.6)-level(pos.x,pos.z+.6)).normalize()
       triggerExplosion({point:new V(pos.x,gy,pos.z),normal:gn,isGround:true,name:'Kampüs Zemini'})
      }else{
       pos.y=gy+wheelClear;if(vel.y<0)vel.y=0;onGround=true
       const yawNow=Math.atan2(-fwd.x,-fwd.z)
       quat.slerp(new Q().setFromEuler(new T.Euler(isHeli?0:Math.max(0,Math.asin(clamp(fwd.y,-1,1))*.5),yawNow,0,'YXZ')),clamp(rawDt*7,0,1))
       updateBasis()
       if(isHeli){
        vel.x*=.9;vel.z*=.9
        if(heliColl>.05||turboOn){onGround=false;pos.y+=.12;vel.y=Math.max(vel.y,3.2)}
       }else if((vFwd>8.5&&pitchIn>.12)||(vFwd>10.5&&liftMag>9.9)){onGround=false;pos.y+=.08;vel.y=Math.max(vel.y,2.2)}
      }
     }else if(pos.y>gy+wheelClear+.22)onGround=false
    }

    // Smoke trail, Turbo afterburner trail, Wingtip Vortices, Mach Cone & Nano-Repair!
    if(dmgRecentT>0)dmgRecentT=Math.max(0,dmgRecentT-rawDt)
    if(!crashed&&dmgRecentT<=0&&planeHP<maxHP&&combat.getState().upgrades?.nanoRepair){
     planeHP=Math.min(maxHP,planeHP+rawDt*2.6)
    }
    const instG=isHeli?1:clamp(1+(vFwd*angVel.x)/9.81+(1-up.y)*1.2,-3.5,8.5)
    gForce=damp(gForce,instG,7,rawDt)
    const speedNow=vel.length()
    const supersonic=!isHeli&&turboOn&&speedNow>37.5
    if(supersonic&&!wasSupersonic){
     machT=.75;shake=Math.max(shake,.45);playAudio('boom')
     showToast('Ses duvarı aşıldı · Mach 1.0',false,1.6)
     onImpact?.({shock:.45})
    }
    wasSupersonic=supersonic
    if(machT>0)machT=Math.max(0,machT-rawDt)
    machCone.material.opacity=machT>0?clamp(machT/.75,0,1)*.62:(supersonic?.28:0)
    machCone.scale.setScalar(machT>0?(1.35-machT*.4):1.05)

    if(!crashed&&!isHeli&&!onGround&&(Math.abs(gForce)>2.4||Math.abs(rollIn)>.65)&&speedNow>14){
     vortexAccum+=rawDt*55
     while(vortexAccum>=1){
      vortexAccum-=1
      for(let s of [-1,1]){
       const tip=pos.clone().addScaledVector(right,s*(craftIdx===1?1.42:.96)).addScaledVector(up,.15)
       vfx.emitSmoke(tip,fwd.clone().multiplyScalar(-1.5),.16,.55,.55,0xffffff,0xdceeff,.32,.8,.05,.15)
      }
     }
    }
    if(smokeOn&&!crashed&&vel.length()>4){
     const sp=SMOKE_PRESETS[smokeColorIdx]||SMOKE_PRESETS[0]
     smokeAccum+=tRaw*58
     while(smokeAccum>=1){
      smokeAccum-=1
      let sc1=sp.c1,sc2=sp.c2
      if(sp.rainbow){const h=(clockTime*.55)%1;sc1=new T.Color().setHSL(h,.95,.58).getHex();sc2=new T.Color().setHSL((h+.12)%1,.85,.45).getHex()}
      vfx.emitSmoke(tmpV.copy(pos).addScaledVector(fwd,-.88),fwd.clone().multiplyScalar(-1.2),.35,1.6,2.1,sc1,sc2,.48,1.2,.25,.5)
     }
    }
    if(turboOn&&!crashed){
     turboAccum+=rawDt*55
     while(turboAccum>=1){turboAccum-=1;vfx.emitFire(tmpV.copy(pos).addScaledVector(fwd,-.95),fwd.clone().multiplyScalar(-3),.45,.15,.22,0x9ceeff,0xff7418,.88,2.2,.2,.1)}
    }
    if(planeHP<45&&!crashed){
     dmgSmokeAccum+=rawDt*32
     while(dmgSmokeAccum>=1){
      dmgSmokeAccum-=1
      const ep=tmpV.copy(pos).addScaledVector(fwd,-.6)
      vfx.emitSmoke(ep,new V((Math.random()-.5)*.6,.5,(Math.random()-.5)*.6),.6,2.3,1.7,0x252220,0x100f0e,.72,1.1,.9,.8)
      if(Math.random()<.25)vfx.emitFire(ep,new V(0,.3,0),.38,.1,.25,0xffb440,0xd92510,.9,1.8,.5,.1)
     }
    }

    prop.rotation.z+=rawDt*(18+rpm*120)
    propDisc.material.opacity=clamp((rpm-.08)*.36,0,.32)
    for(let bp of bProps)bp.rotation.z+=rawDt*(18+rpm*115)
    hMainRotor.rotation.y+=rawDt*26;hTailRotor.rotation.x+=rawDt*36
    stickPivot.rotation.set(-pitchIn*.38,0,rollIn*.38)
    const hpPct=planeHP/maxHP
    crackGlass.material.opacity=hpPct<.35?.92:hpPct<.65?.48:0
    ailL.rotation.x=-rollIn*.42;ailR.rotation.x=rollIn*.42
    elev.rotation.x=-pitchIn*.38;rudder.rotation.y=-yawIn*.42
    const blink=(clockTime%1.15)<.11;strobe.visible=blink;haloS.visible=blink
   }else{
    crashAge+=rawDt
   }
  }
  if(!paused&&shake>0)shake=Math.max(0,shake-rawDt*1.25)

  // Sync 3D plane & shadow
  if(!crashed){
   root.position.copy(pos);root.quaternion.copy(quat)
   const gy=level(pos.x,pos.z),agl=Math.max(0,pos.y-gy-.26)
   groundShadow.position.set(pos.x,gy+.09,pos.z)
   groundShadow.rotation.set(-pi/2,Math.atan2(-fwd.x,-fwd.z),0)
   const shScale=1+agl*.065;groundShadow.scale.set(shScale,shScale,1)
   groundShadow.material.opacity=clamp(1-agl/34,0,.85)
  }

  // Show Interactive 3D Cockpit only in FPV mode (when not ejected/crashed/cinema)!
  cockpitGrp.visible=active&&!crashed&&!ejected&&!cine.active&&camMode===1

  // Camera System: Parachute Ejection Cam / Cinema Slow-Mo / Normal Flight Cams!
  updateBasis()
  if(ejected){
   const a=ejectYaw+lookYaw
   const desiredPos=tmpV.set(ejectPos.x+Math.sin(a)*9.8,ejectPos.y+2.8+lookPitch*3.5,ejectPos.z+Math.cos(a)*9.8)
   camPos.lerp(desiredPos,1-Math.exp(-7*rawDt))
   camTarget.lerp(ejectPos.clone().add(new V(0,1.9,0)),1-Math.exp(-10*rawDt))
   cam.position.copy(camPos);cam.up.set(0,1,0);cam.lookAt(camTarget)
  }else if(cine.active){
   if(cine.mode==='follow'&&cine.proj){
    const p=cine.proj.pos,v=cine.proj.vel.clone().normalize()
    const side=new V(-v.z,0,v.x).normalize()
    const desiredPos=tmpV.copy(p).addScaledVector(v,-4.2).addScaledVector(side,2.2).add(new V(0,1.6,0))
    const cg=level(desiredPos.x,desiredPos.z)+1.2
    if(desiredPos.y<cg)desiredPos.y=cg
    camPos.lerp(desiredPos,1-Math.exp(-9*rawDt))
    camTarget.lerp(p.clone().addScaledVector(v,2.5),1-Math.exp(-12*rawDt))
    cam.position.copy(camPos);cam.up.set(0,1,0);cam.lookAt(camTarget)
   }else{
    // High-angle gunship/cinema camera above campus treetops!
    const a=cine.angle+cine.t*.34+lookYaw*.6
    const dist=20+cine.t*3.0
    const desiredPos=tmpV.set(
     cine.point.x+Math.sin(a)*dist,
     Math.max(level(cine.point.x,cine.point.z)+23,cine.point.y+15.5+cine.t*1.2+lookPitch*5),
     cine.point.z+Math.cos(a)*dist
    )
    const cg=level(desiredPos.x,desiredPos.z)+14
    if(desiredPos.y<cg)desiredPos.y=cg
    camPos.lerp(desiredPos,1-Math.exp(-5.5*rawDt))
    camTarget.lerp(cine.point.clone().add(new V(0,2.2,0)),1-Math.exp(-8*rawDt))
    cam.position.copy(camPos);cam.up.set(0,1,0);cam.lookAt(camTarget)
   }
   const targetFov=54
   if(Math.abs(cam.fov-targetFov)>.1){cam.fov=damp(cam.fov,targetFov,6,rawDt);cam.updateProjectionMatrix()}
  }else if(crashed){
   const orbitA=lookYaw+crashAge*.28,dist=15.5+Math.min(6,crashAge*2)
   const desiredPos=tmpV.set(crashPoint.x+Math.sin(orbitA)*dist,Math.max(level(crashPoint.x,crashPoint.z)+3.5,crashPoint.y+5.5+lookPitch*5),crashPoint.z+Math.cos(orbitA)*dist)
   camPos.lerp(desiredPos,1-Math.exp(-3.2*rawDt))
   const cg=level(camPos.x,camPos.z)+1.1;if(camPos.y<cg)camPos.y=cg
   camTarget.lerp(crashPoint,1-Math.exp(-5*rawDt))
   cam.position.copy(camPos);cam.up.set(0,1,0);cam.lookAt(camTarget)
  }else if(camMode===0){
   if(!isDragging){lookYaw=damp(lookYaw,0,4,rawDt);lookPitch=damp(lookPitch,0,4,rawDt)}
   // Track translation exactly. Smooth only the relative camera boom.
   chaseMotion.subVectors(pos,chaseAnchor)
   chaseAnchor.copy(pos)
   camPos.add(chaseMotion);camTarget.add(chaseMotion)
   const horizUp=tmpV2.set(0,1,0).lerp(up,.28).normalize()
   const desiredPos=tmpV.copy(pos).addScaledVector(fwd,-(turboOn?5.0:4.35)).addScaledVector(horizUp,1.18)
   if(Math.abs(lookYaw)>.001||Math.abs(lookPitch)>.001){
    const offset=chaseOffset.subVectors(desiredPos,pos);offset.applyAxisAngle(worldUp,lookYaw);offset.y+=lookPitch*2.8
    desiredPos.copy(pos).add(offset)
   }
   camPos.lerp(desiredPos,1-Math.exp(-8.5*rawDt))
   const cg=level(camPos.x,camPos.z)+.55;if(camPos.y<cg)camPos.y=cg
   const desiredTarget=tmpV2.copy(pos).addScaledVector(fwd,4.2).addScaledVector(up,.22)
   // Orbit around the aircraft instead of looking away at full side angles.
   desiredTarget.lerp(pos,clamp(Math.abs(lookYaw)*1.15+Math.abs(lookPitch),0,1))
   camTarget.lerp(desiredTarget,1-Math.exp(-14*rawDt))
   cam.position.copy(camPos);cam.up.set(0,1,0);cam.lookAt(camTarget)
   const targetFov=turboOn?72:60
   if(Math.abs(cam.fov-targetFov)>.08){cam.fov=damp(cam.fov,targetFov,7,rawDt);cam.updateProjectionMatrix()}
  }else if(camMode===1){
   // Inside Interactive 3D Cockpit looking through Holographic HUD glass!
   cam.position.copy(pos).addScaledVector(up,.305).addScaledVector(fwd,.18)
   if(!isDragging){lookYaw=damp(lookYaw,0,7,rawDt);lookPitch=damp(lookPitch,0,7,rawDt)}
   cam.quaternion.copy(quat)
   cam.rotateY(lookYaw);cam.rotateX(lookPitch)
   const targetFov=turboOn?80:70
   if(Math.abs(cam.fov-targetFov)>.08){cam.fov=damp(cam.fov,targetFov,7,rawDt);cam.updateProjectionMatrix()}
  }else{
   cam.position.copy(pilotPos);cam.up.set(0,1,0);cam.lookAt(pos)
   const d=pilotPos.distanceTo(pos),targetFov=clamp(62-d*.38,20,56)
   if(Math.abs(cam.fov-targetFov)>.05){cam.fov=damp(cam.fov,targetFov,5,rawDt);cam.updateProjectionMatrix()}
  }

  // Camera shake (blast + subtle turbo rumble)
  const shAmp=shake*shake*.85+(turboOn&&!cine.active?.045:0)
  if(shAmp>0){
   cam.position.x+=(Math.random()-.5)*shAmp
   cam.position.y+=(Math.random()-.5)*shAmp
   cam.position.z+=(Math.random()-.5)*shAmp
  }
  updateAudio()
 }

 return {
  setActive,isActive:()=>active,isPaused:()=>paused,reset,repairAll,update,updateVFX,vfx,playAudio,showToast,earnPoints,
  setCraft,setLivery,setSmokeColor,setMod,selectMission,setShowcase,updateShowcase,
  cycleCam,cycleCraft,eject,toggleFreeze,toggleSmoke,toggleSound,togglePause,toggleCinema,skipCinema,
  setEvening,adjustThrottle,dragLook,getTelemetry,touchIn,
  fire:()=>{if(cine.active)skipCinema();else combat.fire()},
  fireFlares:()=>combat.fireFlares(),
  setWeapon:i=>combat.setWeapon(i),
  nextWeapon:()=>combat.nextWeapon(),
  toggleAA:()=>combat.toggleAA(),
  needsOrbit:()=>frozen||crashed||!mouseSteer,
  setMouseFire:v=>{mouseFire=v},
  releaseControls,canSteer,setMouseInput,clearMouseInput,toggleMouseSteer,
  toggleWingman:()=>combat.toggleWingman(),
  fireGroundStinger:(o,d,lk)=>combat.fireGroundStinger(o,d,lk),
  callGroundStrike:pt=>combat.callGroundStrike(pt),
  getAirTargets:()=>combat.getAirTargets(),
  drawRadar:(q,sz)=>combat.drawRadar(q,sz)
 }
}
