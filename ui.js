'use strict'
const $=id=>document.getElementById(id),read=(key,d)=>{try{return JSON.parse(localStorage.getItem('t2e.'+key))??d}catch{return d}},save=(key,v)=>{try{localStorage.setItem('t2e.'+key,JSON.stringify(v))}catch{}}
let prefs=read('prefs',{lang:-1,fov:74,quality:0,bob:1,volume:55,voice:1,sens:50,touch:0,fps:0,layout:100}),custom=clean(read('custom',{})),scores=read('scores',[]),presets=read('presets',[]),lang,screenFn,state='menu',chosen='SOLO',difficulty=1,duration=10,replayAt=0,rate=1,lastRun,won,ac
const tr=s=>s.split('|')[lang]??s.split('|')[0],btn=(s,fn,cl='')=>'<button class="'+cl+'" onclick="'+fn+'">'+tr(s)+'</button>',homeBtn=()=>btn('← 主選單|← Home|← ホーム','home()'),play='開始遊戲|Play|プレイ',settings='設定|Settings|設定',manual='玩法|Guide|遊び方',records='紀錄|Records|記録'
function language(){
 lang=prefs.lang<0?({'zh':0,en:1,ja:2}[(navigator.languages||[navigator.language]).map(l=>l.slice(0,2)).find(l=>['zh','ja','en'].includes(l))]??1):prefs.lang
 document.documentElement.lang=['zh-Hant','en','ja'][lang]
 $('language').innerHTML=['Auto','繁體中文','English','日本語'].map((l,i)=>'<option value="'+(i-1)+'">'+l+'</option>').join('');$('language').value=prefs.lang
}
$('language').onchange=e=>{prefs.lang=+e.target.value;save('prefs',prefs);language();screenFn()}
function page(fn,html,overlay=false){
 screenFn=fn;state='menu';document.exitPointerLock?.();$('menu').hidden=false;$('hud').hidden=true;$('menu').className=overlay?'overlay':fn===home?'':'inside';$('panel').className=fn===home?'home':'';$('panel').innerHTML=html;$('menu').scrollTop=0
}
function home(){
 page(home,'<div class="eyebrow"><i></i>'+tr('宜蘭 · 新月廣場　/　03|YILAN · LUNA PLAZA　/　03|宜蘭 · 新月広場　/　03')+'</div><h1>TIME<em>2</em><br>ESCAPE</h1><p class="lead">'+tr('閉店後，別讓腳步聲追上你。|After closing, listen for footsteps.|閉店後、足音から逃げろ。')+'</p><div class="launch">'+btn(tr(play)+'<span>⟶</span>','setup()','primary')+'</div><nav class="nav">'+btn(manual,'guide()')+btn(records,'historyPage()')+btn(settings,'options()')+'</nav>')
}
function guide(){page(guide,homeBtn()+'<p class="brief">'+tr('1F 樂彩館 · 美妝與咖啡　/　2F 樂漾館 · 服飾與鞋包　/　3F 樂遊館 · 書店與玩具|1F Beauty & cafés · 2F Fashion · 3F Books & toys|1F コスメ・カフェ　2F 服飾　3F 書店・玩具')+'</p>'+'<h2>'+tr(manual)+'</h2><p>'+tr('撐到倒數結束。獵人碰到你就出局，最後 90 秒獵人體力無限。快走消耗 40 秒體力後的喘氣聲會引來獵人。|Survive the timer. A touch ends your run. Hunters have unlimited stamina in the last 90 seconds. After 40 seconds of effort they can hear your breathing.|制限時間まで逃げ切ろう。接触で脱落。最後の90秒はハンターの体力無限。40秒分の体力を使うと息遣いで気づかれる。')+'</p><p>'+tr('黃色箱子補球或金牌。向地面滾球引開看得見球或 10 公尺內的獵人。金牌自動抵銷一次捕獲。青色階梯直接走上去，紫色電梯按 F 呼叫。|Gold cases give balls or medals. Roll a ball to divert hunters in sight or within 10 m. A medal blocks one capture. Walk onto cyan stairs or call purple lifts with F.|金色の箱からボールかメダルを入手。ボールを転がして、視認したハンターや10m以内のハンターを誘導。メダルは一度確保を防ぐ。水色の階段は徒歩、紫のエレベーターはF。')+'</p><p>'+tr('獵人模式請碰觸所有逃亡者。必須撿球，不能搭電梯。手機用左搖桿，右側滑動轉向。|As a hunter, tag every runner. Fetching balls is mandatory. No lifts. Touch devices use the left stick and swipe to look.|ハンターは全員を捕まえよう。ボール回収は強制。エレベーター禁止。左スティックで移動、スワイプで視点操作。')+'</p><p>WASD / Shift / Ctrl　'+tr('移動、快走、蹲下|Move, rush, crouch|移動・速歩・しゃがむ')+'<br>Z X / R / F　'+tr('探頭、回頭、互動|Lean, look back, use|覗く・振り返る・使う')+'<br>Q E / M / Esc　'+tr('滾球、地圖、暫停|Roll, map, pause|投球・地図・停止')+'</p>'+btn(play,'setup()','primary'))}
function historyPage(){page(historyPage,homeBtn()+'<h2>'+tr(records)+'</h2>'+scores.map(s=>'<label>'+s.date+'　'+s.mode+'<b>'+(s.win?'★ ':'')+timeStr(s.t)+'　'+s.m+' m</b></label>').join('')+'<p>NXLabTW　 /　 Three.js r160 · MIT</p>')}
const modes=['SOLO','SQUAD','GROUP','CUSTOM','EXPLORE','HUNTER']
function setup(){
 let i=modes.indexOf(chosen),des=['獨自對抗 2 名獵人|Alone against 2 hunters|1人対ハンター2人','4 人小隊 · 4 名獵人|4 runners · 4 hunters|4人対ハンター4人','20 人逃亡 · 5 名獵人|20 runners · 5 hunters|20人対ハンター5人','自訂規則及分享|Edit and share rules|ルールを共有','無限時間 · 自由探索|Explore without a timer|時間無制限で探索','化身獵人 · 追捕逃亡者|Hunt the runners|ハンターとして追跡']
 page(setup,homeBtn()+'<h2>'+tr('選擇模式|Choose a mode|モード選択')+'</h2><div class="brief">'+tr('宜蘭新月廣場 · 三層改編地圖　/　非官方|LUNA PLAZA · Unofficial three-floor adaptation|新月広場 · 非公式アレンジ')+'</div><div class="grid">'+modes.map((m,j)=>btn('<small>0'+(j+1)+'</small>'+m+'<span>'+tr(des[j])+'</span>','choose('+j+')',i===j?'selected':'')).join('')+'</div>'+
 (i===3?btn('編輯與分享|Edit & share|編集と共有','editor()'):i===4?'':'<div class="row">'+['簡單|Easy|簡単','普通|Normal|普通','困難|Hard|難しい'].map((v,j)=>btn(v,'difficulty='+j+';setup()',j===difficulty?'selected':'')).join('')+'</div><div class="row">'+[5,10,20,30,45].map(n=>btn(n+' min','duration='+n+';setup()',n===duration?'selected':'')).join('')+'</div>')+'<div class="row">'+btn('進入商場 →|Enter mall →|入場する →','launch()','primary')+btn(manual,'guide()')+'</div><div class="brief">'+tr(i===5?'觸碰逃亡者即可捕獲。只能走青色階梯換樓，看到球須先撿球。|Tag runners. Take cyan stairs. Fetch visible balls first.|逃走者にタッチ。青の階段で移動し、ボールを先に回収。':'WASD 移動　Shift 快走　Q 或 E 滾球　F 開箱或叫電梯　M 地圖。手機用左搖桿，滑右側轉向。|WASD Move · Shift Rush · Q or E Roll · F Use · M Map. Touch: left stick, swipe right side to look.|WASD 移動　Shift 速歩　Q / E 投球　F 使用　M 地図。左スティックで移動、右側で視点操作。')+'</div>')
}
function choose(i){chosen=modes[i];setup()}
function fields(obj,schema,cb){return '<div class="columns">'+Object.entries(schema).map(([k,[d,l,h,label]])=>'<label>'+tr(label)+'<input type="number" min="'+l+'" max="'+h+'" value="'+obj[k]+'" onchange="'+cb+'(this,\''+k+'\')"></label>').join('')+'</div>'}
function changeRule(el,k){custom=clean({...custom,[k]:Math.round(+el.value)});el.value=custom[k];save('custom',custom);$('code').value=encode(custom)}
function editor(){page(editor,btn('←','setup()')+'<h2>CUSTOM</h2><p>'+tr('體力 0 代表無限，種子 0 隨機。人數越高，裝置負擔越大。|Zero stamina means unlimited. Seed 0 randomizes. More actors require faster hardware.|体力0は無限、シード0はランダム。人数が多いと負荷が増えます。')+'</p><textarea id="code" maxlength="8192">'+encode(custom)+'</textarea><div class="row">'+btn('複製|Copy|コピー','copyCode()')+btn('匯入|Import|読込','importCode()')+btn('匯出 JSON|Export JSON|JSON 出力','exportFile()')+btn('載入 JSON|Load JSON|JSON 入力',"$(&quot;json&quot;).click()")+'<input id="json" type="file" hidden accept=".json" onchange="readFile(this)">'+btn('還原|Reset|初期化','preset(-1)')+'</div><div class="row"><input id="pname" maxlength="30" placeholder="Preset">'+btn('儲存|Save|保存','savePreset()')+'<select id="pres" onchange="preset(+this.value)"><option disabled selected>★</option></select></div>'+fields(custom,spec,'changeRule')+'<div class="row">'+btn(play,'launch()','primary')+'</div>')
 presets.forEach((v,i)=>$('pres').add(new Option(v.name,i)))}
