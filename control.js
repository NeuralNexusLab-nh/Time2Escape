'use strict'
let keys={},mobile,stick={x:0,z:0},last=0,drag=null,gameButtons=[],fps=60,lastMap=0
function resetInput(){keys={};stick={x:0,z:0};drag=null;input={};$('stick').firstChild.style.transform=''}
let locking=false,wasLocked=false
function lockPointer(){
 if(document.pointerLockElement||locking||me.dead)return
 locking=true
 try{let req=$('view').requestPointerLock();req?.catch(()=>{locking=false})}catch{locking=false}
}
document.addEventListener('pointerlockerror',()=>{locking=false})

function action(code){
 if(state!=='live')return
 if(code==='Escape'){if(me.dead)results();else pause();return}
 if(me.dead)return
 if(code==='KeyF')use()
 if(code==='KeyQ'||code==='KeyE'||code==='Space')roll(me)
 if(code==='KeyM')$('map').classList.toggle('big')
}
onkeydown=e=>{if(state==='menu')return
 if(state==='replay'){if(e.code==='Escape')results();return}
 if(e.code==='Tab'||e.code==='Space')e.preventDefault()
 keys[e.code]=true;if(!e.repeat)action(e.code)}
onkeyup=e=>keys[e.code]=false
onblur=()=>{resetInput();if(state==='live'&&!me.dead)pause()}
$('pause').onclick=()=>state==='replay'||me.dead?results():pause()
$('map').onclick=()=>$('map').classList.toggle('big')
function look(x,y){if(state!=='live'||me.dead||me.lock||me.wait>0)return
 me.a-=x*.00005*prefs.sens;pitch=clamp(pitch-y*.00005*prefs.sens,-1.3,1.3)}
$('view').oncontextmenu=e=>e.preventDefault()
$('view').onpointerdown=e=>{
 if(state!=='live')return
 if(e.pointerType==='mouse'&&document.pointerLockElement){
 if(e.button===2)keys.aim=true;return}
 if(e.pointerType==='mouse'&&!mobile&&!me.dead){lockPointer();return}
 drag=e.pointerId;$('view').setPointerCapture(e.pointerId)}
