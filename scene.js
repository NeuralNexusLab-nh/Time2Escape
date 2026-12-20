'use strict'
const T=THREE,V=T.Vector3
let renderer,scene,camera,figures,loot,orbs,hand,pitch=0,quality,ghosts,eye,topView=false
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
 scene=new T.Scene;scene.background=new T.Color(0x566c81);scene.fog=new T.FogExp2(0x394856,.022)
 camera=new T.PerspectiveCamera(prefs.fov,1,.045,145);scene.add(camera);resize()
 let power=cfg.light/40
 scene.add(new T.HemisphereLight(0xe9f2ff,0x9696aa,1.26*power))
 let sun=new T.DirectionalLight(0xffedcf,1.18*power);sun.position.set(4,10,3);scene.add(sun)
 const glow=color=>new T.MeshBasicMaterial({color}),metal=new T.MeshStandardMaterial({color:0xabb6bb,metalness:.35,roughness:.24})
 function batch(items,mat){
 if(!items.length)return
 let inst=new T.InstancedMesh(new T.BoxGeometry(),mat,items.length),m=new T.Matrix4
 items.forEach(({x,y,z,w,h,d,color},i)=>{inst.setMatrixAt(i,m.makeScale(w,h,d).setPosition(x,y+h/2,z));inst.setColorAt(i,new T.Color(color))});scene.add(inst)}
 let pool=[],lights=[]
 const shops=['MAISON','Nº 06','L U M E','ASTER','ORBIT','A U R A','MOTIF','NORD','KIRI','OAK & INK','FORM','ATLAS','STUDIO','SORA','FIELD','LAYER','NEON','MUSE','UNION','WAVE','ISLAND','VISTA','NOVA','RAY','CINEMA','NOODLE','C A F É','ARCADE','RAMEN','MINT','BISTRO','PLAY','SUSHI','TEA','BON','NIGHT']
 function plaque(x,y,z,a,text,w,h,col='#fff2ca',bg='#181f2a'){
 let tex=paint(512,96,c=>{c.fillStyle=bg;c.fillRect(0,0,512,96);c.font='bold 54px Arial';c.fillStyle=col;c.textAlign='center';c.fillText(text,256,67,486)})
 let o=mesh(scene,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}),x,y,z);o.rotation.y=a}
 levels.forEach((L,f)=>{
 let Y=f*H
 for(let o of L.items)(o.type?lights:pool).push({...o,y:Y+o.y})
 for(let [x,z,y,s,n] of L.signs)plaque(x,Y+y,z,s>0?0:PI,shops[f*12+n],4.6,.85)
 for(let x of [4.6,75.4])plaque(x,Y+2.8,30,x<40?PI/2:-PI/2,'LIFT   /   0'+(f+1),2.2,.46,'#7fffe4')
 for(let z of [21,39])for(let s of [1,-1])plaque(40,Y+3.6,z+.04*s,s<0?PI:0,'↖   '+(f+1)+'F    /    '+['ATRIUM','FASHION','CINEMA'][f]+'   ↗',5.3,.91)
 let tex=paint(2048,1536,c=>{
 c.fillStyle='#626978';c.fillRect(0,0,2048,1536)
 for(let i=0;i<55000;i++){c.fillStyle='rgba(232,215,192,.06)';c.fillRect(random()*2048,random()*1536,random()*5,1)}
 c.scale(25.6,25.6)
 for(let i=0;i<80;i+=2)for(let j=0;j<60;j+=2){c.strokeStyle='#232b3680';c.lineWidth=.026;c.strokeRect(i,j,2,2)}
 for(let z of [14,22,38,46]){c.fillStyle='#ceb896';c.fillRect(0,z,80,.09)}
 for(let o of L.items)if(o.type&&o.y>3){let grad=c.createRadialGradient(o.x,o.z,0,o.x,o.z,5);grad.addColorStop(0,'#ffedcc66');grad.addColorStop(1,'#ffffef00');c.fillStyle=grad;c.fillRect(o.x-5,o.z-5,10,10)}
 for(let b of L.walls)if(!b.glass){c.fillStyle='#141927aa';c.shadowBlur=20;c.shadowColor='#090911';c.fillRect(b.x-b.w/2-.06,b.z-b.d/2-.06,b.w+.12,b.d+.12)}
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
 loot=me.crates.map(c=>{
 let o=group(scene);block(o,0,.36,0,.96,.69,.63,0xc28019)
 for(let y of [.09,.48,.7])block(o,0,y,0,1,.055,.67,glow(0xffdb61))
 for(let x of [-.32,.32])block(o,x,.38,0,.064,.72,.7,0x633614)
 let icon=block(o,0,1.34,0,.29,.29,.29,glow(0xffcf3f));icon.rotation.z=.78
 return o})
 orbs=[];hand=group(camera)
 oval(hand,.25,-.235,-.39,.074,.055,.12,me.h?0xeeeeee:0xc58b69)
 oval(hand,.25,-.16,-.42,.089,.089,.089,0xec242b)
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
 oval(elbow,0,-.34,.015,.054,.094,.061,h?white:skin)
 tube(leg,0,-.2,0,.102,.078,.47,pants)
 let knee=group(leg,0,-.416,0)
 tube(knee,0,-.19,0,.08,.06,.41,pants)
 oval(knee,0,-.42,.049,.078,.065,.156,h?0x0a0c13:white)
 limbs.push({arm,leg,knee,s})}
 return {o,body,limbs,head}
}
function draw(list,idx,rewind=false){
 let p=list[idx]||me,a=p.a+(input.back?PI:0)
 figures.forEach(({o,body,limbs,head},i)=>{
 let q=list[i];o.visible=!!q&&(i!==idx||topView)&&hypot(p.x-q.x,p.z-q.z)<55&&abs(height(q)-height(p))<9
 if(!o.visible)return
 o.position.set(q.x,height(q),q.z);o.rotation.y=q.a;o.scale.y=q.low?.68:1
 body.rotation.x=q.pickup?1.12:.045;body.rotation.z=q.lean||0;head.rotation.y=(q.lean||0)*2
 for(let l of limbs){let v=l.s*sin(q.step)*(q.move||rewind?.48:.06);l.leg.rotation.x=v;l.knee.rotation.x=max(0,-v)*.72;l.arm.rotation.x=-v-(q.pickup?.85:0)}
 })
 loot.forEach((o,i)=>{let c=me.crates[i];o.visible=!rewind&&!c.time;o.position.set(c.x,H*c.f,c.z);o.children.at(-1).rotation.y=elapsed*2})
 while(orbs.length<balls.length)orbs.push(oval(scene,0,0,0,.15,.15,.15,0xff2225))
 orbs.forEach((o,i)=>{let b=balls[i];o.visible=!!b&&!rewind;if(b)o.position.set(b.x,b.f*H+.16,b.z)})
 let lean=idx===me.id&&!rewind?(input.lean||0)*.46:0
 if(blocked(p.f,p.x-lean*cos(a),p.z+lean*sin(a),.1))lean=0
 eye=height(p)+(p.low?1:1.64)+(p.move&&prefs.bob?.027*sin(p.step*2):0)
 camera.position.set(p.x-lean*cos(a),eye,p.z+lean*sin(a))
 camera.rotation.set(p===me?pitch:0,a+PI,-lean*.16,'YXZ')
 if(topView){camera.position.set(p.x,height(p)+4.5,p.z);camera.rotation.set(-PI/2,PI,0,'YXZ')}
 hand.visible=!rewind&&p===me&&!p.h&&!!p.ball&&!p.dead&&!topView
 hand.position.y=-.015+.008*cos(p.step)-max(0,(p.lastRoll||0)-elapsed)*.5
 renderer.render(scene,camera)
}
