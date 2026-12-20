'use strict'
const T=THREE,V=T.Vector3
let crowdBatches=[],renderer,scene,camera,figures,loot,orbs,hand,pitch=0,quality,ghosts,eye,topView=false
const paint=(w,h,fn)=>{let c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
function mesh(parent,geo,mat,x=0,y=0,z=0){
 let o=new T.Mesh(geo,typeof mat==='number'?new T.MeshStandardMaterial({color:mat,roughness:.62}):mat)
 parent.add(o);o.position.set(x,y,z);return o}
function group(parent,x=0,y=0,z=0){let o=new T.Group;parent.add(o);o.position.set(x,y,z);return o}
function block(p,x,y,z,w,h,d,c){return mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z)}
function oval(p,x,y,z,w,h,d,c){let o=mesh(p,new T.SphereGeometry(1,16,12),c,x,y,z);o.scale.set(w,h,d);return o}
function tube(p,x,y,z,r,s,h,c){return mesh(p,new T.CylinderGeometry(r,s,h,14),c,x,y,z)}
function resize(){
 if(!renderer)return
 renderer.setPixelRatio(min(devicePixelRatio,[matchMedia('(pointer:coarse)').matches?1:1.35,.75,1,1.5,2][prefs.quality]))
 renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
function initScene(){
 if(!renderer){renderer=new T.WebGLRenderer({canvas:$('view'),antialias:true,alpha:false,powerPreference:'high-performance'});window.addEventListener('resize',resize)}
 if(scene){let old=new Set;scene.traverse(o=>{if(o.geometry)old.add(o.geometry);if(o.material){old.add(o.material);if(o.material.map)old.add(o.material.map)}});old.forEach(o=>o.dispose())}
 scene=new T.Scene;scene.background=new T.Color(0x566c81);scene.fog=new T.FogExp2(0x141f30,.021)
 camera=new T.PerspectiveCamera(prefs.fov,1,.045,145);scene.add(camera);resize()
 let power=cfg.light/44
 scene.add(new T.HemisphereLight(0xd2e5ff,0xae887a,1.07*power))
 let sun=new T.DirectionalLight(0xffe2bb,1.69*power);sun.position.set(4,10,3);scene.add(sun)
 const glow=color=>new T.MeshBasicMaterial({color}),metal=new T.MeshStandardMaterial({color:0xabb6bb,metalness:.35,roughness:.24})
 function batch(items,mat){
 if(!items.length)return
 let inst=new T.InstancedMesh(new T.BoxGeometry(),mat,items.length),m=new T.Matrix4
 items.forEach(({x,y,z,w,h,d,color},i)=>{inst.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y+h/2,z));inst.setColorAt(i,new T.Color(color))});scene.add(inst)}
 let pool=[],lights=[]
 const shops=['香氛選品','珠寶 · JEWELRY','美妝 · BEAUTY','精品配件','咖啡 · CAFÉ','輕食餐廳','生活雜貨','腕錶 · WATCH','彩妝 · MAKEUP','護膚 · SKIN','烘焙 · BAKERY','和食','服飾 · STYLE','女裝 · WOMEN','鞋履 · SHOES','生活選品','男裝 · MEN','丹寧 · DENIM','衣飾 · WEAR','配件 · BAGS','日用雜貨','家居 · HOME','童裝 · KIDS','旅行用品','影城售票','戶外 · OUTDOOR','運動用品','書店 · BOOKS','文具 · PAPER','閱讀區','玩具 · TOYS','親子生活','童鞋 · KIDS','書店 · BOOKS','雜誌 · PRESS','生活工藝']
 function plaque(x,y,z,a,text,w,h,col='#fff2ca',bg='#181f2a'){
 let tex=paint(512,96,c=>{c.fillStyle=bg;c.fillRect(0,0,512,96);c.font='bold 54px Arial';c.fillStyle=col;c.textAlign='center';c.fillText(text,256,67,486)})
 let o=mesh(scene,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);o.rotation.y=a}
 levels.forEach((L,f)=>{
 let Y=f*H
 for(let o of L.items)(o.type?lights:pool).push({...o,y:Y+o.y})
 for(let [x,z,y,s,n] of L.signs)plaque(x,Y+y,z,s>0?0:PI,shops[f*12+n],4.6,.85)
 for(let x of [4.6,75.4])plaque(x,Y+2.8,30,x<40?PI/2:-PI/2,'LIFT   /   0'+(f+1),2.2,.46,'#7fffe4')
 for(let z of [21,39])for(let s of [1,-1])plaque(40,Y+3.6,z+.04*s,s<0?PI:0,'↖   '+(f+1)+'F    /    '+['樂彩館  BEAUTY','樂漾館  STYLE','樂遊館  PLAY'][f]+'   ↗',5.3,.91)
 let tex=paint(2048,1536,c=>{
 c.fillStyle=['#887d74','#63717c','#645c5b'][f];c.fillRect(0,0,2048,1536)
 for(let i=0;i<55000;i++){c.fillStyle='rgba(232,215,192,.06)';c.fillRect(random()*2048,random()*1536,random()*5,1)}
 c.scale(25.6,25.6)
 for(let i=0;i<80;i+=2)for(let j=0;j<60;j+=2){c.strokeStyle='#232b3680';c.lineWidth=.026;c.strokeRect(i,j,2,2)}
 for(let z of [14,22,38,46]){c.fillStyle='#d2ac72';c.fillRect(0,z,80,.09)}
 for(let o of L.items)if(o.type&&o.y>3){let grad=c.createRadialGradient(o.x,o.z,0,o.x,o.z,5);grad.addColorStop(0,'#ffedcc66');grad.addColorStop(1,'#ffffef00');c.fillStyle=grad;c.fillRect(o.x-5,o.z-5,10,10)}
 for(let z of [13.5,46.5,24,36]){
 let g=c.createLinearGradient(0,z-2,0,z+2)
 g.addColorStop(0,'#fff1d100');g.addColorStop(.5,'#fff1d12b');g.addColorStop(1,'#fff1d100')
 c.fillStyle=g;c.fillRect(0,z-2,80,4)
 }
 for(let x of [7,19,31,49,63,73])for(let z of [16,23,37,44]){
 let halo=c.createRadialGradient(x,z,0,x,z,4)
 halo.addColorStop(0,'#ffc78190');halo.addColorStop(1,'#ffc78100')
 c.fillStyle=halo;c.fillRect(x-4,z-4,8,8)
 }
 for(let b of L.walls)if(!b.glass){c.fillStyle='#121621c9';c.shadowBlur=20;c.shadowColor='#090911';c.fillRect(b.x-b.w/2-.06,b.z-b.d/2-.06,b.w+.12,b.d+.12)}
 })
 let geometry=new T.PlaneGeometry(W,D,160,120);geometry.rotateX(-PI/2)
 let pos=geometry.attributes.position,ids=geometry.index.array,index=[]
 for(let i=0;i<ids.length;i+=3){
 let x=40+(pos.getX(ids[i])+pos.getX(ids[i+1])+pos.getX(ids[i+2]))/3,z=30+(pos.getZ(ids[i])+pos.getZ(ids[i+1])+pos.getZ(ids[i+2]))/3
 if(f&&(abs(x-40)<8.5&&abs(z-30)<5.5||ramps.some(r=>r.f===f-1&&abs(x-r.x)<1.5&&abs(z-30)<5)))continue
 index.push(ids[i],ids[i+1],ids[i+2])}
 geometry.setIndex(index)
 mesh(scene,geometry,new T.MeshStandardMaterial({map:tex,roughness:.37}),40,Y,30)
 mesh(scene,geometry,new T.MeshStandardMaterial({color:0x373947,side:T.BackSide}),40,Y-.08,30)
 for(let x of [12,68])for(let z of [22,38]){
 pool.push({x,y:Y,z,w:1,d:1,h:.85,color:0xb4a582})
 for(let j=0;j<9;j++){let a=j*2.4;pool.push({x:x+cos(a)*.28,y:Y+.82,z:z+sin(a)*.28,w:.28,d:.3,h:.5+.5*sin(a*3)**2,color:j%2?0x28705a:0x387e58})}}
 })
 for(let f=0;f<3;f++){
 let Y=f*5
 for(let x of [21,59])for(let z of [15,45])for(let d of [-1,1]){
 let art=paint(384,576,c=>{
 let g=c.createLinearGradient(0,0,384,576)
 g.addColorStop(0,['#070d1c','#2c1636','#01303d'][f]);g.addColorStop(1,['#ff7047','#db4059','#189fac'][f])
 c.fillStyle=g;c.fillRect(0,0,384,576)
 c.strokeStyle='#ffffff7a';c.lineWidth=2
 for(let j=0;j<27;j++){c.beginPath();c.ellipse(192,275,142,65+j*2,j*.14,0,PI*2);c.stroke()}
 c.fillStyle='#faf6e8';c.font='bold 36px Arial';c.fillText(['01 / 樂彩館','02 / 樂漾館','03 / 樂遊館'][f],25,61)
 c.font='bold 56px Arial';c.fillText(['新月廣場','LUNA','YILAN'][f],25,501,338)
 c.font='20px Arial';c.fillText('LUNA PLAZA     /     YILAN',25,546)
 })
 mesh(scene,new T.PlaneGeometry(1.58,2.37),new T.MeshBasicMaterial({map:art}),x,Y+1.42,z+d*.17).rotation.y=d>0?0:PI
 }
 for(let x=10;x<78;x+=12)for(let d of [-1,1]){
 let z=d>0?1.2:58.8
 for(let i=-4;i<=4;i++){
 pool.push({x:x+i*1.17,z,y:Y+.1,w:1.11,d:.62,h:3.21,color:0x322939})
 for(let j=0;j<4;j++){
 pool.push({x:x+i*1.17,z:z+d*.38,y:Y+.51+j*.68,w:1.11,d:.48,h:.06,color:0xe2bf99})
 pool.push({x:x+i*1.17,z:z+d*.42,y:Y+.58+j*.68,w:.55,d:.31,h:.29,color:[0xb5886a,0x345357,0x966148,0xd5c3a2][(i+4+j+f)%4]})
 }}
 }
 for(let x of [12,68])for(let z of [22,38]){
 for(let j=0;j<14;j++){let a=2.4*j,b=oval(scene,x+.31*cos(a),Y+1.48+j*.029,z+.31*sin(a),.1,.55,.061,j%2?0x41805a:0x246248);b.rotation.set(.68*sin(a),a,.7*cos(a))}
 }
 if(f){
 let glass=new T.MeshStandardMaterial({color:0x87cced,opacity:.19,transparent:true,depthWrite:false,roughness:.12})
 for(let z of [24.5,35.5])block(scene,40,Y+.55,z,17,1,.04,glass)
 for(let x of [31.5,48.5])block(scene,x,Y+.55,30,.04,1,11,glass)
 }
 }
 // Suspended crescent and concentric luminaires above the central gallery.
 let moon=new T.Shape()
 moon.absarc(0,0,1.88,PI*.29,PI*1.71,false)
 moon.quadraticCurveTo(-1.62,-.08,1.88*cos(PI*.29),1.88*sin(PI*.29))
 let pendant=mesh(scene,new T.ExtrudeGeometry(moon,{depth:.14,bevelThickness:.04,bevelSize:.045,bevelSegments:3,curveSegments:50}),glow(0xffe3a0),40,8.66,30)
 pendant.rotation.z=-.35
 for(let j=0;j<4;j++){
 let ring=mesh(scene,new T.TorusGeometry(2.7+j*.83,.041,8,96),glow(j%2?0xf0ca85:0xfff1cf),40,11.8+j*.62,30)
 ring.rotation.x=PI/2+.13*sin(j*2)
 }
 for(let x of [38.9,40.1])block(scene,x,12.4,30,.014,5,.014,metal)
 for(let z of [24.48,35.52])for(let f of [1,2]){
 let side=z<30?-1:1
 block(scene,40,H*f-.33,z,17,.65,.14,0x342832)
 block(scene,40,H*f-.62,z,.01,.01,.01,metal)
 block(scene,40,H*f-.64,z,17,.046,.17,glow(0xffdc9a))
 plaque(40,H*f-.31,z-side*.09,side<0?0:PI,'新 月 廣 場     L U N A   P L A Z A',4.1,.55,'#ffdf98','#342832')
 }
 for(let x of [31.5,48.5])for(let f of [1,2]){
 block(scene,x,H*f-.33,30,.14,.65,11,0x342832)
 block(scene,x,H*f-.64,30,.17,.046,11,glow(0xffdc9a))
 }
 for(let f=0;f<3;f++)for(let z of [14,46])for(let x=5;x<79;x+=4){
 lights.push({x,y:5*f+4.64,z,w:.19,d:.19,h:.065,color:0xffebbd})
 }
 for(let f=0;f<3;f++){
 let l=new T.PointLight(0xffd6a3,58*power,18,2)
 l.position.set(40,f*5+4.2,30);scene.add(l)
 }
 batch(pool,new T.MeshStandardMaterial({roughness:.54}));batch(lights,glow(0xffffff))
 block(scene,40,15.15,30,80,.25,60,0x282d3a)
 for(let i=0;i<6;i++)block(scene,33+i*2.8,14.98,30,2.5,.1,11,glow(0xbad9e8))
 for(let r of ramps){
 let y=r.f*5
 for(let i=0;i<25;i++){block(scene,r.x,y+i*.2,25.2+i*.4,3,.21,.4,metal);block(scene,r.x,y+.112+i*.2,25.03+i*.4,3,.02,.04,glow(0xffbc58))}
 for(let v of [-1,1])for(let h of [.14,.9,1.02])block(scene,r.x+v*1.52,y+2.5+h,30,.14,.1,11.2,h===.9?glow(0x74dcff):0x161b24).rotation.x=-Math.atan(.5)
 }
 let shadow=paint(64,64,c=>{let g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#000c');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,64,64)})
 figures=people.map(p=>avatar(p,shadow))
 // Each articulated part keeps its world transform. Batch matching shapes across the crowd.
 crowdBatches=[]
 if(people.length>5){
 let sets=new Map()
 for(let figure of figures)figure.o.traverse(part=>{
 if(!part.isMesh||part.material.map)return
 let g=part.geometry,key=g.type+JSON.stringify(g.parameters)
 if(!sets.has(key))sets.set(key,[])
 sets.get(key).push(part)
 })
 const hidden=new T.Matrix4().makeScale(0,0,0)
 for(let parts of sets.values()){
 if(parts.length<4)continue
 let inst=new T.InstancedMesh(parts[0].geometry,new T.MeshStandardMaterial({roughness:.62}),parts.length)
 inst.frustumCulled=false;inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
 parts.forEach((part,i)=>{
 inst.setColorAt(i,part.material.color);part.visible=false
 let parent=part;while(parent.parent!==scene)parent=parent.parent
 part.userData.figure=parent
 })
 scene.add(inst)
 crowdBatches.push(()=>{
 parts.forEach((part,i)=>inst.setMatrixAt(i,part.userData.figure.visible?part.matrixWorld:hidden))
 inst.instanceMatrix.needsUpdate=true
 })
 }
 }
 loot=me.crates.map(c=>{
 let o=group(scene);block(o,0,.36,0,.96,.69,.63,0xc28019)
 for(let y of [.09,.48,.7])block(o,0,y,0,1,.055,.67,glow(0xffdb61))
 for(let x of [-.32,.32])block(o,x,.38,0,.064,.72,.7,0x633614)
 let icon=block(o,0,1.34,0,.29,.29,.29,glow(0xffcf3f));icon.rotation.z=.78
 return o})
 orbs=[];hand=group(camera)
 hand.userData.arms=[-1,1].map(side=>{
 let wrist=group(hand),palm=group(wrist),cloth=me.h?0x12151b:0x233043,skin=me.h?0xf1f1ed:0xbf805e
 let sleeve=tube(wrist,0,-.034,.146,.077,.05,.285,cloth)
 sleeve.rotation.x=1.32
 let cuff=tube(wrist,0,-.004,.032,.057,.054,.047,me.h?0xeeeeed:0x141b29)
 cuff.rotation.x=1.32
 for(let j=0;j<3;j++)tube(wrist,0,-.018-j*.006,.077+j*.023,.058+j*.002,.058+j*.002,.01,me.h?0x21212b:0x344355).rotation.x=1.32
 oval(palm,0,0,-.053,.057,.031,.083,skin)
 oval(palm,-side*.028,.009,-.042,.033,.025,.05,skin)
 let fingers=[]
 for(let i=0;i<4;i++){
 let knuckle=group(palm,side*(i-1.5)*.024,0,-.102+.009*abs(i-1))
 let length=[.045,.048,.043,.035][i],radius=.0134-i*.00065
 let joint=group(knuckle,0,0,-length)
 oval(knuckle,0,0,-length*.48,radius,radius,length*.74,skin)
 oval(joint,0,0,-.015,radius*.95,radius*.95,.025,skin)
 let tip=group(joint,0,0,-.032)
 oval(tip,0,0,-.009,radius*.87,radius*.91,.018,skin)
 fingers.push({knuckle,joint,tip})
 }
 let thumb=group(palm,-side*.04,.008,-.036)
 oval(thumb,0,0,-.022,.021,.019,.039,skin)
 oval(thumb,side*.008,.007,-.064,.016,.016,.03,skin).rotation.y=-side*.35
 let held=oval(palm,0,.097,-.092,.087,.087,.087,0xcd202a)
 mesh(held,new T.TorusGeometry(.999,.018,7,52),0xffe0bb).rotation.x=.8
 return {side,wrist,palm,thumb,fingers,held}
 })
 pitch=0;topView=false
}
function avatar(p,shadow){
 let o=group(scene),body=group(o,0,.94,0),h=p.h,skin=[0xb57956,0xe1aa87,0x9b644c,0xeeb995][p.id%4],coat=h?0x10131c:[0xe05237,0x26ac92,0xffa737,0x477ad4,0xb84e86][p.id%5],pants=h?0x12151b:0x233148,white=0xf5f3ee,hair=0x18151a
 let sh=mesh(o,new T.PlaneGeometry(1.36,1.22),new T.MeshBasicMaterial({map:shadow,transparent:true,depthWrite:false}),0,.017,0);sh.rotation.x=-PI/2
 tube(body,0,.27,0,.237,.168,.53,coat).scale.z=.63
 tube(body,0,.025,0,.17,.21,.29,coat).scale.z=.67
 oval(body,0,.49,0,.267,.109,.136,coat)
 tube(body,0,.595,0,.073,.083,.17,skin)
 let head=group(body,0,.73,0)
 if(h){
 for(let side of [-1,1]){
 let flap=block(body,.117*side,.405,.113,.073,.295,.024,0x222834);flap.rotation.z=-side*.54
 let collar=block(body,.054*side,.542,.132,.068,.098,.02,white);collar.rotation.z=side*.48
 block(body,side*.127,.114,.118,.084,.018,.02,0x363b47)
 }
 for(let i=0;i<3;i++)oval(body,0,.21-i*.072,.141,.011,.011,.007,0x66636b)
 block(body,.135,.41,.134,.063,.01,.018,0xe7e2ce)
 }
 oval(head,0,.01,0,.112,.154,.124,skin)
 oval(head,0,-.045,.046,.093,.103,.085,skin)
 oval(head,0,.087,-.024,.121,.095,.136,hair)
 oval(head,0,.041,-.08,.112,.117,.066,hair)
 oval(head,0,-.017,.126,.018,.03,.02,skin)
 block(head,0,-.07,.124,.049,.007,.005,0x623a32)
 for(let s of [-1,1]){
 oval(head,s*.106,-.009,0,.021,.038,.023,skin)
 oval(head,s*.051,.021,.113,h?.055:.013,h?.035:.008,.017,0x101218)
 if(h){block(head,s*.107,.028,.05,.01,.012,.14,hair);block(head,s*.055,.055,.119,.095,.008,.02,hair)}
 }
 if(h){block(head,0,.03,.127,.033,.01,.014,hair)
 tube(body,0,.48,.117,.113,.012,.22,white).scale.z=.25
 block(body,0,.415,.148,.041,.26,.018,0x111219)
 for(let s of [-1,1])block(body,.092*s,.43,.126,.04,.31,.016,0x30323b).rotation.z=-s*.39
 }else{block(body,0,.4,-.132,.21,.14,.021,white);block(body,0,.41,.132,.19,.09,.016,white)}
 let limbs=[]
 for(let s of [-1,1]){
 let arm=group(body,s*.243,.485,0),leg=group(o,s*.103,.9,0)
 oval(arm,0,0,0,.084,.086,.087,coat);tube(arm,0,-.15,0,.081,.059,.32,coat)
 let elbow=group(arm,0,-.305,0);elbow.rotation.x=-.23
 tube(elbow,0,-.13,0,.064,.048,.29,h?coat:skin)
 oval(elbow,0,-.336,.015,.043,.066,.053,h?white:skin)
 for(let i=0;i<4;i++)oval(elbow,0,-.394,i*.024-.024,.019,.046,.014,h?white:skin)
 oval(elbow,-s*.032,-.346,.05,.024,.046,.02,h?white:skin)
 if(h)tube(elbow,0,-.273,0,.051,.05,.041,white)
 tube(leg,0,-.2,0,.102,.078,.47,pants)
 let knee=group(leg,0,-.416,0)
 tube(knee,0,-.19,0,.08,.06,.41,pants)
 oval(knee,0,-.42,.049,.078,.065,.156,h?0x0a0c13:white)
 limbs.push({arm,leg,knee,elbow,s})}
 return {o,body,limbs,head}
}
function draw(list,idx,rewind=false){
 let p=list[idx]||me,a=p.a+(input.back?PI:0)
 figures.forEach(({o,body,limbs,head},i)=>{
 let q=list[i];o.visible=!!q&&(i!==idx||topView)&&hypot(p.x-q.x,p.z-q.z)<55&&abs(height(q)-height(p))<9
 if(!o.visible)return
 let speed=q.gait||0,run=clamp((speed-1.7)/2.3,0,1),blend=min(1,speed/1.5),stride=q.step
 let target=q.a-o.rotation.y
 o.rotation.y+=o.visible&&o.userData.started?atan2(sin(target),cos(target))*.27:target
 o.userData.started=true
 let dip=q.low?.41:0
 o.position.set(q.x,height(q),q.z)
 let bounce=(.021+.027*run)*blend*cos(2*stride)
 body.position.y=.94+bounce-dip
 body.rotation.x=q.pickup?1.12:.03+.18*run+.25*!!q.low
 body.rotation.z=(q.lean||0)+.036*blend*cos(stride)
 body.rotation.y=.115*blend*sin(stride)
 head.rotation.y=(q.lean||0)*2-body.rotation.y
 head.rotation.x=-body.rotation.x*.72
 for(let l of limbs){
 let phase=stride+(l.s===1?0:PI),swing=sin(phase),bend=max(0,cos(phase))
 let kneeFlex=.12+blend*(.44+run*.79)*bend+dip*3.45
 l.leg.position.y=.9+bounce-dip
 l.leg.rotation.x=-(.39+.24*run)*blend*swing-kneeFlex*.52
 l.knee.rotation.x=kneeFlex
 l.arm.rotation.x=blend*swing*(.38+.29*run)+run*.42-(q.pickup?.88:0)
 l.arm.rotation.z=.075*l.s
 l.elbow.rotation.x=-.18-run*1.07-.21*blend*bend
 }
 })
 if(crowdBatches.length){
 for(let fig of figures)if(fig.o.visible)fig.o.updateMatrixWorld(true)
 for(let update of crowdBatches)update()
 }
 loot.forEach((o,i)=>{let c=me.crates[i];o.visible=!rewind&&!c.time;o.position.set(c.x,H*c.f,c.z);o.children.at(-1).rotation.y=elapsed*2})
 while(orbs.length<balls.length){
 let o=group(scene);oval(o,0,0,0,.15,.15,.15,0xde2027)
 mesh(o,new T.TorusGeometry(.149,.005,6,36),0xffe3b4);orbs.push(o)
 }
 orbs.forEach((o,i)=>{let b=balls[i];o.visible=!!b&&!rewind;if(b){o.position.set(b.x,b.f*H+.151,b.z);o.rotation.set(b.rx||0,0,b.rz||0)}})
 let lean=idx===me.id&&!rewind?(input.lean||0)*.46:0
 if(blocked(p.f,p.x-lean*cos(a),p.z+lean*sin(a),.1))lean=0
 let speed=p.gait||0,run=clamp((speed-1.5)/2.5,0,1),blend=min(1,speed/1.6),shake=prefs.bob?1:0
 let stride=p.step,t=elapsed,air=clamp(((p.maxE||60)-(p.e||0))/55,0,1)||0
 let bob=shake*blend*(.024+.039*run),kick=shake*max(0,1-(elapsed-(p.bump??-2))*5)
 let sway=lean+bob*.84*sin(stride),breathe=shake*(.004+air*.011)*sin(t*(2.2+air*3.8))
 let rig=camera.userData
 rig.eye=(rig.eye??1.64)+((p.low?1:1.64)- (rig.eye??1.64))*.19
 let turn=clamp((rig.yaw??p.a)-p.a,-.2,.2);rig.yaw=p.a
 rig.bank=(rig.bank||0)*.84+turn*.075
 eye=height(p)+rig.eye+bob*cos(stride*2)+breathe
 camera.position.set(p.x-sway*cos(a),eye,p.z+sway*sin(a))
 camera.rotation.set((p===me?pitch:0)+bob*.21*sin(stride*2)+kick*.056,a+PI,-lean*.16+bob*.31*sin(stride)+shake*rig.bank,'YXZ')
 let targetFov=prefs.fov+(run*7+kick*2+(p.threat||0)*3)*shake
 if(abs(camera.fov-targetFov)>.02){camera.fov+=(targetFov-camera.fov)*.1;camera.updateProjectionMatrix()}
 if(topView){camera.position.set(p.x,height(p)+4.5,p.z);camera.rotation.set(-PI/2,PI,0,'YXZ')}
 let release=clamp((elapsed-(p.release??-2))/.62,0,1)
 hand.visible=!rewind&&p===me&&!p.dead&&!topView&&!input.back
 let size=Math.tan(camera.fov*PI/360)/.75
 for(let arm of hand.userData.arms){
 let {side,wrist,palm,thumb,fingers,held}=arm
 let right=side===1,reach=right?sin(PI*release)**2:0
 let grip=right&&p.ball>0&&release>.74
 let swing=side*blend*sin(stride+.32),cycle=cos(stride+.32)*blend
 let amplitude=.027+.04*run,aspect=min(1,camera.aspect/1.24)
 wrist.position.set(side*(.231*aspect-.028*swing-.096*reach)*size,(-.251+.007*sin(3*t+side)+amplitude*swing+.018*run-.041*reach)*size,-.398-.083*swing-.214*reach)
 wrist.scale.setScalar(min(1,size)*max(.61,aspect))
 wrist.rotation.set(.16+.29*swing+.1*cycle-.22*reach,side*(.29+.14*swing),side*(grip?-.15:-1.03+.16*swing+.55*reach),'YXZ')
 palm.rotation.x=.07*cos(t*2)+reach*.29
 held.visible=grip
 if(grip)held.scale.setScalar(.087*min(1,(release-.74)*6))
 let curl=grip?.74:(.67+run*.25)*(1-reach*.96)
 for(let [j,finger] of fingers.entries()){
 finger.knuckle.rotation.x=curl*(.73+j*.09)
 finger.knuckle.rotation.y=side*(1.5-j)*(.043+.065*reach)
 finger.joint.rotation.x=curl*1.2
 finger.tip.rotation.x=curl*.77
 }
 thumb.rotation.set(.49+curl*.42,side*(.62-.39*curl),side*.21)
 }
 renderer.render(scene,camera)
}
