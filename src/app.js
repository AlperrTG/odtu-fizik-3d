import {ground} from './elev.js'
function level(x,z){
 let a=Math.max(0,Math.min(479.99,(1255.1+x*.993+z*.12)/5)),b=Math.max(0,Math.min(479.99,(1130-x*.12+z*.993)/5)),k=Math.floor(b)*481+Math.floor(a)
 let u=a%1,v=b%1
 let y=((ground[k]*(1-u)+ground[k+1]*u)*(1-v)+(ground[k+481]*(1-u)+ground[k+482]*u)*v)*.01-7
 let d=Math.max(-77-x,x+24,-11-z,z-71,0)
 let f=Math.min(1,d/15)
 let pad=Math.max(0,Math.min(1,(x+25)/20))*1.85
 if(x>-25&&z<12&&z>-14)y=y+(pad-y)*Math.min(1,Math.min(12-z,z+14)/4)
 let g=Math.min(1,Math.max(0,Math.max(-66-x,x+26,-40-z,z+5))/10)
 y=y*g-(1-g)*1.35
 // Blend the forecourt into the measured fall across Fizik Çimleri.
 // Keep one grade under the Alle, lawn, monument and adjoining paving.
 if(x>40 && x<141 && z>-49 && z<53){
  const t=Math.min(1,(x-40)/17,(141-x)/27,(z+49)/15,(53-z)/13)
  y+=(1.85-.055*(x-40)+.034*z-y)*t*t*(3-2*t)
 }
 return y*f*f*(3-2*f)
}
let base=0
import * as T from '../vendor/three.js'
import plan from './plan.js'
import osmDetails from './osm_details.js'
import {createPlaneSim,CRAFTS,LIVERIES,SMOKE_PRESETS,MOD_COSTS,CAMPAIGN_MISSIONS} from './plane.js'
import {createWorldFX} from './world_fx.js'
import {createExtras} from './extras.js'
import {createPhysicsLab} from './sandbox.js'
import {createFizikInterior} from './interior.js'
import {createLivingCampus} from './living.js'
import {buildCampusEnvironment} from './campus.js'
import {createFoliageSystem} from './foliage.js'
const $=id=>document.getElementById(id),pi=Math.PI,tau=pi*2,V=T.Vector3,C=T.Color,scene=new T.Scene(),cam=new T.PerspectiveCamera(56,1,.055,1520),ren=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance'}),canvas=ren.domElement
document.body.prepend(canvas)
let seed=803,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)],clamp=T.MathUtils.clamp
// Bound the drawing buffer independently of the CSS viewport and Retina scale.
let qualIdx=1,adaptiveScale=1,frameEMA=0,samples=0,lastAdjust=0
try{const saved=localStorage.getItem('odtu_render_quality');if(['0','1','2'].includes(saved))qualIdx=Number(saved)}catch{}
function resizeGame(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
 const ratio=Math.min(devicePixelRatio,[1.65,1.2,1][qualIdx],Math.sqrt([3200000,1750000,990000][qualIdx]/(w*h)))*adaptiveScale
 ren.setDrawingBufferSize(w,h,ratio)
 canvas.style.width=w+'px';canvas.style.height=h+'px'
 cam.aspect=w/h;cam.updateProjectionMatrix()
}
onresize=()=>{resizeGame();drawPaused=true};resizeGame()
function tuneResolution(dt){
 if(dt<=0||document.hidden||inMenu)return
 dt=Math.min(dt,.1)
 frameEMA=frameEMA?frameEMA*.95+dt*.05:dt
 const now=performance.now()
 if(++samples<45||now-lastAdjust<3000)return
 const prev=adaptiveScale
 if(frameEMA>.028)adaptiveScale=Math.max(.72,adaptiveScale-.1)
 else if(frameEMA<.0178)adaptiveScale=Math.min(1,adaptiveScale+.05)
 if(prev!==adaptiveScale){resizeGame();lastAdjust=now;samples=0;frameEMA=0}
}
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.04
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.shadowMap.autoUpdate=false;ren.shadowMap.needsUpdate=true
const sun=new T.DirectionalLight(0xffe6bd,3.35),ambient=new T.HemisphereLight(0xa2c6f0,0x6a5a44,.70)
scene.add(sun,sun.target,ambient);sun.target.position.set(-28,0,18);sun.position.set(148,118,142);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-235,right:235,bottom:-235,top:235,near:1,far:620});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00018;sun.shadow.normalBias=.038
scene.fog=new T.FogExp2(0xc4d8ec,.00092)