$('view').onpointermove=e=>{if(!document.pointerLockElement&&e.pointerId===drag)look(e.movementX*2,e.movementY*2)}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement)look(e.movementX,e.movementY)})
onpointerup=e=>{if(e.pointerId===drag)drag=null;if(e.button===2)keys.aim=false}
document.addEventListener('pointerlockchange',()=>{locking=false;let prev=wasLocked;wasLocked=document.pointerLockElement===$('view');if(wasLocked)drag=null;else if(prev&&state==='live'&&!mobile&&!me.dead)pause()})
let pad=$('stick')
function steer(e){let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=max(r.width*.34,hypot(x,y));stick={x:x/d,z:-y/d};pad.firstChild.style.transform='translate('+stick.x*78+'%,'+(-stick.z*78)+'%)'}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)}
pad.onlostpointercapture=()=>{stick={x:0,z:0};pad.firstChild.style.transform=''}
function touchSetup(){
 mobile=prefs.touch||matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&!matchMedia('(pointer:fine)').matches
 $('hud').className=mobile?'mobile':'';$('touch').hidden=!mobile||me.dead;$('spectate').hidden=true
 if(me.dead){observer();return}
 $('touch').style.setProperty('--unit','clamp(40px,'+prefs.layout*.06+'vw,75px)')
 $('actions').innerHTML=''
 for(let [key,name,toggle] of [['KeyZ','↖'],['KeyR','↶'],['KeyX','↗'],['ControlLeft','蹲|Low|屈む',1],['ShiftLeft','快走|Rush|速歩',1],['KeyF','使用|Use|使う'],['Space','滾球|Roll|投球']]){
 if(me.h&&['ControlLeft','Space','KeyF'].includes(key))continue
 let b=document.createElement('button');b.textContent=tr(name);$('actions').append(b)
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[key]=toggle?!keys[key]:true;b.classList.toggle('active',keys[key]);action(key)}
 b.onlostpointercapture=()=>{if(!toggle){keys[key]=false;b.classList.remove('active')}}}
}
function controls(dt){
 let g=navigator.getGamepads?.()?.[0],axis=i=>abs(g?.axes[i])>.15?g.axes[i]:0,b=i=>g?.buttons[i]?.pressed
 if(g){look(axis(2)*dt*950,axis(3)*dt*950);['KeyF','ControlLeft','Space','KeyM','','','','Space','','Escape'].forEach((key,i)=>{if(b(i)&&!gameButtons[i])action(key);gameButtons[i]=b(i)})}
 input={x:stick.x+axis(0)+(+!!keys.KeyD)-(+!!keys.KeyA),z:stick.z-axis(1)+(+!!keys.KeyW)-(+!!keys.KeyS),back:keys.KeyR||b(4),low:keys.ControlLeft||keys.KeyC||b(1),fast:keys.ShiftLeft||keys.ShiftRight||b(5),lean:+!!keys.KeyX-+!!keys.KeyZ}
 look((+!!keys.ArrowRight-+!!keys.ArrowLeft)*dt*850,(+!!keys.ArrowDown-+!!keys.ArrowUp)*dt*650)
}
function mini(p,list){
 let c=$('map').getContext('2d');c.setTransform(-6,0,0,-6,480,360);c.fillStyle='#0c1320';c.fillRect(0,0,80,60)
 for(let b of levels[p.f].walls){c.fillStyle=b.glass?'#748694':'#4c5b6d';c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)}
 c.fillStyle='#36c8cc';for(let r of ramps)if(p.f===r.f||p.f===r.f+1)c.fillRect(r.x-1.5,25,3,10)
 c.fillStyle='#b08aff';for(let l of lifts)c.fillRect(l.x-1.4,28,2.8,4)
 c.fillStyle='#ffca2a';for(let b of me.crates)if(b.f===p.f&&!b.time)c.fillRect(b.x-1.55,b.z-1.55,3.1,3.1)
 if(me.dead)for(let q of list)if(q.f===p.f&&!q.dead){c.fillStyle=q.h?'#ff4455':'#7fe8ff';c.fillRect(q.x-.7,q.z-.7,1.4,1.4)
 if(q.h){c.beginPath();c.moveTo(q.x,q.z);c.arc(q.x,q.z,9,PI/2-q.a-q.view*PI/360,PI/2-q.a+q.view*PI/360);c.fillStyle='#ff445544';c.fill()}}
 c.translate(p.x,p.z);c.rotate(-p.a);c.fillStyle='white';c.beginPath();c.moveTo(0,3);c.lineTo(-1.7,-2);c.lineTo(1.7,-2);c.fill()
 c.resetTransform();c.fillStyle='white';c.font='bold 26px Arial';c.fillText((p.f+1)+'F',12,31)
}
function hud(list,i){
 let p=list[i],re=state==='replay'
 $('info').textContent=(me.dead?'#'+(i+1):mode)+' / '+list.filter(q=>!q.h&&!q.dead).length+' · '+cfg.hunters+(prefs.fps?' '+Math.round(fps)+' FPS':'')
 $('time').textContent=re?'REPLAY':ready?tr('躲藏 |Hide |隠れる ')+timeStr(ready):mode==='EXPLORE'?'∞':timeStr(clock)
 $('time').className=frenzy?'danger':''
 $('alerts').textContent=keys.Tab?list.map(q=>(q.dead?'×':'')+(q.h?'H':'#')+(q.id+1)).join(' '):notices.filter(n=>n.t>elapsed).map(n=>n.s).join('\n')
 $('inventory').textContent=(me.h?'HUNTER':'● '+me.ball+'　◆ '+me.gold)+'　'+(isFinite(me.e)?Math.ceil(me.e):'∞')
 $('vitals').hidden=me.dead;$('fill').style.width=(isFinite(me.e)?100*me.e/me.maxE:100)+'%';$('fill').style.background=me.e<20?'#ff3948':'white'
 let msg='',key=mobile?'':'[F] '
 if(me.wait>0)msg='Ⅱ '+Math.ceil(me.wait)
 else if(me.lock)msg=tr('強制撿球|Fetch ball|回収中')
 else if(me.ramp)msg=tr('手扶梯 · 步行|Stairs · Walk|階段・徒歩')
 else if(me.crates.some(c=>!c.time&&dist(c,me)<1.9))msg=key+tr('開啟寶箱|Open case|箱を開ける')
 else if(!me.h&&lifts.some(l=>hypot(l.x-me.x,l.z-me.z)<3.2))msg=key+tr('電梯|Lift|エレベーター')+(lift?.t>0?' '+Math.ceil(lift.t)+'s':'')
 else if(me.tired)msg=tr('體力耗盡|Exhausted|体力切れ')
 else if(keys.aim&&me.ball)msg='Q / E　●　5 m/s'
 else if(!mobile&&!document.pointerLockElement&&!me.dead)msg=tr('點擊控制視角|Click to look|クリックで視点操作')
 $('hint').textContent=me.dead?'':msg
 if(performance.now()-lastMap>70){mini(p,list);lastMap=performance.now()}
}
function frame(now){
 requestAnimationFrame(frame)
 if(state==='menu')return
 let dt=clamp((now-last)/1000,.001,.18);last=now;fps=.95*fps+.05/dt
 if(state==='live'){
 if(!me.dead&&!mobile&&!document.pointerLockElement&&$('view').requestPointerLock&&!navigator.getGamepads?.()?.[0]){
  draw(people,watch);hud(people,watch);$('hint').textContent=tr('點一下鎖定滑鼠並開始  ·  Esc 暫停|Click to capture mouse  ·  Esc to pause|クリックで視点固定  ·  Esc で停止');return
 }
 controls(dt);if(state!=='live')return
 for(let left=dt;left>0&&!ended;left-=1/60)tick(min(1/60,left))
 if(ended)return
 draw(people,watch);hud(people,watch)
 }else{
 replayAt=(replayAt+dt*15*rate)%hist.length;$('seek').value=floor(replayAt)
 let list=hist[floor(replayAt)];draw(list,watch,true);hud(list,watch)}
}
language();home();requestAnimationFrame(frame)
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{})