function preset(i){custom=clean(presets[i]?.v);save('custom',custom);editor()}
function savePreset(){presets.unshift({name:$('pname').value||'#'+(presets.length+1),v:custom});presets=presets.slice(0,40);save('presets',presets);editor()}
async function copyCode(){let el=$('code');el.value=encode(custom);el.select();try{await navigator.clipboard.writeText(el.value)}catch{document.execCommand('copy')}}
async function readFile(el){let f=el.files[0];if(f&&f.size<8192){$('code').value=await f.text();importCode()}}
function importCode(){try{let s=$('code').value.trim();if(s.startsWith('{')){let v=JSON.parse(s);if(!Object.keys(spec).every(k=>Number.isInteger(v[k])&&v[k]===clean(v)[k]))throw Error();custom=clean(v)}else custom=decode(s);save('custom',custom);editor()}catch{alert(tr('無效代碼|Invalid code|無効なコード'))}}
function exportFile(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(custom,null,2)],{type:'application/json'}));a.download='Time2Escape.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
let config={quality:[0,0,4,'解析度 0 Auto · 1–4|Resolution 0 Auto · 1–4|解像度 0 Auto · 1–4'],fov:[74,60,110,'視角|FOV|視野角'],sens:[50,5,150,'靈敏度|Sensitivity|感度'],volume:[55,0,100,'音量|Volume|音量'],voice:[1,0,1,'語音|Voice|音声'],bob:[1,0,1,'晃動|Head bob|揺れ'],fps:[0,0,1,'顯示 FPS|Show FPS|FPS 表示'],touch:[0,0,1,'強制觸控|Force touch|タッチ強制'],layout:[100,70,140,'按鈕大小 %|Button size %|ボタン %']}
function option(el,k){let [,l,h]=config[k];el.value=prefs[k]=clamp(Math.round(+el.value),l,h);save('prefs',prefs)}
function options(back=false){page(()=>options(back),btn('←',back?'pause()':'home()')+'<h2>'+tr(settings)+'</h2><small>0 OFF　 /　 1 ON</small>'+fields(prefs,config,'option')+'<div class="row">'+btn('全螢幕|Fullscreen|全画面','fullscreen()')+'</div>',back)}
function fullscreen(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.()}
function launch(retry=false){
 let [r,h]=[[1,2],[4,4],[20,5],[20,5],[1,1],[20,5]][modes.indexOf(chosen)]
 let v=chosen==='CUSTOM'?custom:{runners:r,hunters:h,minutes:duration,speed:[7,5,4][difficulty],hs:[5,6,7][difficulty],hunt:+(chosen==='HUNTER')}
 if(retry)v=lastRun
 startWorld(chosen,v);lastRun=cfg
 try{initScene()}catch(e){console.error(e);page(home,homeBtn()+'<h2>WebGL unavailable</h2>');return}
 try{ac??=new AudioContext();ac.resume()}catch{}
 resume()
}
function resume(){state='live';$('menu').hidden=true;$('hud').hidden=false;$('map').className='';camera.fov=prefs.fov;resize();resetInput();touchSetup();last=performance.now();if(!mobile)lockPointer()}
function pause(){page(pause,'<div class="tag">'+mode+' / '+timeStr(clock)+'</div><h2>'+tr('暫停|Paused|一時停止')+'</h2><div class="row">'+btn('繼續|Resume|再開','resume()','primary')+btn(settings,'options(true)')+btn('重來|Retry|再挑戦','launch(true)')+homeBtn()+'</div><small>SEED '+cfg.seed+'</small>',true)}
function floorMenu(){page(floorMenu,'<h2>'+tr('選擇樓層|Select floor|階を選択')+'</h2><div class="row">'+[0,1,2].map(i=>btn((i+1)+'F','ride('+i+');resume()')).join('')+btn('×','resume()')+'</div>',true)}
function end(win){ended=true
 if(!me.dead||!scores.length||state!=='live'||!me.saved){won=win;me.saved=true;scores.unshift({date:new Date().toLocaleDateString(),mode,win,t:liveTime,m:Math.round(stats.metres)});scores=scores.slice(0,80);save('scores',scores)}
 results()}