// Procedural PMREM Sky Environment Map for Realistic PBR Reflections (Glass, Concrete, Metal, Aircraft)
const pmrem=new T.PMREMGenerator(ren)
let envDay=null,envEve=null
function buildEnv(isEve){
 const es=new T.Scene()
 const geo=new T.SphereGeometry(20,24,16)
 const mat=new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v;void main(){vec3 d=normalize(v);float h=clamp(d.y*.5+.5,0.,1.);vec3 low=${isEve?'vec3(.22,.16,.15)':'vec3(.32,.30,.24)'};vec3 hor=${isEve?'vec3(.88,.42,.24)':'vec3(.82,.88,.92)'};vec3 zen=${isEve?'vec3(.04,.09,.22)':'vec3(.16,.42,.78)'};vec3 c=mix(low,hor,smoothstep(.35,.52,h));c=mix(c,zen,smoothstep(.50,.95,h));gl_FragColor=vec4(c,1.);}`})
 es.add(new T.Mesh(geo,mat))
 const rt=pmrem.fromScene(es,0.03)
 geo.dispose();mat.dispose()
 return rt.texture
}
envDay=buildEnv(false);envEve=buildEnv(true);scene.environment=envDay

// Atmospheric Rayleigh/Mie Sky Dome with Drifting Volumetric Cumulus Clouds & Twilight Stars
const sky=new T.Mesh(new T.SphereGeometry(1360,48,28),new T.ShaderMaterial({
 uniforms:{night:{value:0},uTime:{value:0},uSun:{value:new V(.48,.58,.66).normalize()}},
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform float night,uTime;uniform vec3 uSun;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
 float fbm(vec2 p){float s=.046875,a=.5;for(int i=0;i<3;i++){s+=a*noise(p);p=p*2.04+vec2(13.7,7.3);a*=.5;}return s;}
 void main(){
  vec3 d=normalize(v);
  float h=clamp(d.y,0.,1.);
  float sunDot=max(0.,dot(d,normalize(uSun)));
  // Day Ankara sky (rich crisp Anatolian azure zenith + sunlit warm-blue horizon)
  vec3 dayCol=mix(vec3(.76,.85,.94),vec3(.07,.28,.72),pow(h,.50));
  dayCol+=vec3(1.,.86,.62)*pow(sunDot,9.)*.46+vec3(1.,.96,.85)*smoothstep(.996,.9995,sunDot)*1.8;
  // Evening golden-crimson twilight sky
  vec3 eveCol=mix(vec3(.74,.32,.21),vec3(.025,.055,.15),pow(h,.46));
  eveCol+=vec3(1.,.55,.24)*pow(sunDot,7.)*.65+vec3(1.,.88,.62)*smoothstep(.995,.9994,sunDot)*1.6;
  vec3 col=mix(dayCol,eveCol,night);
  // Procedural volumetric drifting cumulus clouds
  if(d.y>.018){
   vec2 uv=d.xz/(d.y+.14)*1.45+vec2(uTime*.011,-uTime*.006);
   float c1=fbm(uv);
   float c2=fbm(uv*2.15+vec2(4.2,uTime*.008));
   float dens=smoothstep(.44,.72,c1*.72+c2*.28)*smoothstep(.018,.15,d.y);
   float lit=clamp(.62+sunDot*.48+(c1-c2)*.38,0.,1.);
   vec3 cDay=mix(vec3(.74,.81,.89),vec3(1.,.99,.97),lit);
   vec3 cEve=mix(vec3(.22,.16,.24),vec3(1.,.56,.34),lit);
   col=mix(col,mix(cDay,cEve,night),dens*.86);
  }
  // Subtle twinkling twilight stars near zenith at evening
  if(night>.45&&d.y>.15){
   float st=step(.9965,hash(floor(d.xz/(d.y+.05)*190.)));
   col+=vec3(.9,.94,1.)*st*(night-.45)*1.1*smoothstep(.15,.55,d.y);
  }
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
}))
scene.add(sky)
function ctx(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
function tex(q,srgb=true){let t=new T.CanvasTexture(q.canvas);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
function surface(kind){
 let q=ctx(768),bq=ctx(768),fill=(c,x,y,w,h,g=q)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 fill(({brick:'#9c472e',cast:'#b6b0a2',path:'#8e887d',grass:'#4b642b',cap:'#6e6b63'})[kind],0,0,768,768)
 fill('#808080',0,0,768,768,bq)
 if(kind=='brick'){
  fill('#262626',0,0,768,768,bq)
  for(let j=0;j<32;j++)for(let i=-1;i<11;i++){
   let x=(i+(j%2)*.5)*76.8,y=j*24
   fill(pick(['#a44c32','#ae5133','#96432b','#a8523b','#8f412b','#b15838','#9a4630']),x,y,74.2,21.4)
   fill('#3c201370',x,y+19.5,74.5,2.2);fill('#f6d2be38',x,y,74,1.2)
   fill(pick(['#d8d8d8','#e4e4e4','#cccccc']),x+1,y+1,72.5,19.5,bq)
  }
 }
 if(kind=='cast'){
  for(let i=0;i<32;i++){
   fill(pick(['#ffffff10','#00000012','#ffffff1c','#00000008']),i*24,0,23,768)
   fill('#46423845',i*24,0,1.5,768)
   fill(pick(['#929292','#767676','#888888']),i*24+1,0,22,768,bq)
   fill('#404040',i*24,0,1.6,768,bq)
   for(let j=0;j<55;j++)fill(pick(['#231c1114','#fff1']),i*24+rand()*22,rand()*768,rand()*2.2,rand()*145)
  }
 }
 if(kind=='path'){
  // Authentic ODTÜ interlocking staggered concrete paving stones (kilit taşı / travertine slabs)
  fill('#5a554c',0,0,768,768);fill('#222222',0,0,768,768,bq)
  const rows=16,cols=8,rh=768/rows,cw=768/cols
  for(let r=0;r<rows;r++)for(let c=-1;c<=cols;c++){
   const x=c*cw+(r%2)*cw*.5,y=r*rh
   fill(pick(['#c8c2b4','#beb8aa','#d0cabd','#b5afa1','#c3bdb0','#cbc5b8']),x+1.5,y+1.5,cw-3,rh-3)
   fill(pick(['#c4c4c4','#d8d8d8','#b6b6b6','#cecece']),x+2,y+2,cw-4,rh-4,bq)
  }
 }
 if(kind=='cap'){
  // Textured gravel ballast roof membrane
  q.strokeStyle='#2c2a2666';q.lineWidth=3
  for(let y=0;y<768;y+=128){q.beginPath();q.moveTo(0,y);q.lineTo(768,y);q.stroke()}
  for(let i=0;i<18000;i++)fill(pick(['#4f4c4655','#9a968c44','#68655e55']),rand()*768,rand()*768,2+rand()*3,2+rand()*3)
 }
 if(kind=='cast'){
  let d=384
  for(let i=0;i<768;i+=d)for(let j=0;j<768;j+=d){
   fill(pick(['#ffffff12','#0000000f','#ffffff18']),i,j,d-2,d-2);fill('#20252468',i,j,d,2.2);fill('#20252468',i,j,2.2,d)
   fill('#2c2c2c',i,j,d,2.4,bq);fill('#2c2c2c',i,j,2.4,d,bq)
   for(let x of [45,339])for(let y of [48,336]){
    q.fillStyle='#4e493e';q.beginPath();q.arc(x+i,y+j,3.8,0,tau);q.fill()
    bq.fillStyle='#181818';bq.beginPath();bq.arc(x+i,y+j,4.2,0,tau);bq.fill()
   }
  }
 }
 if(kind=='grass'){
  for(let i=0;i<30;i++){
   let gx=rand()*768,gy=rand()*768,gr=55+rand()*120
   let gd=q.createRadialGradient(gx,gy,4,gx,gy,gr)
   gd.addColorStop(0,pick(['rgba(54,78,30,0.22)','rgba(132,140,62,0.18)','rgba(72,94,40,0.2)']));gd.addColorStop(1,'rgba(0,0,0,0)')
   q.fillStyle=gd;q.beginPath();q.arc(gx,gy,gr,0,tau);q.fill()
  }
  for(let i=0;i<42000;i++)fill(pick(['#20311448','#9eb03a52','#d8b55d46','#4c592452']),rand()*768,rand()*768,rand()*5.5,rand()*11)
 }
 let a=q.getImageData(0,0,768,768),ba=bq.getImageData(0,0,768,768)
 for(let i=0;i<a.data.length;i+=4){
  let r=(rand()-.5)*(kind=='grass'?46:30),br=(rand()-.5)*(kind=='grass'?44:24)
  for(let j=0;j<3;j++){a.data[i+j]+=r;ba.data[i+j]+=br}
 }
 q.putImageData(a,0,0);bq.putImageData(ba,0,0)
 return {map:tex(q,true),bumpMap:tex(bq,false)}
}
const mats={},sizes={cast:4,brick:2.5,path:3.2,grass:7,cap:3.5}
const bumps={cast:.048,brick:.054,path:.036,grass:.026,cap:.032}
const roughs={cast:.85,brick:.88,path:.86,grass:.96,cap:.92}
for(let k in sizes){
 const s=surface(k)
 mats[k]=new T.MeshStandardMaterial({map:s.map,bumpMap:s.bumpMap,bumpScale:bumps[k],roughness:roughs[k],metalness:.03,vertexColors:true})
}
mats.castSolid=new T.MeshStandardMaterial({map:mats.cast.map,bumpMap:mats.cast.bumpMap,bumpScale:.044,color:0xd8d2c6,roughness:.85,metalness:.03})
mats.paint=new T.MeshStandardMaterial({roughness:.66,metalness:.1,vertexColors:true})
mats.glow=new T.MeshBasicMaterial({vertexColors:true})
mats.glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.11,metalness:.42,envMapIntensity:1.55})
mats.glass.onBeforeCompile=s=>{
 s.vertexShader='varying vec3 w;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nw=position;')
 s.fragmentShader='varying vec3 w;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`vec3 vDir=normalize(cameraPosition-w);vec3 wN=normalize(inverseTransformDirection(normal,viewMatrix));float fres=pow(1.-clamp(dot(vDir,wN),0.,1.),3.);vec3 r=reflect(-vDir,wN);float h=smoothstep(-.12,.48,r.y+.03*sin(w.x*3.7)+.04*cos(w.z*3.1));outgoingLight=mix(outgoingLight,mix(vec3(.03,.06,.05),vec3(.42,.60,.78),h),.24+.34*fres);
 #include <opaque_fragment>`)
}
mats.pave=mats.path;sizes.pave=5;const groups={},unit=new T.BoxGeometry().toNonIndexed(),colliders=[],airBoxes=[],airPolys=[]
function box(x,y,z,w,h,d,k='paint',col=0xffffff,a=0){
 if(k=='path'&&(w>1.4||d>1.4)){
 let W=Math.ceil(w/1.4),D=Math.ceil(d/1.4),c=Math.cos(a),t=Math.sin(a)
 for(let i=0;i<W;i++)for(let j=0;j<D;j++){
 let X=w*((i+.5)/W-.5),Z=d*((j+.5)/D-.5)
 box(x+X*c+Z*t,y,z-X*t+Z*c,w/W,h,d/D,'pave',col,a)
 }return
}
 let b=groups[k]??={p:[],n:[],uv:[],c:[]},p=unit.attributes.position,n=unit.attributes.normal,F=Math.cos(a),S=Math.sin(a),clr=new C(col),scale=sizes[k]||1
 for(let i=0;i<p.count;i++){
 let u=p.getX(i)*w,v=p.getY(i)*h,t=p.getZ(i)*d,nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i),X=x+F*u+S*t,Y=y+v,Z=z-S*u+F*t
 b.p.push(X,Y+((k=="path"||k=="pave")?level(X,Z):base),Z);b.n.push(nx*F+nz*S,ny,-nx*S+nz*F);b.uv.push((nx?t+z:u+x)/scale,(ny?t+z:Y)/scale)
 let ao=ny<0?.72:ny>0?1:Y<.25?.6:1;b.c.push(clr.r*ao,clr.g*ao,clr.b*ao)
 }
}
function bake(parent=scene,ox=0,oz=0){for(let [k,b] of Object.entries(groups)){let g=new T.BufferGeometry();for(let [name,v,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(v,size));let o=new T.Mesh(g,mats[k]);o.castShadow=o.receiveShadow=true;if(ox||oz)o.position.set(-ox,0,-oz);parent.add(o);delete groups[k]}}
function obj(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=o.castShadow=true;scene.add(o);return o}
let iron=0x424843,frame=0x999b90,stone=0xe4dfd3
const mCurtainGlass=new T.MeshStandardMaterial({color:0x3f5d63,roughness:.12,metalness:.26,transparent:true,opacity:.30,envMapIntensity:1.35})
function local(x,z,a){let s=Math.sin(a),c=Math.cos(a);return (u,y,v,w,h,d,k,col)=>box(x+u*c+v*s,y,z-u*s+v*c,w,h,d,k,col,a)}
function facade(x,z,a,L,N,style='bay',base=0,opts={}){
 const {seeThrough=false,cutSpine=false}=opts
 let b=local(x,z,a),H=4*N,count=Math.round(L/2.45),step=L/count,fin=.49,sa=Math.sin(a),ca=Math.cos(a)
 if(style=='end'){
 b(0,H/2+base,-.02,L-.18,H,.24,'brick')
 for(let j of [-1,1])b(j*(L/2-.43),H/2+base,.18,.86,H,.7,'cast')
 for(let j=1;j<N;j++)b(0,base+4*j,.07,L,.22,.22,'cast')
 }else{
 for(let i=0;i<count;i++){
 let U=-L/2+(i+.5)*step
 let fx=x+U*ca,fz=z-U*sa
 if(cutSpine&&Math.abs(fx-(-50.45))<6.2)continue
 const atDoorFin=seeThrough&&Math.abs(fx-(-44.15))<.9&&Math.abs(fz)<2.6
 if(atDoorFin)b(U,6+(H-6)/2+base,.27,fin,H-6,.77,'cast',0xf4f0e6)
 else b(U,H/2+base,.27,fin,H,.77,'cast',pick([0xffffff,0xf4f0e6,0xe8e6df]))
 if(i==count-1)continue
 let u=U+step/2,w=step-fin+.025
 let wx=x+u*ca,wz=z-u*sa
 if(cutSpine&&Math.abs(wx-(-50.45))<6.2)continue
 for(let j=0;j<N;j++){
 let y=base+j*4
 if(seeThrough&&Math.abs(wx-(-44.15))<.9&&Math.abs(wz)<3.0&&j<=1)continue // Open Entrance Gallery -> Main Atrium doorway!
 b(u,y+.7,.04,w,1.4,.2,style=='red'?'brick':'cast',0xebe8e1)
 b(u,y+1.38,.18,w,.105,.35,'paint',0x707169)
 if(seeThrough){
  const gm=new T.Mesh(new T.BoxGeometry(w,2.42,.06),mCurtainGlass)
  gm.position.set(wx+.096*sa,y+2.63,wz+.096*ca);gm.rotation.y=a;scene.add(gm)
 }else{
  b(u,y+2.63,.096,w,2.42,.095,'glass',pick([0x38484b,0x304048,0x536369,0x293a42,0x617174]))
 }
 for(let k of [-1,0,1])b(u+k*(w/2-.035),y+2.63,.175,.057,2.48,.1,'paint',frame)
 for(let k of [1.47,3.07,3.84])b(u,y+k,.175,w,.06,.105,'paint',frame)
 if(!seeThrough&&rand()<.43)b(u,y+3.67,.15,w-.1,.32,.012,'paint',pick([0xbdb5a2,0x938e80,0xa8a596]))
 b(u,y+3.93,.09,w,.17,.32,'cast')
 }
 }
 }
 if(!cutSpine){
  b(0,base+H+.29,.24,L+.22,.61,.89,'cast')
  b(0,base+H+.62,.24,L+.32,.095,.99,'paint',0x686b67)
  b(0,base+.17,.24,L,.34,.49,'cast',0xb7b5ae)
 }
}
function wing(x,z,w,d,n,red=false,label='Fizik Bölümü',splitSpine=false){
 let h=n*4;airBoxes.push([x-w/2-.3,z-d/2-.3,x+w/2+.3,z+d/2+.3,h+.6,-10,label])
 if(splitSpine){
  // Keep central spine (x: -56.6..-44.2) completely hollow & walkable on all 5 floors!
  box(-66.125,h/2-.15,z,19.05,h+.3,d,'cast');colliders.push([-76.2,z-d/2-.4,-56.5,z+d/2+.4])
  box(-34.625,h/2-.15,z,19.15,h+.3,d,'cast');colliders.push([-44.3,z-d/2-.4,-24.5,z+d/2+.4])
 }else{
  colliders.push([x-w/2-.6,z-d/2-.6,x+w/2+.6,z+d/2+.6])
  box(x,h/2-.15,z,w,h+.3,d,'cast')
 }
 box(x,h+.1,z,w,.21,d,'cap')
 for(let side of [-1,1]){
 facade(x,z+side*d/2,side>0?0:pi,w,n,red?'red':'bay',0,{cutSpine:splitSpine})
 facade(x+side*w/2,z,side*pi/2,d,n,'end')
 }
 for(let i=-1;i<2;i++){
 let X=x+i*w*.3;box(X,h+.53,z-1,2.3,.85,1.56,'paint',0xb0afa2);box(X,h+.98,z-1,2.5,.1,1.75,'paint',iron)
 for(let j=0;j<6;j++)box(X,h+.29+j*.094,z-.2,1.8,.04,.06,'paint',iron)
 }
}
wing(-50.4,46.95,51.4,11.9,5,false,'Fizik Güney Kanadı',false)
wing(-50.35,18.5,50.6,12.6,5,true,'Fizik Kuzey Kanadı',true)
// Hollow 5-story walkable Central Spine (z: -6..40.5) + solid foundation skirt & far south core (z: 40.5..65)
box(-50.5,-1.1,29.2,12.7,2.2,71.7,'cast')
box(-50.5,10.0,52.8,12.7,20.0,24.5,'cast')
airBoxes.push([-56.9,-6.8,-44.1,65,20.6,-10,'Fizik Ana Gövde'])
for(let s of [-1,1]){
 let x=-50.5+s*6.35
 for(let [z,L] of [[32.8,16],[3,18], [58.9,11.9]])facade(x,z,s*pi/2,L,5,'red',0,{seeThrough:z<45})
}
box(-50.5,20.2,29,12.8,.49,71.7,'cap')
function tower(z,s){
 let b=local(-50.5,z,s==1?0:pi)
 b(0,11,1.8,11.3,22,3.8,'cast');b(0,22.15,1.8,11.6,.3,4.1,'cap')
 for(let i of [-1,1])b(3.94*i,11,3.88,3.6,22,.49,'cast')
 for(let j=0;j<5;j++){
 b(0,j*4+3.2,3.73,4.25,.63,.12,'glass',0x263541)
 b(0,j*4+2.85,3.8,4.3,.08,.2,'paint',iron)
 b(0,j*4+4,3.78,11.5,.18,.8,'cast')
 }
 b(0,1.39,3.8,2.6,2.8,.3,'glass',0x334347)
 for(let i of [-1,0,1])b(1.25*i,1.4,4,.07,2.8,.09,'paint',frame)
 b(0,3,4.5,4,.22,2,'cast')
}
tower(64.5,1);tower(-6.75,-1)
colliders.push([-56.4,64,-44.6,68.8],[-56.4,-10.8,-44.6,-6.4])
airBoxes.push([-56.4,64,-44.6,68.8,22.4,-10,'Güney Merdiven Kulesi'],[-56.4,-10.8,-44.6,-6.4,22.4,-10,'Kuzey Merdiven Kulesi'])
base=1.85;function plaque(){
 // Real ODTÜ Fizik Bölümü matte anthracite brushed aluminum sign with 3D metallic lettering & "1960" (ref0.jpg)
 let q=ctx(1024,690)
 let bg=q.createLinearGradient(0,0,1024,690);bg.addColorStop(0,'#2b3035');bg.addColorStop(.5,'#212529');bg.addColorStop(1,'#181b1e')
 q.fillStyle=bg;q.fillRect(0,0,1024,690)
 for(let y=0;y<690;y+=3){q.fillStyle=y%6?'rgba(255,255,255,0.015)':'rgba(0,0,0,0.025)';q.fillRect(0,y,1024,1.5)}
 // Glossy red-white ODTÜ emblem with metallic drop shadow
 q.save();q.shadowColor='rgba(0,0,0,0.55)';q.shadowBlur=18;q.shadowOffsetY=7
 q.beginPath();q.arc(512,162,102,0,tau);q.fillStyle='#ffffff';q.fill()
 q.beginPath();q.arc(512,162,92,0,tau);q.fillStyle='#c91e26';q.fill()
 q.beginPath();q.ellipse(512,162,38,91,0,0,tau);q.fillStyle='#ffffff';q.fill()
 q.beginPath();q.arc(512,162,92,0,tau);q.strokeStyle='#d4d8dc';q.lineWidth=6;q.stroke()
 q.restore()
 // Brushed silver 3D embossed lettering
 q.textAlign='center'
 q.save();q.shadowColor='rgba(0,0,0,0.75)';q.shadowBlur=10;q.shadowOffsetX=4;q.shadowOffsetY=6
 let fg=q.createLinearGradient(0,310,0,415);fg.addColorStop(0,'#ffffff');fg.addColorStop(.55,'#d4d8dc');fg.addColorStop(1,'#8c9298')
 q.fillStyle=fg;q.font='800 94px -apple-system,BlinkMacSystemFont,Arial';q.fillText('FİZİK BÖLÜMÜ',512,398,940)
 q.restore()
 // Thin metallic horizontal divider with "1960"
 q.strokeStyle='#b4babf';q.lineWidth=3
 q.beginPath();q.moveTo(155,478);q.lineTo(435,478);q.moveTo(589,478);q.lineTo(869,478);q.stroke()
 q.fillStyle='#dce0e4';q.font='600 42px -apple-system,Arial';q.fillText('1960',512,492)
 q.fillStyle='#e2e2d4';q.font='600 54px -apple-system,Arial';q.fillText('DEPARTMENT OF PHYSICS',512,586,910)
 // Thin 3D aluminum backing panel + face
 box(.16,1.95,-1.59,.07,1.42,2.10,'paint',0x1f2326)
 let o=obj(new T.PlaneGeometry(2.08,1.40),new T.MeshStandardMaterial({map:tex(q),roughness:.44,metalness:.32}),.198,3.8,-1.59);o.rotation.y=pi/2
}
plaque()
// Hollow Bizim Kantin (Fizik Kantini, exact OSM (-5.1, 6.0)) annex + Multi-Floor Walkable Interior!
box(-5.9,-1.05,6.3,8.6,2.0,6.7,'cast') // foundation below floor
box(-5.9,4.24,6.3,8.8,.50,6.9,'cast');box(-5.9,4.55,6.3,8.9,.1,7.0,'cap') // roof
box(-10.15,2.0,6.3,.18,4.0,6.7,'cast');box(-1.65,2.0,6.3,.18,4.0,6.7,'cast') // east/west outer walls
const fizikInterior=createFizikInterior({T,scene,mats,colliders,playAudio:s=>planeSim?.playAudio(s),onToast:(m,w,d)=>planeSim?.showToast(m,w,d),onEarnPoints:p=>planeSim?.earnPoints(p)})
airBoxes.push([-44,-3,.3,3,6.5,-10,'Ana Giriş Koridoru'],[-10.4,3,-1.35,9.9,6.3,-10,'Bizim Kantin (Fizik Kantini)'],[-.3,-3.2,17.4,3.2,6.4,5.7,'Ana Giriş Saçağı'],[11.1,-10.7,17.4,9.2,6.4,5.7,'Ana Giriş Saçağı'])
// Real Semi-Transparent Curtain-Wall Glazing along Entrance Wing (open doorways at j=9 south -> Kantin, j=8 north -> P1 Amfi bridge!)
for(let s of [-1,1]){
 let b=local(-22,s*2.95,s>0?0:pi)
 for(let j=0;j<11;j++){
 let u=-20+j*4
 const openDoor=(s>0&&j===9)||(s<0&&j===8)
 b(u+1.93,2,.26,.32,4,.47,'cast')
 if(openDoor)continue
 const gl=new T.Mesh(new T.BoxGeometry(3.85,2.75,.08),mCurtainGlass)
 gl.position.set(-22+(s>0?u:-u),base+2.42,s*2.95);scene.add(gl)
 b(u,2.4,.25,.06,2.8,.07,'paint',frame)
 b(u,3.1,.25,4,.07,.07,'paint',frame)
 b(u,.47,.22,4,.94,.27,'brick')
 }
}
box(-22,4.25,0,44,.52,6.8,'cast')
box(-22,4.56,0,44,.1,6.94,'cap')
// Real ODTÜ Fizik Entrance Door: dark anthracite frame, red-white chevron safety strip, frosted ODTÜ sidelight & lit lobby peek (ref0.jpg)
let door=local(0,0,pi/2),anthr=0x23272a
door(1.54,2,.063,2.9,4,.18,'brick')
// Recessed softly lit interior corridor peek behind glass doors
let lobQ=ctx(512,512)
let lgr=lobQ.createLinearGradient(0,0,0,512);lgr.addColorStop(0,'#464a46');lgr.addColorStop(.35,'#767b72');lgr.addColorStop(.68,'#60625b');lgr.addColorStop(1,'#3a3c38')
lobQ.fillStyle=lgr;lobQ.fillRect(0,0,512,512)
// Perspective bright corridor lights receding inward
lobQ.fillStyle='#f8f4e2';lobQ.fillRect(218,120,76,22);lobQ.fillRect(232,165,48,14);lobQ.fillRect(242,198,28,9)
lobQ.fillStyle='rgba(255,250,235,0.22)';lobQ.fillRect(190,115,132,330)
// Left sidelight frosted red ODTÜ emblem pattern
lobQ.fillStyle='rgba(215,220,218,0.34)';lobQ.fillRect(12,72,135,430)
for(let r=0;r<6;r++)for(let c=0;c<3;c++){
 lobQ.beginPath();lobQ.arc(38+c*40,120+r*62,11,0,tau);lobQ.fillStyle='rgba(175,38,34,0.42)';lobQ.fill()
 lobQ.beginPath();lobQ.ellipse(38+c*40,120+r*62,4,10,0,0,tau);lobQ.fillStyle='rgba(245,245,245,0.42)';lobQ.fill()
}
// Red-and-white chevron safety stripes on both sliding glass doors!
for(let [sx,ex,dir] of [[168,324,-1],[342,498,1]]){
 lobQ.fillStyle='#d12328';lobQ.fillRect(sx,318,ex-sx,28)
 lobQ.strokeStyle='#ffffff';lobQ.lineWidth=4
 for(let x=sx+8;x<ex-6;x+=16){
  lobQ.beginPath();lobQ.moveTo(x+dir*6,321);lobQ.lineTo(x,332);lobQ.lineTo(x+dir*6,343);lobQ.stroke()
 }
}
// Semi-transparent parted sliding glass doors so the lit ODTÜ Fizik lobby is visible & walkable!
let doorGlass=obj(new T.PlaneGeometry(1.15,3.82),new T.MeshStandardMaterial({map:tex(lobQ),roughness:.14,metalness:.28,transparent:true,opacity:.68,envMapIntensity:1.3}),.16,3.78,.58)
doorGlass.rotation.y=pi/2
let doorGlassR=obj(new T.PlaneGeometry(.75,3.82),new T.MeshStandardMaterial({color:0x4b6466,roughness:.12,metalness:.3,transparent:true,opacity:.48}),.16,3.78,2.45)
doorGlassR.rotation.y=pi/2
for(let i of [-2.81,-2.05,-1.05,-.05])door(i,1.95,.185,.075,3.9,.1,'paint',anthr)
for(let j of [.08,2.78,3.86])door(-1.42,j,.185,2.94,.08,.11,'paint',anthr)
// Yellow tactile warning strips on entrance landing (ref0.jpg)
box(.55,.078,-2.65,1.2,.015,.16,'paint',0xdcb538);box(.55,.078,2.65,1.2,.015,.16,'paint',0xdcb538)
for(let x of [0,5.9,11.8,16.8])for(let z of [-2.73,2.73]){
 box(x,2.02,z,.55,4.04,.58,'cast');colliders.push([x-.29,z-.29,x+.29,z+.29])
 // Rainwater downspout pipes on entrance columns (ref3.jpg)
 if(x===0||x===11.8)box(x-.31,2.02,z,.08,4.0,.08,'paint',0x7a7e7c)
}
box(8.5,4.21,0,17.65,.47,6.28,'cast');box(14.21,4.21,-.75,6.23,.48,19.83,'cast')
for(let x of [11.8,16.8])for(let z of [-9.83,8.25]){box(x,2.02,z,.55,4.04,.55,'cast');colliders.push([x-.29,z-.29,x+.29,z+.29])}
for(let x of [2.8,8.6,14.4])box(x,3.935,0,1.5,.08,.2,'glow',0xfff0bc)
box(8,.02,0,18,.11,6.1,'path');box(14.15,.028,-.9,6,.1,20,'path')
for(let z of [-3,3])for(let x of [2,7.9]){
 for(let k=0;k<3;k++)box(x+k*1.65,.54,z,.055,.97,.055,'paint',0xbec4c8)
 for(let k of [.46,1.02])box(x+1.65,k,z,3.37,.048,.065,'paint',0xcad0d4)
}
// Parked Bicycles & Rack beside Fizik entrance railing (ref3.jpg right side!)
for(let bx of [3.2,4.4,5.6]){
 let b=local(bx,3.65,0)
 b(0,.06,0,.95,.05,.45,'paint',0x757b7e)
 for(let s of [-.42,.42]){
  let wh=obj(new T.TorusGeometry(.32,.028,6,14),new T.MeshStandardMaterial({color:0x1f2326,roughness:.75}),bx+s,base+.34,3.65)
  wh.rotation.y=.18
 }
 b(0,.52,0,.78,.04,.04,'paint',pick([0xc9342c,0x2d5e8a,0x34423b]))
 b(.32,.72,0,.04,.42,.42,'paint',0xc8ced2)
}
// Iconic ODTÜ Concrete Circular Planter Ring near entrance (slide12_0.jpg) — solid non-vertex-colored concrete + thick rim!
let planter=obj(new T.CylinderGeometry(1.16,1.16,.72,20),mats.castSolid,8.2,base+.36,4.6)
let pRim=obj(new T.TorusGeometry(1.08,.09,8,22),mats.castSolid,8.2,base+.72,4.6);pRim.rotation.x=pi/2
obj(new T.CylinderGeometry(1.02,1.02,.08,16),new T.MeshStandardMaterial({color:0x3f3124,roughness:.96}),8.2,base+.69,4.6)
function bench(x,z,a=0){
 let b=local(x,z,a)
 for(let i=0;i<5;i++)b(0,.49,-.22+i*.12,2.28,.067,.1,'paint',0x9e5832)
 for(let i=0;i<3;i++)b(0,.69+i*.13,-.26,2.28,.11,.06,'paint',0xb07242)
 for(let s of [-1,1]){b(s*.91,.24,0,.09,.48,.52,'paint',iron);b(s*.91,.69,-.29,.055,.68,.05,'paint',iron)}
}
for(let x of [4.3,9.4])bench(x,-2.37)
base=0;for(let z of [26.8,39])bench(-36,z,z>30?pi:0)
for(let x of [-65,-32,-53,-71])bench(x,56)
// Brushed stainless-steel ODTÜ-logo trash bins (ref3.jpg & slide12_0.jpg)
base=1.85;for(let z of [2.3,-2.38]){
 box(.95,.54,z,.42,1.06,.42,'paint',0xc4c9cc);box(.95,1.06,z,.44,.08,.44,'paint',0x2a2e30)
 box(1.17,.82,z,.02,.18,.28,'paint',0x1b1e20);box(1.17,.36,z,.02,.12,.12,'paint',0xcc2428)
}
// Rooftop Elevator Penthouse & HVAC Machinery on Fizik Ana Gövde (ref7.jpg / aerial view)
base=0
box(-50.5,21.55,32.5,5.8,2.6,6.4,'cast');box(-50.5,22.92,32.5,6.0,.18,6.6,'cap')
for(let z of [29.4,35.6])box(-50.5,21.8,z,3.6,.55,.15,'paint',iron)
base=0;const footprints=[]
function inside(x,z,p){let ok=false;for(let i=1;i<p.length;i++){let [a,b]=p[i-1],[c,d]=p[i];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)ok=!ok}return ok}
const campusEnv=buildCampusEnvironment({
 T,scene,level,plan,osmDetails,mats,box,obj,local,setBase:v=>{base=v},bake,
 inside,footprints,airPolys,colliders,bench,rand,pick,
 onShadowDirty:()=>{ren.shadowMap.needsUpdate=true}
})
// Seamless 1440m SRTM Terrain with Anti-Tiling World-Space Multi-Scale Meadow/Steppe/Soil Shader!
let groundMesh=new T.PlaneGeometry(1440,1440,260,260);groundMesh.rotateX(-pi/2);groundMesh.translate(-25,0,20)
let pos=groundMesh.attributes.position,uv=groundMesh.attributes.uv
for(let i=0;i<pos.count;i++){let x=pos.getX(i),z=pos.getZ(i);pos.setY(i,level(x,z)-.042);uv.setXY(i,x/6.5,z/6.5)}
groundMesh.computeVertexNormals()
const uGroundSnow={value:0}
const noiseBytes=new Uint8Array(256*256)
let noiseSeed=37013
for(let i=0;i<noiseBytes.length;i++){noiseSeed=(Math.imul(noiseSeed,1664525)+1013904223)>>>0;noiseBytes[i]=noiseSeed>>>24}
const noiseMap=new T.DataTexture(noiseBytes,256,256,T.RedFormat)
noiseMap.minFilter=noiseMap.magFilter=T.LinearFilter
noiseMap.wrapS=noiseMap.wrapT=T.RepeatWrapping;noiseMap.needsUpdate=true
const groundMat=new T.MeshStandardMaterial({map:mats.grass.map,bumpMap:mats.grass.bumpMap,bumpScale:.032,roughness:.95,metalness:0})
groundMat.onBeforeCompile=s=>{
 s.uniforms.uGroundSnow=uGroundSnow
 s.uniforms.uMeadowNoise={value:noiseMap}
 s.vertexShader='varying vec3 vGWPos;varying vec3 vGWNorm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGWPos=(modelMatrix*vec4(transformed,1.)).xyz;\nvGWNorm=normalize(mat3(modelMatrix)*normal);')
 s.fragmentShader=`uniform float uGroundSnow;varying vec3 vGWPos;varying vec3 vGWNorm;
 uniform sampler2D uMeadowNoise;
 float gNoise(vec2 p){return texture2D(uMeadowNoise,(p+.5)/256.).r;}
 float gFbm(vec2 p){float v=.03125,a=.5;for(int i=0;i<3;i++){v+=a*gNoise(p);p=mat2(.8,.6,-.6,.8)*p*2.03;a*=.5;}return v;}
 \n`+s.fragmentShader.replace('#include <map_fragment>',`
  vec2 p=vGWPos.xz;
  // Blend two non-commensurate rotated grass texture scales -> ZERO visible tiling from any altitude!
  vec3 tA=texture2D(map,p/6.2).rgb;
  vec3 tB=texture2D(map,mat2(.78,.62,-.62,.78)*p/19.5).rgb;
  float detail=mix(dot(tA,vec3(.333)),dot(tB,vec3(.333)),.48);
  float m1=gFbm(p*.011);
  float m2=gFbm(p*.038+vec2(14.3,-9.7));
  float m3=gNoise(p*.16);
  // TRUE LINEAR-SPACE Ankara / ODTÜ palette (sRGB^2.2 — rich deep realistic turf, zero pastel mint!)
  vec3 cLush=vec3(.048,.112,.015);
  vec3 cSun=vec3(.095,.168,.024);
  vec3 cDry=vec3(.235,.198,.044);
  vec3 cMoss=vec3(.024,.058,.010);
  vec3 cSoil=vec3(.078,.050,.022);
  vec3 baseG=mix(cLush,cSun,smoothstep(.30,.70,m1));
  baseG=mix(baseG,cDry,smoothstep(.50,.84,m1*.62+m2*.58)*.72);
  baseG=mix(baseG,cMoss,smoothstep(.54,.86,1.-m2)*.48);
  // High-frequency blade/clover micro-variation + slope humus & pine-needle earth
  float micro=gNoise(p*1.65);
  float slope=1.-clamp(vGWNorm.y,0.,1.);
  baseG=mix(baseG,cSoil,smoothstep(.04,.22,slope)*.78+smoothstep(.64,.90,m3*m2)*.34);
  float farDist=smoothstep(270.,620.,length(p-vec2(-20.,20.)));
  baseG=mix(baseG,vec3(.055,.092,.024),farDist*.46);
  // Fizik Çimleri: mown turf in the surveyed outline, painted directly on
  // the terrain to avoid a second overlapping ground surface.
  if(p.x>58. && p.x<114. && p.y> -31. && p.y<37.){
   float west=max(63.1+.01*p.y,68.55+.49*(p.y-34.68));
   west+=4.6*(1.-smoothstep(-23.,-21.,p.y));
   float edge=min(min(p.x-west,110.6+.013*p.y-p.x),min(p.y+28.1+.011*(p.x-88.),34.43-.012*(p.x-88.)-p.y));
   float mow=sin((p.x-.014*p.y)*1.13);
   vec3 turf=mix(vec3(.062,.179,.022),vec3(.139,.252,.042),.22+.48*m3+.28*m2+.075*mow);
   float trail=6.74+(p.x-74.14)*(p.x<74.14?.3155:.5957);
   float wear=1.-smoothstep(.08,.6+.32*micro,abs(p.y-trail));
   turf=mix(turf,vec3(.226,.19,.064),wear*(.34+.35*m3));
   baseG=mix(baseG,turf,smoothstep(-.7,.63,edge+.28*(micro-.5)));
  }
  baseG*=(.56+detail*.78+micro*.26);
  // Smooth snow blanket in ODTÜ Kışı mode (linear!)
  if(uGroundSnow>.01){
   float sn=clamp(uGroundSnow*(.86+m2*.22-slope*.28),0.,1.);
   baseG=mix(baseG,vec3(.68,.76,.85),sn);
  }
  diffuseColor.rgb*=baseG;
 `)
}
const groundObj=obj(groundMesh,groundMat,0,0,0);groundObj.castShadow=false
for(let x of [-80,-21])box(x,.012,26,2.7,.10,88,'path',0xe2ddd2)
for(let z of [32,-4]){box(-69,.016,z,24,.10,2.45,'path',0xe0dbd0);box(-31.5,.016,z,25,.10,2.45,'path',0xe0dbd0)}
box(-50,.016,58,62,.10,2.45,'path',0xe0dbd0)
box(-51,.02,71,14,.11,5.3,'path',0xe4dfd4)
box(-45,.01,-42,43,.10,4.8,'path',0xe0dbd0)
box(-50,.012,78,2.75,.10,13,'path',0xe0dbd0)
bake()
const shadeList=[],treeSpots=[],matrix=new T.Object3D()
let pineMat=null
const foliage=createFoliageSystem({
 T,scene,level,isClear:campusEnv.isClear,isInForest:campusEnv.isInForest,isOpenLawn:campusEnv.isOpenLawn,
 hedges:osmDetails.hedges,osmTrees:campusEnv.osmTrees,allePlanters:campusEnv.allePlanters,
 treeSpots,onPineMat:m=>{pineMat=m}
})
function instances(geo,mat,items,shadow=true){
 let o=new T.InstancedMesh(geo,mat,items.length)
 items.forEach(([x,y,z,w,h,d,rx,ry,rz,col],i)=>{matrix.position.set(x,y,z);matrix.scale.set(w,h,d);matrix.rotation.set(rx,ry,rz,'YXZ');matrix.updateMatrix();o.setMatrixAt(i,matrix.matrix);o.setColorAt(i,new C(col))})
 o.castShadow=o.receiveShadow=shadow;scene.add(o)
}
let sh=ctx(128),gr=sh.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'#fff5');gr.addColorStop(1,'#fff0');sh.fillStyle=gr;sh.fillRect(0,0,128,128)
for(let [a,b,c,d] of colliders){if(a>=-57.5&&c<=1&&b>=-31&&d<=41.5)continue;shadeList.push([(a+c)/2,level((a+c)/2,(b+d)/2)+.074,(b+d)/2,c-a+11,d-b+11,1,-pi/2,0,0,0x1d160e])}
instances(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:tex(sh),transparent:true,depthWrite:false}),shadeList,false)
const places=[
 [[24,25,84],[-44,7,25]],
 [[5.8,3.58,1.35],[-4,3.59,.5]],
 [[-16,3.3,34],[-46,7.0,32]],
 [[-41.0,3.88,-12.9],[-41.0,1.55,-29.5]],
 [[-46.2,5.72,22.8],[-51.0,5.2,32.5]],
 [[49.5,5.2,18.0],[52.0,4.0,-105.0]],
 [[28.0,15.5,-96.0],[76.0,7.2,-128.0]],
 [[142,102,196],[-20,10,22]]
]
const nav=[...document.querySelectorAll('#views button')],target=new V(),sph=new T.Spherical(),keys={},caster=new T.Raycaster()
let walking=false,tour=false,flying=false,drag=null,yaw=0,pitch=0,phase=0,evening=false,clock=new T.Clock(),pinch=0
cam.rotation.order='YXZ'
const oldGuide=$('guide').innerHTML
const flyGuide='<strong>Uçuş ve görev kontrolleri</strong><br>Fareyi tıklamadan hareket ettir. Fareyi kendine çekince burun kalkar, ileri itince alçalır. Sağa ve sola hareket dönüşü yönetir. Küçük orta daireye dönünce kanatlar düzlenir. F2 ile fareyi aç veya kapat.<br>3 hava aracı, 10 mühimmat, 6 kampüs görevi, dost kanat adamı, çoklu füze kilidi ve dinamik hava koşulları.<br><br><b>WASD / Oklar veya Fare</b> · Yönlendirme (Sol tık: ateş, Sağ tık sürükle: kamera, Tekerlek: gaz)<br><b>1 · 20mm Top</b> (500+ skor: hızlı top) &nbsp; <b>2 · Güdümlü Füze</b> (2–4 hedefe kilit)<br><b>3 · Sismik</b> &nbsp; <b>4 · Misket</b> &nbsp; <b>5 · EMP</b> &nbsp; <b>6 · Kriyo (2×)</b> &nbsp; <b>7 · Varil</b> &nbsp; <b>8 · Topçu</b><br><b>9 · Kara Delik</b> &nbsp; <b>0 · İyon Lazeri</b><br><br><b>Y</b> · Kanat adamı &nbsp; <b>U</b> · Hangar ve görevler<br><b>L</b> · Optik (FLIR / NVG) &nbsp; <b>N</b> · Yağmur &nbsp; <b>I</b> · Kar<br><b>J</b> · Paraşütle atla &nbsp; <b>O</b> · Fotoğraf modu &nbsp; <b>K</b> · Sinema'
const camLabels=['Takip','3D Kokpit','Pilot']
const optLabels=['Optik','FLIR','NVG']
const craftLabels=['Avcı','Bombardıman','Helikopter']
const attCtx=$('att').getContext('2d'),radCtx=$('radar').getContext('2d')
const wBtns=[...document.querySelectorAll('#wbar [data-w]')]
const wAmos=wBtns.map(b=>b.querySelector('.amo'))
const gBtns=[...document.querySelectorAll('#gbar [data-g]')]
const mLocks=[$('lock2'),$('lock3'),$('lock4')]
function drawAttitude(pitchAngle,rollAngle){
 const q=attCtx,r=42
 q.clearRect(0,0,84,84)
 q.save();q.translate(r,r)
 q.beginPath();q.arc(0,0,r-1,0,tau);q.clip()
 q.rotate(-rollAngle)
 q.translate(0,clamp(pitchAngle*34,-34,34))
 q.fillStyle='#3b7fa4';q.fillRect(-70,-90,140,90)
 q.fillStyle='#8c5c3e';q.fillRect(-70,0,140,90)
 q.strokeStyle='#ffffffd0';q.lineWidth=1.6
 q.beginPath();q.moveTo(-60,0);q.lineTo(60,0);q.stroke()
 for(let y of [-18,-9,9,18]){q.beginPath();q.moveTo(-10,y);q.lineTo(10,y);q.stroke()}
 q.restore()
 q.strokeStyle='#ffd466';q.lineWidth=2.6;q.lineCap='round'
 q.beginPath();q.moveTo(r-19,r);q.lineTo(r-6,r);q.moveTo(r+6,r);q.lineTo(r+19,r);q.stroke()
 q.fillStyle='#ffd466';q.beginPath();q.arc(r,r,2.4,0,tau);q.fill()
}
let planeSim,worldFX,extras,physLab,living,inMenu=true
function walkFloor(x,z,curY=1.85){
 const fy=fizikInterior.getFloorY(x,z,curY)
 return fy!==null?fy:level(x,z)
}
function applyLight(){
 const ws=worldFX?.getState()
 const rain=!!ws?.rainOn,snow=!!ws?.snowOn
 $('light').classList.toggle('on',evening)
 $('light').title=evening?'Gündüze geç':'Akşama geç'
 $('rain').classList.toggle('on',rain)
 $('snow').classList.toggle('on',snow)
 sun.position.set(...(evening?[-210,56,125]:[148,118,142]))
 sky.material.uniforms.uSun.value.copy(sun.position).normalize()
 sun.color.set(snow?0xdcecff:rain?0x96acc0:evening?0xff9448:flying?0xffdfb8:0xffe6bd)
 sun.intensity=(evening?2.35:flying?2.95:3.35)*(rain?.48:snow?.78:1)
 ambient.intensity=(evening?.52:flying?.66:.70)*(rain?.85:snow?1.25:1)
 ambient.color.set(snow?0xdbeeff:rain?0x708698:evening?0x7ea4e0:flying?0xb6cae0:0xa2c6f0)
 ambient.groundColor.set(snow?0xb8c8d8:evening?0x3e2a22:0x6a5a44)
 sky.material.uniforms.night.value=evening?1:rain?.52:snow?.14:flying?.18:0
 scene.environment=evening?envEve:envDay
 ren.toneMappingExposure=evening?1.12:rain?.95:snow?1.02:1.04
 scene.fog.color.set(snow?0xdce7f2:rain?0x5f6d78:evening?0xb4847a:flying?0xc4d0dc:0xc4d8ec)
 scene.fog.density=rain?.0052:snow?.0042:flying?.0014:.00092
 mats.glass.emissive.set(evening?0xa8642c:0)
 mats.glass.emissiveIntensity=evening?.95:0
 uGroundSnow.value=snow?1:0
 campusEnv?.setWeather(rain,snow)
 ren.shadowMap.needsUpdate=true
 planeSim?.setEvening(evening)
}
function sync(){
 const ws=worldFX?.getState(),es=extras?.getState()
 const opt=ws?ws.optics:0
 document.body.classList.toggle('inmenu',inMenu)
 document.body.classList.toggle('flir',opt===1)
 document.body.classList.toggle('nvg',opt===2)
 document.body.classList.toggle('walking',walking&&!flying)
 document.body.classList.toggle('driving',!!es?.driving&&!flying)
 $('walk').textContent=es?.driving?'Cipten in':walking?'Serbest kamera':'Yürüyüş';$('walk').classList.toggle('on',walking)
 $('mobile').classList.toggle('active',walking&&!flying&&!es?.driving)
 $('orbit').textContent=tour?'Durdur':'Otomatik tur';$('orbit').classList.toggle('on',tour)
 $('fly').textContent=flying?'Uçuştan çık':'Uçuşa geç';$('fly').classList.toggle('on',flying)
 document.body.classList.toggle('flying',flying)
 if($('guide').dataset.mode!==String(flying)){$('guide').innerHTML=flying?flyGuide:oldGuide;$('guide').dataset.mode=String(flying)}
 if(es){
  gBtns.forEach((b,i)=>b.classList.toggle('on',i===es.groundTool))
  $('gdrive').innerHTML=es.driving?'<kbd>E</kbd> Cipten in':'<kbd>E</kbd> Cipe bin'
  $('gdrive').classList.toggle('on',es.driving)
 }
 if(flying&&planeSim){
  const t=planeSim.getTelemetry()
  document.body.classList.toggle('fpv',t.camMode===1&&!t.crashed&&!t.cineActive&&!t.ejected)
  document.body.classList.toggle('cinema',t.cineActive)
  document.body.classList.toggle('frozen',t.frozen)
  if(!planeSim.canSteer())hideYoke()
  $('fcraft').textContent=craftLabels[t.craftIdx]
  $('fmouse').classList.toggle('on',t.mouseSteer)
  $('fmouse').textContent=t.mouseSteer?'Fare açık':'Fare kapalı'
  $('fmouse').setAttribute('aria-pressed',String(t.mouseSteer))
  $('fcam').textContent=camLabels[t.camMode]
  $('fwing').classList.toggle('on',t.wingmanActive)
  $('fopt').textContent=optLabels[opt];$('fopt').classList.toggle('on',opt>0)
  $('fpack').classList.toggle('on',!!ws?.courseOn)
  $('ffreeze').classList.toggle('on',t.frozen)
  $('fcine').classList.toggle('on',t.cinemaEnabled)
  $('faa').classList.toggle('on',t.aaEnabled)
  $('faa').textContent=t.aaEnabled?'AA: Açık':'AA: Kapalı'
  $('fsmoke').classList.toggle('on',t.smokeOn)
  $('fsound').classList.toggle('on',t.soundOn)
  $('fpause').textContent=t.paused?'Devam':'Duraklat'
  $('fpause').classList.toggle('on',t.paused)
  wBtns.forEach((b,i)=>b.classList.toggle('on',i===t.weaponIdx))
  $('tip').textContent=t.frozen?'Fotoğraf modu · Sürükle/WASD ile gez · [O] Devam · [H] Arayüz':t.ejected?'Paraşüt · WASD ile yönlendir · İnişte yürüyüşe geçer':t.crashed?'[R] Yeni uçak · [T] Kampüsü onar · Sürükleyip incele':t.craftIdx===2?'Helikopter · Fare veya WASD ile yönlendir · Shift yüksel, F alçal · [U] Hangar':t.mouseSteer?'Fare ↓ burun kalkar · Fare ↑ burun iner · Sağ sürükle kamera · F2 kapat':'WASD ile yönlendir · Fareyi açmak için F2'
 }else{
  document.body.classList.remove('fpv','cinema','frozen')
  $('myoke').style.display='none'
  $('tip').textContent=es?.driving?'ODTÜ 4×4 · WASD sür · Boşluk drift · [E] İn':walking?(es?.groundTool===1?'Stinger · Hedefe bakıp Boşluk/Tık ile ateşle · [E] Cip':es?.groundTool===2?'Lazer · Noktaya nişan alıp hava saldırısı çağır · [E] Cip':'WASD ile yürü · [2] Stinger · [3] Lazer · [E] Cip'):'Sürükle ve döndür · Çift tıkla · [4] P1 Amfi · [5] E. İnönü · [6] Alle · [7] Kütüphane · [8] Kampüs'
 }
}
function leaveVehicle(){
 if(extras?.getState().driving)extras.toggleDrive(true,cam.position)
}
function setOrbit(t){leaveVehicle();target.copy(t);sph.setFromVector3(cam.position.clone().sub(target));walking=false;tour=false;sync()}
function view(i){
 if(flying){flying=false;planeSim.setActive(false);applyLight()}
 let [p,t]=places[i];cam.position.set(...p);if(innerWidth<650&&i!=1)cam.position.lerp(new V(...t),-.38)
 setOrbit(new V(...t));cam.lookAt(target);nav.forEach((b,j)=>b.classList.toggle('on',j==i))
 floorBtns?.forEach(b=>b.classList.remove('on'))
}
nav.forEach((b,i)=>b.onclick=()=>view(i))
function blocked(x,z){
 if(x>320||x<-340||z>340||z<-320)return true
 if(colliders.some(([a,b,c,d])=>x>a-.21&&x<c+.21&&z>b-.21&&z<d+.21))return true
 const inP1=(x>-49.6&&x<-32.4&&z>-29.6&&z<-11.8)||(x>-35.6&&x<-32.4&&z>=-12.2&&z<=-2.9)
 if(inP1)return false
 return footprints.some(p=>inside(x,z,p))
}
planeSim=createPlaneSim({T,scene,cam,keys,level,airBoxes,airPolys,inside,treeSpots,onStateChange:()=>{sync();if(inMenu)syncMenu()},onBlastCars:(pt,sc)=>worldFX?.blastCars(pt,sc),onPullCars:(c,dt)=>worldFX?.pullCars(c,dt),onBlastTopples:(pt,sc)=>extras?.blastTopples(pt,sc),getPhysics:()=>physLab?.phys,onCollapseBuilding:name=>campusEnv.collapseBuilding(name),onRestoreBuildings:()=>campusEnv.restoreBuildings(),onMissionEnv:({snow,evening:ev})=>{const ws=worldFX?.getState();if(ws&&!!ws.snowOn!==!!snow)worldFX.toggleSnow(true);if(typeof ev==='boolean')evening=ev;applyLight()},onLandWalk:(p,y)=>{
 flying=false;planeSim.setActive(false);applyLight()
 walking=true;tour=false;nav.forEach(b=>b.classList.remove('on'))
 cam.position.set(p.x,walkFloor(p.x,p.z)+1.69,p.z);yaw=y;pitch=0;sync()
},onImpact:(info)=>{
 if(info?.shock){
  const sf=$('shockfx');sf.classList.remove('pulse');sf.style.opacity=String(Math.min(.9,info.shock*.85));sf.style.transform='scale(.42)'
  requestAnimationFrame(()=>requestAnimationFrame(()=>{sf.classList.add('pulse');sf.style.opacity='';sf.style.transform=''}))
  ren.toneMappingExposure=(evening?1.16:1.08)+info.shock*.45
  setTimeout(()=>{ren.toneMappingExposure=evening?1.16:1.08},160)
  return
 }
 const bf=$('bflash'),cls=info?.graze?'graze':'hit'
 bf.classList.add(cls);requestAnimationFrame(()=>requestAnimationFrame(()=>bf.classList.remove(cls)))
}})
worldFX=createWorldFX({T,scene,cam,level,mats,groundMat,pineMat,sky,vfx:planeSim.vfx,playAudio:planeSim.playAudio,onToast:(m,w,d)=>planeSim.showToast(m,w,d)})
physLab=createPhysicsLab({T,scene,level,vfx:planeSim.vfx,playAudio:planeSim.playAudio,onToast:(m,w,d)=>planeSim.showToast(m,w,d)})
extras=createExtras({T,scene,cam,level,blocked,vfx:planeSim.vfx,playAudio:planeSim.playAudio,onToast:(m,w,d)=>planeSim.showToast(m,w,d),onCallStrike:pt=>planeSim.callGroundStrike(pt),onFireStinger:(o,d,lk)=>planeSim.fireGroundStinger(o,d,lk),getAirTargets:()=>planeSim.getAirTargets(),getPhysics:()=>physLab.phys})
living=createLivingCampus({T,scene,level})
const floorBtns=[...document.querySelectorAll('#floorbar [data-fl]')]
let walkY=1.85
function jumpFloor(key){leaveVehicle();
 const fv=fizikInterior.FLOOR_VIEWS[key];if(!fv)return
 if(flying){flying=false;planeSim.setActive(false);applyLight()}
 cam.position.set(...fv.pos);walkY=fv.floorY
 if(walking){
  const dir=new V(...fv.target).sub(cam.position).normalize()
  yaw=Math.atan2(-dir.x,-dir.z);pitch=Math.asin(clamp(dir.y,-.85,.85))
 }else{
  setOrbit(new V(...fv.target));cam.lookAt(target)
 }
 nav.forEach(b=>b.classList.remove('on'))
 floorBtns.forEach(b=>b.classList.toggle('on',b.dataset.fl===key))
}
floorBtns.forEach(b=>b.onclick=()=>jumpFloor(b.dataset.fl))
$('labSlide').onclick=()=>fizikInterior.nextSlide()
$('labMirror').onclick=()=>fizikInterior.rotateMirror()
$('labVDG').onclick=()=>fizikInterior.triggerVDG()
const qualLabels=['Ultra','Dengeli','Hızlı']
function applyQuality(){
 $('qualbtn').textContent=qualLabels[qualIdx]
 $('qualbtn').title='Grafik kalitesi · '+qualLabels[qualIdx]
 foliage.setQuality(qualIdx)
 const size=[4096,2048,1024][qualIdx]
 if(sun.shadow.mapSize.x!==size){
  sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(size,size)
 }
 ren.shadowMap.needsUpdate=true
 adaptiveScale=1;frameEMA=0;samples=0;resizeGame()
}
applyQuality()
$('qualbtn').onclick=()=>{
 qualIdx=(qualIdx+1)%3
 try{localStorage.setItem('odtu_render_quality',String(qualIdx))}catch{}
 applyQuality()
 planeSim.showToast('Grafik detayı: '+qualLabels[qualIdx],false,1.5)
}

