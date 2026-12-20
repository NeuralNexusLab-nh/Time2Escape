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
 let alleys=[]
 for(let s of [1,-1])for(let i=0;i<6;i++){
 let x=10+i*12,z=s>0?7:53,front=z+s*6,c=pick([[0x684b42,0x413739,0x85664a],[0x314044,0x463848,0x574a45],[0x22333c,0x473528,0x403531]][f]),open=rnd()*100<cfg.open
 // Two paired market blocks per side. Mirror the rear lanes across floors.
 let bay=(i+f+(s<0?3:0))%3
 if(bay!==0){
 const patch=(l,t,r,b)=>alleys.push([x+l,s>0?t:D-b,x+r,s>0?b:D-t])
 if(bay===1){
 patch(-3,3,3,6)
 patch(-4,9,0,13)
 patch(3,9,6,11)
 }else{
 patch(-5,1,0,6)
 patch(2,4,4,10)
 patch(-4,9,-1,13)
 }
 add(x,z,9,.18,.06,0xffe2ba,4.78,1)
 continue
 }
 for(let side of [-1,1])wall(x+side*6,z-s*.25,.35,12.5,4.9,c)
 wall(x,front,4,.45,4.9,c)
 add(x,front,12,.6,1.3,c,3.4)
 add(x,front+s*.35,11.8,.13,.07,0xffdfaa,3.36,1)
 signs.push([x,front+s*.34,4,s,i+(s<0?6:0)])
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
 // Offsets in each department leave short transverse aisles and staff-side passages.
 let palette=[[0x61473d,0x986b50,0x544047],[0x30464d,0x585060,0x324457],[0x564133,0x3b4b46,0x634832]][f]
 let units=[
 [[3,16,11,20],[14,16,19,24],[22,17,31,21],[35,16,38,22],[41,18,52,21],[56,16,64,20],[67,18,76,23],
 [7,23,11,32],[14,27,19,30],[14,33,18,42],[4,36,11,41],[22,39,29,44],[32,40,37,43],[43,40,54,44],[58,39,64,42],[67,35,71,44],[74,36,77,41],
 [27,24,30,35],[33,27,38,30],[42,29,46,31],[49,24,53,35],[61,23,65,29],[60,32,64,36],[68,26,72,32]],
 [[4,17,8,25],[11,16,21,19],[12,22,18,27],[24,16,29,20],[32,18,42,21],[45,16,50,23],[53,16,66,20],[69,16,76,25],
 [8,30,18,33],[8,36,11,44],[14,37,21,41],[24,40,34,44],[37,40,43,43],[46,38,51,44],[55,40,63,43],[66,36,76,40],
 [31,24,35,34],[38,24,41,29],[44,27,53,31],[45,34,52,35],[66,23,68,32],[71,28,73,33]],
 [[4,16,14,21],[17,17,20,29],[23,16,34,21],[37,17,42,20],[45,16,48,23],[51,18,64,21],[67,16,75,19],
 [7,24,14,27],[8,30,12,39],[15,33,23,37],[5,42,16,44],[19,40,27,44],[31,40,38,43],[41,39,49,43],[52,40,62,44],[65,38,70,43],[73,34,76,44],
 [23,25,24,34],[31,24,38,28],[31,31,35,36],[42,24,47,28],[40,31,47,33],[50,25,54,36],[65,23,68,34],[71,22,76,26]]
 ][f]
 units.push(...alleys)
 for(let [i,[left,top,right,bottom]] of units.entries()){
 let x=(left+right)/2,z=(top+bottom)/2,w=right-left,d=bottom-top,c=palette[i%3],tall=i%4!==2
 let h=tall?3.18:1.12
 wall(x,z,w,d,h,c)
 add(x,z,w+.1,d+.1,.08,0xb89163,h)
 add(x,z,w+.04,d+.04,.09,0x201e21,.1)
 if(tall){
 add(x,z,w+.06,d+.06,.045,0xffdda4,2.87,1)
 for(let side of [-1,1]){
 let wide=w>d,l=wide?w:d
 for(let j=0;j<floor(l/1.3);j++){
 let off=(j+.5)*1.3-l/2
 let ax=wide?x+off:x+side*(w/2+.02),az=wide?z+side*(d/2+.02):z+off
 add(ax,az,wide?1.17:.045,wide?.045:1.17,1.9,0x1d222a,.54)
 for(let r=0;r<3;r++){
 let y=.62+r*.57
 add(ax,az,wide?1.12:.12,wide?.12:1.12,.035,0xf6c988,y,1)
 for(let k of [-.33,0,.33])add(ax+(wide?k:0),az+(wide?0:k),wide?.21:.09,wide?.09:.21,.21+.08*(r%2),[0xd6b995,0xb46147,0x72918e][(i+r+j)%3],y+.04)
 }
 }
 }
 }else{
 for(let j=-1;j<=1;j++)add(x+j*w*.25,z,.48,.46,.3,0xe8cab1,h+.08)
 }
 }
 wall(7,23,1.1,1.1,4.94,0x776857)
 for(let r of ramps.filter(r=>r.f===f||r.f===f-1)){
 let low=r.f===f
 for(let dx of [-1.55,1.55])wall(r.x+dx,30,.15,10,1,0,true)
 wall(r.x,low?35:25,3,.1,1,0,true)
 }
 for(let x=4;x<80;x+=8)for(let z of [15,22,38,45]){
 add(x,z,5,.18,.07,0xffeed3,4.82,1)
 }
 for(let z of [13.6,46.4]){
 add(40,z,75,.84,.35,0x131923,4.42)
 add(40,z+(z<30?.45:-.45),75,.055,.048,0xffc990,4.46,1)
 }
 let L={units,items,signs,walls,cells,walk,spots:[]};levels[f]=L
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
