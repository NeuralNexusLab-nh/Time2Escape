const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const noop=()=>{},ctx=new Proxy({},{get:(o,k)=>o[k]||(()=>ctx)})
const elements={},el=()=>({value:'',style:{setProperty:noop},classList:{remove:noop,toggle:noop},firstChild:{style:{}},add:noop,append:noop,getContext:()=>ctx})
const storage=new Map(),sandbox={console,assert,THREE:{...require('./three.min.js'),WebGLRenderer:class{setSize(){}setPixelRatio(){}render(s,c){s.updateMatrixWorld();assert(c.position.toArray().every(Number.isFinite))}}},navigator:{languages:['zh-TW']},innerWidth:1280,innerHeight:720,devicePixelRatio:1,performance,matchMedia:()=>({matches:false}),requestAnimationFrame:noop,addEventListener:noop,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},document:{documentElement:{},getElementById:id=>elements[id]??=el(),createElement:el,addEventListener:noop}}
sandbox.window=sandbox
vm.createContext(sandbox)
for(let file of ['world','game','scene','ui','control'])vm.runInContext(fs.readFileSync(file+'.js','utf8'),sandbox,{filename:file})
vm.runInContext(`
assert.equal(lang,0)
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
me.gold=1;capture(h,me);assert.equal(h.wait,5);assert.equal(me.gold,0);assert(!me.dead)
for(let i=0;i<99;i++)move(h,.05);assert(h.wait>0)
reset({chance:100});let chest0=me.crates[0];Object.assign(me,point(chest0.x,chest0.z,0));assert(chest(me));assert.equal(me.gold,1)
for(let i=0;i<610;i++)move(me,.05);assert.equal(chest0.time,0);assert(dist(chest0,me)>0)
reset();Object.assign(me,point(23,24,0),{a:0});input={z:1,fast:true}
for(let i=0;i<165;i++)move(me,.033);assert.equal(me.f,1);assert(!me.ramp)
input.z=-1;for(let i=0;i<180;i++)move(me,.033);assert.equal(me.f,0)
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
reset();state='live';me.ball=2;action('KeyQ');assert.equal(me.ball,1)
elapsed+=.6;action('KeyE');assert.equal(me.ball,0)
reset();input={z:1,fast:true};move(me,1/60)
assert(me.gait>0&&me.gait<cfg.speed)
for(let i=0;i<24;i++)move(me,1/60)
assert(me.gait>3);input={};for(let i=0;i<35;i++)move(me,1/60)
assert.equal(me.vz,0)
reset();Object.assign(me,point(40,35,0))
for(let i=0;i<300&&!ended;i++)tick(1/30)
assert(me.dead)
console.log('Rules, movement, Q/E and scene construction OK')
`,sandbox)
