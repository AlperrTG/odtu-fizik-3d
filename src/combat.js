export const WEAPONS=[
 {id:'cannon',name:'20mm Top',short:'Top',cd:.085,color:'#ffcf5c',ccip:false,maxAmmo:240},
 {id:'missile',name:'Güdümlü Füze',short:'Füze',cd:.48,color:'#ff7838',ccip:false,maxAmmo:12},
 {id:'seismic',name:'Sismik Delici',short:'Sismik',cd:1.15,color:'#ff5838',ccip:true,maxAmmo:6},
 {id:'cluster',name:'Misket Napalm',short:'Misket',cd:1.4,color:'#f59a28',ccip:true,maxAmmo:5},
 {id:'emp',name:'EMP Şok Kapsülü',short:'EMP',cd:1.35,color:'#48e5ff',ccip:true,maxAmmo:4},
 {id:'cryo',name:'Kriyo Buz Bombası',short:'Kriyo',cd:1.25,color:'#94f4ff',ccip:true,maxAmmo:5},
 {id:'barrel',name:'Paraşütlü Varil',short:'Varil',cd:.95,color:'#ff4a4a',ccip:false,maxAmmo:6},
 {id:'artillery',name:'Topçu İşareti',short:'Topçu',cd:2.4,color:'#ff2e63',ccip:true,maxAmmo:3},
 {id:'singularity',name:'Kara Delik Bombası',short:'Kara Delik',cd:3.4,color:'#c258ff',ccip:true,maxAmmo:2},
 {id:'orbital',name:'İyon Lazeri',short:'İyon',cd:3.6,color:'#42f5ff',ccip:true,maxAmmo:2}
]

export const CAMPAIGN_MISSIONS=[
 {id:'free',title:'Serbest Devriye',kind:'Serbest',cost:0,reward:0,desc:'Dalga bazlı klasik kampüs çatışması ve dönüşümlü yan hedefler.',spawn:[-4,92,0.34]},
 {id:'sadi',title:"Sadi Hoca'yı Koru",kind:'Savunma',cost:0,reward:750,desc:"P1 Amfi'de ders sürüyor. Dersi bölmeye gelen 6 haydut İHA'yı amfi düşmeden indir.",spawn:[-42,58,0]},
 {id:'math119',title:"MATH 119'un İntikamı",kind:'Taarruz',cost:0,reward:850,desc:'Matematik Bölümü çatısındaki 3 kalkan kulesini indir ve binayı çökert.',spawn:[4,-6,0]},
 {id:'lib_winter',title:'Kütüphane Nöbeti',kind:'Savunma · Kış',cost:400,reward:1000,desc:"Kar fırtınasında 24/7 açık Kütüphane'ye yönelen 4 avcı ve 2 konvoyu durdur.",spawn:[74,-18,0]},
 {id:'ring_escort',title:'08:40 Ring Eskortu',kind:'Zamanlı',cost:600,reward:1100,desc:'95 saniye içinde 3 konvoy ve 4 barikatı temizleyip Ring hattını aç.',spawn:[-4,74,0]},
 {id:'mm_boss',title:'MM Kulesi: Final',kind:'Boss',cost:850,reward:1500,desc:'MM Kulesi üzerindeki zırhlı taarruz helikopterini ve 2 eskort avcıyı düşür.',spawn:[58,136,Math.PI]}
]