function results(){page(results,'<div class="tag">'+mode+'　 /　 '+timeStr(liveTime)+'</div><h2>'+tr(won?'挑戰成功|Victory|成功':me.h?'時間到|Time up|時間切れ':'遭到捕獲|Captured|確保')+'</h2><p>'+Math.round(stats.metres)+' m　 ● '+stats.rolls+'　 ◆ '+stats.saves+'　 '+tr('開箱|Cases|箱')+' '+stats.boxes+'　 '+tr('捕獲|Tags|確保')+' '+stats.catches+'</p><div class="row">'+btn('再玩一次|Retry|再挑戦','launch(true)','primary')+(me.dead&&hist.length?btn('捕獲回放|Replay|リプレイ','replay()'):'')+(me.dead&&clock&&people.some(p=>!p.dead&&!p.h)?btn('觀戰|Spectate|観戦','ended=false;resume()'):'')+homeBtn()+'</div>',true)}
function replay(){watch=killer;replayAt=0;rate=1;state='replay';$('menu').hidden=true;$('hud').hidden=false;$('touch').hidden=true;observer();last=performance.now()}
function observer(){
 let r=state==='replay';$('spectate').hidden=false;$('spectate').innerHTML=btn('‹','cycle(-1)')+btn('›','cycle(1)')+btn('◎','topView=!topView')+(r?btn('POV','watch=watch===killer?me.id:killer')+btn('×1','this.textContent=rateChange()')+'<input id="seek" type="range" min="0" max="'+(hist.length-1)+'" oninput="replayAt=+this.value">':'')+btn('×','results()')}
