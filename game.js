'use strict'
let input={},hist=[],nextFrame=0,notices=[],lift=null,stats,killer,liveTime
function startWorld(m,options){
 mode=m;cfg=clean(options);seed=cfg.seed||1+floor(random()*999998);cfg.seed=seed
 levels=[];[0,1,2].forEach(mall)
 events=[];balls=[];people=[];elapsed=0;clock=cfg.minutes*60;ready=m==='EXPLORE'?0:cfg.prep;frenzy=ended=false;hist=[];nextFrame=watch=killer=liveTime=0;notices=[];lift=null
 stats={metres:0,rolls:0,saves:0,catches:0,boxes:0}
 function spawn(h,i){
 let maxE=(h?cfg.he:cfg.energy)||Infinity
 let p={f:0,h,id:people.length,a:h?0:PI,maxE,e:maxE,tired:false,wait:0,rest:0,step:0,think:rnd()*.2,view:cfg.vision,focus:0,ball:h?0:min(cfg.initial,cfg.limit),gold:0,crates:[],immune:0,move:0,peek:0,noise:0,lean:0,route:[],mood:i%5}
 p.x=h?36+i%8:40+((i+4)%9-4)*.8
 p.z=h?25.8-floor(i/8)*.85:36.4-floor(i/9)*.83
 if(blocked(0,p.x,p.z,.32)){let spot=levels[0].spots.filter(q=>!people.some(o=>dist(o,q)<.63)).sort((a,b)=>dist(a,p)-dist(b,p))[0];Object.assign(p,spot)}
 if(!h)for(let L of levels)for(let j=0;j<cfg.boxes;j++)p.crates.push({...supplySpot(L,p),time:0})
 p.nextFloor=h?8+(i%3)*6:4+(i%5)*3
 if(!h&&i>0&&i%3)p.transfer=i%3
 people.push(p);return p}
 for(let i=0;i<cfg.runners;i++)spawn(false,i)
 if(m!=='EXPLORE')for(let i=0;i<cfg.hunters;i++)spawn(true,i)
 me=people[cfg.hunt&&m!=='EXPLORE'?cfg.runners:0];watch=me.id
}
function notice(s){notices.push({s,t:elapsed+2.7});notices=notices.slice(-3)}
function sound(p,r,k){
 events.push({...point(p.x,p.z,p.f),r,t:elapsed+1,k})
 audioAt(p,k)
}
function roll(p,a=p.a){
 if(!p.ball||p.dead||p.h||p.ramp||p.lastRoll>elapsed){
 if(p===me&&!p.h&&!p.dead)notice(tr(p.ramp?'請離開階梯再滾球|Leave stairs to roll|階段では使えません':'沒有可用的球|No ball ready|ボールなし'));return
 }
 p.ball--;p.lastRoll=elapsed+.52;p.release=elapsed
 balls.push({...point(p.x,p.z,p.f),vx:sin(a)*5,vz:cos(a)*5,age:0})
 if(p===me)stats.rolls++;audioAt(p,'roll')
}
function supplySpot(L,p,old){
 let candidates=L.supplies.filter(o=>(!old||dist(old,o)>7)&&p.crates.every(c=>c===old||dist(c,o)>3))
 if(!old&&p.id===0&&L===levels[0]&&!p.crates.length){
 let near=candidates.filter(o=>dist(o,p)>4&&dist(o,p)<10&&o.z<p.z&&clear(p,o,0,.3))
 if(near.length)return pick(near)
 }
 return pick(candidates.length?candidates:L.supplies)
}
function inReach(p,c,r=2.25){return !c.time&&dist(c,p)<=r&&clear(p,c,0,.05)}
function chest(p,r=2.25){
 let c=p.crates.find(c=>inReach(p,c,r))
 if(!c||p.dead||p.ramp)return false
 let gold=p.gold<cfg.medals&&(p.ball>=cfg.limit||rnd()*100<cfg.chance)
 if(!gold&&p.ball>=cfg.limit)return false
 if(gold)p.gold++;else p.ball++
 c.time=cfg.cool
 if(p===me){stats.boxes++;notice(tr(gold?'獲得免死金牌|Medal acquired|メダル獲得':'獲得一顆球|Ball acquired|ボール獲得'));audioAt(p,'coin')}
 return true
}
function use(){
 if(me.dead||me.wait>0||me.lock||me.ramp)return
 if(chest(me)||me.h)return
 let l=lifts.find(l=>hypot(l.x-me.x,l.z-me.z)<3.2)
 if(l&&!lift){lift={...l,f:me.f,t:10+rnd()*5};audioAt(me,'coin')}
 else if(l&&lift?.t<=0&&dist(me,lift)<3.2)floorMenu()
}
function ride(f){if(!lift||lift.t>0||dist(me,lift)>3.2||me.h||me.dead)return
 Object.assign(me,point(lift.x<40?5.4:74.6,30,f));lift=null;sound(me,25,'bell')}
