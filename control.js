'use strict'
let preferredInput='',keys={},mobile,stick={x:0,z:0},last=0,drag=null,gameButtons=[],fps=60,lastMap=0
function resetInput(){backYaw=backPitch=0;keys={};stick={x:0,z:0};drag=null;input={};$('stick').firstChild.style.transform=''}
let backYaw=0,backPitch=0,lockTime=-1000,locking=false,wasLocked=false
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
 if(code==='KeyE'||code==='RollBall'){if(input.back||keys.KeyR){notice(tr('先轉回前方再滾球|Face forward to roll|正面に戻ってください'));return}roll(me)}
 if(code==='KeyM')$('map').classList.toggle('big')
}
onkeydown=e=>{if(state==='menu')return
 if(state==='replay'){if(e.code==='Escape')results();return}
 if(e.code==='Tab'||e.code==='Space'||e.code==='KeyE')e.preventDefault()
 keys[e.code]=true;if(!e.repeat)action(e.code)}
onkeyup=e=>keys[e.code]=false
onblur=()=>{resetInput();if(state==='live'&&!me.dead)pause()}
$('pause').onclick=()=>state==='replay'||me.dead?results():pause()
$('map').onclick=()=>$('map').classList.toggle('big')
function look(x,y){if(state!=='live'||me.dead||me.lock||me.wait>0)return
 if(!Number.isFinite(x+y)||performance.now()-lockTime<80||abs(x)>550||abs(y)>550)return
 if(input.back||keys.KeyR){backYaw=clamp(backYaw-x*.00005*prefs.sens,-1.2,1.2);backPitch=clamp(backPitch-y*.00005*prefs.sens,-.8,.8);return}
 me.a-=x*.00005*prefs.sens;pitch=clamp(pitch-y*.00005*prefs.sens,-1.3,1.3)}
$('view').oncontextmenu=e=>e.preventDefault()
$('view').onpointerdown=e=>{
 if(state!=='live')return
 if(e.pointerType==='mouse'&&document.pointerLockElement){
 return}
 if(e.pointerType==='mouse'&&!mobile&&!me.dead){lockPointer();return}
 drag=e.pointerId;$('view').setPointerCapture(e.pointerId)}
