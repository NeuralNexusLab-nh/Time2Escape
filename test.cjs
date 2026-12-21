const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>ctx)})
const elements={},el=()=>({value:'',style:{setProperty:noop},classList:{remove:noop,toggle:noop},firstChild:{style:{}},add:noop,append:noop,getContext:()=>ctx})
const storage=new Map(),sandbox={console,assert,THREE:{...require('./three.min.js'),WebGLRenderer:class{setSize(){}setPixelRatio(){}render(s,c){s.updateMatrixWorld();assert(c.position.toArray().every(Number.isFinite))}}},navigator:{languages:['zh-TW']},innerWidth:1280,innerHeight:720,devicePixelRatio:1,performance,matchMedia:()=>({matches:false}),requestAnimationFrame:noop,addEventListener:noop,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},document:{documentElement:{},getElementById:id=>elements[id]??=el(),createElement:el,addEventListener:noop}}
sandbox.window=sandbox
vm.createContext(sandbox)
for(let file of ['world','game','scene','ui','control'])vm.runInContext(fs.readFileSync(file+'.js','utf8'),sandbox,{filename:file})
vm.runInContext(`
assert.equal(lang,0)
assert(!('voice' in config))
for(let l=0;l<3;l++){
 lang=l;options()
 assert.equal(($('panel').innerHTML.match(/type="range"/g)||[]).length,3)
 assert(!$('panel').innerHTML.includes('0 OFF'))
 editor()
 assert.equal(($('panel').innerHTML.match(/type="range"/g)||[]).length,Object.keys(spec).length-1)
 for(let value of ['1','0']){
 const el={value,previousElementSibling:{},setAttribute(k,v){this[k]=v}}
 slide(el);assert.equal(el['aria-valuetext'],binaryText(value))
 changeRule(el,'hunt');assert.equal(decode($('code').value).hunt,+value)
 option(el,'fps');assert.equal(prefs.fps,+value)
 }
}
lang=0
for(let l=0;l<3;l++){prefs.lang=l;language();home();setup();options();guide();editor();assert(!document.getElementById('panel').innerHTML.includes('undefined'))}
assert.deepEqual(decode(encode(custom)),custom)
assert.throws(()=>decode(encode(custom)+'z'))
for(let m of modes){
 chosen=m;launch();assert.equal(state,'live');draw(people,watch);hud(people,watch)
 assert(people.every(p=>!blocked(0,p.x,p.z)))
 for(let i=0;i<30;i++)tick(.033)
 console.log(m,people.length,scene.children.length)
}
function reset(opt={}){startWorld('SOLO',{runners:1,hunters:2,seed:222,prep:0,...opt});input={}}
reset()
let h=people[1],j=people[2]
Object.assign(me,point(40,30,0));Object.assign(h,point(40,33,0));Object.assign(j,point(40,27,0))
me.ball=3;roll(me,1);elapsed+=1;roll(me,-1)
move(h,.01);move(j,.01);assert.equal(h.lock,balls[0]);assert.equal(j.lock,balls[0])
let origin={...h};move(h,.03);assert(Math.abs(dist(h,origin)-.105)<1e-6)
me.gold=1;capture(h,me);assert.equal(h.wait,5);assert.equal(me.gold,0);assert(!me.dead)
hud(people,me.id);assert(!$('rescue').hidden);assert($('rescue').innerHTML.includes("burst"))
for(let i=0;i<99;i++)move(h,.05);assert(h.wait>0)
reset({chance:100});let chest0=me.crates[0];Object.assign(me,point(chest0.x,chest0.z,0));assert(chest(me));assert.equal(me.gold,1)
hud(people,me.id);assert($('lootBanner').innerHTML.includes("goldItem"));assert(me.pickups[0].until-elapsed>5)
for(let i=0;i<610;i++)move(me,.05);assert.equal(chest0.time,0);assert(dist(chest0,me)>0)
reset();Object.assign(me,point(23,24,0),{a:0});input={z:1,fast:true}
for(let i=0;i<77;i++)move(me,.033);assert.equal(me.f,1);assert(!me.ramp)
input.z=-1;for(let i=0;i<77;i++)move(me,.033);assert.equal(me.f,0)
reset();me.e=20;input={}
for(let i=0;i<18;i++)move(me,1/60)
assert(Math.abs(me.e-21)<1e-6)
input={z:1};for(let i=0;i<18;i++)move(me,1/60)
assert(Math.abs(me.e-22)<1e-6)
reset();me.e=.01;input={z:1,fast:true};move(me,.05);assert(me.tired);input={}
for(let i=0;i<185;i++)move(me,.05);assert(!me.tired)
reset();clock=90;tick(.01);assert(frenzy)
reset();Object.assign(me,point(5,30,0));use();assert(lift.t>=10&&lift.t<=15);lift.t=0;ride(2);assert.equal(me.f,2)
reset();let positions=levels.map(l=>l.spots.length);reset();assert.deepEqual(positions,levels.map(l=>l.spots.length))
reset({hunt:1});let runner=people[0];Object.assign(runner,point(40,30,0));Object.assign(me,point(40,34,0))
roll(runner,Math.PI);let startZ=me.z;for(let i=0;i<10;i++)move(me,.033);assert(me.z<startZ)
reset();for(let i=0;i<60;i++)tick(1/30)
capture(people[1],me);assert(me.dead);assert(ended);replay();assert.equal(state,'replay');draw(hist[0],killer,true)
reset({prep:30});let x=people[1].x;let z=people[1].z;tick(.03);assert.equal(x,people[1].x);assert.equal(z,people[1].z)
reset();state='live';me.ball=2
document.pointerLockElement=$('view')
$('view').onpointerdown({pointerType:'mouse',button:0})
action('Space');assert.equal(me.ball,2)
action('KeyQ');assert.equal(me.ball,2);action('KeyE');assert.equal(me.ball,1)
elapsed+=.6;action('KeyE');assert.equal(me.ball,0)
reset();input={z:1,fast:true};move(me,1/60)
assert(me.gait>0&&me.gait<cfg.speed)
for(let i=0;i<24;i++)move(me,1/60)
assert(me.gait>3);input={};for(let i=0;i<35;i++)move(me,1/60)
assert.equal(me.vz,0)
reset();Object.assign(me,point(40,35,0))
for(let i=0;i<300&&!ended;i++)tick(1/30)
assert(me.dead)
reset()
Object.assign(people[1],point(40,26,0),{a:0,view:cfg.vision})
Object.assign(me,point(41,30,0))
assert(sees(people[1],me))
decide(people[1]);assert(people[1].seen&&people[1].fast)
Object.assign(me,point(40,36,1))
assert(!sees(people[1],me))
Object.assign(people[1],point(40,22,0))
Object.assign(me,point(40,22,1))
assert(!sees(people[1],me))
reset()
Object.assign(me,point(7,25,0))
Object.assign(people[1],point(7,21,0),{a:0})
assert(!sees(people[1],me))
for(let seed=1;seed<=8;seed++){
 reset({seed,open:seed%2?0:100})
 for(let f=0;f<3;f++){
 let c=me.crates[f],origin=point(40.5,36.5,f)
 for(let round=0;round<2;round++){
 assert(levels[f].supplies.length>50)
 assert(path(origin,c).length>0||dist(origin,c)<1)
 Object.assign(me,point(c.x,c.z,f),{ball:0,gold:0})
 input={};move(me,1/60);assert(c.time===30&&me.ball+me.gold===1)
 let old={...c};c.time=.001;move(me,.01);assert.equal(c.time,0);assert(dist(old,c)>7)
 }
 }
}
reset();let a=people[1],b=people[2]
Object.assign(me,{immune:60});for(let h of [a,b]){h.nextFloor=0;h.transfer=1}
elapsed=1;decide(a);decide(b);assert(a.stair!==b.stair)
chosen='SOLO';launch();draw(people,watch)
assert.equal(hand.userData.arms.length,2)
let right=hand.userData.arms[1]
assert(right.held.visible)
for(let arm of hand.userData.arms){
 const {side,wrist,mitt,held}=arm
 assert(wrist.position.x*side>0)
 assert(mitt.isMesh&&mitt.parent===arm.palm)
 assert.equal(held.visible,side===1)
 assert(wrist.rotation.z*side>0)
}
let pos=right.held.position.clone()
for(let angle of [1,2,3,4]){me.a=angle;draw(people,watch);assert(right.held.position.equals(pos)&&right.held.parent===right.palm)}
input.back=true;draw(people,watch);assert(!hand.visible);action('KeyE');assert.equal(me.ball,1);input.back=false
action('KeyE');assert.equal(me.ball,1);assert(!balls.length);ready=0;preferredInput='mouse';touchSetup();assert(!mobile);hud(people,me.id);assert($('prompt').textContent.includes('E '))
preferredInput='touch';touchSetup();assert(mobile);preferredInput='mouse';touchSetup()
roll(me);draw(people,watch);assert(hand.visible&&!hand.userData.arms[1].held.visible)
let count=0;window.AudioContext=class{state='suspended';resume(){count++;return Promise.resolve()}}
ac=null;wakeAudio();assert.equal(count,1)
ac.state='interrupted';wakeAudio();assert.equal(count,2)
ac.state='closed';wakeAudio();assert.equal(count,3)
lang=0;ac=null;window.AudioContext=undefined;reset({runners:4})
state='live';capture(people[4],people[2])
assert.equal(notices.at(-1).s,'一名逃亡者被捕，剩下 3 人')
let before=me.a;keys.KeyR=true;controls(.01);look(90,20);keys.KeyR=false;controls(.01)
assert.equal(me.a,before);assert.equal(backYaw,0)
capture(people[4],me);assert($('panel').innerHTML.includes('你被捕了'))
reset({hunt:1,runners:4})
for(const L of levels){
 assert(L.units.length>=45)
 for(const z of [7.5,52.5])assert(L.spots.filter(q=>q.z===z).length>30)
}
let bot=people[0]
Object.assign(bot,{ramp:ramps[0],x:23,z:26,up:true,until:2})
move(bot,.03);assert(bot.fast&&bot.e<bot.maxE)
bot.until=0;bot.e=3;move(bot,.03);assert(!bot.fast)
initScene();capture(me,bot);let frozen=bot.z;move(bot,.03);draw(people,me.id)
assert.equal(bot.z,frozen);assert(!figures[0].o.visible)
assert(notices.at(-1).s.includes('剩下 3 人'))
for(let q of people.slice(1,4))capture(me,q)
end(true);assert($('panel').innerHTML.includes('剩下 0 人'))
home();assert(!/紀錄|historyPage|Records/.test($('panel').innerHTML))
console.log('48 supply placements, separate stairs, hands, audio recovery and pursuit checks OK')
`,sandbox)