function rateChange(){rate=rate===2?.25:rate*2;return '×'+rate}
function cycle(d){do{watch=(watch+d+people.length)%people.length}while(people[watch].dead&&state!=='replay')}
function timeStr(t){t=Math.ceil(t);return String(floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')}
let noiseBuffer,room
function initAudio(){
 if(room)return
 noiseBuffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate)
 let samples=noiseBuffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 room=ac.createGain();room.gain.value=.82;room.connect(ac.destination)
 for(let [delay,gain] of [[.042,.16],[.093,.084],[.132,.04]]){
 let d=ac.createDelay(),g=ac.createGain(),filter=ac.createBiquadFilter()
 d.delayTime.value=delay;g.gain.value=gain;filter.frequency.value=2000
 room.connect(d).connect(filter).connect(g).connect(ac.destination)
 }
}
function audioAt(p,k){
 if(!ac||!prefs.volume||typeof ac.createBuffer!=='function')return
 let a=people[watch],d=dist(a,p);if(d>28)return
 initAudio()
 let pan=ac.createStereoPanner(),t=ac.currentTime,wall=d>1&&!clear(a,p),pitch=.9+random()*.18
 pan.pan.value=d<.1?0:sin(a.a-angle(a,p))
 let master=ac.createGain();master.gain.value=prefs.volume*.01*(wall?.25:1)/(1+d*.26)
 pan.connect(master).connect(room)
 function layer(start,duration,freq,end,level,noise=false,attack=.003){
 let source=noise?ac.createBufferSource():ac.createOscillator(),g=ac.createGain(),time=t+start
 let f
 if(noise){
 source.buffer=noiseBuffer
 let filter=ac.createBiquadFilter();filter.type='bandpass';filter.Q.value=.82;f=filter.frequency
 source.connect(filter).connect(g)
 }else{f=source.frequency;source.connect(g)}
 f.setValueAtTime(freq,time);f.exponentialRampToValueAtTime(end,time+duration)
 g.gain.setValueAtTime(.00001,time);g.gain.linearRampToValueAtTime(level,time+attack);g.gain.exponentialRampToValueAtTime(.00001,time+duration)
 g.connect(pan);if(noise)source.start(time,random()*.4);else source.start(time)
 source.stop(time+duration+.01)
 }
 if(k==='pulse'){
 let v=.13+.42*p.threat
 layer(0,.24,101,44,v);layer(.123,.21,85,37,v*.72)
 layer(0,.58,160,74,v*.21,true,.045)
 layer(0,.69,48,38,v*.33,false,.08)
 }else if(k==='shoe'||k==='step'){
 let hard=k==='shoe',amp=p.low?.25:1
 layer(0,.19,(hard?154:105)*pitch,46,.31*amp)
 layer(0,.085,hard?3800:980,510,(hard?.57:.29)*amp,true)
 layer(.052,.145,hard?1580:630,180,.32*amp,true)
 layer(.081,.18,1760,690,.079*amp,true,.024)
 }else if(k==='breath'){
 layer(0,.48,1150,1960,.092,true,.19)
 layer(.4,.57,1370,450,.205,true,.125)
 }else if(k==='hit'){
 layer(0,.24,240,43,.46);layer(0,.18,960,157,.56,true)
 }else if(k==='roll'){
 layer(0,.84,414,157,.22,true,.06);layer(.063,.18,172,92,.24)
 }else if(k==='bell'||k==='coin'){
 for(let i=0;i<2;i++){let f=(k==='bell'?739:986)*(i?1.335:1);layer(i*.13,.97,f,f,.14);layer(i*.13,.39,f*2,f*2,.05)}
 }else{layer(0,.72,320,48,.27);layer(.2,.71,183,39,.26)}
}
function line(s){notice(tr(s));if(prefs.voice&&window.speechSynthesis&&!speechSynthesis.speaking){let u=new SpeechSynthesisUtterance(tr(s));u.lang=document.documentElement.lang;u.volume=prefs.volume/100;speechSynthesis.speak(u)}}