$('view').onpointermove=e=>{if(!document.pointerLockElement&&e.pointerId===drag)look(e.movementX*2,e.movementY*2)}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement)look(e.movementX,e.movementY)})
onpointerup=e=>{if(e.pointerId===drag)drag=null;}
document.addEventListener('pointerlockchange',()=>{locking=false;let prev=wasLocked;wasLocked=document.pointerLockElement===$('view');if(wasLocked){lockTime=performance.now();drag=null}else if(prev&&state==='live'&&!mobile&&!me.dead)pause()})
let pad=$('stick')
function steer(e){let r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=max(r.width*.34,hypot(x,y));stick={x:x/d,z:-y/d};pad.firstChild.style.transform='translate('+stick.x*78+'%,'+(-stick.z*78)+'%)'}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);steer(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))steer(e)}
pad.onlostpointercapture=()=>{stick={x:0,z:0};pad.firstChild.style.transform=''}
function selectInput(type){
 if(state!=='live'||me.dead||prefs.touch)return
 if(preferredInput===type)return
 preferredInput=type
 if(!!mobile===(type==='touch'))return
 resetInput();touchSetup()
 if(mobile&&document.pointerLockElement)document.exitPointerLock?.()
}
window.addEventListener('pointerdown',e=>selectInput(e.pointerType==='touch'?'touch':'mouse'),true)
window.addEventListener('keydown',e=>{if(['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF'].includes(e.code))selectInput('mouse')},true)
function touchSetup(){
 mobile=!!prefs.touch||(preferredInput?preferredInput==='touch':!matchMedia('(any-pointer:fine)').matches&&(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1))
 $('hud').className=mobile?'mobile':'';$('touch').hidden=!mobile||me.dead;$('spectate').hidden=true
 if(me.dead){observer();return}
 $('touch').style.setProperty('--unit','clamp(40px,'+prefs.layout*.06+'vw,75px)')
 $('actions').innerHTML=''
 for(let [key,name,toggle] of [['KeyZ','↖'],['KeyR','↶'],['KeyX','↗'],['ControlLeft','蹲|Low|屈む',1],['ShiftLeft','快走|Rush|速歩',1],['KeyF','使用|Use|使う'],['RollBall','滾球|Roll|投球']]){
 if(me.h&&['ControlLeft','RollBall','KeyF'].includes(key))continue
 let b=document.createElement('button');b.ariaLabel=tr(name);b.innerHTML=icon(({KeyZ:'arrow-rotate-left',KeyX:'arrow-rotate-right',KeyR:'eye',KeyF:'hand',ShiftLeft:'person-running',ControlLeft:'person-arrow-down-to-line',RollBall:'baseball'})[key])+(key==='RollBall'||key==='KeyF'?'<small>'+tr(name)+'</small>':'');if(key==='RollBall')b.id='rollTouch';$('actions').append(b)
 b.onpointerdown=e=>{if(key==='RollBall'&&e.pointerType==='mouse')return;b.setPointerCapture(e.pointerId);keys[key]=toggle?!keys[key]:true;b.classList.toggle('active',keys[key]);action(key)}
 b.onlostpointercapture=()=>{if(!toggle){keys[key]=false;b.classList.remove('active')}}}
}
function controls(dt){
 let g=navigator.getGamepads?.()?.[0],axis=i=>abs(g?.axes[i])>.15?g.axes[i]:0,b=i=>g?.buttons[i]?.pressed
 if(g){look(axis(2)*dt*950,axis(3)*dt*950);['KeyF','ControlLeft','RollBall','KeyM','','','','RollBall','','Escape'].forEach((key,i)=>{if(b(i)&&!gameButtons[i])action(key);gameButtons[i]=b(i)})}
 input={x:stick.x+axis(0)+(+!!keys.KeyD)-(+!!keys.KeyA),z:stick.z-axis(1)+(+!!keys.KeyW)-(+!!keys.KeyS),back:keys.KeyR||b(4),low:keys.ControlLeft||keys.KeyC||b(1),fast:keys.ShiftLeft||keys.ShiftRight||b(5),lean:+!!keys.KeyX-+!!keys.KeyZ}
 if(!input.back){backYaw=0;backPitch=0}
 look((+!!keys.ArrowRight-+!!keys.ArrowLeft)*dt*850,(+!!keys.ArrowDown-+!!keys.ArrowUp)*dt*650)
}
function mini(p,list){
 let c=$('map').getContext('2d');c.setTransform(-6,0,0,-6,480,360);c.fillStyle='#152332';c.fillRect(0,0,80,60)
 for(let b of levels[p.f].walls){c.fillStyle=b.glass?'#557380':b.h>3?'#aabcca':'#688398';c.fillRect(b.x-b.w/2,b.z-b.d/2,b.w,b.d)}
 c.fillStyle='#36c8cc';for(let r of ramps)if(p.f===r.f||p.f===r.f+1){
 c.fillRect(r.x-1.5,25,3,10)
 c.save();c.translate(r.x,30);c.rotate(r.f===p.f?PI:0);c.fillStyle='#0e3540'
 c.beginPath();c.moveTo(0,3.7);c.lineTo(-1.3,.3);c.lineTo(1.3,.3);c.fill();c.restore();c.fillStyle='#36c8cc'
 }
 c.fillStyle='#b08aff';for(let l of lifts)c.fillRect(l.x-1.4,28,2.8,4)
 c.fillStyle='#ffca2a';for(let b of me.crates)if(b.f===p.f&&!b.time){c.fillStyle='#ffcd38';c.fillRect(b.x-1.85,b.z-1.55,3.7,3.1);c.fillStyle='#392500';c.fillRect(b.x-1.85,b.z+.2,3.7,.32);c.fillRect(b.x-.36,b.z-.35,.72,1.2)}
 if(me.dead)for(let q of list)if(q.f===p.f&&!q.dead){c.fillStyle=q.h?'#ff4455':'#7fe8ff';c.fillRect(q.x-.7,q.z-.7,1.4,1.4)
 if(q.h){c.beginPath();c.moveTo(q.x,q.z);c.arc(q.x,q.z,9,PI/2-q.a-q.view*PI/360,PI/2-q.a+q.view*PI/360);c.fillStyle='#ff445544';c.fill()}}
 c.translate(p.x,p.z);c.rotate(-p.a);c.fillStyle='white';c.beginPath();c.moveTo(0,3);c.lineTo(-1.7,-2);c.lineTo(1.7,-2);c.fill()
 c.resetTransform();c.fillStyle='white';c.font='bold 26px Arial';c.fillText((p.f+1)+'F',12,31);if($('map').className==='big'){c.font='bold 14px Arial';c.fillText(tr(['美妝 · 咖啡|Beauty · Café|コスメ','服飾 · 鞋包|Fashion|服飾','書店 · 玩具|Books · Toys|書店'][p.f]),65,30)}
}
function itemHud(hidden){
 const banner=$('lootBanner'),fx=$('rescue'),button=$('rollTouch')
 if(button)button.disabled=ready>0
 const html=hidden?'':(me.pickups||[]).filter(o=>o.until>elapsed).map(o=>'<div class="'+(o.gold?'goldItem':'ballItem')+'">'+icon(o.gold?'medal':'baseball')+o.text+'</div>').join('')
 if(banner.last!==html){banner.innerHTML=html;banner.last=html}
 const show=!hidden&&me.rescued!=null&&elapsed-me.rescued<1.65
 if(show&&fx.event!==me){
 fx.event=me
 fx.innerHTML='<div class="burst">'+Array.from({length:20},(_,i)=>'<i style="--angle:'+i*18+'deg;--radius:'+(10+i%4*3)+'vmin"></i>').join('')+'<strong>'+icon('medal')+'</strong><b>'+tr('免死金牌生效|Medal activated|メダル発動')+'</b></div>'
 }
 if(!show)fx.event=null
 fx.hidden=!show
}
function hud(list,i){
 let p=list[i],re=state==='replay'
 let tension=me.dead?0:me.threat||0
 $('hud').style.boxShadow=tension>.03?'inset 0 0 '+(10+17*tension)+'vmin rgba(124,0,10,'+(.55*tension)+')':'none'
 $('hud').classList.toggle('hunted',tension>.13)
 $('info').textContent=(me.dead?tr(p.h?'獵人|Hunter|ハンター':'逃亡者|Runner|逃走者'):mode)+' / '+list.filter(q=>!q.h&&!q.dead).length+' · '+cfg.hunters+(prefs.fps?' '+Math.round(fps)+' FPS':'')
 $('time').textContent=re?'REPLAY':ready?tr('躲藏 |Hide |隠れる ')+timeStr(ready):mode==='EXPLORE'?'∞':timeStr(clock)
 $('time').className=frenzy?'danger':''
 $('alerts').textContent=keys.Tab?tr('剩餘逃亡者 |Runners left |残り ')+list.filter(q=>!q.dead&&!q.h).length+' / '+cfg.runners:notices.filter(n=>n.t>elapsed).map(n=>n.s).join('\n')
 itemHud(re||me.dead||me.h)
 let inventory=(me.h?icon('crosshairs')+'HUNTER':'<span class="ballItem">'+icon('baseball')+tr('球|Ball|ボール')+' ×'+me.ball+'</span><span class="goldItem">'+icon('medal')+tr('免死金牌|Medal|メダル')+' ×'+me.gold+'</span>')+'<small>'+tr('體力 |Stamina |体力 ')+(isFinite(me.e)?Math.ceil(me.e)+'s':'∞')+'</small>' 
 if($('inventory').datasetKey!==inventory){$('inventory').datasetKey=inventory;$('inventory').innerHTML=inventory}
 $('vitals').hidden=me.dead;$('fill').style.width=(isFinite(me.e)?100*me.e/me.maxE:100)+'%';$('fill').style.background=me.e<20?'#ff3948':'white'
 let msg='',key=mobile?'':'[F] '
 if(me.wait>0&&!me.h)msg=tr('等待 |Wait |待機 ')+Math.ceil(me.wait)+'s'
 else if(me.lock)msg=tr('強制撿球|Fetch ball|回収中')
 else if(me.ramp)msg=tr('階梯 · 可加速|Stairs · Sprint available|階段でも加速可能')
 else if(me.crates.some(c=>inReach(me,c)))msg=me.ball>=cfg.limit&&me.gold>=cfg.medals?tr('道具已滿|Inventory full|持ち物がいっぱい'):key+tr('開箱 · 走近自動領取|Open · Auto pickup nearby|開ける · 接近で自動取得')
 else if(!me.h&&lifts.some(l=>hypot(l.x-me.x,l.z-me.z)<3.2))msg=key+tr('電梯|Lift|エレベーター')+(lift?.t>0?' '+Math.ceil(lift.t)+'s':'')
 else if(me.tired)msg=tr('體力耗盡|Exhausted|体力切れ')
 else if(!me.h&&ready>0&&elapsed<5)msg=tr('先找掩護，倒數結束後才能滾球|Find cover. Roll after the countdown.|隠れて、カウント終了後に投球')
 else if(!me.h&&ready>0&&elapsed<10)msg=tr('青色階梯兩端都可走 · 紫色電梯需等候|Cyan stairs go both ways · Purple lifts take time|青は階段、紫はエレベーター')
 else if(ready>0&&mode!=='EXPLORE')msg=me.h?tr('倒數後追捕 · 碰到逃亡者即可|Tag runners after countdown|開始後に逃走者にタッチ'):tr('先找掩體，黃色方塊是補給箱|Find cover. Yellow squares mark supplies.|物陰に隠れよう。黄色は補給箱')
 else if(me.ball&&!me.h&&people.some(h=>h.h&&h.seen&&h.target===me.id&&dist(me,h)<11))msg=mobile?tr('滾球引開獵人|Roll a ball to distract|ボールで誘導'):tr('E　滾球引開獵人|E　Distract hunter|E　ボールで誘導')
 else if(!mobile&&!document.pointerLockElement&&!me.dead)msg=tr('點擊控制視角|Click to look|クリックで視点操作')
 $('hint').textContent=me.dead?'':msg
 $('prompt').textContent=me.dead?'':mobile?tr('滑動轉向 · 點地圖放大|Swipe to look · Tap map|スワイプで視点操作'):me.h?tr('Shift 快走　R 回頭　M 地圖|Shift Rush　R Look back　M Map|Shift 速歩　R 後方　M 地図'):ready>0?tr('F 互動　Shift 快走　M 地圖|F Use　Shift Rush　M Map|F 使う　Shift 速歩　M 地図'):tr('E  滾球　 F  互動　 Shift  快走　 R  回頭　 M  地圖|E  Roll　 F  Use　 Shift  Rush　 R  Look back　 M  Map|E  投球　 F  使う　 Shift  速歩　 R  後方　 M  地図')
 let legend=me.dead?'':icon('box-open')+tr('寶箱|Case|箱')+'　'+icon('stairs')+tr('階梯|Stairs|階段')+'　'+icon('elevator')+tr('電梯|Lift|リフト')
 if($('legend').datasetKey!==legend){$('legend').innerHTML=legend;$('legend').datasetKey=legend}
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