// --- LAUNCH / 3D HANGAR (MISSIONS + AIRCRAFT PROGRESSION) ---
const mlist=$('mlist'),mlivs=$('mlivs'),msmks=$('msmks')
let hangarTab='missions'
document.querySelectorAll('.mtabs [data-mtab]').forEach(b=>b.onclick=()=>{
 hangarTab=b.dataset.mtab
 document.querySelectorAll('.mtabs [data-mtab]').forEach(x=>x.classList.toggle('on',x.dataset.mtab===hangarTab))
 $('pane-missions').classList.toggle('on',hangarTab==='missions')
 $('pane-craft').classList.toggle('on',hangarTab==='craft')
})
CAMPAIGN_MISSIONS.forEach(m=>{
 const b=document.createElement('button');b.className='mitem';b.dataset.mid=m.id
 b.onclick=()=>planeSim.selectMission(m.id)
 mlist.appendChild(b)
})
LIVERIES.forEach((lv,i)=>{
 const b=document.createElement('button');b.className='mchip'+(i===0?' on':'');b.dataset.ml=i
 b.onclick=()=>planeSim.setLivery(i);mlivs.appendChild(b)
})
SMOKE_PRESETS.forEach((sp,i)=>{
 const b=document.createElement('button');b.className='sdot'+(i===0?' on':'');b.dataset.ms=i
 b.style.background=sp.hex;b.onclick=()=>planeSim.setSmokeColor(i);msmks.appendChild(b)
})
document.querySelectorAll('#mcrafts [data-mc]').forEach(b=>b.onclick=()=>planeSim.setCraft(+b.dataset.mc))
document.querySelectorAll('#mmods [data-mm]').forEach(b=>b.onclick=()=>{
 const k=b.dataset.mm,cur=planeSim.getTelemetry().mods[k]
 planeSim.setMod(k,!cur)
})
const CRAFT_UI=['Avcı','Bombardıman','Helikopter']
const MOD_UI={engine:'Süper Turbo',armor:'Titanyum Zırh',weapons:'Çift Namlu',wings:'Akrobasi Kanat'}
function syncMenu(){
 if(!planeSim)return
 const t=planeSim.getTelemetry(),c=CRAFTS[t.craftIdx],m=t.mods,u=t.unlocked
 $('mwallet').textContent=t.wallet+' PUAN'
 const sm=$('mshopmsg')
 if(t.shopMsg){sm.style.display='block';sm.textContent=t.shopMsg;sm.classList.toggle('ok',!t.shopErr)}
 else sm.style.display='none'
 const ownedM=u.missions||['free','sadi','math119'],doneM=u.completed||[]
 document.querySelectorAll('#mlist [data-mid]').forEach(b=>{
  const md=CAMPAIGN_MISSIONS.find(x=>x.id===b.dataset.mid)
  const own=ownedM.includes(md.id),done=doneM.includes(md.id),sel=t.selectedMission===md.id
  b.classList.toggle('sel',sel);b.classList.toggle('locked',!own)
  const right=own?(done?'<span class="done">Tamamlandı</span>':(md.reward?'<span class="rew">+'+md.reward+' puan</span>':'<span>Açık</span>')):'<span class="cost">'+md.cost+' puan</span>'
  b.innerHTML='<div class="mitem-top"><span class="mitem-title">'+md.title+'</span><span class="mitem-meta"><span>'+md.kind+'</span>'+right+'</span></div><div class="mitem-desc">'+md.desc+'</div>'
 })
 const selDef=CAMPAIGN_MISSIONS.find(x=>x.id===t.selectedMission)||CAMPAIGN_MISSIONS[0]
 $('mselname').textContent=selDef.title
 $('mselrew').textContent=selDef.reward?('+'+selDef.reward+' puan'):'Klasik dalga'
 $('mStartFly').textContent=selDef.id==='free'?'Uçuşa başla':'Görevi başlat'
 document.querySelectorAll('#mcrafts [data-mc]').forEach(b=>{
  const i=+b.dataset.mc,own=u.crafts.includes(i)
  b.classList.toggle('on',i===t.craftIdx);b.classList.toggle('locked',!own)
  b.innerHTML='<span>'+CRAFT_UI[i]+'</span>'+(own?'':'<span class="pr">'+CRAFTS[i].cost+'</span>')
 })
 document.querySelectorAll('#mlivs [data-ml]').forEach(b=>{
  const i=+b.dataset.ml,lv=LIVERIES[i],own=u.liveries.includes(i)
  b.classList.toggle('on',i===t.liveryIdx);b.classList.toggle('locked',!own)
  b.innerHTML='<span class="mchip-l"><i class="sw" style="background:'+lv.hex+'"></i>'+lv.name+'</span>'+(own?'':'<span class="pr">'+lv.cost+'</span>')
 })
 document.querySelectorAll('#msmks [data-ms]').forEach(b=>{
  const i=+b.dataset.ms,sp=SMOKE_PRESETS[i],own=u.smokes.includes(i)
  b.classList.toggle('on',i===t.smokeColorIdx);b.classList.toggle('locked',!own)
  b.textContent=own?'':'×';b.title=sp.name+(own?'':' ('+sp.cost+' puan)')
 })
 document.querySelectorAll('#mmods [data-mm]').forEach(b=>{
  const k=b.dataset.mm,own=u.mods.includes(k)
  b.classList.toggle('on',own&&!!m[k]);b.classList.toggle('locked',!own)
  b.innerHTML='<span>'+MOD_UI[k]+'</span>'+(own?'':'<span class="pr">'+MOD_COSTS[k]+'</span>')
 })
 const spd=Math.min(100,c.spd+(m.engine?16:0)),arm=Math.min(100,c.arm+(m.armor?24:0))
 const agi=Math.min(100,c.agi+(m.wings?16:0)),pwr=Math.min(100,c.pwr+(m.weapons?18:0))
 $('stSpd').textContent=spd;$('sbSpd').style.width=spd+'%'
 $('stArm').textContent=arm;$('sbArm').style.width=arm+'%'
 $('stAgi').textContent=agi;$('sbAgi').style.width=agi+'%'
 $('stPwr').textContent=pwr;$('sbPwr').style.width=pwr+'%'
}
function openMenu(show){leaveVehicle();
 inMenu=!!show
 if(inMenu){
  if(flying){flying=false;planeSim.setActive(false)}
  walking=false;tour=false
  planeSim.setShowcase(true);applyLight();syncMenu();sync()
 }else{
  planeSim.setShowcase(false);sync()
 }
}
$('mStartFly').onclick=()=>{openMenu(false);toggleFly()}
$('mStartExp').onclick=()=>{openMenu(false);view(0)}
$('hangarbtn').onclick=()=>openMenu(true)
$('mrRetry').onclick=()=>{planeSim.repairAll();planeSim.reset('air')}
$('mrHangar').onclick=()=>openMenu(true)
let introOpen=true
function closeIntro(){
 if(!introOpen)return
 introOpen=false
 $('intro').classList.add('hide')
 setTimeout(()=>{$('intro').style.display='none'},360)
}
$('introOk').onclick=closeIntro
window.addEventListener('keydown',e=>{if(introOpen&&(e.code==='Enter'||e.code==='Space')){e.preventDefault();closeIntro()}})

