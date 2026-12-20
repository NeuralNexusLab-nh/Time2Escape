'use strict'
const {sin,cos,atan2,hypot,PI,abs,min,max,floor,random}=Math,clamp=(n,a,b)=>max(a,min(n,b))
const dist=(a,b)=>a.f===b.f?hypot(a.x-b.x,a.z-b.z):Infinity, angle=(a,b)=>atan2(b.x-a.x,b.z-a.z), point=(x,z,f)=>({x,z,f})
const spec={
 runners:[20,1,50,'逃亡者|Runners|逃走者'],hunters:[5,1,15,'獵人|Hunters|ハンター'],minutes:[10,1,120,'時間 min|Time min|時間 分'],prep:[30,0,120,'準備 s|Prep s|準備 秒'],speed:[5,1,10,'快走 m/s|Speed m/s|速歩 m/s'],hs:[6,1,10,'追捕 m/s|Chase m/s|追跡 m/s'],energy:[60,0,300,'體力 s|Energy s|体力 秒'],he:[100,0,300,'獵人體力 s|Hunter energy s|ハンター体力'],regen:[1,0,5,'恢復倍率|Recovery|回復倍率'],sight:[47,5,150,'視距 m|Sight m|視距離 m'],vision:[138,10,360,'視角 °|Vision °|視野 °'],peek:[50,0,100,'探頭 %|Peek %|覗く %'],light:[40,5,100,'照明 %|Lighting %|照明 %'],open:[45,0,100,'開店 %|Open shops %|開店 %'],boxes:[1,0,10,'每層寶箱|Cases / floor|各階の箱'],cool:[30,1,300,'冷卻 s|Respawn s|再配置 秒'],chance:[25,0,100,'金牌 %|Medal %|メダル %'],limit:[3,0,20,'球上限|Ball limit|ボール上限'],medals:[1,0,10,'金牌上限|Medal limit|メダル上限'],initial:[1,0,20,'起始球|Initial balls|初期ボール'],rush:[90,0,600,'狂暴 s|Frenzy s|暴走 秒'],seed:[0,0,999999,'地圖種子|Map seed|シード'],hunt:[0,0,1,'扮演獵人 1|Hunter role 1|ハンター役 1']}