export function createCombatSystem({
 T,scene,level,airBoxes,airPolys,hitBuilding,vfx,treeSpots,
 playAudio,getPlaneState,damagePlane,healPlane,addShake,
 onToast,onStateChange,onCineDrop,onCineImpact,onBlastCars,onPullCars,onBlastTopples,getPhysics,onEarnPoints,
 onCollapseBuilding,onRestoreBuildings,onMissionComplete,onMissionEnv
}){
 const V=T.Vector3,Q=T.Quaternion,pi=Math.PI,tau=pi*2,clamp=T.MathUtils.clamp

 const combatGroup=new T.Group()
 combatGroup.visible=false
 scene.add(combatGroup)

 // Shared Materials
 const matMetal=new T.MeshStandardMaterial({color:0x363d3c,roughness:.55,metalness:.45})
 const matOlive=new T.MeshStandardMaterial({color:0x4a573e,roughness:.65,metalness:.15})
 const matTankRed=new T.MeshStandardMaterial({color:0xc92c24,roughness:.42,metalness:.18})
 const matWhite=new T.MeshStandardMaterial({color:0xece7dc,roughness:.5,metalness:.1})
 const matDark=new T.MeshStandardMaterial({color:0x1b1f21,roughness:.7,metalness:.3})
 const matEnemy=new T.MeshStandardMaterial({color:0x2b3036,roughness:.42,metalness:.32})
 const matEnemyRed=new T.MeshStandardMaterial({color:0xe62e2e,roughness:.35,metalness:.2,emissive:0x4a0b0b})
 const matTracer=new T.MeshBasicMaterial({color:0xffe27a})
 const matFlak=new T.MeshBasicMaterial({color:0xff6b2b})
 const matEnemyShot=new T.MeshBasicMaterial({color:0xff3548})
 const matRocket=new T.MeshStandardMaterial({color:0xdad6cb,roughness:.4,metalness:.3})
 const matSeismic=new T.MeshStandardMaterial({color:0x2b2f30,roughness:.42,metalness:.55})
 const matCluster=new T.MeshStandardMaterial({color:0xc95a1e,roughness:.45,metalness:.3})
 const matEmp=new T.MeshStandardMaterial({color:0x225a6e,roughness:.3,metalness:.6,emissive:0x1388aa})
 const matCryo=new T.MeshStandardMaterial({color:0x9bdce8,roughness:.25,metalness:.35,emissive:0x1d5870})
 const matIce=new T.MeshPhongMaterial({color:0xa8f0ff,emissive:0x1f6885,specular:0xffffff,shininess:150,transparent:true,opacity:.84})
 const matParachute=new T.MeshStandardMaterial({color:0xf4efe4,roughness:.85,side:T.DoubleSide})
 const matRuin=new T.MeshStandardMaterial({color:0x2d2926,roughness:.95})
 const matDrillHot=new T.MeshBasicMaterial({color:0xff8f24})
 const flareGlowTex=vfx.makeGlowTex('rgba(255,220,120,0.95)','#ffffff')
 const muzzleTex=vfx.makeGlowTex('rgba(255,160,50,0.95)','#fff8cc')
 const cyanGlowTex=vfx.makeGlowTex('rgba(65,230,255,0.95)','#ffffff')
 const redGlowTex=vfx.makeGlowTex('rgba(255,48,48,0.95)','#ffd6d6')
 const violetGlowTex=vfx.makeGlowTex('rgba(185,68,255,0.95)','#ffe0ff')
 const matSingCore=new T.MeshBasicMaterial({color:0x050208})
 const matSingRing=new T.MeshBasicMaterial({color:0xc85eff,transparent:true,opacity:.85,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false})
 const matIonCore=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false})
 const matIonOuter=new T.MeshBasicMaterial({color:0x38e8ff,transparent:true,opacity:.45,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false})

 function makeFrostTex(){
  const c=document.createElement('canvas');c.width=c.height=256
  const g=c.getContext('2d')
  const gr=g.createRadialGradient(128,128,8,128,128,124)
  gr.addColorStop(0,'rgba(225,252,255,0.95)');gr.addColorStop(.38,'rgba(120,225,255,0.78)')
  gr.addColorStop(.72,'rgba(65,180,225,0.34)');gr.addColorStop(1,'rgba(40,140,200,0)')
  g.fillStyle=gr;g.fillRect(0,0,256,256)
  g.strokeStyle='rgba(255,255,255,0.85)';g.lineWidth=2
  for(let i=0;i<18;i++){
   const a=i/18*tau,len=65+(i*29%52)
   g.beginPath();g.moveTo(128,128);g.lineTo(128+Math.cos(a)*len,128+Math.sin(a)*len);g.stroke()
   const mx=128+Math.cos(a)*len*.58,my=128+Math.sin(a)*len*.58
   for(let s of [-.55,.55]){g.beginPath();g.moveTo(mx,my);g.lineTo(mx+Math.cos(a+s)*22,my+Math.sin(a+s)*22);g.stroke()}
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
 }
 const frostMat=new T.MeshBasicMaterial({map:makeFrostTex(),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3})

 // Live CCIP Bombing Impact Predictor Ring
 const ccipGroup=new T.Group()
 ccipGroup.visible=false
 scene.add(ccipGroup)
 const ccipMat=new T.MeshBasicMaterial({color:0xffd447,transparent:true,opacity:.85,side:T.DoubleSide,depthWrite:false})
 const ccipOuter=new T.Mesh(new T.RingGeometry(1.85,2.22,32),ccipMat)
 const ccipInner=new T.Mesh(new T.RingGeometry(.22,.44,20),ccipMat)
 ccipGroup.add(ccipOuter,ccipInner)
 for(let i=0;i<4;i++){
  const a=i*pi/2,tick=new T.Mesh(new T.PlaneGeometry(.22,1.15),ccipMat)
  tick.position.set(Math.cos(a)*2.48,Math.sin(a)*2.48,0);tick.rotation.z=a+pi/2
  ccipGroup.add(tick)
 }

 // Airborne Repair Ring (spawns when armor < 65%!)
 const repairGroup=new T.Group()
 repairGroup.visible=false
 const repMat=new T.MeshBasicMaterial({color:0x42f58d,transparent:true,opacity:.78,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false})
 const repRing=new T.Mesh(new T.TorusGeometry(4.6,.24,10,32),repMat)
 repairGroup.add(repRing)
 const repCross1=new T.Mesh(new T.BoxGeometry(2.4,.55,.2),repMat)
 const repCross2=new T.Mesh(new T.BoxGeometry(.55,2.4,.2),repMat)
 repairGroup.add(repCross1,repCross2)
 const repPos=new V(-14,level(-14,72)+22,72)
 repairGroup.position.copy(repPos)
 scene.add(repairGroup)
 let repairCd=0

 // Combat / Game Progression & Limited Ammunition State
 let weaponIdx=0,fireCd=0,flareCd=0,flareDecoy=0,barrelSide=1,aaEnabled=true
 const ammo=WEAPONS.map(w=>w.maxAmmo)
 const MAX_FLARES=8
 let flaresLeft=MAX_FLARES
 function refillAmmo(){
  WEAPONS.forEach((w,i)=>{ammo[i]=w.maxAmmo})
  flaresLeft=MAX_FLARES
 }
 function isAmmoLow(){
  return ammo.some((a,i)=>a<=Math.floor(WEAPONS[i].maxAmmo*.45))||flaresLeft<=3
 }
 let wave=1,score=0,bestScore=0,combo=1,comboTimer=0,waveClearDelay=0
 let destroyedTargets=0,totalTargets=0,clockT=0,lockBeepT=0,samWarnT=0
 let lockedTarget=null
 let zoneHud={name:'',hp:100,frozen:false,emp:false,collapsed:false,t:0}

 const upgrades={rapidCannon:false,multiLock:false,nanoRepair:false}
 const MISSION_DEFS=[
  {id:'kill2',label:'2 düşman hedefi imha et',goal:2,reward:450},
  {id:'cryo',label:'Kriyo + patlayıcı 2× kombo yap',goal:1,reward:550},
  {id:'convoy',label:'Hareketli konvoyu yok et',goal:1,reward:600},
  {id:'collapse',label:'Bir bina kanadını çökert',goal:1,reward:650}
 ]
 let missionIdx=0,missionProg=0
 let shieldWarnT=0
 const campaign={
  id:'free',status:'active',defendHp:100,defendMax:100,defendPos:null,defendZone:'',
  targetZone:'',spawned:0,totalToSpawn:0,killed:0,timer:0,earnedReward:0,
  bossCenter:null
 }
 // Subtle 3D objective beacon (vertical translucent beam + rotating horizontal ring)
 const beaconGrp=new T.Group();beaconGrp.visible=false
 const beaconBeamMat=new T.MeshBasicMaterial({color:0xc8372d,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide})
 const beaconBeam=new T.Mesh(new T.CylinderGeometry(.42,.68,110,14,1,true),beaconBeamMat);beaconBeam.position.y=55;beaconGrp.add(beaconBeam)
 const beaconRingMat=new T.MeshBasicMaterial({color:0xf0b85a,transparent:true,opacity:.54,side:T.DoubleSide,depthWrite:false})
 const beaconRing=new T.Mesh(new T.RingGeometry(9.2,10.8,36),beaconRingMat);beaconRing.rotation.x=-pi/2;beaconRing.position.y=1.2;beaconGrp.add(beaconRing)
 scene.add(beaconGrp)
 function roofYOf(name,fallback){
  const ap=airPolys.find(a=>a.name===name)
  return ap?((ap.origYTop||ap.yTop)+.05):fallback
 }
 function winCampaign(){
  if(campaign.status!=='active'||campaign.id==='free')return
  const def=CAMPAIGN_MISSIONS.find(m=>m.id===campaign.id)
  campaign.status='won';campaign.earnedReward=def?.reward||0
  if(campaign.earnedReward>0){score+=campaign.earnedReward;onEarnPoints?.(campaign.earnedReward)}
  playAudio?.('fanfare')
  onMissionComplete?.(campaign.id,campaign.earnedReward)
  onToast?.('Görev tamamlandı: '+(def?.title||'')+(campaign.earnedReward?' (+'+campaign.earnedReward+' puan)':''),false,3.8)
  onStateChange?.()
 }
 function failCampaign(reason){
  if(campaign.status!=='active'||campaign.id==='free')return
  campaign.status='failed'
  playAudio?.('bigboom')
  onToast?.('Görev başarısız: '+reason,true,3.8)
  onStateChange?.()
 }
 function damageDefend(amt){
  if(campaign.status!=='active'||!campaign.defendPos)return
  campaign.defendHp=Math.max(0,campaign.defendHp-amt)
  if(campaign.defendHp<=0){
   failCampaign(campaign.id==='sadi'?'P1 Amfi savunması çöktü':'Kütüphane savunması çöktü')
  }
 }
 function advanceMission(evType){
  if(campaign.id!=='free')return
  const m=MISSION_DEFS[missionIdx%MISSION_DEFS.length]
  if((m.id==='kill2'&&evType==='kill')||(m.id==='cryo'&&evType==='cryo')||(m.id==='convoy'&&evType==='convoy')||(m.id==='collapse'&&evType==='collapse')){
   missionProg++
   if(missionProg>=m.goal){
    score+=m.reward;onEarnPoints?.(m.reward);playAudio?.('fanfare')
    onToast?.('Görev tamamlandı: '+m.label+' (+'+m.reward+')',false,3.0)
    missionIdx++;missionProg=0
   }
  }
 }
 try{bestScore=parseInt(localStorage.getItem('odtu_fizik_best')||'0',10)||0}catch{}
 function addScore(pts){
  const mult=comboTimer>0?combo:1
  const gained=Math.round(pts*mult)
  score+=gained
  onEarnPoints?.(gained)
  if(!upgrades.rapidCannon&&score>=500){upgrades.rapidCannon=true;onToast?.('Yükseltme açıldı: Hızlı 20mm top',false,2.6)}
  if(!upgrades.multiLock&&score>=1200){upgrades.multiLock=true;onToast?.('Yükseltme açıldı: Çoklu füze kilidi',false,2.6)}
  if(!upgrades.nanoRepair&&score>=2200){upgrades.nanoRepair=true;onToast?.('Yükseltme açıldı: Otomatik onarım',false,2.6)}
  if(score>bestScore){bestScore=score;try{localStorage.setItem('odtu_fizik_best',String(bestScore))}catch{}}
 }
 function bumpCombo(){
  combo=comboTimer>0?Math.min(4,combo+1):1
  comboTimer=7.5
 }

 const projectiles=[],flakShells=[],samMissiles=[],enemyShots=[],flares=[],targets=[],enemies=[],pendingBlasts=[],ruins=[]
 const drills=[],empWaves=[],empZones=[],iceSites=[],lightningBolts=[],beacons=[],artShells=[],convoy=[],treeFires=[]
 const blackHoles=[],ionBeams=[],fallingSlabs=[]
 let lockedTargets=[]
 let heliBoss=null,wingman=null
 const zoneHP=new Map()
 const convoyPath=[[-21,74],[-21,-40],[-79,-40],[-79,74]]
 function sampleConvoy(u,path=convoyPath){
  const n=path.length,s=((u%1)+1)%1*n,i=Math.floor(s),f=s-i
  const a=path[i],b=path[(i+1)%n]
  return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[0]-a[0],b[1]-a[1])]
 }
 function igniteTrees(pt,sc){
  if(!treeSpots||sc<.9)return
  for(let [tx,,tz] of treeSpots){
   if(Math.hypot(tx-pt.x,tz-pt.z)<8.5*sc&&!treeFires.some(f=>Math.hypot(f.x-tx,f.z-tz)<2)){
    treeFires.push({x:tx,y:level(tx,tz)+5.5,z:tz,life:14,t:0})
    if(treeFires.length>8)treeFires.shift()
   }
  }
 }
 // Friendly AI Wingman (ODTÜ Red-White Fighter!)
 function toggleWingman(){
  if(wingman){
   scene.remove(wingman.grp);wingman=null
   onToast?.('Kanat adamı üsse döndü',false,1.6);onStateChange?.();return false
  }
  const st=getPlaneState()
  const grp=new T.Group()
  const fuse=new T.Mesh(new T.BoxGeometry(.48,.34,2.45),matWhite);grp.add(fuse)
  const nose=new T.Mesh(new T.ConeGeometry(.26,.9,8),matTankRed);nose.rotation.x=-pi/2;nose.position.z=-1.6;grp.add(nose)
  for(let s of [-1,1]){
   const w=new T.Mesh(new T.BoxGeometry(1.45,.06,.75),matWhite);w.position.set(s*.82,0,.15);w.rotation.y=s*-.3;grp.add(w)
   const tip=new T.Mesh(new T.BoxGeometry(.32,.07,.55),matTankRed);tip.position.set(s*1.45,0,.34);tip.rotation.y=s*-.3;grp.add(tip)
  }
  const tail=new T.Mesh(new T.BoxGeometry(.06,.65,.55),matTankRed);tail.position.set(0,.34,1.0);grp.add(tail)
  const exh=new T.Sprite(new T.SpriteMaterial({map:cyanGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  exh.position.z=1.35;exh.scale.set(1.15,1.15,1);grp.add(exh)
  const wp=st.pos.clone().addScaledVector(st.right,10).add(new V(0,4,0))
  grp.position.copy(wp);scene.add(grp)
  wingman={grp,pos:wp,vel:st.fwd.clone().multiplyScalar(25),fireT:.5,smokeT:0}
  playAudio?.('fanfare')
  onToast?.('Kanat adamı formasyona katıldı',false,2.2)
  onStateChange?.();return true
 }
 function spawnConvoyTruck(idx,customPath=null,label=null){
  const grp=new T.Group()
  const hull=new T.Mesh(new T.BoxGeometry(2.3,1.45,5.8),matOlive);hull.position.y=1.18;grp.add(hull)
  const cab=new T.Mesh(new T.BoxGeometry(2.1,1.3,1.9),matMetal);cab.position.set(0,1.75,1.7);grp.add(cab)
  const cargo=new T.Mesh(new T.BoxGeometry(2.1,1.25,3.2),matTankRed);cargo.position.set(0,2.15,-1.1);grp.add(cargo)
  for(let sx of [-1.1,1.1])for(let sz of [-1.9,0,1.9]){
   const w=new T.Mesh(new T.CylinderGeometry(.5,.5,.32,10),matDark);w.rotation.z=pi/2;w.position.set(sx,.5,sz);grp.add(w)
  }
  const mk=new T.Sprite(new T.SpriteMaterial({map:vfx.makeGlowTex('rgba(255,155,40,0.9)'),transparent:true,depthWrite:false,opacity:.75}))
  mk.position.y=3.8;mk.scale.set(1.5,1.5,1);grp.add(mk)
  combatGroup.add(grp)
  convoy.push({name:label||('Hareketli Konvoy #'+(idx+1)),grp,u:(idx*.35)%1,path:customPath||convoyPath,pos:new V(),hp:36,maxHp:36,alive:true,pts:320,radius:3.5,fireT:2.0})
 }
 function spawnHeliBoss(opts={}){
  const grp=new T.Group()
  const body=new T.Mesh(new T.BoxGeometry(1.5,1.45,5.4),matEnemy);grp.add(body)
  const nose=new T.Mesh(new T.ConeGeometry(.78,1.9,8),matEnemyRed);nose.rotation.x=-pi/2;nose.position.z=-3.6;grp.add(nose)
  const tail=new T.Mesh(new T.BoxGeometry(.42,.55,4.2),matEnemy);tail.position.set(0,.25,4.2);grp.add(tail)
  const fin=new T.Mesh(new T.BoxGeometry(.2,1.6,.9),matEnemyRed);fin.position.set(0,.9,6.0);grp.add(fin)
  for(let s of [-1,1]){
   const stub=new T.Mesh(new T.BoxGeometry(2.1,.25,.9),matEnemy);stub.position.set(s*1.5,-.1,-.4);grp.add(stub)
   const pod=new T.Mesh(new T.CylinderGeometry(.24,.24,1.3,8),matTankRed);pod.rotation.x=pi/2;pod.position.set(s*2.2,-.35,-.5);grp.add(pod)
  }
  const rotor=new T.Group();rotor.position.set(0,1.15,0);grp.add(rotor)
  for(let i=0;i<4;i++){
   const bl=new T.Mesh(new T.BoxGeometry(8.8,.06,.34),matDark);bl.rotation.y=i*pi/2;rotor.add(bl)
  }
  const tailRot=new T.Mesh(new T.BoxGeometry(.08,1.5,.2),matDark);tailRot.position.set(.25,1.0,6.1);grp.add(tailRot)
  const pos=opts.pos?opts.pos.clone():new V(-45,38,-55)
  grp.position.copy(pos);combatGroup.add(grp)
  const maxHp=opts.hp||165
  heliBoss={name:opts.name||'Taarruz Helikopteri',grp,rotor,tailRot,pos,vel:new V(14,0,0),hp:maxHp,maxHp,alive:true,fireT:2.0,ang:0,radius:4.4,center:opts.center||new V(-45,36,25)}
  onToast?.('Taarruz helikopteri hava sahasına girdi',true,3.2)
 }

 const ALL_TARGET_DEFS=[
  {kind:'radar',name:'Fizik Çatı Radarı',x:-50.5,y:20.45,z:46.9,hp:28,pts:200,minWave:1},
  {kind:'radar',name:'P Binası Radarı',x:-46,y:7.72,z:-18,hp:28,pts:200,minWave:1},
  {kind:'tanker',name:'Güney Yakıt Tankeri',x:-32,y:level(-32,74),z:74,hp:24,pts:250,rot:.35,minWave:1},
  {kind:'aa',name:'Kuzey Çatı Uçaksavar',x:-50.5,y:20.45,z:18.5,hp:42,pts:300,minWave:1},
  {kind:'tanker',name:'Doğu Yakıt Tankeri',x:-7,y:level(-7,56),z:56,hp:24,pts:250,rot:-.25,minWave:2},
  {kind:'aa',name:'Üçlü Amfi Uçaksavar',x:14,y:level(14,-30)+12.05,z:-30,hp:42,pts:300,minWave:2},
  {kind:'truck',name:'Avlu Komuta Aracı',x:-34,y:level(-34,33),z:33,hp:34,pts:280,rot:1.57,minWave:2},
  {kind:'aa',name:'Dekanlık Uçaksavar',x:16,y:level(16,30)+12.05,z:30,hp:42,pts:300,minWave:3}
 ]

 // Build Sleek AI Enemy Interceptor Jet/Warbird!
 function spawnEnemyFighter(idx,opts={}){
  const grp=new T.Group()
  // Swept-wing dark crimson/slate interceptor
  const fus=new T.Mesh(new T.CylinderGeometry(.14,.22,2.4,8),matEnemy);fus.rotation.x=pi/2;grp.add(fus)
  const nose=new T.Mesh(new T.ConeGeometry(.14,.65,8),matEnemyRed);nose.rotation.x=-pi/2;nose.position.z=-1.52;grp.add(nose)
  const canopy=new T.Mesh(new T.BoxGeometry(.22,.2,.7),new T.MeshBasicMaterial({color:0xff7538}));canopy.position.set(0,.16,-.45);grp.add(canopy)
  // Swept delta wings
  for(let s of [-1,1]){
   const w=new T.Mesh(new T.BoxGeometry(1.45,.06,.75),matEnemy)
   w.position.set(s*.82,0,.15);w.rotation.y=s*-.35;grp.add(w)
   const tip=new T.Mesh(new T.BoxGeometry(.28,.07,.55),matEnemyRed)
   tip.position.set(s*1.48,0,.38);tip.rotation.y=s*-.35;grp.add(tip)
  }
  const tail=new T.Mesh(new T.BoxGeometry(.06,.65,.55),matEnemyRed);tail.position.set(0,.34,1.0);grp.add(tail)
  const exh=new T.Sprite(new T.SpriteMaterial({map:redGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  exh.position.z=1.32;exh.scale.set(1.1,1.1,1);grp.add(exh)

  const angle=idx*pi+Math.random()
  const pos=opts.pos?opts.pos.clone():new V(-45+Math.cos(angle)*115,44+idx*10,25+Math.sin(angle)*115)
  const vel=new V(-Math.sin(angle),0,Math.cos(angle)).multiplyScalar(22)
  grp.position.copy(pos)
  combatGroup.add(grp)
  const hp=opts.hp||(38+wave*6)
  enemies.push({
   id:'enemy_'+idx+'_'+Math.floor(clockT*10),name:opts.name||('Düşman Avcı #'+(idx+1)),
   grp,pos,vel,hp,maxHp:hp,alive:true,dying:false,dieT:0,
   fireT:2.2+idx*1.1,orbitBias:idx%2?1:-1,smokeT:0,radius:2.2,
   attackDefend:!!opts.attackDefend,home:opts.home||null
  })
 }

 function spawnTargetObj(d){
  const grp=new T.Group()
  grp.position.set(d.x,d.y,d.z)
  if(d.rot)grp.rotation.y=d.rot
  let turret=null,dish=null,barrel=null
  if(d.kind==='shield'){
   const base=new T.Mesh(new T.CylinderGeometry(1.5,1.9,1.0,10),matDark);base.position.y=.5;grp.add(base)
   const pylon=new T.Mesh(new T.CylinderGeometry(.55,.85,5.2,8),matMetal);pylon.position.y=3.4;grp.add(pylon)
   dish=new T.Group();dish.position.y=6.2;grp.add(dish)
   const r1=new T.Mesh(new T.TorusGeometry(2.1,.18,10,24),new T.MeshStandardMaterial({color:0xc8372d,emissive:0x6a1410,roughness:.3,metalness:.6}))
   const r2=new T.Mesh(new T.TorusGeometry(1.35,.12,8,20),new T.MeshStandardMaterial({color:0xd4a24c,emissive:0x543a10,roughness:.28,metalness:.75}));r2.rotation.x=pi/2
   dish.add(r1,r2)
   const marker=new T.Sprite(new T.SpriteMaterial({map:vfx.makeGlowTex('rgba(220,65,50,0.92)'),transparent:true,depthWrite:false,opacity:.85}))
   marker.position.y=8.4;marker.scale.set(2.4,2.4,1);grp.add(marker)
   combatGroup.add(grp)
   targets.push({...d,maxHp:d.hp,alive:true,grp,turret,dish,barrel,marker,fireT:99,samT:99,empT:0,radius:3.6})
   return
  }

  if(d.kind==='radar'){
   const base=new T.Mesh(new T.CylinderGeometry(.9,1.25,1.2,8),matOlive);base.position.y=.6;grp.add(base)
   dish=new T.Group();dish.position.y=1.8;grp.add(dish)
   const mast=new T.Mesh(new T.CylinderGeometry(.18,.22,1.1,8),matMetal);mast.position.y=-.35;dish.add(mast)
   const bowl=new T.Mesh(new T.CylinderGeometry(1.85,.45,.65,14,1,true),matWhite);bowl.rotation.x=pi/2-.35;dish.add(bowl)
   const feed=new T.Mesh(new T.CylinderGeometry(.06,.06,1.3,6),matTankRed);feed.rotation.x=pi/2-.35;feed.position.set(0,.25,.55);dish.add(feed)
  }else if(d.kind==='aa'){
   const pad=new T.Mesh(new T.CylinderGeometry(1.85,2.1,.45,10),matDark);pad.position.y=.22;grp.add(pad)
   turret=new T.Group();turret.position.y=.95;grp.add(turret)
   turret.add(new T.Mesh(new T.BoxGeometry(1.5,1.0,1.7),matOlive))
   barrel=new T.Group();barrel.position.set(0,.25,0);turret.add(barrel)
   for(let s of [-.26,.26]){
    const b=new T.Mesh(new T.CylinderGeometry(.08,.11,2.6,8),matMetal);b.rotation.x=pi/2;b.position.set(s,0,1.45);barrel.add(b)
   }
  }else if(d.kind==='tanker'){
   const ch=new T.Mesh(new T.BoxGeometry(2.3,.55,6.4),matDark);ch.position.y=.72;grp.add(ch)
   const cab=new T.Mesh(new T.BoxGeometry(2.15,1.65,1.85),matOlive);cab.position.set(0,1.55,2.15);grp.add(cab)
   const tank=new T.Mesh(new T.CylinderGeometry(1.05,1.05,4.2,14),matTankRed);tank.rotation.x=pi/2;tank.position.set(0,1.85,-.9);grp.add(tank)
   const stripe=new T.Mesh(new T.CylinderGeometry(1.08,1.08,.55,14),matWhite);stripe.rotation.x=pi/2;stripe.position.set(0,1.85,-.9);grp.add(stripe)
   for(let sx of [-1.08,1.08])for(let sz of [-2.1,-.5,2.1]){
    const w=new T.Mesh(new T.CylinderGeometry(.48,.48,.32,12),matDark);w.rotation.z=pi/2;w.position.set(sx,.48,sz);grp.add(w)
   }
  }else{
   const hull=new T.Mesh(new T.BoxGeometry(2.35,1.45,5.6),matOlive);hull.position.y=1.2;grp.add(hull)
   const roof=new T.Mesh(new T.BoxGeometry(1.8,.65,2.6),matMetal);roof.position.set(0,2.15,-.3);grp.add(roof)
   const ant=new T.Mesh(new T.CylinderGeometry(.03,.03,2.4,6),matWhite);ant.position.set(.5,3.2,-1.1);grp.add(ant)
   for(let sx of [-1.15,1.15])for(let sz of [-1.8,0,1.8]){
    const w=new T.Mesh(new T.CylinderGeometry(.52,.52,.35,12),matDark);w.rotation.z=pi/2;w.position.set(sx,.52,sz);grp.add(w)
   }
  }

  const marker=new T.Sprite(new T.SpriteMaterial({
   map:vfx.makeGlowTex(d.kind==='aa'?'rgba(255,55,40,0.9)':d.kind==='tanker'?'rgba(255,155,35,0.9)':'rgba(255,220,75,0.85)'),
   transparent:true,depthWrite:false,opacity:.7
  }))
  marker.position.y=d.kind==='radar'?3.3:d.kind==='aa'?2.6:3.6
  marker.scale.set(1.5,1.5,1);grp.add(marker)

  combatGroup.add(grp)
  targets.push({...d,maxHp:d.hp,alive:true,grp,turret,dish,barrel,marker,fireT:1.8+Math.random()*2.2,samT:4.5+Math.random()*4,empT:0,radius:d.kind==='tanker'||d.kind==='truck'?3.4:2.4})
 }

 function spawnWave(wNum,keepRuins=true){
  wave=wNum
  for(let t of targets)combatGroup.remove(t.grp)
  targets.length=0
  for(let e of enemies)combatGroup.remove(e.grp)
  enemies.length=0
  for(let c of convoy)combatGroup.remove(c.grp)
  convoy.length=0
  if(heliBoss){combatGroup.remove(heliBoss.grp);heliBoss=null}
  for(let b of beacons)scene.remove(b.grp)
  beacons.length=0
  for(let a of artShells)scene.remove(a.m)
  artShells.length=0
  for(let s of samMissiles)scene.remove(s.m)
  samMissiles.length=0
  for(let s of enemyShots)scene.remove(s.m)
  enemyShots.length=0

  if(!keepRuins){
   for(let r of ruins)scene.remove(r)
   ruins.length=0
   for(let ic of iceSites)scene.remove(ic.grp)
   iceSites.length=0
   for(let d of drills)scene.remove(d.grp)
   drills.length=0
   for(let w of empWaves){scene.remove(w.dome,w.ring);w.dome.geometry.dispose();w.dome.material.dispose();w.ring.geometry.dispose();w.ring.material.dispose()}
   empWaves.length=0
   for(let lb of lightningBolts){scene.remove(lb.line);lb.line.geometry.dispose();lb.line.material.dispose()}
   lightningBolts.length=0
   empZones.length=0;zoneHP.clear();zoneHud.t=0;treeFires.length=0
  }

  destroyedTargets=0
  const defs=ALL_TARGET_DEFS.filter(d=>d.minWave<=wave)
  for(let d of defs)spawnTargetObj(d)

  // Spawn AI Enemy Interceptor Fighter(s), Moving Armored Convoy, & Wave 3+ Attack Helicopter Boss!
  const nEnemies=wave>=3?2:1
  for(let i=0;i<nEnemies;i++)spawnEnemyFighter(i)
  const nConvoy=wave>=2?2:1
  for(let i=0;i<nConvoy;i++)spawnConvoyTruck(i)
  if(wave>=3)spawnHeliBoss()
  totalTargets=targets.length+enemies.length+convoy.length+(heliBoss?1:0)
  onStateChange?.()
 }
 spawnWave(1,false)

 // CRYO-SHATTER 2x Damage Combo
 function checkCryoShatter(point,zoneName){
  let shattered=false
  for(let i=iceSites.length-1;i>=0;i--){
   const ic=iceSites[i]
   if(ic.pos.distanceTo(point)<12.5||(zoneName&&ic.zoneName===zoneName)){
    shattered=true
    scene.remove(ic.grp)
    vfx.spawnShards(ic.pos,ic.normal,28,0x99f4ff)
    for(let k=0;k<12;k++)vfx.emitSmoke(ic.pos,new V((Math.random()-.5)*11,2+Math.random()*7,(Math.random()-.5)*11),1.2,3.4,1.1,0xd0faff,0x7ce6ff,.72,1.2,.9,.6)
    iceSites.splice(i,1)
   }
  }
  if(shattered){
   bumpCombo();addScore(180);playAudio?.('shatter');addShake?.(.75)
   advanceMission('cryo')
   onToast?.('Buz kırıldı · 2× kritik hasar (+180)',true)
  }
  return shattered
 }

 function isZoneFrozen(name){return iceSites.some(ic=>ic.zoneName===name)}
 function isZoneEmp(name){return empZones.some(ez=>ez.zoneName===name)}
 function updateZoneHud(zoneName,hp){
  if(!zoneName||zoneName==='Kampüs Zemini')return
  zoneHud={name:zoneName,hp:Math.round(hp),frozen:isZoneFrozen(zoneName),emp:isZoneEmp(zoneName),collapsed:hp<=0,t:4.8}
 }

 function damageZone(zoneName,amount,hitPoint,hitNormal,allowShatter=true){
  if(!zoneName||zoneName==='Kampüs Zemini'||/yuva|anaokul/i.test(zoneName))return
  // Protect defended campus building from player's own accidental splash during defense missions
  if(campaign.status==='active'&&campaign.defendZone&&zoneName===campaign.defendZone)return
  let mult=1
  if(campaign.status==='active'&&campaign.id==='math119'&&zoneName==='Matematik Bölümü'){
   const shieldsLeft=targets.filter(t=>t.alive&&t.kind==='shield').length
   if(shieldsLeft>0){
    mult*=0.32
    if(shieldWarnT<=0){shieldWarnT=3.2;onToast?.('Kalkan aktif — çatıdaki '+shieldsLeft+' kuleyi indir',false,2.4)}
   }else mult*=1.35
  }
  if(allowShatter&&amount>=10&&checkCryoShatter(hitPoint,zoneName))mult*=2
  const prev=zoneHP.has(zoneName)?zoneHP.get(zoneName):100
  const next=Math.max(0,prev-amount*mult)
  zoneHP.set(zoneName,next)
  addScore(amount*mult*3)
  updateZoneHud(zoneName,next)

  if(next<=0&&prev>0){
   bumpCombo();addScore(350);advanceMission('collapse')
   const collapsedReal=onCollapseBuilding?.(zoneName)
   if(campaign.status==='active'&&campaign.id==='math119'&&zoneName==='Matematik Bölümü'){
    onCineImpact?.(hitPoint,hitNormal,'MATH 119 · Matematik Bölümü çöktü',2.8)
    winCampaign()
   }else{
    onToast?.(zoneName+' çöktü (+350)',true)
    onCineImpact?.(hitPoint,hitNormal,zoneName+' çöktü',2.5)
   }
   if(collapsedReal){
    for(let k=0;k<6;k++){
     const pt=new V(5+(Math.random()-.5)*28,level(5,-114)+4+Math.random()*8,-114+(Math.random()-.5)*46)
     pendingBlasts.push({t:.15+k*.24,point:pt,normal:new V(0,1,0),scale:1.6+Math.random()*.5,zone:zoneName})
    }
   }
   const ruin=new T.Group();ruin.position.copy(hitPoint)
   for(let i=0;i<14;i++){
    const slab=new T.Mesh(new T.BoxGeometry(2.1+Math.random()*3.0,.55+Math.random()*.85,1.6+Math.random()*2.6),i%2?matRuin:matDark)
    slab.position.set((Math.random()-.5)*7.5,(Math.random()-.3)*3.0,(Math.random()-.5)*7.5)
    slab.rotation.set((Math.random()-.5)*.95,Math.random()*pi,(Math.random()-.5)*.95)
    ruin.add(slab)
   }
   for(let r=0;r<10;r++){
    const bar=new T.Mesh(new T.CylinderGeometry(.04,.04,2.8+Math.random()*2.5,5),matMetal)
    bar.position.set((Math.random()-.5)*6,1.2,(Math.random()-.5)*6)
    bar.rotation.set((Math.random()-.5)*.9,0,(Math.random()-.5)*.9)
    ruin.add(bar)
   }
   scene.add(ruin);ruins.push(ruin)
   for(let f=0;f<10;f++){
    const fm=new T.Mesh(new T.BoxGeometry(1.8+Math.random()*2.4,.65+Math.random()*.7,1.4+Math.random()*2.0),f%2?matRuin:matDark)
    const sp=hitPoint.clone().add(new V((Math.random()-.5)*9,2+Math.random()*5,(Math.random()-.5)*9))
    fm.position.copy(sp);scene.add(fm)
    fallingSlabs.push({
     m:fm,pos:sp,vel:new V((Math.random()-.5)*7,1+Math.random()*4,(Math.random()-.5)*7),
     rotV:new V((Math.random()-.5)*4,(Math.random()-.5)*4,(Math.random()-.5)*4),landed:false,dustT:0
    })
   }
   for(let k=0;k<4;k++){
    const off=new V((Math.random()-.5)*9.5,(Math.random()-.2)*4.2,(Math.random()-.5)*9.5)
    const pt=hitPoint.clone().add(off);pt.y=Math.max(level(pt.x,pt.z)+.5,pt.y)
    pendingBlasts.push({t:.18+k*.26,point:pt,normal:hitNormal.clone(),scale:1.3+Math.random()*.4,zone:zoneName})
   }
  }
 }

 function checkWaveComplete(){
  if(campaign.id!=='free')return
  const aliveGround=targets.filter(t=>t.alive).length+convoy.filter(c=>c.alive).length
  const aliveAir=enemies.filter(e=>e.alive).length+(heliBoss&&heliBoss.alive?1:0)
  if(aliveGround===0&&aliveAir===0&&waveClearDelay<=0){
   waveClearDelay=3.2
   addScore(500)
   healPlane?.(35)
   refillAmmo()
   playAudio?.('fanfare')
   onToast?.('Dalga '+wave+' temizlendi (+500) · Cephane doldu',false,3.0)
  }
 }

 function splashTargets(point,radius,dmg){
  onBlastCars?.(point,clamp(radius/8,.5,1.8))
  onBlastTopples?.(point,clamp(radius/8,.5,1.8))
  igniteTrees(point,clamp(radius/8,.5,1.8))
  for(let t of targets){
   if(!t.alive)continue
   const center=t.grp.position.clone().add(new V(0,1.2,0))
   const d=center.distanceTo(point)
   if(d<radius+t.radius){
    const falloff=clamp(1-d/(radius+t.radius+1),.3,1)
    t.hp-=dmg*falloff
    if(t.hp<=0){
     t.alive=false;destroyedTargets++;bumpCombo();addScore(t.pts);advanceMission('kill')
     combatGroup.remove(t.grp)
     const isFuel=t.kind==='tanker',sc=isFuel?1.8:1.3
     vfx.spawnExplosion(center,new V(0,1,0),sc,true)
     vfx.addDamageSite(new V(t.x,t.y,t.z),new V(0,1,0),true,t.name,sc*.95)
     playAudio?.(isFuel?'bigboom':'boom')
     addShake?.(isFuel?1.15:.75)
     if(t.kind==='shield'){
      const rem=targets.filter(x=>x.alive&&x.kind==='shield').length
      onToast?.(rem>0?('Kalkan kulesi indirildi — kalan '+rem):'Tüm kalkan kuleleri düştü · Matematik Bölümü savunmasız',true,2.8)
     }else{
      onToast?.(t.name+' imha edildi (+'+t.pts+(combo>1?' ×'+combo:'')+')',true)
     }
     if(isFuel){
      onCineImpact?.(center,new V(0,1,0),'YAKIT TANKERİ İNFİLAK ETTİ!',2.3)
      pendingBlasts.push({t:.16,point:center.clone().add(new V(1.5,1.2,-1.2)),normal:new V(0,1,0),scale:1.45,zone:t.name})
     }
     checkWaveComplete()
     onStateChange?.()
    }
   }
  }
  // Also splash moving convoy trucks & Helicopter Boss!
  for(let c of convoy){
   if(!c.alive)continue
   const d=c.pos.distanceTo(point)
   if(d<radius+c.radius){
    c.hp-=dmg*clamp(1-d/(radius+c.radius+1),.3,1)
    if(c.hp<=0){
     c.alive=false;destroyedTargets++;bumpCombo();addScore(c.pts);advanceMission('convoy');advanceMission('kill');combatGroup.remove(c.grp)
     vfx.spawnExplosion(c.pos.clone().add(new V(0,1.2,0)),new V(0,1,0),1.45,true)
     vfx.addDamageSite(c.pos,new V(0,1,0),true,c.name,1.1)
     playAudio?.('bigboom');addShake?.(.85)
     onToast?.(c.name+' imha edildi (+'+c.pts+')',true)
     checkWaveComplete();onStateChange?.()
    }
   }
  }
  if(heliBoss&&heliBoss.alive&&heliBoss.pos.distanceTo(point)<radius+heliBoss.radius){
   damageHeliBoss(dmg)
  }
  // Also splash nearby enemy aircraft
  for(let e of enemies){
   if(!e.alive||e.dying)continue
   if(e.pos.distanceTo(point)<radius+3){
    damageEnemy(e,dmg)
   }
  }
 }

 function damageHeliBoss(dmg){
  if(!heliBoss||!heliBoss.alive)return
  heliBoss.hp-=dmg
  if(heliBoss.hp<=0){
   heliBoss.alive=false;destroyedTargets++;bumpCombo();addScore(1000)
   combatGroup.remove(heliBoss.grp)
   vfx.spawnExplosion(heliBoss.pos,new V(0,1,0),2.0,true)
   playAudio?.('bigboom');addShake?.(1.25)
   onToast?.('Taarruz helikopteri imha edildi (+1000)',true,3.4)
   onCineImpact?.(heliBoss.pos.clone(),new V(0,1,0),'Taarruz helikopteri düşürüldü',2.8)
   checkWaveComplete();onStateChange?.()
  }else{
   vfx.spawnPuff(heliBoss.pos,new V(0,0,0),.8,.35,0xff942b,1.8,.4)
  }
 }
 function damageEnemy(e,dmg){
  if(!e.alive||e.dying)return
  e.hp-=dmg
  if(e.hp<=0){
   e.dying=true;e.dieT=1.6
   campaign.killed++
   vfx.spawnExplosion(e.pos,new V(0,1,0),.95,false)
   playAudio?.('boom')
   bumpCombo();addScore(500)
   onToast?.(e.name+' düşürüldü (+500'+(combo>1?' ×'+combo:'')+')',true,2.5)
   onCineImpact?.(e.pos.clone(),new V(0,1,0),e.name+' düşürüldü',2.1)
  }else{
   vfx.spawnPuff(e.pos,new V(0,0,0),.65,.3,0xff942b,1.8,.4)
  }
 }

 // Spawn Jagged 3D Electric Arc Line
 function spawnLightning(origin,radius=7.5){
  const pts=[]
  const cur=origin.clone().add(new V((Math.random()-.5)*3,(Math.random()-.5)*3,(Math.random()-.5)*3))
  const end=origin.clone().add(new V((Math.random()-.5)*radius*2,(Math.random()-.5)*radius*1.4,(Math.random()-.5)*radius*2))
  for(let i=0;i<=6;i++){
   const u=i/6,p=cur.clone().lerp(end,u)
   if(i>0&&i<6)p.add(new V((Math.random()-.5)*1.4,(Math.random()-.5)*1.4,(Math.random()-.5)*1.4))
   pts.push(p)
  }
  const geo=new T.BufferGeometry().setFromPoints(pts)
  const mat=new T.LineBasicMaterial({color:Math.random()<.5?0x7df6ff:0xffffff,transparent:true,opacity:.95})
  const line=new T.Line(geo,mat);scene.add(line)
  lightningBolts.push({line,life:.11+Math.random()*.12})
 }

 function triggerEMP(hit){
  const dome=new T.Mesh(new T.SphereGeometry(1,20,14),new T.MeshBasicMaterial({color:0x4ceaff,transparent:true,opacity:.44,wireframe:true,blending:T.AdditiveBlending,depthWrite:false}))
  dome.position.copy(hit.point);scene.add(dome)
  const ring=new T.Mesh(new T.RingGeometry(.75,1,36),new T.MeshBasicMaterial({color:0x9cf7ff,transparent:true,opacity:.92,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}))
  ring.position.copy(hit.point).addScaledVector(hit.normal,.35)
  ring.quaternion.setFromUnitVectors(new V(0,0,1),hit.normal);scene.add(ring)
  empWaves.push({dome,ring,t:0,dur:.82})

  for(let i=0;i<12;i++)spawnLightning(hit.point,8.5)
  for(let i=0;i<22;i++){
   const dir=new V(Math.random()-.5,Math.random()*.8+.1,Math.random()-.5).normalize()
   vfx.emitFire(hit.point,dir.multiplyScalar(4+Math.random()*12),.9,2.8,.7,0x8ef5ff,0x1d88ff,.9,1.4,.9,.3)
  }

  let fried=0
  for(let t of targets){
   if(t.alive&&t.grp.position.distanceTo(hit.point)<28){
    t.empT=11;fried++
    for(let k=0;k<3;k++)spawnLightning(t.grp.position.clone().add(new V(0,1.4,0)),3.5)
   }
  }
  splashTargets(hit.point,14,18)
  if(!hit.isGround){
   empZones.push({pos:hit.point.clone(),normal:hit.normal.clone(),zoneName:hit.name,life:9,arcT:0})
   damageZone(hit.name,16,hit.point,hit.normal,false)
  }
  playAudio?.('emp');addShake?.(.6)
  onCineImpact?.(hit.point,hit.normal,fried?('EMP şoku · '+fried+' sistem devre dışı'):'EMP şoku',2.0)
  onToast?.(fried?('EMP şoku: '+fried+' sistem devre dışı'):'EMP şoku: '+(hit.name||'Bölge'),false)
 }

 function triggerCryo(hit){
  const dome=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshBasicMaterial({color:0xbef8ff,transparent:true,opacity:.38,blending:T.AdditiveBlending,depthWrite:false}))
  dome.position.copy(hit.point);scene.add(dome)
  const ring=new T.Mesh(new T.RingGeometry(.7,1,32),new T.MeshBasicMaterial({color:0xe4fdff,transparent:true,opacity:.9,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false}))
  ring.position.copy(hit.point).addScaledVector(hit.normal,.3)
  ring.quaternion.setFromUnitVectors(new V(0,0,1),hit.normal);scene.add(ring)
  empWaves.push({dome,ring,t:0,dur:.68,maxR:15})

  for(let i=0;i<26;i++){
   const dir=new V(Math.random()-.5,Math.random()*.65+.1,Math.random()-.5).normalize().addScaledVector(hit.normal,.5).normalize()
   vfx.emitSmoke(hit.point,dir.multiplyScalar(3+Math.random()*9),1.4,4.2,1.6,0xe2fdff,0x7ce6ff,.68,1.3,.35,.6)
  }

  const grp=new T.Group();grp.position.copy(hit.point);grp.quaternion.setFromUnitVectors(new V(0,0,1),hit.normal)
  const dec=new T.Mesh(new T.PlaneGeometry(7.6,7.6),frostMat);dec.position.z=.11;dec.rotation.z=Math.random()*tau;grp.add(dec)
  for(let i=0;i<12;i++){
   const a=Math.random()*tau,rad=Math.random()*2.4,h=.85+Math.random()*2.0,r=.18+Math.random()*.32
   const crystal=new T.Mesh(new T.ConeGeometry(r,h,5),matIce)
   crystal.position.set(Math.cos(a)*rad,Math.sin(a)*rad,h*.38)
   crystal.rotation.set(pi/2+(Math.random()-.5)*.7,(Math.random()-.5)*.7,0);grp.add(crystal)
  }
  scene.add(grp)
  iceSites.push({grp,pos:hit.point.clone(),normal:hit.normal.clone(),zoneName:hit.name,life:20})
  if(iceSites.length>12){const old=iceSites.shift();scene.remove(old.grp)}

  for(let t of targets){if(t.alive&&t.grp.position.distanceTo(hit.point)<16)t.empT=Math.max(t.empT,7)}
  damageZone(hit.name,10,hit.point,hit.normal,false)
  playAudio?.('cryo');addShake?.(.45)
  onCineImpact?.(hit.point,hit.normal,'KRİYO ŞOK · BUZ KAPLAMASI (2× KOMBO HAZIR!)',1.9)
  onToast?.('Dondu: '+(hit.name||'Hedef')+' · Patlayıcıyla 2× hasar',false)
 }

 function startSeismicDrill(hit){
  const grp=new T.Group();grp.position.copy(hit.point);grp.quaternion.setFromUnitVectors(new V(0,0,1),hit.normal)
  const body=new T.Mesh(new T.CylinderGeometry(.18,.26,.9,8),matSeismic);body.rotation.x=pi/2;body.position.z=.22;grp.add(body)
  const glow=new T.Mesh(new T.TorusGeometry(.36,.07,8,16),matDrillHot);glow.position.z=.18;grp.add(glow)
  scene.add(grp)
  drills.push({grp,point:hit.point.clone(),normal:hit.normal.clone(),isGround:hit.isGround,name:hit.name,t:.62,sparkT:0})
  playAudio?.('drill')
  onToast?.('Sismik delici saplandı',false,1.2)
 }

 function detonateSeismic(d){
  scene.remove(d.grp)
  vfx.spawnExplosion(d.point,d.normal,1.72,true)
  vfx.addDamageSite(d.point,d.normal,d.isGround,d.name,1.42)
  if(!d.isGround){
   vfx.spawnGlass(d.point,d.normal,34)
   const tang=Math.abs(d.normal.y)>.7?new V(1,0,0):new V(-d.normal.z,0,d.normal.x).normalize()
   for(let s of [-3.5,3.5]){
    const p2=d.point.clone().addScaledVector(tang,s)
    pendingBlasts.push({t:.12+Math.abs(s)*.03,point:p2,normal:d.normal.clone(),scale:1.18,zone:d.name})
   }
  }
  splashTargets(d.point,13.5,82)
  damageZone(d.name,48,d.point,d.normal,true)
  playAudio?.('bigboom');addShake?.(1.18)
  onCineImpact?.(d.point,d.normal,'SİSMİK İNFİLAK · '+(d.name||'HEDEF').toUpperCase(),2.5)
 }

 // Acquire Multi-Lock Targets (up to 4 simultaneous!) for [2] Güdümlü Füze
 function updateLockOn(st,dt){
  if(!st.active||st.crashed||weaponIdx!==1){lockedTarget=null;lockedTargets=[];return}
  const candidates=[]
  if(heliBoss&&heliBoss.alive)candidates.push({obj:heliBoss,pos:heliBoss.pos,name:heliBoss.name,isAir:true,isBoss:true})
  for(let e of enemies)if(e.alive&&!e.dying)candidates.push({obj:e,pos:e.pos,name:e.name,isAir:true})
  for(let c of convoy)if(c.alive)candidates.push({obj:c,pos:c.pos.clone().add(new V(0,1.4,0)),name:c.name,isAir:false,isConvoy:true})
  for(let t of targets)if(t.alive)candidates.push({obj:t,pos:t.grp.position.clone().add(new V(0,1.4,0)),name:t.name,isAir:false})
  const scored=[]
  for(let c of candidates){
   const to=c.pos.clone().sub(st.pos),dist=to.length()
   if(dist<10||dist>225)continue
   const cosA=to.normalize().dot(st.fwd)
   if(cosA>.84){
    scored.push({c,sc:(1-cosA)*120+dist*(c.isAir?.25:.6)})
   }
  }
  scored.sort((a,b)=>a.sc-b.sc)
  const maxLocks=upgrades.multiLock?4:2
  lockedTargets=scored.slice(0,maxLocks).map(s=>s.c)
  lockedTarget=lockedTargets[0]||null
  if(lockedTarget){
   lockBeepT-=dt
   if(lockBeepT<=0){lockBeepT=.34;playAudio?.('lock')}
  }else lockBeepT=0
 }

 function spawnHomingMissile(launch,dir,baseVel,quat,tgt){
  const grp=new T.Group()
  const body=new T.Mesh(new T.CylinderGeometry(.048,.048,.74,8),matRocket);body.rotation.x=pi/2;grp.add(body)
  const nose=new T.Mesh(new T.ConeGeometry(.048,.16,8),matTankRed);nose.rotation.x=-pi/2;nose.position.z=-.44;grp.add(nose)
  const glow=new T.Sprite(new T.SpriteMaterial({map:muzzleTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  glow.position.z=.44;glow.scale.set(.68,.68,1);grp.add(glow)
  grp.position.copy(launch);grp.quaternion.copy(quat);scene.add(grp)
  projectiles.push({
   kind:'missile',m:grp,pos:launch.clone(),prev:launch.clone(),
   vel:dir.clone().multiplyScalar(74).addScaledVector(baseVel,.45),
   life:4.6,age:0,smokeT:0,homing:tgt?tgt.obj:null,homingAir:tgt?.isAir||false,homingConvoy:tgt?.isConvoy||false
  })
 }

 // Fire / Drop Currently Selected Munition (Limited Ammo!)
 function fire(){
  const st=getPlaneState()
  if(!st.active||st.crashed||st.paused||fireCd>0)return
  const w=WEAPONS[weaponIdx]
  if(ammo[weaponIdx]<=0){
   fireCd=.45;playAudio?.('hit')
   onToast?.(w.short+' cephanesi tükendi · İkmal halkasından geç',true,2.0)
   return
  }
  const wMod=st.mods?.weapons?.72:1
  fireCd=(w.id==='cannon'&&upgrades.rapidCannon?w.cd*.65:w.id==='missile'&&upgrades.multiLock?w.cd*.78:w.cd)*wMod
  const {pos,vel,fwd,right,up,quat}=st

  if(w.id==='cannon'){
   const sides=(upgrades.rapidCannon||st.mods?.weapons)?[-1,1]:[(barrelSide=-barrelSide)]
   ammo[weaponIdx]=Math.max(0,ammo[weaponIdx]-sides.length)
   for(let sd of sides){
    const muzzle=pos.clone().addScaledVector(right,sd*.46).addScaledVector(fwd,.35).addScaledVector(up,.06)
    const spread=new V((Math.random()-.5)*.016,(Math.random()-.5)*.016,(Math.random()-.5)*.016)
    const dir=fwd.clone().add(spread).normalize()
    const m=new T.Mesh(new T.BoxGeometry(.055,.055,1.6),matTracer)
    m.position.copy(muzzle);m.quaternion.copy(quat);scene.add(m)
    vfx.emitFire(muzzle,vel.clone().multiplyScalar(.3),.45,.15,.08,0xfff2a6,0xff8420,.95,2,0,0)
    projectiles.push({kind:'cannon',m,pos:muzzle,prev:muzzle.clone(),vel:dir.multiplyScalar(132).addScaledVector(vel,.4),life:1.7,age:0})
   }
   playAudio?.('cannon')
  }else if(w.id==='missile'){
   const rawTargets=lockedTargets.length?lockedTargets:[null]
   const targetsToHit=rawTargets.slice(0,Math.max(1,ammo[weaponIdx]))
   ammo[weaponIdx]=Math.max(0,ammo[weaponIdx]-targetsToHit.length)
   targetsToHit.forEach((lk,idx)=>{
    const sd=(idx%2===0?1:-1)*(.46+(idx>1?.32:0))
    const launch=pos.clone().addScaledVector(right,sd).addScaledVector(up,-.08-(idx>1?.08:0)).addScaledVector(fwd,.25)
    spawnHomingMissile(launch,fwd,vel,quat,lk)
   })
   playAudio?.('rocket')
   if(targetsToHit.length>1)onToast?.('Çoklu salvo · '+targetsToHit.length+' füze ateşlendi',false,1.5)
  }else if(w.id==='barrel'){
   ammo[weaponIdx]=Math.max(0,ammo[weaponIdx]-1)
   const drop=pos.clone().addScaledVector(up,-.45).addScaledVector(fwd,-.2)
   const grp=new T.Group()
   grp.add(new T.Mesh(new T.CylinderGeometry(.28,.28,.64,12),matTankRed))
   grp.add(new T.Mesh(new T.CylinderGeometry(.29,.29,.14,12),matTracer))
   const chute=new T.Mesh(new T.SphereGeometry(.95,14,8,0,tau,0,pi*.52),matParachute);chute.position.y=1.15;grp.add(chute)
   const chuteBand=new T.Mesh(new T.TorusGeometry(.92,.04,6,18),matTankRed);chuteBand.rotation.x=pi/2;chuteBand.position.y=1.16;grp.add(chuteBand)
   for(let i=0;i<4;i++){
    const a=i*pi/2+.4,line=new T.Mesh(new T.CylinderGeometry(.012,.012,1.15,4),matDark)
    line.position.set(Math.cos(a)*.42,.68,Math.sin(a)*.42);line.rotation.z=-Math.cos(a)*.45;line.rotation.x=Math.sin(a)*.45;grp.add(line)
   }
   grp.position.copy(drop);scene.add(grp)
   const pr={kind:'barrel',m:grp,pos:drop,prev:drop.clone(),vel:vel.clone().multiplyScalar(.45).add(new V(0,-2,0)),life:16,age:0,sway:Math.random()*tau}
   projectiles.push(pr)
   playAudio?.('drop')
  }else{
   ammo[weaponIdx]=Math.max(0,ammo[weaponIdx]-1)
   // Heavy Drop Payloads: seismic, cluster, emp, cryo, artillery, singularity, orbital!
   // Heavy Bomber (craftIdx === 1) drops a 3-bomb carpet salvo for Seismic / Cluster!
   const isCarpet=st.craftIdx===1&&(w.id==='seismic'||w.id==='cluster')
   const offsets=isCarpet?[-1.4,0,1.4]:[0]
   let leadPr=null
   for(let off of offsets){
    const drop=pos.clone().addScaledVector(up,-.24).addScaledVector(right,off)
    const grp=new T.Group()
    const mat=w.id==='seismic'?matSeismic:w.id==='cluster'?matCluster:w.id==='emp'||w.id==='orbital'?matEmp:w.id==='artillery'?matTankRed:w.id==='singularity'?matSingCore:matCryo
    const body=new T.Mesh(new T.CylinderGeometry(.10,.085,.78,10),mat);body.rotation.x=pi/2;grp.add(body)
    if(w.id==='seismic'){
     const tip=new T.Mesh(new T.ConeGeometry(.10,.26,10),matDrillHot);tip.rotation.x=-pi/2;tip.position.z=-.5;grp.add(tip)
    }else if(w.id==='emp'||w.id==='cryo'||w.id==='orbital'){
     const sp=new T.Sprite(new T.SpriteMaterial({map:cyanGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
     sp.scale.set(.82,.82,1);grp.add(sp)
    }else if(w.id==='singularity'){
     const sp=new T.Sprite(new T.SpriteMaterial({map:violetGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
     sp.scale.set(1.05,1.05,1);grp.add(sp)
    }else if(w.id==='artillery'){
     const sp=new T.Sprite(new T.SpriteMaterial({map:redGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
     sp.scale.set(.85,.85,1);grp.add(sp)
    }else{
     const tip=new T.Mesh(new T.SphereGeometry(.095,8,8),matTracer);tip.position.z=-.38;grp.add(tip)
    }
    const fin=new T.Mesh(new T.BoxGeometry(.28,.28,.16),matDark);fin.position.z=.35;grp.add(fin)
    grp.position.copy(drop);grp.quaternion.copy(quat);scene.add(grp)
    const pr={kind:w.id,m:grp,pos:drop,prev:drop.clone(),vel:vel.clone().addScaledVector(up,-1.2).addScaledVector(right,off*.8),life:7.5,age:0,splitDone:false}
    projectiles.push(pr)
    if(off===0)leadPr=pr
   }
   playAudio?.('drop')
   if(w.id!=='artillery')onCineDrop?.(leadPr,w.name)
  }
 }

 // Countermeasure Flares (V key) — Diverts BOTH AA Flak AND Homing SAM Missiles!
 function fireFlares(){
  const st=getPlaneState()
  if(!st.active||st.crashed||st.paused||flareCd>0)return
  if(flaresLeft<=0){playAudio?.('hit');onToast?.('Isı fişeği tükendi',true,1.8);return}
  flaresLeft--
  flareCd=2.2;flareDecoy=3.8
  const {pos,vel,fwd,right,up}=st
  let diverted=0
  for(let i=0;i<5;i++){
   const side=(i%2?1:-1)*(.35+Math.random()*.4)
   const p=pos.clone().addScaledVector(fwd,-.75).addScaledVector(up,-.15)
   const v=vel.clone().multiplyScalar(.55).addScaledVector(right,side*5.5).addScaledVector(up,-3.2-Math.random()*2.5)
   const sp=new T.Sprite(new T.SpriteMaterial({map:flareGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
   sp.position.copy(p);sp.scale.set(1.2,1.2,1);scene.add(sp)
   const fl={sp,pos:p,vel:v,life:2.5+Math.random()*.6,smokeT:0}
   flares.push(fl)
   if(i===0){
    for(let sm of samMissiles){if(!sm.decoy){sm.decoy=fl;diverted++}}
   }
  }
  playAudio?.('flare')
  if(diverted){addScore(75*diverted);onToast?.('Füze fişeklerle şaşırtıldı (+'+(75*diverted)+')',false)}
  else onToast?.('Isı fişekleri bırakıldı',false)
 }

 function checkHit(p,prev){
  if(heliBoss&&heliBoss.alive&&p.distanceTo(heliBoss.pos)<heliBoss.radius+.8){
   return {point:p.clone(),normal:new V(0,1,0),isGround:false,name:heliBoss.name,boss:true}
  }
  for(let e of enemies){
   if(!e.alive||e.dying)continue
   if(p.distanceTo(e.pos)<e.radius+.8){
    return {point:p.clone(),normal:new V(0,1,0),isGround:false,name:e.name,enemy:e}
   }
  }
  for(let c of convoy){
   if(!c.alive)continue
   if(p.distanceTo(c.pos.clone().add(new V(0,1.2,0)))<c.radius+.6){
    return {point:p.clone(),normal:new V(0,1,0),isGround:false,name:c.name,convoy:c}
   }
  }
  for(let t of targets){
   if(!t.alive)continue
   const c=t.grp.position.clone().add(new V(0,1.2,0))
   if(p.distanceTo(c)<t.radius+.5){
    const n=prev.clone().sub(c).normalize()
    return {point:p.clone(),normal:n.lengthSq()>.1?n:new V(0,1,0),isGround:false,name:t.name,target:t}
   }
  }
  const bh=hitBuilding(p,prev)
  if(bh)return bh
  const gy=level(p.x,p.z)
  if(p.y<=gy+.18){
   const gn=new V(level(p.x-.6,p.z)-level(p.x+.6,p.z),1.2,level(p.x,p.z-.6)-level(p.x,p.z+.6)).normalize()
   return {point:new V(p.x,gy,p.z),normal:gn,isGround:true,name:'Kampüs Zemini'}
  }
  return null
 }

 function detonateBarrel(pr,hit,midAir=false){
  const pt=hit?hit.point:pr.pos.clone(),norm=hit?hit.normal:new V(0,1,0)
  const isG=hit?hit.isGround:false,zName=hit?hit.name:'Hava Sahası'
  vfx.spawnExplosion(pt,norm,1.85,true)
  if(hit)vfx.addDamageSite(pt,norm,isG,zName,1.4)
  if(hit&&!isG)vfx.spawnGlass(pt,norm,28)
  splashTargets(pt,14,88)
  if(hit)damageZone(zName,44,pt,norm,true)
  playAudio?.('bigboom');addShake?.(1.1)
  if(midAir){bumpCombo();addScore(150);onToast?.('VARİL HAVADA İNFİLAK ETTİ! (+150)',true)}
  onCineImpact?.(pt,norm,midAir?'HAVADA TERMOBARİK İNFİLAK!':'YAKIT VARİLİ İNFİLAK ETTİ!',2.4)
 }

 function detonateProjectile(pr,hit){
  if(hit.boss){
   damageHeliBoss(pr.kind==='cannon'?8:pr.kind==='missile'?42:65)
   if(pr.kind==='missile'){vfx.spawnExplosion(hit.point,hit.normal,1.0,false);playAudio?.('boom')}
   return
  }
  if(hit.enemy){
   damageEnemy(hit.enemy,pr.kind==='cannon'?9:pr.kind==='missile'?44:60)
   if(pr.kind==='missile'){vfx.spawnExplosion(hit.point,hit.normal,1.0,false);playAudio?.('boom')}
   return
  }
  if(pr.kind==='artillery'){
   // Plant crimson smoke beacon -> summons 5-shell artillery barrage in 2.1s!
   const grp=new T.Group();grp.position.copy(hit.point)
   const can=new T.Mesh(new T.CylinderGeometry(.16,.16,.55,8),matTankRed);can.position.y=.28;grp.add(can)
   const gl=new T.Sprite(new T.SpriteMaterial({map:redGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
   gl.position.y=.65;gl.scale.set(1.6,1.6,1);grp.add(gl);scene.add(grp)
   beacons.push({grp,pos:hit.point.clone(),normal:hit.normal.clone(),name:hit.name,t:2.1,shells:5,nextShell:0,smokeT:0})
   playAudio?.('flare')
   onToast?.('Topçu desteği işaretlendi · 2 sn içinde salvo',true,2.4)
   return
  }
  if(pr.kind==='singularity'){
   // [9] KARA DELİK (SINGULARITY) — 3.2s gravitational vortex pulling cars/enemies/debris, then violet supernova!
   const pos=hit.point.clone().add(new V(0,4.5,0))
   const grp=new T.Group();grp.position.copy(pos)
   const core=new T.Mesh(new T.SphereGeometry(1.9,18,16),matSingCore);grp.add(core)
   const disk=new T.Mesh(new T.TorusGeometry(4.2,.55,10,32),matSingRing.clone());disk.rotation.x=pi*.42;grp.add(disk)
   const halo=new T.Sprite(new T.SpriteMaterial({map:violetGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.95}))
   halo.scale.set(14,14,1);grp.add(halo);scene.add(grp)
   blackHoles.push({grp,core,disk,halo,pos,name:hit.name,normal:hit.normal.clone(),life:3.2,maxLife:3.2,sparkT:0})
   playAudio?.('emp');addShake?.(.8)
   onToast?.('Kara delik oluştu',true,2.6)
   onCineImpact?.(pos,new V(0,1,0),'Kara delik girdabı',2.8)
   return
  }
  if(pr.kind==='orbital'){
   // [0] YÖRÜNGE İYON LAZERİ (ORBITAL PARTICLE ACCELERATOR BEAM)!
   const pt=hit.point.clone()
   const grp=new T.Group();grp.position.copy(pt)
   const core=new T.Mesh(new T.CylinderGeometry(1.35,1.35,240,14),matIonCore.clone());core.position.y=120;grp.add(core)
   const outer=new T.Mesh(new T.CylinderGeometry(4.2,4.8,240,16,1,true),matIonOuter.clone());outer.position.y=120;grp.add(outer)
   const ring=new T.Mesh(new T.RingGeometry(1.5,10.5,28),matIonOuter.clone());ring.rotation.x=-pi/2;ring.position.y=.35;grp.add(ring)
   const glow=new T.Sprite(new T.SpriteMaterial({map:cyanGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
   glow.position.y=2.2;glow.scale.set(22,22,1);grp.add(glow);scene.add(grp)
   ionBeams.push({grp,core,outer,ring,glow,pos:pt,name:hit.name,normal:hit.normal.clone(),life:2.3,maxLife:2.3,sparkT:0})
   vfx.spawnExplosion(pt,hit.normal,2.1,true)
   vfx.addDamageSite(pt,hit.normal,hit.isGround,hit.name,1.65)
   splashTargets(pt,18,120)
   damageZone(hit.name,65,pt,hit.normal,true)
   playAudio?.('bigboom');playAudio?.('emp');addShake?.(1.35)
   onToast?.('İyon lazeri ateşlendi',true,2.6)
   onCineImpact?.(pt,hit.normal,'Yörünge iyon lazeri',2.6)
   return
  }
  if(pr.kind==='cannon'){
   vfx.spawnExplosion(hit.point,hit.normal,.22,false)
   if(!hit.isGround)vfx.spawnGlass(hit.point,hit.normal,4)
   splashTargets(hit.point,1.8,7)
   damageZone(hit.name,3.5,hit.point,hit.normal,false)
   playAudio?.('hit')
  }else if(pr.kind==='missile'){
   vfx.spawnExplosion(hit.point,hit.normal,.92,true)
   vfx.addDamageSite(hit.point,hit.normal,hit.isGround,hit.name,.8)
   if(!hit.isGround)vfx.spawnGlass(hit.point,hit.normal,16)
   splashTargets(hit.point,6.4,38)
   damageZone(hit.name,22,hit.point,hit.normal,true)
   playAudio?.('boom');addShake?.(.48)
  }else if(pr.kind==='seismic'){
   startSeismicDrill(hit)
  }else if(pr.kind==='emp'){
   triggerEMP(hit)
  }else if(pr.kind==='cryo'){
   triggerCryo(hit)
  }else if(pr.kind==='barrel'){
   detonateBarrel(pr,hit,false)
  }else if(pr.kind==='bomblet'){
   vfx.spawnExplosion(hit.point,hit.normal,.7,true)
   vfx.addDamageSite(hit.point,hit.normal,hit.isGround,hit.name,.66)
   if(!hit.isGround)vfx.spawnGlass(hit.point,hit.normal,9)
   splashTargets(hit.point,5.6,25)
   damageZone(hit.name,14,hit.point,hit.normal,true)
   playAudio?.('boom');addShake?.(.32)
  }else if(pr.kind==='cluster'){
   splitCluster(pr)
  }
 }

 function splitCluster(pr){
  if(pr.splitDone)return
  pr.splitDone=true
  vfx.emitFire(pr.pos,new V(0,1,0),1.8,4.2,.5,0xffe885,0xff6218,.95,1.4,.8,.2)
  playAudio?.('flare')
  onCineImpact?.(pr.pos.clone().add(new V(0,-6,0)),new V(0,1,0),'MİSKET NAPALM DAĞILIMI!',2.4)
  for(let i=0;i<7;i++){
   const a=i/7*tau+Math.random()*.35
   const spread=new V(Math.cos(a)*(5+Math.random()*3.5),1+Math.random()*2,Math.sin(a)*(5+Math.random()*3.5))
   const m=new T.Mesh(new T.SphereGeometry(.12,6,6),matCluster)
   m.position.copy(pr.pos);scene.add(m)
   projectiles.push({kind:'bomblet',m,pos:pr.pos.clone(),prev:pr.pos.clone(),vel:pr.vel.clone().multiplyScalar(.72).add(spread),life:4.5,age:0,smokeT:0})
  }
 }

 function updateCCIP(st){
  const w=WEAPONS[weaponIdx]
  if(!st.active||st.crashed||st.onGround||!w.ccip){ccipGroup.visible=false;return}
  ccipMat.color.set(w.color)
  const simP=st.pos.clone().addScaledVector(st.up,-.24)
  const simV=st.vel.clone().addScaledVector(st.up,-1.2)
  const prevP=simP.clone()
  let found=null
  for(let i=0;i<44;i++){
   prevP.copy(simP);simV.y-=14.5*.09;simP.addScaledVector(simV,.09)
   const h=checkHit(simP,prevP)
   if(h){found=h;break}
  }
  if(found){
   ccipGroup.visible=true
   ccipGroup.position.copy(found.point).addScaledVector(found.normal,.2)
   ccipGroup.quaternion.setFromUnitVectors(new V(0,0,1),found.normal)
   ccipOuter.rotation.z=clockT*1.9
   ccipGroup.scale.setScalar(w.id==='emp'?1.6:w.id==='cluster'||w.id==='cryo'?1.35:1.1)
  }else ccipGroup.visible=false
 }

 function update(dt,isFlying,triggerHeld){
  clockT+=dt
  if(fireCd>0)fireCd=Math.max(0,fireCd-dt)
  if(flareCd>0)flareCd=Math.max(0,flareCd-dt)
  if(flareDecoy>0)flareDecoy=Math.max(0,flareDecoy-dt)
  if(zoneHud.t>0)zoneHud.t=Math.max(0,zoneHud.t-dt)
  if(comboTimer>0){comboTimer=Math.max(0,comboTimer-dt);if(comboTimer===0)combo=1}
  if(repairCd>0)repairCd=Math.max(0,repairCd-dt)
  if(shieldWarnT>0)shieldWarnT=Math.max(0,shieldWarnT-dt)
  if(waveClearDelay>0&&campaign.id==='free'){
   waveClearDelay-=dt
   if(waveClearDelay<=0){
    spawnWave(wave+1,true)
    onToast?.('Dalga '+wave+' başladı'+(wave>=3?' · 2 avcı ve SAM aktif':''),true,2.8)
   }
  }

  const st=getPlaneState()
  combatGroup.visible=isFlying||destroyedTargets>0||beacons.length>0||artShells.length>0||blackHoles.length>0||ionBeams.length>0

  // Airborne Supply & Repair Ring (spawns when damaged OR low on ammo!)
  const showRep=isFlying&&!st.crashed&&(st.planeHP<65||isAmmoLow())&&repairCd<=0
  repairGroup.visible=showRep
  if(showRep){
   repRing.rotation.y+=dt*1.6;repCross1.rotation.y=repCross2.rotation.y=repRing.rotation.y
   repairGroup.position.y=repPos.y+Math.sin(clockT*2.5)*1.1
   if(st.pos.distanceTo(repairGroup.position)<6.4){
    repairCd=15;healPlane?.(50);refillAmmo();playAudio?.('fanfare')
    onToast?.('İkmal alındı · +50 zırh ve cephane doldu',false,2.4)
   }
  }

  if(isFlying&&triggerHeld&&!st.crashed&&!st.paused)fire()
  updateLockOn(st,dt)

  // Burrowing Seismic Drills
  for(let i=drills.length-1;i>=0;i--){
   const d=drills[i];d.t-=dt;d.sparkT+=dt*44
   d.grp.rotation.z+=dt*32
   d.grp.position.copy(d.point).addScaledVector(d.normal,.06*Math.sin(clockT*70))
   if(d.sparkT>=1){
    d.sparkT-=1
    const spV=d.normal.clone().multiplyScalar(5+Math.random()*7).add(new V((Math.random()-.5)*6,(Math.random()-.2)*5,(Math.random()-.5)*6))
    vfx.emitFire(d.point.clone().addScaledVector(d.normal,.35),spV,.45,.15,.35,0xfff2a8,0xff6218,.95,1.2,-6,.1)
   }
   if(d.t<=0){detonateSeismic(d);drills.splice(i,1)}
  }

  // EMP & Cryo Expanding Domes
  for(let i=empWaves.length-1;i>=0;i--){
   const w=empWaves[i];w.t+=dt;const u=clamp(w.t/w.dur,0,1)
   if(u>=1){
    scene.remove(w.dome,w.ring)
    w.dome.geometry.dispose();w.dome.material.dispose();w.ring.geometry.dispose();w.ring.material.dispose()
    empWaves.splice(i,1);continue
   }
   const ease=1-(1-u)**3,maxR=w.maxR||26
   w.dome.scale.setScalar(.8+ease*maxR);w.dome.material.opacity=(1-u)*.46
   w.ring.scale.setScalar(.8+ease*(maxR+.5));w.ring.material.opacity=(1-u)*.9
  }

  // Electrified Building Zones
  for(let i=empZones.length-1;i>=0;i--){
   const ez=empZones[i];ez.life-=dt;ez.arcT+=dt*9
   if(ez.arcT>=1){
    ez.arcT=0;spawnLightning(ez.pos,6.8)
    vfx.emitFire(ez.pos.clone().add(new V((Math.random()-.5)*3,(Math.random()-.5)*3,(Math.random()-.5)*3)),new V(0,1.5,0),.55,1.4,.4,0x8cf4ff,0x1c78ff,.85,1.4,.5,.2)
   }
   if(ez.life<=0)empZones.splice(i,1)
  }
  for(let i=lightningBolts.length-1;i>=0;i--){
   const lb=lightningBolts[i];lb.life-=dt
   if(lb.life<=0){scene.remove(lb.line);lb.line.geometry.dispose();lb.line.material.dispose();lightningBolts.splice(i,1)}
  }

  // Ice Sites
  for(let i=iceSites.length-1;i>=0;i--){
   const ic=iceSites[i];ic.life-=dt
   if(Math.random()<dt*2.5)vfx.emitSmoke(ic.pos.clone().add(new V((Math.random()-.5)*2.5,.3,(Math.random()-.5)*2.5)),new V((Math.random()-.5)*.8,-.4,(Math.random()-.5)*.8),.9,2.4,1.5,0xdafdff,0x8ce8ff,.45,1.2,-.2,.4)
   if(ic.life<2)ic.grp.scale.setScalar(Math.max(.01,ic.life/2))
   if(ic.life<=0){scene.remove(ic.grp);iceSites.splice(i,1)}
  }

  // Secondary Chain-Reaction Blasts
  for(let i=pendingBlasts.length-1;i>=0;i--){
   const pb=pendingBlasts[i];pb.t-=dt
   if(pb.t<=0){
    vfx.spawnExplosion(pb.point,pb.normal,pb.scale,true)
    vfx.addDamageSite(pb.point,pb.normal,false,pb.zone,pb.scale*.88)
    vfx.spawnGlass(pb.point,pb.normal,18)
    playAudio?.('bigboom');addShake?.(.58)
    pendingBlasts.splice(i,1)
   }
  }

  // Player Projectiles (including Heat-Seeking Homing Missiles!)
  for(let i=projectiles.length-1;i>=0;i--){
   const pr=projectiles[i];if(!pr)continue
   pr.age+=dt;pr.life-=dt;pr.prev.copy(pr.pos)

   const gScale=getPhysics?.()?.gravity??1
   if(pr.kind==='cannon')pr.vel.y-=6.5*gScale*dt
   else if(pr.kind==='missile'){
    if(pr.homing&&pr.homing.alive){
     const tgtPos=pr.homingAir?pr.homing.pos:pr.homingConvoy?pr.homing.pos.clone().add(new V(0,1.2,0)):pr.homing.grp.position.clone().add(new V(0,1.2,0))
     const desired=tgtPos.sub(pr.pos).normalize().multiplyScalar(84)
     pr.vel.lerp(desired,clamp(dt*6.2,0,1)).setLength(84)
     pr.m.quaternion.setFromUnitVectors(new V(0,0,-1),pr.vel.clone().normalize())
    }else pr.vel.y-=1.2*gScale*dt
    pr.smokeT+=dt*65
    if(pr.smokeT>=1){pr.smokeT=0;vfx.emitSmoke(pr.pos,new V(0,.2,0),.38,1.55,1.0,0xf0ede6,0x99958f,.5,1.4,.3,.5)}
   }else if(pr.kind==='barrel'){
    pr.vel.x*=Math.max(0,1-dt*1.9);pr.vel.z*=Math.max(0,1-dt*1.9)
    pr.vel.y=Math.max(-4.6,pr.vel.y-9.5*gScale*dt)
    pr.m.rotation.z=Math.sin(pr.age*3.6+pr.sway)*.22
    pr.m.rotation.x=Math.cos(pr.age*2.8+pr.sway)*.14
   }else{
    pr.vel.y-=14.5*gScale*dt
    if(pr.kind==='bomblet'){
     pr.smokeT+=dt*35
     if(pr.smokeT>=1){pr.smokeT=0;vfx.emitFire(pr.pos,new V(0,.6,0),.35,.9,.55,0xffb848,0xd93014,.85,1.4,.8,.2)}
    }
    if(pr.kind==='cluster'&&!pr.splitDone&&(pr.age>.55||pr.pos.y-level(pr.pos.x,pr.pos.z)<7)){
     splitCluster(pr);scene.remove(pr.m);projectiles.splice(i,1);continue
    }
   }

   pr.pos.addScaledVector(pr.vel,dt);pr.m.position.copy(pr.pos)
   if(pr.kind==='seismic'||pr.kind==='cluster'||pr.kind==='emp'||pr.kind==='cryo'||pr.kind==='artillery'){
    pr.m.quaternion.setFromUnitVectors(new V(0,0,-1),pr.vel.clone().normalize())
   }

   // Shooting Parachute Barrels Mid-Air!
   if(pr.kind==='cannon'||pr.kind==='missile'){
    let shotBarrel=false
    for(let j=projectiles.length-1;j>=0;j--){
     const other=projectiles[j]
     if(other&&other.kind==='barrel'&&pr.pos.distanceTo(other.pos)<2.8){
      detonateBarrel(other,null,true);scene.remove(other.m);projectiles.splice(j,1)
      if(j<i)i--;shotBarrel=true;break
     }
    }
    if(shotBarrel){scene.remove(pr.m);projectiles.splice(i,1);continue}
   }

   const hit=checkHit(pr.pos,pr.prev)
   if(hit||pr.life<=0){
    if(hit)detonateProjectile(pr,hit)
    scene.remove(pr.m);projectiles.splice(i,1)
   }
  }

  // Update Flares
  for(let i=flares.length-1;i>=0;i--){
   const f=flares[i];f.life-=dt
   if(f.life<=0){scene.remove(f.sp);f.sp.material.dispose();flares.splice(i,1);continue}
   f.vel.y-=7.5*dt;f.vel.multiplyScalar(Math.max(0,1-dt*.9))
   f.pos.addScaledVector(f.vel,dt);f.sp.position.copy(f.pos)
   const sc=.8+.45*Math.sin(clockT*35+i);f.sp.scale.set(sc,sc,1)
   f.smokeT+=dt*28
   if(f.smokeT>=1){f.smokeT=0;vfx.emitSmoke(f.pos,new V(0,.35,0),.35,1.4,1.3,0xfffdf2,0xc8c5bd,.55,1.2,.4,.6)}
  }

  // Update Artillery Beacons & Screaming Incoming Artillery Shells!
  for(let i=beacons.length-1;i>=0;i--){
   const b=beacons[i];b.smokeT+=dt*14
   if(b.smokeT>=1){b.smokeT=0;vfx.emitSmoke(b.pos.clone().add(new V(0,.6,0)),new V(0,4.8,0),.8,3.6,2.2,0xff2846,0x7a1222,.78,.9,1.8,1.1)}
   if(b.t>0){b.t-=dt}
   else if(b.shells>0){
    b.nextShell-=dt
    if(b.nextShell<=0){
     b.nextShell=.34;b.shells--
     const tx=b.pos.x+(Math.random()-.5)*11,tz=b.pos.z+(Math.random()-.5)*11
     const start=new V(tx+(Math.random()-.5)*18,b.pos.y+110,tz+(Math.random()-.5)*18)
     const tgt=new V(tx,b.pos.y,tz)
     const m=new T.Mesh(new T.CylinderGeometry(.12,.16,1.3,8),matDrillHot);m.position.copy(start);scene.add(m)
     const vel=tgt.sub(start).normalize().multiplyScalar(125)
     artShells.push({m,pos:start,prev:start.clone(),vel,first:b.shells===4})
     playAudio?.('rocket')
    }
   }else{scene.remove(b.grp);beacons.splice(i,1)}
  }
  for(let i=artShells.length-1;i>=0;i--){
   const a=artShells[i];a.prev.copy(a.pos);a.pos.addScaledVector(a.vel,dt);a.m.position.copy(a.pos)
   vfx.emitFire(a.pos,new V(0,0,0),.5,.1,.2,0xffe484,0xff5218,.9,1.5,0,0)
   const h=checkHit(a.pos,a.prev)
   if(h||a.pos.y<-10){
    if(h){
     vfx.spawnExplosion(h.point,h.normal,1.6,true)
     vfx.addDamageSite(h.point,h.normal,h.isGround,h.name,1.3)
     if(!h.isGround)vfx.spawnGlass(h.point,h.normal,24)
     splashTargets(h.point,13,75);damageZone(h.name,36,h.point,h.normal,true)
     playAudio?.('bigboom');addShake?.(1.0)
     if(a.first)onCineImpact?.(h.point,h.normal,'TOPÇU BARAJI İSABETİ!',2.5)
    }
    scene.remove(a.m);artShells.splice(i,1)
   }
  }

  // Update Moving Armored Convoy Trucks!
  for(let c of convoy){
   if(!c.alive)continue
   c.u=(c.u+dt*.016)%1
   const [cx,cz,ca]=sampleConvoy(c.u,c.path)
   c.pos.set(cx,level(cx,cz),cz)
   c.grp.position.copy(c.pos);c.grp.rotation.y=ca
   if(isFlying&&campaign.status==='active'&&campaign.id==='lib_winter'&&campaign.defendPos&&c.pos.distanceTo(campaign.defendPos)<55){
    c.fireT-=dt
    if(c.fireT<=0){
     c.fireT=2.6
     const aim=campaign.defendPos.clone().sub(c.pos).normalize()
     const m=new T.Mesh(new T.BoxGeometry(.1,.1,2.0),matEnemyShot)
     m.position.copy(c.pos).add(new V(0,2.5,0));m.quaternion.setFromUnitVectors(new V(0,0,-1),aim);scene.add(m)
     enemyShots.push({m,pos:c.pos.clone().add(new V(0,2.5,0)),vel:aim.multiplyScalar(78),life:1.8,vsDefend:true,dmg:4.5})
    }
   }
  }

  // Update Attack Helicopter Boss (Wave 3+ or MM Kulesi mission!)
  if(heliBoss&&heliBoss.alive){
   heliBoss.rotor.rotation.y+=dt*24;heliBoss.tailRot.rotation.x+=dt*34
   heliBoss.ang+=dt*.36
   const bc=heliBoss.center||new V(-45,36,25)
   const gx=bc.x+Math.cos(heliBoss.ang)*56,gz=bc.z+Math.sin(heliBoss.ang)*56
   const goal=new V(gx,bc.y+Math.sin(heliBoss.ang*2)*5,gz)
   heliBoss.pos.lerp(goal,clamp(dt*1.6,0,1))
   heliBoss.grp.position.copy(heliBoss.pos)
   if(isFlying&&!st.crashed){
    heliBoss.grp.lookAt(st.pos.x,heliBoss.pos.y,st.pos.z);heliBoss.grp.rotateY(pi)
    if(aaEnabled&&!st.onGround){
     heliBoss.fireT-=dt
     if(heliBoss.fireT<=0){
      heliBoss.fireT=1.6
      const aim=st.pos.clone().sub(heliBoss.pos).add(new V((Math.random()-.5)*6,(Math.random()-.5)*4,(Math.random()-.5)*6)).normalize()
      const m=new T.Mesh(new T.BoxGeometry(.1,.1,2.1),matEnemyShot);m.position.copy(heliBoss.pos);m.quaternion.setFromUnitVectors(new V(0,0,-1),aim);scene.add(m)
      enemyShots.push({m,pos:heliBoss.pos.clone(),vel:aim.multiplyScalar(88),life:2.0})
      playAudio?.('flak')
     }
    }
   }
  }

  // Update Burning Trees!
  for(let i=treeFires.length-1;i>=0;i--){
   const tf=treeFires[i];tf.life-=dt;tf.t+=dt*7
   if(tf.t>=1){
    tf.t=0
    const p=new V(tf.x+(Math.random()-.5)*2.4,tf.y+(Math.random()-.5)*2.2,tf.z+(Math.random()-.5)*2.4)
    vfx.emitFire(p,new V(0,2.5,0),1.3,2.8,.6,0xffbe42,0xc9250e,.9,1.2,1.6,.4)
    vfx.emitSmoke(p.clone().add(new V(0,1.2,0)),new V(0,3.2,0),1.4,4.8,2.6,0x272320,0x111010,.62,.8,1.2,1.2)
   }
   if(tf.life<=0)treeFires.splice(i,1)
  }

  // Update AI Enemy Interceptor Fighters!
  for(let e of enemies){
   if(!e.alive)continue
   if(e.dying){
    // Dramatic flaming death spiral!
    e.dieT-=dt
    e.vel.y-=14*dt
    e.pos.addScaledVector(e.vel,dt)
    e.grp.position.copy(e.pos)
    e.grp.rotation.z+=dt*7.5;e.grp.rotation.x-=dt*1.2
    e.smokeT+=dt*48
    if(e.smokeT>=1){
     e.smokeT=0
     vfx.emitSmoke(e.pos,new V(0,.6,0),.9,3.2,1.8,0x252220,0x100f0e,.75,1.1,.8,.9)
     vfx.emitFire(e.pos,new V(0,.2,0),.7,1.4,.35,0xffb338,0xd92510,.9,1.5,.6,.2)
    }
    const gy=level(e.pos.x,e.pos.z)
    if(e.pos.y<=gy+.5||e.dieT<=0){
     e.alive=false;destroyedTargets++;combatGroup.remove(e.grp)
     const pt=new V(e.pos.x,Math.max(gy,e.pos.y),e.pos.z)
     vfx.spawnExplosion(pt,new V(0,1,0),1.45,true)
     if(e.pos.y<=gy+2)vfx.addDamageSite(pt,new V(0,1,0),true,e.name,1.1)
     playAudio?.('bigboom');addShake?.(.7)
     checkWaveComplete();onStateChange?.()
    }
    continue
   }

   // AI Pursuit & Aerobatic Patrol (or dive-attack on defended building in campaign missions!)
   const center=e.home||(new V(-45,42,25))
   let goal
   let aimTarget=st.pos,aimIsDefend=false
   if(isFlying&&e.attackDefend&&campaign.status==='active'&&campaign.defendPos){
    const dToDef=e.pos.distanceTo(campaign.defendPos)
    const dToP=e.pos.distanceTo(st.pos)
    if(dToP<36&&!st.crashed&&!st.onGround){
     goal=st.pos.clone().addScaledVector(st.vel,.35);aimTarget=st.pos
    }else if(dToDef<28){
     goal=campaign.defendPos.clone().add(new V(Math.cos(clockT*1.1+e.orbitBias)*78,34,Math.sin(clockT*.9+e.orbitBias)*78))
    }else{
     goal=campaign.defendPos.clone().add(new V(0,16,0));aimTarget=campaign.defendPos;aimIsDefend=true
    }
    goal.y=Math.max(level(goal.x,goal.z)+22,clamp(goal.y,24,74))
   }else if(isFlying&&aaEnabled&&!st.crashed&&!st.onGround){
    const dToP=e.pos.distanceTo(st.pos)
    goal=dToP<24?center.clone().add(new V(Math.cos(clockT+e.orbitBias)*85,15,Math.sin(clockT)*85)):st.pos.clone().addScaledVector(st.vel,.45)
    goal.y=Math.max(level(goal.x,goal.z)+24,clamp(goal.y,26,82))
   }else{
    const a=clockT*.42*e.orbitBias+(e.orbitBias>0?0:pi)
    goal=new V(center.x+Math.cos(a)*88,center.y+Math.sin(clockT*.7)*8,center.z+Math.sin(a)*88)
   }
   const desired=goal.sub(e.pos).normalize().multiplyScalar(23)
   const prevDir=e.vel.clone().normalize()
   e.vel.lerp(desired,clamp(dt*1.35,0,1)).setLength(23)
   e.pos.addScaledVector(e.vel,dt)
   const minAlt=level(e.pos.x,e.pos.z)+22
   if(e.pos.y<minAlt){e.pos.y=minAlt;e.vel.y=Math.max(0,e.vel.y)}
   e.grp.position.copy(e.pos)
   const dir=e.vel.clone().normalize()
   const turnCross=prevDir.clone().cross(dir)
   const bank=clamp(turnCross.y*28,-.95,.95)
   e.grp.lookAt(e.pos.clone().add(dir))
   e.grp.rotateY(pi)
   e.grp.rotateZ(bank)

   // Fire red tracers if lined up on player (or defended campus building)!
   if(isFlying&&!st.crashed&&(aimIsDefend||aaEnabled)&&!st.onGround){
    const toP=aimTarget.clone().sub(e.pos),dist=toP.length()
    if(dist<125&&dist>16&&toP.normalize().dot(dir)>.90){
     e.fireT-=dt
     if(e.fireT<=0){
      e.fireT=aimIsDefend?(2.1+Math.random()*.9):(1.35+Math.random()*1.1)
      const spread=new V((Math.random()-.5)*.08,(Math.random()-.5)*.08,(Math.random()-.5)*.08)
      const sDir=toP.add(spread).normalize()
      const m=new T.Mesh(new T.BoxGeometry(.08,.08,1.9),matEnemyShot)
      m.position.copy(e.pos);m.quaternion.setFromUnitVectors(new V(0,0,-1),sDir);scene.add(m)
      enemyShots.push({m,pos:e.pos.clone(),vel:sDir.multiplyScalar(92),life:1.7,vsDefend:aimIsDefend,dmg:3.8})
      playAudio?.('flak')
     }
    }
   }
  }

  // Update Enemy Fighter Tracers
  for(let i=enemyShots.length-1;i>=0;i--){
   const s=enemyShots[i];s.life-=dt;s.pos.addScaledVector(s.vel,dt);s.m.position.copy(s.pos)
   const hitDef=s.vsDefend&&campaign.defendPos&&s.pos.distanceTo(campaign.defendPos)<18
   const hitP=!hitDef&&isFlying&&!st.crashed&&s.pos.distanceTo(st.pos)<2.2
   if(hitDef||hitP||s.life<=0){
    if(hitDef){damageDefend(s.dmg||3.8);vfx.spawnPuff(s.pos,new V(0,1,0),.9,.3,0xff8238,2.2,.5)}
    else if(hitP){damagePlane?.(10,'Düşman avcı ateşi');addShake?.(.42)}
    scene.remove(s.m);enemyShots.splice(i,1)
   }
  }

  // Animate Targets, Fire AA Flak & Launch Homing SAM Missiles (Wave 2+!)
  for(let t of targets){
   if(!t.alive)continue
   if(t.empT>0){
    t.empT=Math.max(0,t.empT-dt)
    t.marker.material.opacity=.15+.2*Math.sin(clockT*28)
    if(Math.random()<dt*6)vfx.emitFire(t.grp.position.clone().add(new V(0,1.4,0)),new V((Math.random()-.5)*2,2,(Math.random()-.5)*2),.45,1.1,.45,0x7af2ff,0x1d88ff,.85,1.3,.6,.3)
    continue
   }
   t.marker.material.opacity=.48+.28*Math.sin(clockT*4.5+t.x)
   if(t.dish)t.dish.rotation.y+=dt*1.35
   if(t.kind==='aa'&&isFlying&&aaEnabled&&!st.crashed&&!st.onGround){
    const origin=t.grp.position.clone().add(new V(0,1.4,0))
    const dist=st.pos.distanceTo(origin)
    if(dist<185&&dist>14){
     const lead=st.pos.clone().addScaledVector(st.vel,clamp(dist/95,.15,1.3))
     if(flareDecoy>0)lead.add(new V((Math.random()-.5)*46,(Math.random()-.5)*24,(Math.random()-.5)*46))
     else lead.add(new V((Math.random()-.5)*12,(Math.random()-.5)*9,(Math.random()-.5)*12))
     const aim=lead.sub(origin).normalize()
     t.turret.rotation.y=Math.atan2(aim.x,aim.z)
     t.barrel.rotation.x=-Math.asin(clamp(aim.y,0,.92))
     t.fireT-=dt
     if(t.fireT<=0){
      t.fireT=2.1+Math.random()*1.85
      const m=new T.Mesh(new T.BoxGeometry(.09,.09,1.8),matFlak)
      m.position.copy(origin);m.quaternion.setFromUnitVectors(new V(0,0,-1),aim);scene.add(m)
      vfx.emitFire(origin,aim.clone().multiplyScalar(3),.6,.2,.18,0xffca66,0xff6214,.9,1.5,.4,.1)
      flakShells.push({m,pos:origin.clone(),vel:aim.multiplyScalar(86),life:clamp(dist/86+.12,.35,2.4)})
      playAudio?.('flak')
     }
     // Homing SAM Missile launch in Wave 2+ (max 1 active at a time so it's thrilling & fair!)
     if(wave>=2&&samMissiles.length<1){
      t.samT-=dt
      if(t.samT<=0){
       t.samT=11+Math.random()*6
       const mGrp=new T.Group()
       const b=new T.Mesh(new T.CylinderGeometry(.06,.06,.9,8),matTankRed);b.rotation.x=pi/2;mGrp.add(b)
       const gl=new T.Sprite(new T.SpriteMaterial({map:redGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
       gl.position.z=.5;gl.scale.set(1.1,1.1,1);mGrp.add(gl)
       mGrp.position.copy(origin);scene.add(mGrp)
       samMissiles.push({m:mGrp,pos:origin.clone(),vel:aim.clone().multiplyScalar(36),life:6.5,smokeT:0,decoy:null})
       playAudio?.('siren')
       onToast?.('SAM füzesi fırlatıldı · [V] fişek at',true,2.4)
      }
     }
    }
   }
  }

  // Update Homing SAM Missiles!
  let samIncoming=false
  for(let i=samMissiles.length-1;i>=0;i--){
   const sm=samMissiles[i];sm.life-=dt
   const tgt=sm.decoy&&sm.decoy.life>0?sm.decoy.pos:st.pos
   if(!sm.decoy)samIncoming=true
   const toT=tgt.clone().sub(sm.pos)
   const d=toT.length()
   sm.vel.lerp(toT.normalize().multiplyScalar(39),clamp(dt*3.4,0,1)).setLength(39)
   sm.pos.addScaledVector(sm.vel,dt);sm.m.position.copy(sm.pos)
   sm.m.quaternion.setFromUnitVectors(new V(0,0,-1),sm.vel.clone().normalize())
   sm.smokeT+=dt*55
   if(sm.smokeT>=1){sm.smokeT=0;vfx.emitSmoke(sm.pos,new V(0,.2,0),.42,1.9,1.2,0xffdfd6,0x77716e,.6,1.2,.4,.6)}
   const hitPlayer=!sm.decoy&&isFlying&&!st.crashed&&d<2.6
   const hitDecoy=sm.decoy&&d<3.2
   if(hitPlayer||hitDecoy||sm.life<=0||sm.pos.y<=level(sm.pos.x,sm.pos.z)+.2){
    vfx.spawnExplosion(sm.pos,new V(0,1,0),.95,false)
    playAudio?.('boom')
    if(hitPlayer){damagePlane?.(28,'SAM FÜZESİ İSABETİ!');addShake?.(.85)}
    scene.remove(sm.m);samMissiles.splice(i,1)
   }
  }
  if(samIncoming){samWarnT-=dt;if(samWarnT<=0){samWarnT=.55;playAudio?.('siren')}}else samWarnT=0

  // Update AA Flak Shells
  for(let i=flakShells.length-1;i>=0;i--){
   const fl=flakShells[i];fl.life-=dt
   fl.pos.addScaledVector(fl.vel,dt);fl.m.position.copy(fl.pos)
   const hitPlane=isFlying&&!st.crashed&&fl.pos.distanceTo(st.pos)<2.7
   if(hitPlane||fl.life<=0){
    vfx.emitSmoke(fl.pos,new V(0,.4,0),1.8,4.2,1.7,0x2a2725,0x141211,.72,1.1,.5,.8)
    vfx.emitFire(fl.pos,new V(0,.1,0),1.1,.4,.22,0xffa638,0xc92510,.95,1.6,.2,.1)
    if(hitPlane){damagePlane?.(12,'UÇAKSAVAR İSABETİ!');addShake?.(.48)}
    scene.remove(fl.m);flakShells.splice(i,1)
   }
  }

  // Update Black Holes ([9] Kara Delik Singularity — pulls cars, enemies, debris, then violet supernova!)
  for(let i=blackHoles.length-1;i>=0;i--){
   const bh=blackHoles[i];bh.life-=dt
   bh.disk.rotation.z+=dt*9;bh.disk.rotation.y+=dt*3.5
   const pulse=1+.18*Math.sin(clockT*18)
   bh.core.scale.setScalar(pulse);bh.halo.scale.setScalar(13+3*Math.sin(clockT*14))
   onPullCars?.(bh.pos,dt)
   for(let e of enemies){
    if(e.alive&&!e.dying&&e.pos.distanceTo(bh.pos)<58){
     const to=bh.pos.clone().sub(e.pos).normalize()
     e.vel.addScaledVector(to,dt*34)
     if(e.pos.distanceTo(bh.pos)<8)damageEnemy(e,dt*55)
    }
   }
   if(heliBoss&&heliBoss.alive&&heliBoss.pos.distanceTo(bh.pos)<58){
    const to=bh.pos.clone().sub(heliBoss.pos).normalize()
    heliBoss.pos.addScaledVector(to,dt*12)
    damageHeliBoss(dt*32)
   }
   bh.sparkT+=dt*24
   while(bh.sparkT>=1){
    bh.sparkT-=1
    const a=Math.random()*tau,r=10+Math.random()*16
    const sp=bh.pos.clone().add(new V(Math.cos(a)*r,(Math.random()-.5)*12,Math.sin(a)*r))
    const inward=bh.pos.clone().sub(sp).normalize().multiplyScalar(18)
    vfx.emitFire(sp,inward,.9,.2,.42,0xe898ff,0x481088,.9,1.2,.2,0)
   }
   if(bh.life<=0){
    scene.remove(bh.grp)
    vfx.spawnExplosion(bh.pos,bh.normal,2.25,true)
    vfx.addDamageSite(new V(bh.pos.x,level(bh.pos.x,bh.pos.z)+.1,bh.pos.z),new V(0,1,0),true,bh.name,1.7)
    splashTargets(bh.pos,22,125)
    damageZone(bh.name,70,bh.pos,bh.normal,true)
    onBlastCars?.(bh.pos,2.5)
    playAudio?.('bigboom');addShake?.(1.4)
    onToast?.('Kara delik süpernovası',true,2.0)
    blackHoles.splice(i,1)
   }
  }
  updateCampaign(dt,isFlying)

  // Update Orbital Ion Laser Beams ([0] İyon Lazeri)
  for(let i=ionBeams.length-1;i>=0;i--){
   const ib=ionBeams[i];ib.life-=dt
   const u=clamp(ib.life/ib.maxLife,0,1)
   ib.core.scale.set(u*1.2+.15,1,u*1.2+.15)
   ib.outer.scale.set(1.6-u*.5,1,1.6-u*.5)
   ib.outer.material.opacity=u*.5
   ib.core.material.opacity=u*.95
   ib.ring.scale.setScalar(1+(1-u)*2.8)
   ib.ring.material.opacity=u*.65
   ib.glow.scale.setScalar(18*u+4)
   ib.sparkT+=dt*14
   while(ib.sparkT>=1){ib.sparkT-=1;spawnLightning(ib.pos.clone().add(new V(0,4,0)),12)}
   if(ib.life<=0){scene.remove(ib.grp);ionBeams.splice(i,1)}
  }

  // Update Falling Building Collapse Slabs!
  for(let sl of fallingSlabs){
   if(sl.landed)continue
   sl.vel.y-=15*dt;sl.pos.addScaledVector(sl.vel,dt)
   sl.m.position.copy(sl.pos)
   sl.m.rotation.x+=sl.rotV.x*dt;sl.m.rotation.y+=sl.rotV.y*dt;sl.m.rotation.z+=sl.rotV.z*dt
   sl.dustT+=dt*16
   if(sl.dustT>=1){sl.dustT=0;vfx.emitSmoke(sl.pos,new V(0,1.2,0),1.4,4.2,1.6,0x8a847c,0x484440,.55,.8,.5,.8)}
   const gy=level(sl.pos.x,sl.pos.z)+.35
   if(sl.pos.y<=gy){
    sl.pos.y=gy;sl.m.position.y=gy;sl.landed=true
    vfx.emitSmoke(sl.pos,new V((Math.random()-.5)*4,2.5,(Math.random()-.5)*4),2.4,6.5,2.2,0x888078,0x403c38,.65,.9,.8,1.1)
   }
  }

  // Update Friendly AI Wingman (ODTÜ Kanat Adamı!)
  if(wingman){
   wingman.grp.visible=isFlying
   if(isFlying){
    let tgtPos=st.pos.clone().addScaledVector(st.right,12).addScaledVector(st.fwd,-5).add(new V(0,3.5,0))
    let combatTarget=null
    if(heliBoss&&heliBoss.alive)combatTarget={pos:heliBoss.pos,isBoss:true}
    else{
     const eAlive=enemies.find(e=>e.alive&&!e.dying)
     if(eAlive)combatTarget={pos:eAlive.pos,enemy:eAlive}
     else{
      const cAlive=convoy.find(c=>c.alive)
      if(cAlive)combatTarget={pos:cAlive.pos.clone().add(new V(0,1.5,0)),convoy:cAlive}
      else{
       const tAlive=targets.find(t=>t.alive)
       if(tAlive)combatTarget={pos:tAlive.grp.position.clone().add(new V(0,1.5,0)),target:tAlive}
      }
     }
    }
    if(combatTarget){
     const toT=combatTarget.pos.clone().sub(wingman.pos),dist=toT.length()
     if(dist<115){
      tgtPos=combatTarget.pos.clone().add(new V(Math.cos(clockT*1.2)*26,14,Math.sin(clockT*1.2)*26))
      wingman.fireT-=dt
      if(wingman.fireT<=0&&dist<95){
       wingman.fireT=.32
       const dir=toT.normalize()
       const m=new T.Mesh(new T.BoxGeometry(.07,.07,1.7),matTracer)
       m.position.copy(wingman.pos)
       m.quaternion.setFromUnitVectors(new V(0,0,-1),dir)
       scene.add(m)
       projectiles.push({kind:'cannon',m,pos:wingman.pos.clone(),prev:wingman.pos.clone(),vel:dir.multiplyScalar(135),life:1.5,age:0})
      }
     }
    }
    const wantV=tgtPos.sub(wingman.pos).normalize().multiplyScalar(27)
    wingman.vel.lerp(wantV,clamp(dt*2.4,0,1)).setLength(27)
    wingman.pos.addScaledVector(wingman.vel,dt)
    const minY=level(wingman.pos.x,wingman.pos.z)+16
    if(wingman.pos.y<minY)wingman.pos.y=minY
    wingman.grp.position.copy(wingman.pos)
    wingman.grp.quaternion.setFromUnitVectors(new V(0,0,-1),wingman.vel.clone().normalize())
    wingman.smokeT+=dt*18
    if(wingman.smokeT>=1){wingman.smokeT=0;vfx.emitSmoke(wingman.pos,new V(0,0,0),.3,1.2,.9,0xdcf8ff,0x90d8ff,.3,.9,.15,.3)}
   }
  }

  updateCCIP(st)
 }

 // Circular Military Radar Scope (includes Enemy Fighters, SAMs, AA, Repair Ring!)
 function drawRadar(q,size){
  const r=size/2,st=getPlaneState()
  q.clearRect(0,0,size,size)
  q.save();q.translate(r,r)
  q.beginPath();q.arc(0,0,r-1,0,tau);q.clip()
  q.fillStyle='rgba(10,20,16,0.88)';q.fillRect(-r,-r,size,size)
  q.strokeStyle='rgba(92,215,135,0.22)';q.lineWidth=1
  for(let rad of [r*.33,r*.66,r*.96]){q.beginPath();q.arc(0,0,rad,0,tau);q.stroke()}
  q.beginPath();q.moveTo(-r,0);q.lineTo(r,0);q.moveTo(0,-r);q.lineTo(0,r);q.stroke()

  const heading=Math.atan2(-st.fwd.x,-st.fwd.z)
  const scale=(r-6)/155
  function toRad(wx,wz){
   const dx=wx-st.pos.x,dz=wz-st.pos.z,c=Math.cos(-heading),s=Math.sin(-heading)
   return [(dx*c-dz*s)*scale,(dx*s+dz*c)*scale]
  }

  q.fillStyle='rgba(110,210,150,0.18)'
  for(let b of airBoxes){
   const [x1,z1,x2,z2]=b
   const p1=toRad(x1,z1),p2=toRad(x2,z1),p3=toRad(x2,z2),p4=toRad(x1,z2)
   q.beginPath();q.moveTo(p1[0],p1[1]);q.lineTo(p2[0],p2[1]);q.lineTo(p3[0],p3[1]);q.lineTo(p4[0],p4[1]);q.closePath();q.fill()
  }

  // Repair Ring (bright green +)
  if(repairGroup.visible){
   const [rx,ry]=toRad(repPos.x,repPos.z)
   if(rx*rx+ry*ry<(r-4)*(r-4)){
    q.strokeStyle='#42f58d';q.lineWidth=2
    q.beginPath();q.moveTo(rx-4,ry);q.lineTo(rx+4,ry);q.moveTo(rx,ry-4);q.lineTo(rx,ry+4);q.stroke()
   }
  }

  q.fillStyle='rgba(120,240,255,0.85)'
  for(let ic of iceSites){const [rx,ry]=toRad(ic.pos.x,ic.pos.z);if(rx*rx+ry*ry<(r-3)*(r-3)){q.beginPath();q.arc(rx,ry,2.6,0,tau);q.fill()}}
  q.fillStyle='rgba(255,120,35,0.85)'
  for(let fs of vfx.fireSites){const [rx,ry]=toRad(fs.pos.x,fs.pos.z);if(rx*rx+ry*ry<(r-3)*(r-3)){q.beginPath();q.arc(rx,ry,2.2,0,tau);q.fill()}}

  // Ground targets
  for(let t of targets){
   if(!t.alive)continue
   const [rx,ry]=toRad(t.x,t.z)
   if(rx*rx+ry*ry<(r-3)*(r-3)){
    q.fillStyle=t.empT>0?'#59e8ff':t.kind==='aa'?'#ff4438':'#ffcf48'
    q.beginPath();q.arc(rx,ry,t.kind==='aa'?3.4:2.8,0,tau);q.fill()
   }
  }

  // Moving Convoy Trucks (bright orange square) & Boss Helicopter (pulsing purple-red!)
  for(let c of convoy){
   if(!c.alive)continue
   const [rx,ry]=toRad(c.pos.x,c.pos.z)
   if(rx*rx+ry*ry<(r-3)*(r-3)){q.fillStyle='#ff9438';q.fillRect(rx-3,ry-3,6,6)}
  }
  if(heliBoss&&heliBoss.alive){
   const [rx,ry]=toRad(heliBoss.pos.x,heliBoss.pos.z)
   const m=Math.hypot(rx,ry),cl=m>r-6?(r-6)/m:1
   q.fillStyle='#ff2eff';q.beginPath();q.arc(rx*cl,ry*cl,5.2,0,tau);q.fill()
  }
  // Friendly AI Wingman (bright cyan chevron!)
  if(wingman){
   const [rx,ry]=toRad(wingman.pos.x,wingman.pos.z)
   const m=Math.hypot(rx,ry),cl=m>r-6?(r-6)/m:1
   const px=rx*cl,py=ry*cl
   q.fillStyle='#38f2ff'
   q.beginPath();q.moveTo(px,py-4.5);q.lineTo(px+4,py+3.5);q.lineTo(px-4,py+3.5);q.closePath();q.fill()
  }
  // Enemy Fighter Diamonds (pulsing crimson!)
  for(let e of enemies){
   if(!e.alive||e.dying)continue
   const [rx,ry]=toRad(e.pos.x,e.pos.z)
   const m=Math.hypot(rx,ry),cl=m>r-6?(r-6)/m:1
   const px=rx*cl,py=ry*cl
   q.fillStyle='#ff2e4c'
   q.beginPath();q.moveTo(px,py-4.5);q.lineTo(px+4.5,py);q.lineTo(px,py+4.5);q.lineTo(px-4.5,py);q.closePath();q.fill()
  }

  // Campaign Objective Blip on Radar
  const objPos=getObjectivePos()
  if(objPos&&campaign.id!=='free'&&campaign.status==='active'){
   const [rx,ry]=toRad(objPos.x,objPos.z)
   const m=Math.hypot(rx,ry),cl=m>r-6?(r-6)/m:1
   const px=rx*cl,py=ry*cl
   q.strokeStyle=campaign.defendPos?'#6cd494':'#f0b85a';q.lineWidth=2
   q.beginPath();q.arc(px,py,5.2+Math.sin(clockT*5)*1.2,0,tau);q.stroke()
  }

  // Incoming SAM Missiles (blinking white-red dot!)
  for(let sm of samMissiles){
   const [rx,ry]=toRad(sm.pos.x,sm.pos.z)
   if(rx*rx+ry*ry<(r-3)*(r-3)){q.fillStyle=Math.sin(clockT*28)>0?'#ffffff':'#ff2424';q.beginPath();q.arc(rx,ry,3.2,0,tau);q.fill()}
  }

  const sw=(clockT*2.2)%tau
  q.strokeStyle='rgba(115,245,160,0.55)';q.lineWidth=1.5
  q.beginPath();q.moveTo(0,0);q.lineTo(Math.cos(sw)*r,Math.sin(sw)*r);q.stroke()

  q.fillStyle='#e8fff0'
  q.beginPath();q.moveTo(0,-5.5);q.lineTo(4.2,4.5);q.lineTo(0,2.4);q.lineTo(-4.2,4.5);q.closePath();q.fill()
  q.restore()
 }

 function clearEntities(){
  for(let pr of projectiles)scene.remove(pr.m);projectiles.length=0
  for(let fl of flakShells)scene.remove(fl.m);flakShells.length=0
  for(let f of flares)scene.remove(f.sp);flares.length=0
  for(let bh of blackHoles)scene.remove(bh.grp);blackHoles.length=0
  for(let ib of ionBeams)scene.remove(ib.grp);ionBeams.length=0
  for(let sl of fallingSlabs)scene.remove(sl.m);fallingSlabs.length=0
  for(let t of targets)combatGroup.remove(t.grp);targets.length=0
  for(let e of enemies)combatGroup.remove(e.grp);enemies.length=0
  for(let c of convoy)combatGroup.remove(c.grp);convoy.length=0
  if(heliBoss){combatGroup.remove(heliBoss.grp);heliBoss=null}
  for(let b of beacons)scene.remove(b.grp);beacons.length=0
  for(let a of artShells)scene.remove(a.m);artShells.length=0
  for(let s of samMissiles)scene.remove(s.m);samMissiles.length=0
  for(let s of enemyShots)scene.remove(s.m);enemyShots.length=0
  for(let r of ruins)scene.remove(r);ruins.length=0
  for(let ic of iceSites)scene.remove(ic.grp);iceSites.length=0
  for(let d of drills)scene.remove(d.grp);drills.length=0
  for(let w of empWaves){scene.remove(w.dome,w.ring);w.dome.geometry.dispose();w.dome.material.dispose();w.ring.geometry.dispose();w.ring.material.dispose()}
  empWaves.length=0
  for(let lb of lightningBolts){scene.remove(lb.line);lb.line.geometry.dispose();lb.line.material.dispose()}
  lightningBolts.length=0
  empZones.length=0;zoneHP.clear();zoneHud.t=0;treeFires.length=0;pendingBlasts.length=0
  destroyedTargets=0;waveClearDelay=0;beaconGrp.visible=false
 }

 function startCampaign(id='free'){
  const def=CAMPAIGN_MISSIONS.find(m=>m.id===id)||CAMPAIGN_MISSIONS[0]
  clearEntities();onRestoreBuildings?.();refillAmmo()
  campaign.id=def.id;campaign.status='active';campaign.defendHp=100;campaign.defendMax=100
  campaign.defendPos=null;campaign.defendZone='';campaign.targetZone=''
  campaign.spawned=0;campaign.totalToSpawn=0;campaign.killed=0;campaign.timer=0;campaign.earnedReward=0
  shieldWarnT=0

  if(def.id==='free'){
   onMissionEnv?.({snow:false,evening:false})
   spawnWave(1,false)
   return
  }
  onMissionEnv?.({snow:def.id==='lib_winter',evening:def.id==='lib_winter'})
  wave=1

  if(def.id==='sadi'){
   const py=roofYOf('Fizik Bölümü P Binası',level(-42,-20)+9.2)
   campaign.defendPos=new V(-42,py,-20);campaign.defendZone='Fizik Bölümü P Binası'
   campaign.totalToSpawn=6;campaign.spawned=3
   for(let i=0;i<3;i++){
    const a=-2.4+i*.7
    spawnEnemyFighter(i,{
     name:'Sınav İHA #'+(i+1),attackDefend:true,hp:32,
     pos:new V(-42+Math.cos(a)*118,44+i*7,-20+Math.sin(a)*118),
     home:campaign.defendPos.clone().add(new V(0,30,0))
    })
   }
   totalTargets=6
   onToast?.("Sadi Hoca'yı Koru · P1 Amfi'ye 6 İHA yaklaşıyor",false,3.4)
  }else if(def.id==='math119'){
   const my=roofYOf('Matematik Bölümü',level(5,-114)+15.8)
   campaign.targetZone='Matematik Bölümü';zoneHP.set('Matematik Bölümü',100)
   const pts=[[-8,-87],[0,-119],[16,-151]]
   pts.forEach(([x,z],i)=>spawnTargetObj({kind:'shield',name:'ε-δ Kalkan Kulesi #'+(i+1),x,y:my,z,hp:42,pts:250}))
   spawnEnemyFighter(0,{name:'Matematik Devriyesi',hp:36,pos:new V(5,48,-178),home:new V(5,44,-114)})
   totalTargets=4
   onToast?.("MATH 119'un İntikamı · 3 kalkan kulesini indir ve binayı çökert",false,3.4)
  }else if(def.id==='lib_winter'){
   const ly=roofYOf('ODTÜ Kütüphane',level(77,-112)+13.6)
   campaign.defendPos=new V(77,ly,-112);campaign.defendZone='ODTÜ Kütüphane'
   const allePath=[[52,25],[52,-40],[52,-112],[52,-175]]
   for(let i=0;i<2;i++)spawnConvoyTruck(i,allePath,'Kuşatma Konvoyu #'+(i+1))
   for(let i=0;i<4;i++){
    const a=-2.2+i*.6
    spawnEnemyFighter(i,{
     name:'Kış İHA #'+(i+1),attackDefend:true,hp:36,
     pos:new V(77+Math.cos(a)*130,46+i*6,-112+Math.sin(a)*130),
     home:campaign.defendPos.clone().add(new V(0,32,0))
    })
   }
   totalTargets=6
   onToast?.("Kütüphane Nöbeti · Alle'den konvoy ve avcılar yaklaşıyor",false,3.4)
  }else if(def.id==='ring_escort'){
   campaign.timer=95
   const rPath=[[52,40],[52,-30],[52,-115],[15,-115],[15,40]]
   for(let i=0;i<3;i++)spawnConvoyTruck(i,rPath,'Barikat Konvoyu #'+(i+1))
   const barDefs=[
    {kind:'aa',name:'Üçlü Amfi Barikatı',x:14,y:roofYOf('Üçlü Amfi',level(14,-30)+12.2),z:-30,hp:34,pts:260},
    {kind:'aa',name:'Dekanlık Barikatı',x:16,y:roofYOf('Fen Edebiyat Fakültesi Dekanlığı',level(16,30)+12.2),z:30,hp:34,pts:260},
    {kind:'radar',name:'Alle Kuzey Radarı',x:52,y:level(52,-55),z:-55,hp:28,pts:200},
    {kind:'radar',name:'Alle Güney Radarı',x:52,y:level(52,18),z:18,hp:28,pts:200}
   ]
   barDefs.forEach(d=>spawnTargetObj(d))
   totalTargets=7
   onToast?.('08:40 Ring Eskortu · 95 saniyede tüm barikatları temizle',false,3.4)
  }else if(def.id==='mm_boss'){
   const mmy=roofYOf('Merkez Mühendislik Binası',level(60,266)+39)
   campaign.bossCenter=new V(60,mmy+18,266)
   spawnHeliBoss({name:'MM Taarruz Helikopteri',hp:220,pos:new V(60,mmy+20,266),center:campaign.bossCenter})
   spawnTargetObj({kind:'aa',name:'MM Batı Uçaksavar',x:40,y:mmy,z:258,hp:38,pts:280})
   spawnTargetObj({kind:'aa',name:'MM Doğu Uçaksavar',x:72,y:mmy,z:270,hp:38,pts:280})
   for(let i=0;i<2;i++){
    spawnEnemyFighter(i,{name:'MM Eskort #'+(i+1),hp:42,pos:new V(60+(i?55:-55),mmy+24,280),home:campaign.bossCenter})
   }
   totalTargets=5
   onToast?.('MM Kulesi: Final · Helikopter ve eskortları düşür',true,3.4)
  }
  onStateChange?.()
 }

 function getObjectivePos(){
  if(campaign.id==='free'||campaign.status!=='active')return null
  if(campaign.defendPos)return campaign.defendPos
  if(campaign.id==='math119'){
   const sh=targets.find(t=>t.alive&&t.kind==='shield')
   return sh?new V(sh.x,sh.y+6,sh.z):new V(5,roofYOf('Matematik Bölümü',18)+4,-114)
  }
  if(campaign.id==='mm_boss'){
   if(heliBoss&&heliBoss.alive)return heliBoss.pos
   const e=enemies.find(x=>x.alive&&!x.dying);if(e)return e.pos
   const t=targets.find(x=>x.alive);if(t)return new V(t.x,t.y+2,t.z)
  }
  if(campaign.id==='ring_escort'){
   const c=convoy.find(x=>x.alive);if(c)return c.pos.clone().add(new V(0,3,0))
   const t=targets.find(x=>x.alive);if(t)return new V(t.x,t.y+3,t.z)
  }
  return null
 }

 function updateCampaign(dt,isFlying){
  const op=getObjectivePos()
  beaconGrp.visible=!!(isFlying&&op&&campaign.status==='active'&&campaign.id!=='free')
  if(beaconGrp.visible){
   beaconGrp.position.set(op.x,Math.max(level(op.x,op.z)+.5,op.y-2),op.z)
   beaconRing.rotation.z=clockT*1.1
   const sc=1+Math.sin(clockT*3.2)*.08
   beaconRing.scale.setScalar(sc)
   const isDef=!!campaign.defendPos
   beaconBeamMat.color.setHex(isDef?0x5ca978:0xc8372d)
   beaconRingMat.color.setHex(isDef?0x8ae0a8:0xf0b85a)
  }
  if(!isFlying||campaign.id==='free'||campaign.status!=='active')return

  if(campaign.id==='sadi'){
   const activeAir=enemies.filter(e=>e.alive&&!e.dying).length
   if(activeAir<=1&&campaign.spawned<campaign.totalToSpawn){
    const add=Math.min(3,campaign.totalToSpawn-campaign.spawned)
    for(let i=0;i<add;i++){
     const idx=campaign.spawned++
     const a=-2.0+i*.75
     spawnEnemyFighter(idx,{
      name:'Sınav İHA #'+(idx+1),attackDefend:true,hp:36,
      pos:new V(-42+Math.cos(a)*132,48+i*7,-20+Math.sin(a)*132),
      home:campaign.defendPos.clone().add(new V(0,30,0))
     })
    }
    onToast?.('İkinci İHA dalgası P1 Amfi yönünden yaklaşıyor',true,2.8)
   }
   if(campaign.killed>=campaign.totalToSpawn)winCampaign()
  }else if(campaign.id==='lib_winter'){
   const remAir=enemies.filter(e=>e.alive&&!e.dying).length
   const remConv=convoy.filter(c=>c.alive).length
   if(remAir===0&&remConv===0)winCampaign()
  }else if(campaign.id==='ring_escort'){
   campaign.timer=Math.max(0,campaign.timer-dt)
   const rem=targets.filter(t=>t.alive).length+convoy.filter(c=>c.alive).length
   if(rem===0)winCampaign()
   else if(campaign.timer<=0)failCampaign('Süre doldu · 08:40 Ringi gecikti')
  }else if(campaign.id==='mm_boss'){
   const remBoss=heliBoss&&heliBoss.alive?1:0
   const remAir=enemies.filter(e=>e.alive&&!e.dying).length
   if(remBoss===0&&remAir===0)winCampaign()
  }
 }

 function getCampaignState(){
  const def=CAMPAIGN_MISSIONS.find(m=>m.id===campaign.id)||CAMPAIGN_MISSIONS[0]
  const op=getObjectivePos()
  let objective='',barLabel='',barPct=null,barTone='accent',targetLabel=''
  if(campaign.id==='sadi'){
   const rem=Math.max(0,campaign.totalToSpawn-campaign.killed)
   objective=rem+' İHA kaldı · P1 Amfi\'yi koru'
   barLabel='P1 Amfi';barPct=Math.round(campaign.defendHp);barTone='safe';targetLabel='P1 Amfi'
  }else if(campaign.id==='math119'){
   const sh=targets.filter(t=>t.alive&&t.kind==='shield').length
   const mhp=Math.round(zoneHP.has('Matematik Bölümü')?zoneHP.get('Matematik Bölümü'):100)
   objective=sh>0?('Çatıdaki '+sh+' kalkan kulesini indir'):'Matematik Bölümü\'nü çökert'
   barLabel='Matematik Binası';barPct=mhp;barTone='danger';targetLabel=sh>0?'Kalkan Kulesi':'Matematik Bölümü'
  }else if(campaign.id==='lib_winter'){
   const remAir=enemies.filter(e=>e.alive&&!e.dying).length,remConv=convoy.filter(c=>c.alive).length
   objective=remAir+' avcı · '+remConv+' konvoy kaldı'
   barLabel='Kütüphane';barPct=Math.round(campaign.defendHp);barTone='safe';targetLabel='Kütüphane'
  }else if(campaign.id==='ring_escort'){
   const rem=targets.filter(t=>t.alive).length+convoy.filter(c=>c.alive).length
   objective=rem+' barikat / konvoy kaldı · '+Math.ceil(campaign.timer)+' sn'
   barLabel='Kalan Süre';barPct=Math.round((campaign.timer/95)*100);barTone=campaign.timer<20?'danger':'accent';targetLabel='Barikat'
  }else if(campaign.id==='mm_boss'){
   const remAir=enemies.filter(e=>e.alive&&!e.dying).length
   const bhp=heliBoss&&heliBoss.alive?Math.round(heliBoss.hp/heliBoss.maxHp*100):0
   objective=(bhp>0?'Taarruz helikopterini düşür':'Helikopter düştü')+(remAir>0?(' · '+remAir+' eskort'):'')
   barLabel='MM Helikopteri';barPct=bhp;barTone='danger';targetLabel='MM Kulesi'
  }
  return {
   id:def.id,title:def.title,kind:def.kind,status:campaign.status,
   objective,barLabel,barPct,barTone,timer:campaign.timer,
   reward:def.reward,earnedReward:campaign.earnedReward,
   targetPos:op?[op.x,op.y,op.z]:null,targetLabel
  }
 }

 function resetAll(){
  score=0;combo=1;comboTimer=0;missionIdx=0;missionProg=0
  upgrades.rapidCannon=upgrades.multiLock=upgrades.nanoRepair=false
  startCampaign(campaign.id)
 }

 // Ground FPS Stinger & Laser Airstrike Hooks!
 function fireGroundStinger(origin,dir,locked){
  const q=new Q().setFromUnitVectors(new V(0,0,-1),dir)
  spawnHomingMissile(origin,dir,new V(),q,locked)
 }
 function callGroundStrike(pt){
  const grp=new T.Group();grp.position.copy(pt)
  const gl=new T.Sprite(new T.SpriteMaterial({map:redGlowTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  gl.position.y=.6;gl.scale.set(1.8,1.8,1);grp.add(gl);scene.add(grp)
  beacons.push({grp,pos:pt.clone(),normal:new V(0,1,0),name:'Lazer Hedefi',t:1.4,shells:5,nextShell:0,smokeT:0})
 }
 function getAirTargets(){
  const list=[]
  if(heliBoss&&heliBoss.alive)list.push({obj:heliBoss,pos:heliBoss.pos,name:heliBoss.name,isAir:true})
  for(let e of enemies)if(e.alive&&!e.dying)list.push({obj:e,pos:e.pos,name:e.name,isAir:true})
  for(let c of convoy)if(c.alive)list.push({obj:c,pos:c.pos.clone().add(new V(0,1.4,0)),name:c.name,isAir:false,isConvoy:true})
  for(let t of targets)if(t.alive)list.push({obj:t,pos:t.grp.position.clone().add(new V(0,1.4,0)),name:t.name,isAir:false})
  return list
 }

 return {
  fire,fireFlares,update,drawRadar,resetAll,refillAmmo,damageZone,splashTargets,toggleWingman,
  startCampaign,getCampaignId:()=>campaign.id,
  fireGroundStinger,callGroundStrike,getAirTargets,
  setWeapon:i=>{weaponIdx=clamp(i,0,WEAPONS.length-1);onStateChange?.()},
  nextWeapon:()=>{weaponIdx=(weaponIdx+1)%WEAPONS.length;onStateChange?.()},
  toggleAA:()=>{aaEnabled=!aaEnabled;onStateChange?.()},
  getState:()=>({
   weaponIdx,weapon:WEAPONS[weaponIdx],ammo:[...ammo],flaresLeft,wave,score,bestScore,
   combo:comboTimer>0?combo:1,
   destroyedTargets,totalTargets,aaEnabled,
   wingmanActive:!!wingman,
   upgrades:{...upgrades},
   mission:{...MISSION_DEFS[missionIdx%MISSION_DEFS.length],prog:missionProg},
   campaign:getCampaignState(),
   flareReady:flareCd<=0,flareDecoy:flareDecoy>0,
   samIncoming:samMissiles.some(s=>!s.decoy),
   lockedTarget,lockedTargets,
   enemies:enemies.filter(e=>e.alive&&!e.dying),
   heliBoss:heliBoss&&heliBoss.alive?{name:heliBoss.name,hp:Math.round(heliBoss.hp/heliBoss.maxHp*100)}:null,
   zoneHud:zoneHud.t>0?zoneHud:null
  })
 }
}