// --- PHYSICS LAB & TORNADO PANEL CONTROLS ---
function syncPhysUI(){
 const p=physLab.phys
 $('gslider').value=p.gravity;$('gval').textContent=p.gravity.toFixed(2)+'g'
 $('tslider').value=p.timeScale;$('tval').textContent=p.timeScale.toFixed(2)+'×'
 $('ptorn').classList.toggle('on',p.tornadoOn)
 $('ptorn').textContent=p.tornadoOn?'Hortumu durdur':'Kampüs hortumu'
}
$('physbtn').onclick=()=>{const o=$('physpanel').classList.toggle('open');$('physbtn').classList.toggle('on',o);syncPhysUI()}
$('pclose').onclick=()=>{$('physpanel').classList.remove('open');$('physbtn').classList.remove('on')}
$('gslider').oninput=e=>{physLab.phys.gravity=parseFloat(e.target.value);syncPhysUI()}
$('tslider').oninput=e=>{physLab.phys.timeScale=parseFloat(e.target.value);syncPhysUI()}
document.querySelectorAll('[data-pp]').forEach(b=>b.onclick=()=>{
 const id=b.dataset.pp
 if(id==='earth'){physLab.phys.gravity=1;physLab.phys.timeScale=1}
 else if(id==='moon'){physLab.phys.gravity=.16}
 else if(id==='inv'){physLab.phys.gravity=-.3}
 else if(id==='matrix'){physLab.phys.timeScale=.22}
 syncPhysUI();planeSim.showToast('Fizik ayarı: '+b.textContent,false,1.5)
})
$('ptorn').onclick=()=>{physLab.toggleTornado();syncPhysUI()}
function stop(){tour=false;nav.forEach(b=>b.classList.remove('on'));sync()}
function toggleFly(){leaveVehicle();
 if(inMenu)openMenu(false)
 flying=!flying
 if(flying){
  walking=false;tour=false;nav.forEach(b=>b.classList.remove('on'))
  planeSim.setActive(true);applyLight()
 }else{
  planeSim.setActive(false);applyLight()
  view(0)
 }
 sync()
}
function moveWalk(){
 if(extras.getState().driving){$('gdrive').onclick();return}
 if(flying){flying=false;planeSim.setActive(false);applyLight()}
 stop()
 if(walking){setOrbit(cam.getWorldDirection(new V()).multiplyScalar(8).add(cam.position));return}
 if(blocked(cam.position.x,cam.position.z))view(1)
 walking=true;yaw=cam.rotation.y;pitch=clamp(cam.rotation.x,-.18,.34);walkY=walkFloor(cam.position.x,cam.position.z,cam.position.y-1.69);cam.position.y=1.69+walkY;sync()
}
$('walk').onclick=moveWalk
$('fly').onclick=toggleFly
$('rain').onclick=()=>{worldFX.toggleRain();applyLight();sync()}
$('snow').onclick=()=>{worldFX.toggleSnow();applyLight();sync()}
$('fcraft').onclick=()=>planeSim.cycleCraft()
$('fmouse').onclick=()=>planeSim.toggleMouseSteer()
$('fcam').onclick=()=>planeSim.cycleCam()
$('fwing').onclick=()=>planeSim.toggleWingman()
$('fopt').onclick=()=>{worldFX.cycleOptics();sync()}
$('fpack').onclick=()=>{worldFX.toggleCourse();sync()}
$('ffreeze').onclick=()=>planeSim.toggleFreeze()
$('fcine').onclick=()=>planeSim.toggleCinema()
$('faa').onclick=()=>planeSim.toggleAA()
$('fsmoke').onclick=()=>planeSim.toggleSmoke()
$('fsound').onclick=()=>planeSim.toggleSound()
$('freset').onclick=()=>planeSim.reset('air')
$('fground').onclick=()=>planeSim.reset('ground')
$('frepair').onclick=()=>{planeSim.repairAll();worldFX.repairAll();extras.repairAll()}
$('fpause').onclick=()=>planeSim.togglePause()
$('fflare').onclick=()=>planeSim.fireFlares()
$('feject').onclick=()=>planeSim.eject()
wBtns.forEach(b=>b.onclick=()=>planeSim.setWeapon(+b.dataset.w))
gBtns.forEach(b=>b.onclick=()=>{extras.setGroundTool(+b.dataset.g);sync()})
$('gdrive').onclick=()=>{
 const r=extras.toggleDrive(walking,cam.position)
 if(r&&!r.entered&&r.exitPos){walkY=walkFloor(r.exitPos.x,r.exitPos.z);cam.position.set(r.exitPos.x,walkY+1.69,r.exitPos.z);yaw=r.yaw;pitch=0}
 sync()
}
$('orbit').onclick=()=>{leaveVehicle();if(flying){flying=false;planeSim.setActive(false);applyLight()}if(tour){stop();return}walking=false;tour=true;phase=.87;nav.forEach(b=>b.classList.remove('on'));sync()}
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
$('help').onclick=()=>$('guide').hidden=!$('guide').hidden
$('light').onclick=()=>{evening=!evening;applyLight()}
let downPt=null,moved=false,dragBtn=-1
canvas.oncontextmenu=e=>{if(flying)e.preventDefault()}
function hideYoke(){$('myoke').style.display='none';planeSim?.clearMouseInput()}
canvas.onpointerdown=e=>{
 if(flying&&planeSim.isPaused())return
 if(!flying)stop()
 if(flying&&e.button===2)hideYoke()
 canvas.setPointerCapture(e.pointerId)
 drag=[e.clientX,e.clientY];downPt=[e.clientX,e.clientY];moved=false;dragBtn=e.button
 if(flying&&e.button===0){planeSim.setMouseFire(true);planeSim.fire()}
 else if(walking&&!flying&&e.button===0)extras.fireGround(walking)
}
canvas.onpointermove=e=>{
 if(flying&&!pinch){
  const camOrbit=drag&&(dragBtn===2||planeSim.needsOrbit())
  if(camOrbit){
   if(downPt&&Math.hypot(e.clientX-downPt[0],e.clientY-downPt[1])>8){moved=true;planeSim.setMouseFire(false)}
   const x=(e.clientX-drag[0])*.005,y=(e.clientY-drag[1])*.005;drag=[e.clientX,e.clientY]
   if(moved)planeSim.dragLook(x,y)
   return
  }
  if(planeSim.canSteer()&&e.pointerType!=='touch'){
   const cx=innerWidth/2,cy=innerHeight/2,r=Math.max(54,Math.min(260,cy*.56,cx*.55))
   const dx=e.clientX-cx,dy=e.clientY-cy
   const scale=Math.max(r,Math.hypot(dx,dy))
   const nx=dx/scale,ny=dy/scale
   planeSim.setMouseInput(nx,-ny)
   const x=cx+nx*r,y=cy+ny*r
   $('myoke').style.display='block'
   $('myRange').setAttribute('r',r)
   $('myC').setAttribute('r',r*.075)
   $('myL').setAttribute('x2',x);$('myL').setAttribute('y2',y)
   $('myP').setAttribute('cx',x);$('myP').setAttribute('cy',y)
  }else hideYoke()
  return
 }
 if(!drag||pinch)return
 if(downPt&&Math.hypot(e.clientX-downPt[0],e.clientY-downPt[1])>8)moved=true
 let x=(e.clientX-drag[0])*.005,y=(e.clientY-drag[1])*.005;drag=[e.clientX,e.clientY]
 if(walking){yaw-=x;pitch=clamp(pitch-y,-1.4,1.48)}
 else{sph.theta-=x;sph.phi=clamp(sph.phi-y,.05,pi-.1)}
}
canvas.onpointerup=canvas.onpointercancel=()=>{drag=null;downPt=null;dragBtn=-1;planeSim.setMouseFire(false)}
canvas.onpointerleave=()=>{if(flying){hideYoke();if(planeSim.canSteer())planeSim.setMouseInput(0,0)}}
window.addEventListener('resize',()=>{if(flying)hideYoke()})
canvas.onwheel=e=>{e.preventDefault();if(flying){planeSim.adjustThrottle(-clamp(e.deltaY*.0006,-.12,.12));return}stop();if(walking){step(0,-clamp(e.deltaY*.015,-1.6,1.6))}else sph.radius=clamp(sph.radius*Math.exp(clamp(e.deltaY*.0018,-.6,.6)),.8,460)}
canvas.ondblclick=e=>{
 if(flying)return
 caster.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
 let hit=caster.intersectObjects(scene.children,false).find(o=>o.distance<280&&o.object!=sky&&!o.object.isInstancedMesh)
 if(hit)setOrbit(hit.point)
}
canvas.ontouchmove=e=>{if(e.touches.length==2&&!walking&&!flying){let [a,b]=e.touches,d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);if(pinch)sph.radius=clamp(sph.radius*pinch/d,.8,340);pinch=d}}
canvas.ontouchend=()=>pinch=0
onkeydown=e=>{if(e.ctrlKey||e.metaKey||inMenu)return;let k=e.code;if(k=='KeyH'&&!e.repeat)$('ui').hidden=!$('ui').hidden
 if(k=='KeyN'&&!e.repeat){worldFX.toggleRain();applyLight();sync();return}
 if(k=='KeyI'&&!e.repeat){worldFX.toggleSnow();applyLight();sync();return}
 if(k=='KeyL'&&!e.repeat){worldFX.cycleOptics();sync();return}
 if(flying){
  if(/^(Key[WASDQEFZB]|Arrow.*|Space|Tab)$/.test(k))e.preventDefault()
  if(planeSim.isPaused()&&!['KeyP','Escape','KeyR','KeyG','KeyM'].includes(k))return
  if(!e.repeat){
   if(k=='Space')planeSim.fire()
   if(/^Digit[1-9]$/.test(k))planeSim.setWeapon(+k[5]-1)
   if(k=='Digit0')planeSim.setWeapon(9)
   if(k=='Tab')planeSim.nextWeapon()
   if(k=='KeyV')planeSim.fireFlares()
   if(k=='KeyY')planeSim.toggleWingman()
   if(k=='KeyU')planeSim.cycleCraft()
   if(k=='KeyJ')planeSim.eject()
   if(k=='KeyO')planeSim.toggleFreeze()
   if(k=='KeyK')planeSim.toggleCinema()
   if(k=='KeyC')planeSim.cycleCam()
   if(k=='KeyX')planeSim.toggleSmoke()
   if(k=='F2'){e.preventDefault();planeSim.toggleMouseSteer()}
   if(k=='KeyM')planeSim.toggleSound()
   if(k=='KeyR'){hideYoke();planeSim.reset('air')}
   if(k=='KeyG'){hideYoke();planeSim.reset('ground')}
   if(k=='KeyT'){planeSim.repairAll();worldFX.repairAll();extras.repairAll()}
   if(k=='KeyP')planeSim.togglePause()
   if(k=='Escape'){const t=planeSim.getTelemetry();if(t.frozen)planeSim.toggleFreeze();else if(t.cineActive)planeSim.skipCinema();else toggleFly()}
  }
  keys[k]=true;return
 }
 if(!e.repeat){
  const cp=cam.position
  const inP1B=cp.x>-50.5&&cp.x<-31.5&&cp.z>-30.5&&cp.z<-3.0&&cp.y<7.6
  const inSpB=cp.x>-56.9&&cp.x<-44.0&&cp.z>10&&cp.z<41&&cp.y>=7.0&&cp.y<16.0
  if(k=='KeyF'&&(inP1B||inSpB)){fizikInterior.nextSlide();return}
  if(k=='KeyG'&&inSpB&&cp.y<12.0){fizikInterior.rotateMirror();return}
  if(k=='KeyV'&&inSpB&&cp.y<12.0){fizikInterior.triggerVDG();return}
 }
 if(walking&&!e.repeat){
  if(k=='KeyE'){
   const r=extras.toggleDrive(walking,cam.position)
   if(r&&!r.entered&&r.exitPos){walkY=walkFloor(r.exitPos.x,r.exitPos.z);cam.position.set(r.exitPos.x,walkY+1.69,r.exitPos.z);yaw=r.yaw;pitch=0}
   sync();return
  }
  if(k=='Space'){if(extras.fireGround(walking)){e.preventDefault();return}}
  if(/^Digit[1-3]$/.test(k)&&!extras.getState().driving){extras.setGroundTool(+k[5]-1);sync();return}
 }
 if(!walking&&/^Digit[1-8]$/.test(k))view(+k[5]-1)
 if(/^(Key[WASDQE]|Arrow.*|Space)$/.test(k)){stop();e.preventDefault()}keys[k]=true}