function clean(v={}){return Object.fromEntries(Object.entries(spec).map(([k,[d,l,h]])=>[k,Number.isInteger(v[k])?clamp(v[k],l,h):d]))}
function checksum(s){let h=7;for(let c of s)h=(Math.imul(h,31)+c.charCodeAt(0))>>>0;return h.toString(36)}
function encode(o){let s=Object.values(clean(o)).map(x=>x.toString(36)).join('.');return 'T2E-1-'+s+'-'+checksum(s)}
function decode(s){let [a,b,c,d,...rest]=s.trim().split('-'),keys=Object.keys(spec)
if(a!='T2E'||b!='1'||!c||rest.length||checksum(c)!=d||c.split('.').length!=keys.length)throw Error()
let v=clean(Object.fromEntries(c.split('.').map((x,i)=>[keys[i],parseInt(x,36)])))
if(encode(v)!=s.trim())throw Error();return v}
const W=80,D=60,H=5,lifts=[{x:4,z:30},{x:76,z:30}],ramps=[]
for(let f=0;f<2;f++)for(let x of [23,57])ramps.push({x:x+f*4,f,z:25})
let cfg,levels,people,me,balls,clock,elapsed,ready,frenzy,seed,mode,events,ended,watch,record,rolls
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[floor(rnd()*a.length)]
function mall(f){
 let walls=[],items=[],signs=[],cells=Array.from({length:W*D},()=>[]),walk=new Uint8Array(W*D)
 function add(x,z,w,d,h,color,y=0,type=0){items.push({x,z,w,d,h,color,y,type})}
 function wall(x,z,w,d,h=4.9,color=0x424959,glass=false){
 let b={x,z,w,d,h,glass};walls.push(b)
 if(color)add(x,z,w,d,h,color)
 for(let j=max(0,floor(z-d/2-1));j<min(D,z+d/2+1);j++)for(let i=max(0,floor(x-w/2-1));i<min(W,x+w/2+1);i++)cells[i+j*W].push(b)}
 for(let x of [0,80])wall(x,30,.5,60)
 for(let z of [0,60])wall(40,z,80,.5)
 if(f){wall(40,30,17,11,1.1,0,true)
 for(let y of [.05,.58,1.05]){
 for(let z of [24.5,35.5])add(40,z,17,.08,.07,0xb5cbd7,y)
 for(let x of [31.5,48.5])add(x,30,.08,11,.07,0xb5cbd7,y)}
 for(let x of [32,36,40,44,48])for(let z of [24.5,35.5])add(x,z,.05,.05,1.08,0xacbac8)}
 let n=0
 for(let s of [1,-1])for(let i=0;i<6;i++){
 let x=10+i*12,z=s>0?7:53,front=z+s*6,c=pick([[0x684b42,0x413739,0x85664a],[0x314044,0x463848,0x574a45],[0x22333c,0x473528,0x403531]][f]),open=rnd()*100<cfg.open
 // Larger anchor stores span two or three bays, with connecting aisles.
 let divisions=[[0,1,2,4,5,6],[0,2,3,4,6],[0,1,3,6]][f]
 if(divisions.includes(i))wall(x-6,z,.35,12,4.9,c)
 if(i===5)wall(x+6,z,.35,12,4.9,c)
 wall(x,front,4,.45,4.9,c)
 add(x,front,12,.6,1.3,c,3.4)
 add(x,front+s*.35,11.8,.13,.07,0xffdfaa,3.36,1)
 signs.push([x,front+s*.34,4,s,n++])
 for(let k of [-1,1]){
 if(!open){wall(x+k*4,front,4,.1,1,0,true);add(x+k*4,front,4,.08,.12,0xff2935,.93);for(let j of [2.2,5.8])add(x+k*j,front,.12,.12,1,0xcccccc)}
 if(f===2&&i>=3){
 wall(x+k*3,z,1.1,6,2.1,0x654731)
 for(let row=0;row<5;row++)for(let book=0;book<24;book++){
 add(x+k*3,z-2.86+book*.246,1.14,.219,.31,[0x7a957f,0xa4967f,0xcc973f,0x72342e,0xb9b6ac,0x284560][(book*7+row+i)%6],.13+row*.4)}
 }else if(f===1){
 wall(x+k*3,z,1.15,5,1.74,0,true)
 for(let side of [-1,1])add(x+k*3,z+side*2.44,.085,.085,1.82,0x999899)
 add(x+k*3,z,.09,5,.08,0xcccccc,1.78)
 for(let a=-9;a<=9;a++)add(x+k*3,z+a*.25,.85,.2,1.05,[0xb29275,0x464353,0x879089,0x5d2733][floor((a+9)/5)],.56)
 }else{
 wall(x+k*3,z,1.2,5,f===2?1:1.18,0x383340)
 for(let a=-2;a<=2;a++)add(x+k*3,z+a,1,.72,.5,pick([0xcb7949,0xfaf4d0,0x3e8995,0x933047]),f===2?1:1.18)
 }
 }
 add(x,z,8,.3,.05,0xffe2ba,4.8,1)
 }
 for(let x of [3,77]){
 wall(x,30,3,5,4.9,0x222d39)
 add(x+(x<40?1.52:-1.52),30,.05,3,3.3,0x919ca5)
 add(x+(x<40?1.56:-1.56),30,.08,.05,3.3,0x252936)
 add(x+(x<40?1.6:-1.6),30,.15,.9,.14,0x49ffdc,3.6,1)
 }
 for(let x of [7,19,31,49,63,73])for(let z of [16,23,37,44]){
 wall(x,z,1.25,1.25,4.95,0x9d9185)
 for(let y of [.1,4.2])add(x,z,1.34,1.34,.14,0xffdc9d,y,1)
 }
 for(let x of [[11,69,35,45],[10,70,30,48],[12,68,33,46]][f])for(let z of [19,41]){
 let h=f===1?1.85:1.12
 wall(x,z,6,1.6,h,0x724c40);add(x,z,6.1,1.7,.1,0xecd5b9,h)
 wall(x+(rnd()<.5?-2.4:2.4),z+(z<30?2:-2),1.2,3,h,0x734d42)
 }
 if(f===0){
 for(let x of [9,69])for(let z of [27,32]){
 wall(x,z,4,1.25,1.14,0x25262d)
 add(x,z,4.05,1.28,.08,0xf4d9b2,1.14,1)
 for(let j=-5;j<=5;j++){add(x+j*.31,z,.16,.21,.26,0xcf997b,1.22);add(x+j*.31,z,.095,.12,.078,0xd1bd88,1.48)}
 }
 }else if(f===1){
 for(let x of [10,68])for(let z of [26,30,34]){
 wall(x,z,5.6,1.25,1.38,0x733f31)
 for(let j=-2;j<=2;j++)add(x+j,z,.88,.97,.23,[0xcbac89,0x93aebb,0x393b46][(j+2)%3],1.38)}
 }else for(let x of [10,15,65,70])for(let z of [26,34]){
 wall(x,z,1.6,2,1.1,0x554237);add(x,z,1.8,2.1,.12,0xc69d67,1.1)
 if(f===2)wall(x,z+2,1,1,.8,0xb44430)
 }
 for(let r of ramps.filter(r=>r.f===f||r.f===f-1)){
 let low=r.f===f
 for(let dx of [-1.55,1.55])wall(r.x+dx,30,.15,10,1,0,true)
 wall(r.x,low?35:25,3,.1,1,0,true)
 }
 // Offset stalls and benches keep diagonal routes open.
 for(let x of [6,15,24,32,48,56,65,74])for(let z of [18,42]){
 if([32,48].includes(x))continue
 let h=f===1?1.55:.94
 wall(x,z,2.7,1.15,h,0x573c32)
 add(x,z,2.84,1.29,.085,0xc8ae8e,h)
 for(let j=-1;j<=1;j++)add(x+j*.79,z,.44,.54,.34,[0xac6246,0xf0dcb5,0x446874][j+1],h+.085)
 add(x,z,2.8,1.23,.035,0xffbd6a,.15,1)
 }
 for(let x of [12,68])for(let z of [22,38])wall(x,z,1.22,1.22,1.42,0,true)
 for(let x of [16,64,30,50])for(let z of [27,33]){
 let dir=x<40?1:-1
 wall(x,z,1,3,1.08,0x4e3830)
 add(x,z,1.08,3.04,.13,0xbb8e60,1.07)
 add(x+dir*.39,z,.12,3,1.35,0x906349)
 }
 for(let z of [27.6,32.4])for(let x of [35,45]){
 if(f)continue
 wall(x,z,3.6,1.1,1.05,0x362932)
 add(x,z,3.74,1.24,.08,0xd9c19b,1.05)
 add(x,z,3.64,1.14,.045,0xffbf7b,.86,1)
 add(x+.93,z,.78,.25,.48,0x151a23,1.13)
 }
 for(let x of [21,59])for(let z of [15,45]){
 wall(x,z,1.8,.32,2.68,0x172431)
 for(let j of [-1,1])add(x+j*.84,z,.044,.35,2.62,0xffe2af,0,1)
 }
 for(let x=4;x<80;x+=8)for(let z of [15,22,38,45]){
 add(x,z,5,.18,.07,0xffeed3,4.82,1)
 }
 for(let z of [13.6,46.4]){
 add(40,z,75,.84,.35,0x131923,4.42)
 add(40,z+(z<30?.45:-.45),75,.055,.048,0xffc990,4.46,1)
 }
 for(let z of [16,23,37,44])for(let x of [7,19,31,49,63,73]){
 add(x,z,1.45,1.45,.17,0x262735,.02)
 for(let side of [-1,1]){
 add(x+.635*side,z,.025,1.18,3.91,0x524138,.28)
 add(x,z+.635*side,1.18,.025,3.91,0x4e3931,.28)
 for(let j=-3;j<=3;j++)add(x+j*.15,z+.662*side,.062,.045,3.87,0x896145,.28)
 }
 }
 let L={items,signs,walls,cells,walk,spots:[]};levels[f]=L
 for(let i=0;i<W*D;i++){let x=i%W+.5,z=floor(i/W)+.5
 if(!blocked(f,x,z,.34)&&!ramps.some(r=>abs(x-r.x)<1.7&&abs(z-30)<5.2))walk[i]=1}
 let q=[40+36*W],seen=new Set(q)
 for(let i of q){for(let j of [i+1,i-1,i+W,i-W])if(walk[j]&&!seen.has(j)&&!blocked(f,(i%W+j%W+1)/2,(floor(i/W)+floor(j/W)+1)/2,.32)){seen.add(j);q.push(j)}
 if(i%W>1&&i%W<78)L.spots.push(point(i%W+.5,floor(i/W)+.5,f))}
 L.supplies=L.spots.filter(o=>o.z>14&&o.z<46&&o.x>6&&o.x<74&&!blocked(f,o.x,o.z,.86)&&ramps.every(r=>abs(r.x-o.x)>2.6||abs(o.z-30)>6.8))
}
function blocked(f,x,z,p=.29,eye=0){
 if(x<.3||z<.3||x>=W-.3||z>=D-.3)return true
 return levels[f].cells[floor(x)+W*floor(z)].some(b=>(!eye||!b.glass&&b.h>=eye)&&abs(b.x-x)<b.w/2+p&&abs(b.z-z)<b.d/2+p)}
function clear(a,b,eye=1.55,p=0){
 let n=Math.ceil(dist(a,b)*4);if(!isFinite(n))return false
 for(let i=1;i<n;i++)if(blocked(a.f,a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n,p,eye))return false
 return true}
function path(a,t){
 let start=floor(a.x)+W*floor(a.z),goal=floor(t.x)+W*floor(t.z),L=levels[a.f]
 let q=[start],prev=new Int16Array(W*D),best=start,d=1e6;prev[start]=-1
 for(let i of q){
 let h=abs(i%W-goal%W)+abs(floor(i/W)-floor(goal/W))
 if(h<d){best=i;d=h}if(!h)break
 for(let j of [i+1,i-1,i+W,i-W])if(!prev[j]&&L.walk[j]){prev[j]=i;q.push(j)}}
 let out=[];for(let i=best;i!==start;i=prev[i])out.push(point(i%W+.5,floor(i/W)+.5,a.f))
 return out
}