// Trace from eye level to head, shoulders and torso. A floor only opens at the atrium.
function visiblePart(a,b,offset,h){
 let dx=b.x-a.x+cos(b.a||0)*offset,dz=b.z-a.z-sin(b.a||0)*offset
 let y=height(a)+1.65,dy=height(b)+h-y,n=Math.ceil(hypot(dx,dz,dy)*5)
 for(let i=1;i<n;i++){
 let u=i/n,x=a.x+u*dx,z=a.z+u*dz,alt=y+u*dy,f=floor(alt/H),local=alt-f*H
 if(f<0||f>2)return false
 if((local<.18||local>H-.18)&&!ramps.some(r=>abs(x-r.x)<1.5&&abs(z-30)<5))return false
 if(blocked(f,x,z,0,max(.01,local)))return false
 }
 return true
}
function sees(a,b){
 let d=hypot(a.x-b.x,a.z-b.z),person=b.id!==undefined
 if(d>cfg.sight||a.f!==b.f&&!a.ramp&&!b.ramp)return false
 let vision=person&&a.target===b.id&&a.seen?max(185,a.view):a.view
 if(d>1.35&&cos(angle(a,b)-a.a)<cos(vision*PI/360))return false
 if(!person)return a.f===b.f&&clear(a,b,.15)
 let top=b.low?1.13:1.79
 return visiblePart(a,b,0,top)||visiblePart(a,b,.205,top-.25)||visiblePart(a,b,-.205,top-.25)
}
function decide(p){
 let t,fast=false
 if(p.dead)return
 if(p.lock){t=p.lock;fast=true}
 else if(p.h){
 let rank=q=>hypot(q.x-p.x,q.z-p.z)+(q.f===p.f?0:22)
 let targets=people.filter(q=>!q.h&&!q.dead&&q.immune<=0&&sees(p,q)).sort((a,b)=>rank(a)-rank(b))
 let q=targets.find(q=>q.id===p.target&&rank(q)<rank(targets[0])+3)||targets[0]
 if(q){
 p.transfer=null
 if(!p.seen&&p.mood===3&&!frenzy&&q===me){line(q.ball?'你往這邊丟，我去拿，你再跑。|Roll it here. I’ll fetch it, then you go.|ここに転がして。拾うから、その間に逃げて。':'欸，不跑嗎？|Hey, not running?|あれ、逃げないの？')}
 let close=dist(p,q),flank=people.some(o=>o.h&&o.id<p.id&&o.seen&&o.target===q.id&&!o.lock&&dist(o,p)<23)
 let time=clamp(close/7,.12,flank?1.8:.84)
 let vx=q.vx||sin(q.a)*(q.gait||0),vz=q.vz||cos(q.a)*(q.gait||0)
 if(close<4||q.f!==p.f)time=0
 let predicted=point(q.x+vx*time,q.z+vz*time,q.f)
 if(flank&&close>6&&close<24){
 let side=sin(angle(p,q)-q.a)>0?1:-1
 predicted.x+=side*cos(q.a)*2.4;predicted.z-=side*sin(q.a)*2.4
 }
 t=blocked(q.f,predicted.x,predicted.z,.4)||!clear(q,predicted,0,.25)?point(q.x,q.z,q.f):predicted
 if(q.ramp){let up=q.f===q.ramp.f;t=point(q.ramp.x,up?36:24,q.ramp.f+(up?1:0))}
 if(p.target!==q.id||!p.seen)p.route=[]
 p.chaseUntil=elapsed+3;p.target=q.id;p.memory={...t,until:elapsed+12};p.search=null;fast=true
 }else{
 let e=events.findLast(e=>dist(p,e)<e.r*(clear(p,e)?1:.55))
 if(e&&!p.seen&&p.heard!==e&&!(p.chaseUntil>elapsed)){p.heard=e;p.memory={...e,until:elapsed+7};p.search=null;p.route=[]}
 if(p.memory?.until>elapsed){
 if(dist(p,p.memory)>1.3&&!p.search){t=p.memory;fast=true}
 else{
 if(!p.search||dist(p,p.search)<1){
 let candidate,best=-Infinity
 for(let i=0;i<48;i++){
 let o=pick(levels[p.f].spots),d=dist(p,o)
 if(d<2||d>13)continue
 let score=cos(angle(p,o)-p.a)*2+(clear(p,o)?0:5)-d*.18
 if(score>best){candidate=o;best=score}}
 p.search=candidate
 }
 t=p.search;fast=frenzy
 }
 }else if(p.seen){p.goal=null}
 }
 p.seen=!!q
 }else{
 let h=people.filter(h=>h.h&&dist(p,h)<18&&clear(p,h)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(h){fast=true
 if(dist(h,p)<7&&p.ball&&!h.lock&&rnd()<.45)roll(p,angle(p,h)+1.1)
 let best=-Infinity
 for(let i=0;i<26;i++){let s=pick(levels[p.f].spots),d=dist(s,p)
 if(d>17||d<3)continue
 let score=dist(s,h)-d*.5+(clear(p,s,0,.29)?7:0)
 if(score>best){best=score;t=s}}
 p.flee=t;p.until=elapsed+1.5
 if(p.transfer==null&&dist(h,p)<12&&rnd()<.34)p.transfer=p.f===1?(rnd()<.5?0:2):1
 if(p.transfer!=null&&dist(h,p)>3)t=point(40,22,p.transfer)
 }else if(p.transfer!=null)t=point(40,22,p.transfer)
 else if(p.until>elapsed){t=p.flee;fast=true}
 else if(p.ball<cfg.limit||p.gold<cfg.medals){
 chest(p);if(p.mood===1||!p.ball)t=p.crates.find(c=>!c.time&&c.f===p.f)
 }
 }
 if(!p.dead&&!p.lock&&!p.ramp&&!p.seen&&elapsed>p.nextFloor&&(!p.h||!(p.memory?.until>elapsed))&&!(p.until>elapsed)){
 if(p.transfer==null){
 let options=[0,1,2].filter(f=>f!==p.f)
 let load=f=>people.filter(q=>q!==p&&q.h===p.h&&(q.transfer??q.f)===f).length
 p.transfer=options.sort((a,b)=>load(a)-load(b))[0]
 }
 t=point(40,22,p.transfer)
 }
 if(!t){
 if(!p.goal||dist(p,p.goal)<1||p.change<elapsed){
 let f=rnd()<(p.h?.64:.35)?floor(rnd()*3):p.f
 if(p.h){
 let count=[0,0,0]
 for(let h of people)if(h.h&&h!==p)count[h.goal?.f??h.f]++
 if(count[f]>min(...count))f=count.indexOf(min(...count))
 }
 p.goal=pick(levels[f].spots)
 if(p.h){
 let score=-Infinity
 for(let sample=0;sample<12;sample++){
 let candidate=pick(levels[f].spots)
 let spacing=people.reduce((v,h)=>h!==p&&h.h?min(v,dist(h.goal||h,candidate)):v,32)
 let side=(p.mood%2?candidate.x:80-candidate.x)/8
 let value=spacing+side+min(dist(p,candidate),14)*.25
 if(value>score){p.goal=candidate;score=value}
 }}
 p.change=elapsed+28}
 t=p.goal
 }
 if(t.f!==p.f){
 let up=t.f>p.f,rs=ramps.filter(r=>r.f===(up?p.f:p.f-1))
 let cost=r=>{
 let reserved=p.h&&!p.seen&&people.some(h=>h!==p&&h.h&&h.stair===r&&h.stairUntil>elapsed)
 return hypot(r.x-p.x,(up?24:36)-p.z)+.28*abs(r.x-t.x)+(reserved?39:0)-(p.stair===r?12:0)
 }
 let r=rs.sort((a,b)=>cost(a)-cost(b))[0]
 p.stair=r;p.stairUntil=elapsed+5;t=point(r.x,up?24.5:35.5,p.f)
 if(dist(p,t)<.75){p.x=r.x;p.z=up?25.02:34.98;p.ramp=r;p.up=up;p.fast=fast||p.h&&frenzy;p.route=[];return}
 }
 p.fast=fast||p.h&&(frenzy||p.chaseUntil>elapsed)
 if(clear(p,t,0,.29)){p.dest=t;p.route=[]}
 else{
 if(!p.route.length||elapsed>p.repath){p.route=path(p,t);p.repath=elapsed+(p.lock||p.seen?.22:1.1)}
 while(p.route.length&&dist(p,p.route.at(-1))<.32)p.route.pop()
 for(let j=max(0,p.route.length-6);j<p.route.length-1;j++){
 if(clear(p,p.route[j],0,.31)){p.route.length=j+1;break}}
 p.dest=p.route.at(-1)||t
 }
 if(p.dest&&dist(p,p.dest)>.12){
 let a=angle(p,p.dest)
 if(p.h&&!p.fast&&cos(p.a-a)<.45&&rnd()*100<cfg.peek&&p.peek<=0){p.wait=.36;p.peek=4;p.lean=.28}
 p.a=a}
}
function move(p,dt){
 if(p.dead)return
 p.move=0;p.wait-=dt;p.peek-=dt;p.immune-=dt;p.rest=0;p.noise-=dt;p.focus-=dt
 p.view=cfg.vision
 if(p.wait<=0)p.lean=0
 for(let c of p.crates)if(c.time>0&&(c.time-=dt)<=0){Object.assign(c,supplySpot(levels[c.f],p,c),{time:0})}
 if(p===me&&!p.h&&!p.dead&&!p.ramp)chest(p,1.3)
 if(p.h&&ready>0){if(p!==me&&p.id===cfg.runners+1)p.transfer=2;p.gait=0;p.think=0;p.nextFloor=elapsed+4+(p.id%3)*5;return}
 if(p.h&&p!==me&&p.lean&&p.wait>0&&people.some(q=>!q.h&&!q.dead&&sees(p,q))){p.wait=0;p.think=0;p.lean=0}
 if(p.h&&!p.ramp&&p.wait<=0){
 if(!balls.includes(p.lock))p.lock=null
 if(!p.lock){p.lock=balls.find(b=>dist(p,b)<=10||sees(p,b)&&clear(p,b,.15));if(p.lock){p.think=0;p.route=[]}}
 if(p.lock&&dist(p,p.lock)<.86&&clear(p,p.lock,0)){
 balls.splice(balls.indexOf(p.lock),1);p.lock=null;p.wait=.55;p.pickup=true;p.think=0;audioAt(p,'coin');return}}
 if(p.wait<=0)p.pickup=false
 else {p.gait=0;p.vx=p.vz=0;return}
 let bot=p!==me||p.lock||p.dead,dx=0,dz=0
 if(bot){
 if(p.ramp){
 // Reassess danger on the stairs, including actors crossing floor boundaries.
 const danger=people.some(q=>!q.dead&&q.h!==p.h&&hypot(q.x-p.x,q.z-p.z,height(q)-height(p))<12&&abs(height(q)-height(p))<3&&(q.ramp===p.ramp||clear(p,q)))
 const urgent=p.h?(frenzy||p.chaseUntil>elapsed||p.memory?.until>elapsed):p.until>elapsed
 p.fast=!p.tired&&(urgent||danger||p.e>max(5,p.maxE*.4)&&p.mood%2===1)
 p.a=p.up?0:PI;dz=p.up?1:-1}
 else{
 if((p.think-=dt)<=0||p.dest&&dist(p,p.dest)<.15&&p.route.length){decide(p);p.think=p.lock?.06:p.h?(p.seen?.05:.085):.17+rnd()*.06}
 if(p.dest&&dist(p,p.dest)>.13&&!p.ramp){p.a=angle(p,p.dest);dx=sin(p.a);dz=cos(p.a)}
 }
 }else{
 let {x=0,z=0}=input;p.low=!!input.low&&!p.h;p.fast=!!input.fast&&!p.low||p.h&&frenzy
 dx=-x*cos(p.a)+z*sin(p.a);dz=z*cos(p.a)+x*sin(p.a)
 }
 let len=hypot(dx,dz),fast=p.fast&&(!p.tired||p.h&&frenzy),speed=p.lock?4:p.low?1:fast?p.h?cfg.hs:cfg.speed:2
 p.gait=(p.gait||0)*Math.exp(-dt*12)
 if(!bot&&!p.ramp){
 let scale=speed/max(1,len),tx=dx*scale,tz=dz*scale
 let vx=p.vx||0,vz=p.vz||0,change=hypot(tx-vx,tz-vz)
 let weight=min(1,dt*(len?16:21)/max(.001,change))
 p.vx=vx+(tx-vx)*weight;p.vz=vz+(tz-vz)*weight
 if(!len&&hypot(p.vx,p.vz)>.01){len=1;fast=false}
 }else p.vx=p.vz=0
 if(len&&p.wait<=0){
 if(fast&&!p.lock&&!(p.h&&frenzy)){p.e=max(0,p.e-dt);p.rest=1;if(!p.e)p.tired=true}
 let scale=speed*dt/max(1,len),x=p.x+dx*scale,z=p.z+dz*scale,ox=p.x,oz=p.z
 if(!bot&&!p.ramp){x=ox+p.vx*dt;z=oz+p.vz*dt}
 for(let q of people){
 if(q===p||p.dead||q.dead||p.h!==q.h||p.ramp||q.ramp||q.f!==p.f)continue
 let d=hypot(x-q.x,z-q.z)
 if(d>.001&&d<.59){let push=min(.59-d,dt*1.8)/d;x+=(x-q.x)*push;z+=(z-q.z)*push}
 }
 if(p.ramp){
 p.x=clamp(x,p.ramp.x-1.18,p.ramp.x+1.18);p.z=z
 if(z<25||z>35){p.f=p.ramp.f+(z>35?1:0);p.progress=null;
 if(p.transfer===p.f)p.transfer=null
 p.stair=null;p.nextFloor=p.transfer!=null?elapsed:elapsed+13+rnd()*13
 p.goal=null;p.search=null;p.seen=false;p.crossings=(p.crossings||0)+1;p.ramp=null;p.think=0;p.dest=null;p.route=[];p.z=z}
 }else{
 let r=ramps.find(r=>abs(x-r.x)<1.23&&((p.f===r.f&&p.z<=25&&z>25)||(p.f===r.f+1&&p.z>=35&&z<35)))
 if(r){p.ramp=r;p.up=z>25&&z<30;p.z=z}
 else{
 if(!blocked(p.f,x,p.z))p.x=x
 if(!blocked(p.f,p.x,z))p.z=z
 if(!bot){
 let impact=max(p.x!==x?abs(p.vx):0,p.z!==z?abs(p.vz):0)
 if(p.x!==x)p.vx=0
 if(p.z!==z)p.vz=0
 if(impact>1.65&&p.noise<=0){p.bump=elapsed;sound(p,18,'hit');p.noise=1.8}
 }
 }}
 p.move=hypot(p.x-ox,p.z-oz);let actual=min(speed,p.move/dt)
 p.gait+=actual*(1-Math.exp(-dt*12))
 p.step+=actual*dt*PI/clamp(.49+actual*.139,.52,1.3)
 if(p===me&&!p.dead)stats.metres+=p.move
 if(p.move&&p.step>(p.foot||0)){p.foot=p.step+PI;audioAt(p,p.h?'shoe':'step')}
 if(bot){
 if(!p.progress||dist(p,p.progress)>.42)p.progress={...point(p.x,p.z,p.f),t:elapsed}
 if(elapsed-p.progress.t>1.1){
 p.route=[];p.goal=null;p.search=null;p.think=0;p.progress=null
 let free=levels[p.f].spots.filter(o=>dist(o,p)<2.2&&clear(p,o,0,.235))
 if(free.length){p.dest=pick(free);p.think=.44}
 }
 }
 }
 if(p.rest<=0){p.e=min(p.maxE,p.e+dt/0.3*cfg.regen);if(p.e>=min(10,p.maxE))p.tired=false}
 if(p===me&&p.fast&&p.move&&p.maxE-p.e>=10&&p.maxE-p.e<40&&(p.breathAt||0)<elapsed){audioAt(p,'breath');p.breathAt=elapsed+1.46}
 if(!p.h&&!p.dead&&p.maxE-p.e>=40&&p.noise<=0){sound(p,p.maxE-p.e>=50?15:8,'breath');p.noise=1}
}
function height(p){return H*(p.ramp?p.ramp.f+(p.z-25)/10:p.f)}
function capture(h,p){
 if(p.gold){p.gold--;h.wait=5;p.immune=2;if(p===me)stats.saves++;if(p===me||h===me)notice(tr('金牌生效 · 獵人暫停 5 秒|Medal used · Hunter frozen 5s|メダル使用 · 5秒停止'));audioAt(p,'coin');return}
 p.dead=true;p.move=p.gait=0;p.fast=false;p.low=false;p.think=0;p.route=[];p.dest=null;p.goal=null;h.memory=null;h.wait=.55
 if(h===me)stats.catches++
 if(p!==me){
 let left=people.filter(o=>!o.h&&!o.dead).length
 let message=h===me?'全場廣播：你抓到一名逃亡者，該名逃亡者已淘汰。剩下 % 人|Announcement: You eliminated a runner. % left.|場内放送：あなたが逃走者を確保。残り%人':'一名逃亡者被捕，剩下 % 人|A runner was caught. % left.|逃走者が確保されました。残り%人'
 notices=notices.filter(n=>!n.capture||n.personal&&h!==me)
 if(h===me){stats.announcement=tr(message).replace('%',left);line(message.replaceAll('%',left),true)}
 else notice(tr(message).replace('%',left))
 Object.assign(notices.at(-1),{capture:true,personal:h===me})
 }else notices=[]
 audioAt(p,'out')
 if(p===me){killer=h.id;watch=h.id;end(false)}
}
function tick(dt){
 if(ended)return
 elapsed+=dt;events=events.filter(e=>e.t>elapsed)
 if(ready>0)ready=max(0,ready-dt)
 else if(mode!=='EXPLORE'){clock=max(0,clock-dt)
 if(!frenzy&&clock<=cfg.rush){frenzy=true;audioAt(me,'out');notice('⚠ FRENZY');for(let p of people)p.focus=0}
 if(!clock){end(!me.h&&!me.dead);return}}
 if(!me.dead)liveTime+=dt
 if(lift){let t=lift.t;lift.t-=dt;if(t>0&&lift.t<=0)sound(lift,25,'bell');if(lift.t<-12)lift=null}
 for(let b of balls){
 for(let axis of ['x','z']){
 let k='v'+axis,old=b[axis];b[axis]+=dt*b[k]
 if(blocked(b.f,b.x,b.z,.15)||ramps.some(r=>abs(r.x-b.x)<1.6&&abs(b.z-30)<5)){b[axis]=old;b[k]*=-.35;b[axis==='x'?'vz':'vx']*=.91;if(abs(b[k])>.3)sound(b,12,'hit')}}
 b.rx=(b.rx||0)+b.vz*dt/.15;b.rz=(b.rz||0)-b.vx*dt/.15
 let fr=max(0,1-.5*dt/max(.001,hypot(b.vx,b.vz)));b.vx*=fr;b.vz*=fr;b.age+=dt}
 balls=balls.filter(b=>b.age<60)
 for(let p of people)move(p,dt)
 if(!me.dead&&!me.h&&ready<=0&&mode!=='EXPLORE'){
 let danger=0
 for(let h of people)if(h.h&&!h.lock&&h.wait<=0&&h.target===me.id&&(h.seen||h.chaseUntil>elapsed)){
 let d=dist(h,me)
 if(d<30)danger=max(danger,clamp(1-d/30,.16,1))
 }
 me.threat=(me.threat||0)+(danger-(me.threat||0))*(1-Math.exp(-dt*(danger?6:1.8)))
 if(me.threat>.13&&elapsed>(me.pulseAt||0)){audioAt(me,'pulse');me.pulseAt=elapsed+1.04-.65*me.threat}
 }
 if(!ready)for(let h of people)if(h.h&&!h.lock&&h.wait<=0)for(let p of people)if(!p.h&&!p.dead&&p.immune<=0&&hypot(h.x-p.x,h.z-p.z,height(h)-height(p))<.88&&(h.ramp||p.ramp||clear(h,p,0))){capture(h,p);break}
 if(elapsed>=nextFrame&&!me.dead){hist.push(people.map(p=>({...point(p.x,p.z,p.f),id:p.id,a:p.a,h:p.h,step:p.step,gait:p.gait,low:p.low,ramp:p.ramp,dead:p.dead,view:p.view})));if(hist.length>150)hist.shift();nextFrame+=1/15}
 if(!people.some(p=>!p.h&&!p.dead)&&!ended)end(me.h)
}