onkeyup=e=>keys[e.code]=false;onblur=()=>{
 drag=null;downPt=null;dragBtn=-1;moved=false;pinch=0
 hideYoke();for(let k in keys)keys[k]=false
 if(flying){planeSim.releaseControls();if(!planeSim.isPaused())planeSim.togglePause()}
}
document.querySelectorAll('[data-k]').forEach(b=>{b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true};b.onpointerup=b.onpointercancel=()=>keys[b.dataset.k]=false})
document.querySelectorAll('[data-f]').forEach(b=>{
 const act=b.dataset.f
 const set=v=>{
  if(act=='up')planeSim.touchIn.pitch=v?1:0
  else if(act=='down')planeSim.touchIn.pitch=v?-1:0
  else if(act=='left')planeSim.touchIn.roll=v?1:0
  else if(act=='right')planeSim.touchIn.roll=v?-1:0
  else if(act=='t+')planeSim.touchIn.thr=v?1:0
  else if(act=='t-')planeSim.touchIn.thr=v?-1:0
  else if(act=='fire')planeSim.touchIn.fire=!!v
 }
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);set(true)}
 b.onpointerup=b.onpointercancel=()=>set(false)
})
function step(x,z){
 let a=walking?yaw:sph.theta,u=x*Math.cos(a)-z*Math.sin(a),v=-z*Math.cos(a)-x*Math.sin(a),p=walking?cam.position:target
 if(!walking||!blocked(p.x+u,p.z))p.x+=u
 if(!walking||!blocked(p.x,p.z+v))p.z+=v
}
let drawPaused=true
let lastFrame=-1e6,fpsFrames=0,fpsStart=0
function countFrame(now){
 if(!fpsStart||now-fpsStart>2500){fpsStart=now;fpsFrames=0;return}
 fpsFrames++
 if(now-fpsStart>=900){
  $('fps').textContent=Math.round(1000*fpsFrames/(now-fpsStart))+' FPS'
  fpsStart=now;fpsFrames=0
 }
}
function animate(now=performance.now()){
 if((introOpen||inMenu)&&now-lastFrame<(introOpen?90:31)){requestAnimationFrame(animate);return}
 lastFrame=now
 const delta=clock.getDelta()
 if(document.hidden){requestAnimationFrame(animate);return}
 if(flying&&planeSim.isPaused()){
  if(ren.shadowMap.needsUpdate||drawPaused)ren.render(scene,cam)
  if(drawPaused){fpsStart=0;$('fps').textContent="Duraklatıldı"}
  drawPaused=false;requestAnimationFrame(animate);return
 }
 drawPaused=true
 if(!inMenu)countFrame(now);else fpsStart=0
 tuneResolution(delta)
 let dt=Math.min(.075,delta),s=dt*((keys.ShiftLeft||keys.ShiftRight)?10:walking?3.8:7),key=(a,b)=>+(!!keys[a]||!!keys[b])
 const ts=physLab.phys.timeScale
 if(inMenu){
  sky.material.uniforms.uTime.value+=dt
  worldFX.update(dt,false,evening,null,false)
  living.update(dt,cam.position,false,false,evening,null,false,null)
  campusEnv.update(dt,evening)
  planeSim.updateShowcase(dt)
  foliage.update(dt,sun.position,false,false,null,1.0,cam.position)
 }else if(flying){
  planeSim.update(dt,!!drag&&moved)
  const t=planeSim.getTelemetry()
  if(!t.frozen&&!t.paused){
   const ws0=worldFX.getState()
   sky.material.uniforms.uTime.value+=dt*ts
   worldFX.update(dt*ts,true,evening,t.pos,t.crashed)
   extras.update(dt*ts,false,true,evening,keys)
   physLab.update(dt,(c,d)=>worldFX.pullCars(c,d))
   living.update(dt*ts,cam.position,false,true,evening,t.pos,physLab.phys.tornadoOn,physLab.phys.tornadoPos)
   foliage.update(dt*ts,sun.position,!!ws0?.snowOn,physLab.phys.tornadoOn,physLab.phys.tornadoPos,ws0?.rainOn?1.9:1.0,cam.position)
   campusEnv.update(dt*ts,evening)
  }
  $('labbar').classList.remove('show')
  const ws=worldFX.getState()
  $('stormfx').style.opacity=ws.stormFlash>0.01?String(ws.stormFlash*.82):'0'
  // G-Force Blackout / Redout Vignette!
  const gf=$('gforce'),gVal=t.gForce||1
  if(!t.crashed&&!t.cineActive&&(gVal>3.6||gVal<-1.4)){
   gf.style.background=gVal<0?'radial-gradient(circle at 50% 50%,transparent 36%,rgba(160,18,18,.78) 100%)':'radial-gradient(circle at 50% 50%,transparent 36%,rgba(0,0,0,.92) 100%)'
   gf.style.opacity=String(clamp(gVal>0?(gVal-3.6)/4.2:(-1.4-gVal)/2.2,0,.78))
  }else gf.style.opacity='0'
  // Live Campaign / Rotating Mission HUD & Upgrades
  const cp=t.campaign
  const mbw=$('mbarwrap'),mres=$('missionres'),om=$('objmark')
  if(cp&&cp.id!=='free'){
   $('mistitle').textContent=cp.title
   $('mistxt').textContent=cp.objective
   if(cp.barPct!==null&&cp.barPct!==undefined){
    mbw.classList.add('show')
    $('mbarlbl').textContent=cp.barLabel
    $('mbarpct').textContent=cp.id==='ring_escort'?(Math.ceil(cp.timer)+' sn'):('%'+cp.barPct)
    $('mbar').style.width=clamp(cp.barPct,0,100)+'%'
    $('mbar').style.background=cp.barTone==='safe'?'#5ca978':cp.barTone==='danger'?'#dc453a':'#d1a954'
   }else mbw.classList.remove('show')
   const done=cp.status==='won'||cp.status==='failed'
   mres.classList.toggle('show',done&&!t.cineActive)
   mres.classList.toggle('fail',cp.status==='failed')
   if(done){
    $('mrkicker').textContent=cp.title
    $('mrtitle').textContent=cp.status==='won'?'Görev tamamlandı':'Görev başarısız'
    $('mrdesc').textContent=cp.status==='won'?('+'+cp.earnedReward+' puan Hangar cüzdanına eklendi.'):'Tekrar deneyebilir veya Hangar üzerinden başka görev seçebilirsin.'
   }
   if(cp.targetPos&&cp.status==='active'&&!t.cineActive&&!t.crashed){
    const tv=new V(...cp.targetPos),dist=Math.round(tv.distanceTo(cam.position))
    const p=tv.clone().project(cam)
    let sx=(p.x*.5+.5)*innerWidth,sy=(-p.y*.5+.5)*innerHeight
    if(p.z>1){sx=innerWidth-sx;sy=innerHeight-42}
    sx=clamp(sx,56,innerWidth-56);sy=clamp(sy,72,innerHeight-152)
    om.style.display='block';om.style.left=sx+'px';om.style.top=sy+'px'
    om.className=cp.barTone==='safe'?'safe':cp.barTone==='danger'?'danger':''
    $('objtxt').textContent=dist+' m · '+cp.targetLabel
   }else om.style.display='none'
  }else{
   mbw.classList.remove('show');mres.classList.remove('show');om.style.display='none'
   if(t.mission){
    $('mistitle').textContent='Aktif görev'
    $('mistxt').textContent=t.mission.label+' ('+t.mission.prog+'/'+t.mission.goal+') · +'+t.mission.reward
   }
  }
  const up=t.upgrades||{},tags=[]
  if(up.rapidCannon)tags.push('<span>Hızlı top</span>')
  if(up.multiLock)tags.push('<span>4× kilit</span>')
  if(up.nanoRepair)tags.push('<span>Oto onarım</span>')
  const tagHTML=tags.join('');if($('upgs').dataset.last!==tagHTML){$('upgs').innerHTML=tagHTML;$('upgs').dataset.last=tagHTML}
  document.body.classList.toggle('cinema',t.cineActive)
  document.body.classList.toggle('frozen',t.frozen)
  if(!planeSim.canSteer())hideYoke()
  if(t.cineActive)$('cinetxt').textContent=t.cineLabel||'Yavaş çekim'
  $('hspd').textContent=t.speedKmh+' km/h'
  $('halt').textContent=t.agl+' m'
  $('hthr').textContent=t.throttlePct+'%'
  $('htbar').style.width=t.throttlePct+'%'
  $('htrb').textContent=t.turboPct+'%'
  $('htrbar').style.width=t.turboPct+'%'
  $('harm').textContent='%'+t.planeHP
  $('habar').style.width=t.planeHP+'%'
  $('habar').style.background=t.planeHP>60?'#4cd97b':t.planeHP>30?'#f0b138':'#e63b26'
  $('harm').style.color=t.planeHP>60?'#7ee6a3':t.planeHP>30?'#ffd466':'#ff6652'
  $('hwav').textContent=t.wave
  $('htgt').textContent=t.destroyedTargets+'/'+t.totalTargets
  $('hscr').textContent=t.score
  $('combo').style.display=t.combo>1?'inline':'none';$('combo').textContent='×'+t.combo
  $('fflare').classList.toggle('on',t.flareDecoy)
  $('fflare').classList.toggle('empty',t.flaresLeft<=0)
  $('flamo').textContent=t.flaresLeft
  if(t.ammo){
   wBtns.forEach((b,i)=>{
    const left=t.ammo[i]??0
    if(wAmos[i])wAmos[i].textContent=left
    b.classList.toggle('empty',left<=0)
   })
  }
  $('samwarn').classList.toggle('show',t.samIncoming&&!t.cineActive)
  // Boss HP Bar & Aerobatic Parkur Pill (skip duplicate boss bar in mm_boss since #missionhud shows it)
  const bh=$('bosshud');bh.classList.toggle('show',!!t.heliBoss&&!(cp&&cp.id==='mm_boss'))
  if(t.heliBoss){$('bossname').textContent=t.heliBoss.name.toLocaleUpperCase('tr-TR');$('bossbar').style.width=t.heliBoss.hp+'%';$('bosshp').textContent='%'+t.heliBoss.hp}
  const rh=$('ringhud');rh.classList.toggle('show',ws.courseOn)
  if(ws.courseOn)$('ringtxt').textContent='Parkur '+ws.ringIdx+'/'+ws.ringTotal+' · '+ws.courseTime.toFixed(1)+'s'+(ws.bestCourse?' (En iyi '+ws.bestCourse.toFixed(1)+'s)':'')
  drawAttitude(t.pitchAngle,t.rollAngle)
  planeSim.drawRadar(radCtx,224)

  // Project 3D Multi-Lock Diamonds (up to 4!) & Enemy Fighter Marker onto 2D HUD
  const lb=$('lockbox'),em=$('enemymark')
  const locks=(!t.cineActive&&!t.crashed&&t.lockedTargets)?t.lockedTargets:[]
  if(locks[0]){
   const p=locks[0].pos.clone().project(cam)
   if(p.z<1){
    lb.style.display='block';lb.style.left=(p.x*.5+.5)*innerWidth+'px';lb.style.top=(-p.y*.5+.5)*innerHeight+'px'
    $('locktxt').textContent=(locks.length>1?('KİLİT ×'+locks.length+' · '):'')+locks[0].name.toLocaleUpperCase('tr-TR')
   }else lb.style.display='none'
  }else lb.style.display='none'
  mLocks.forEach((el,idx)=>{
   const lk=locks[idx+1]
   if(lk){
    const p=lk.pos.clone().project(cam)
    if(p.z<1){el.style.display='block';el.style.left=(p.x*.5+.5)*innerWidth+'px';el.style.top=(-p.y*.5+.5)*innerHeight+'px'}
    else el.style.display='none'
   }else el.style.display='none'
  })

  if(t.enemies&&t.enemies.length&&!t.cineActive&&!t.crashed){
   const e=t.enemies[0],p=e.pos.clone().project(cam)
   if(p.z<1&&Math.abs(p.x)<.98&&Math.abs(p.y)<.96){
    em.style.display='block';em.style.left=(p.x*.5+.5)*innerWidth+'px';em.style.top=(-p.y*.5+.5)*innerHeight+'px'
   }else em.style.display='none'
  }else em.style.display='none'

  const alertEl=$('falert');alertEl.style.display=''
  let msg='',warn=false
  if(t.crashed){msg='İnfilak · '+(t.lastZone||'Hedef')+' hasar aldı · [R] yeni uçak';warn=true}
  else if(t.paused)msg='Duraklatıldı · [P] devam'
  else if(t.inTornado){msg='Hortum çekiminde · Kurtulmak için [B] turbo';warn=true}
  else if(t.toastMsg){msg=t.toastMsg;warn=t.toastWarn}
  else if(t.stalled){msg='Stall · Hızlan veya burnu indir';warn=true}
  else if(t.outOfBounds){msg='Kampüs sınırına yaklaştın · Geri dön';warn=true}
  else if(t.onGround)msg='Pistte · Shift ile gaz ver, S ile kalk'
  alertEl.textContent=msg;alertEl.classList.toggle('show',!!msg);alertEl.classList.toggle('warn',warn)
  const zh=$('zhud'),z=t.zoneHud
  zh.classList.toggle('show',!!z)
  if(z){
   $('zname').textContent=z.name.toLocaleUpperCase('tr-TR')
   $('zhp').textContent='%'+z.hp
   $('zbar').style.width=z.hp+'%'
   $('zbar').style.background=z.frozen?'#8ad4e6':z.emp?'#7ea8c4':z.hp>50?'#d1a954':'#dc453a'
   const tag=z.collapsed?'ÇÖKTÜ':z.frozen?'DONMUŞ 2×':z.emp?'EMP':''
   $('ztag').textContent=tag;$('ztag').style.display=tag?'inline':'none'
  }
 }else{
  sky.material.uniforms.uTime.value+=dt*ts
  worldFX.update(dt*ts,false,evening,null,false)
  extras.update(dt,walking,false,evening,keys)
  physLab.update(dt,(c,d)=>worldFX.pullCars(c,d))
  living.update(dt*ts,cam.position,walking,false,evening,null,physLab.phys.tornadoOn,physLab.phys.tornadoPos)
  const labInfo=fizikInterior.update(dt,cam.position,walking)
  $('labbar').classList.toggle('show',!!labInfo.inLab)
  $('labMirror').style.display=labInfo.inOptics?'':'none'
  $('labVDG').style.display=labInfo.inOptics?'':'none'
  $('floorbar').classList.toggle('show',!!labInfo.insideBuilding)
  if(labInfo.activeFloor)floorBtns.forEach(b=>b.classList.toggle('on',b.dataset.fl===labInfo.activeFloor))
  if(labInfo.hint){$('tip').textContent=labInfo.hint;window._hadLabHint=true}else if(window._hadLabHint){window._hadLabHint=false;sync()}
  const ws=worldFX.getState(),es=extras.getState()
  foliage.update(dt*ts,sun.position,!!ws?.snowOn,physLab.phys.tornadoOn,physLab.phys.tornadoPos,ws?.rainOn?1.9:1.0,cam.position)
  campusEnv.update(dt*ts,evening)
  $('stormfx').style.opacity=ws.stormFlash>0.01?String(ws.stormFlash*.82):'0'
  $('gforce').style.opacity='0'
  $('enemymark').style.display='none';$('objmark').style.display='none';$('samwarn').classList.remove('show');$('bosshud').classList.remove('show');$('ringhud').classList.remove('show');$('missionres').classList.remove('show')
  mLocks.forEach(el=>el.style.display='none')
  // Ground FPS Stinger Lock Diamond & Car Speedometer!
  const lb=$('lockbox')
  if(walking&&!es.driving&&es.groundLock){
   const p=es.groundLock.pos.clone().project(cam)
   if(p.z<1){lb.style.display='block';lb.style.left=(p.x*.5+.5)*innerWidth+'px';lb.style.top=(-p.y*.5+.5)*innerHeight+'px';$('locktxt').textContent='STINGER · '+es.groundLock.name.toLocaleUpperCase('tr-TR')}
   else lb.style.display='none'
  }else lb.style.display='none'
  if(es.driving)$('carspd').textContent=es.carSpeedKmh+' km/h'
  // Show toast alerts in Walk/Drive/Sandbox mode too!
  const tWalk=planeSim.getTelemetry(),alertEl=$('falert')
  if(tWalk.toastMsg){alertEl.textContent=tWalk.toastMsg;alertEl.style.display='block';alertEl.classList.toggle('warn',tWalk.toastWarn)}
  else alertEl.style.display=''
  planeSim.updateVFX(dt*ts)
  if(!es.driving){
   if(tour){phase+=dt*.15;target.set(-46,8,20);sph.set(86,1.18+.1*Math.sin(phase*2),phase)}
   step((key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'))*s,(key('KeyW','ArrowUp')-key('KeyS','ArrowDown'))*s)
   if(walking){walkY=walkFloor(cam.position.x,cam.position.z,walkY);cam.rotation.set(pitch,yaw,0);cam.position.y=1.69+walkY}
   else{
   target.y=clamp(target.y+s*(key('KeyE')-key('KeyQ')),0,60)
   cam.position.setFromSpherical(sph).add(target);cam.position.y=Math.max(.69+level(cam.position.x,cam.position.z),cam.position.y);cam.lookAt(target)
   }
  }
 }
 fizikInterior.prepare(cam.position);sky.position.copy(cam.position);ren.render(scene,cam);requestAnimationFrame(animate)
}
view(0);openMenu(true);animate()
