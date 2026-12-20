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
function home(){page(home,'<div class="tag">01　 /　 NEXUS PLAZA</div><h1>TIME<em>2</em>ESCAPE</h1><div class="slogan">EVERY SECOND COUNTS</div>'+btn(tr(play)+' <span>↗</span>','setup()','primary')+'<div class="nav">'+btn(manual,'guide()')+btn(records,'historyPage()')+btn(settings,'options()')+'</div>')}
function guide(){page(guide,homeBtn()+'<h2>'+tr(manual)+'</h2><p>'+tr('撐到倒數結束。獵人碰到你就出局，最後 90 秒獵人體力無限。快走消耗 40 秒體力後的喘氣聲會引來獵人。|Survive the timer. A touch ends your run. Hunters have unlimited stamina in the last 90 seconds. After 40 seconds of effort they can hear your breathing.|制限時間まで逃げ切ろう。接触で脱落。最後の90秒はハンターの体力無限。40秒分の体力を使うと息遣いで気づかれる。')+'</p><p>'+tr('黃色箱子補球或金牌。向地面滾球引開看得見球或 10 公尺內的獵人。金牌自動抵銷一次捕獲。青色階梯直接走上去，紫色電梯按 F 呼叫。|Gold cases give balls or medals. Roll a ball to divert hunters in sight or within 10 m. A medal blocks one capture. Walk onto cyan stairs or call purple lifts with F.|金色の箱からボールかメダルを入手。ボールを転がして、視認したハンターや10m以内のハンターを誘導。メダルは一度確保を防ぐ。水色の階段は徒歩、紫のエレベーターはF。')+'</p><p>'+tr('獵人模式請碰觸所有逃亡者。必須撿球，不能搭電梯。手機用左搖桿，右側滑動轉向。|As a hunter, tag every runner. Fetching balls is mandatory. No lifts. Touch devices use the left stick and swipe to look.|ハンターは全員を捕まえよう。ボール回収は強制。エレベーター禁止。左スティックで移動、スワイプで視点操作。')+'</p><p>WASD / Shift / Ctrl　'+tr('移動、快走、蹲下|Move, rush, crouch|移動・速歩・しゃがむ')+'<br>Q E / R / F　'+tr('探頭、回頭、互動|Lean, look back, use|覗く・振り返る・使う')+'<br>Click / M / Esc　'+tr('滾球、地圖、暫停|Roll, map, pause|投球・地図・停止')+'</p>'+btn(play,'setup()','primary'))}
function historyPage(){page(historyPage,homeBtn()+'<h2>'+tr(records)+'</h2>'+scores.map(s=>'<label>'+s.date+'　'+s.mode+'<b>'+(s.win?'★ ':'')+timeStr(s.t)+'　'+s.m+' m</b></label>').join('')+'<p>NXLabTW　 /　 Three.js r160 · MIT</p>')}
const modes=['SOLO','SQUAD','GROUP','CUSTOM','EXPLORE','HUNTER']
function setup(){
 let i=modes.indexOf(chosen),des=['1 × 2','4 × 4','20 × 5','自訂規則|Rule editor|カスタム','自由探索|Free roam|自由探索','獵人視角|Play hunter|ハンター視点']
 page(setup,homeBtn()+'<h2>'+tr('選擇模式|Select mode|モード選択')+'</h2><div class="grid">'+modes.map((m,j)=>btn(m+'<span>'+tr(des[j])+'</span>','choose('+j+')',i===j?'selected':'')).join('')+'</div>'+
 (i===3?btn('編輯與分享|Edit & share|編集と共有','editor()'):i===4?'':'<div class="row">'+['簡單|Easy|簡単','普通|Normal|普通','困難|Hard|難しい'].map((v,j)=>btn(v,'difficulty='+j+';setup()',j===difficulty?'selected':'')).join('')+'</div><div class="row">'+[5,10,20,30,45].map(n=>btn(n+' min','duration='+n+';setup()',n===duration?'selected':'')).join('')+'</div>')+'<div class="row">'+btn('進入商場 →|Enter mall →|入場する →','launch()','primary')+'</div>')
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
 let v=chosen==='CUSTOM'?custom:{runners:r,hunters:h,minutes:duration,speed:[6,4,3][difficulty],hunt:+(chosen==='HUNTER')}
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
function audioAt(p,k){
 if(!ac||!prefs.volume)return
 let a=people[watch],d=dist(a,p);if(d>28)return
 let g=ac.createGain(),o=ac.createOscillator(),pan=ac.createStereoPanner(),t=ac.currentTime
 pan.pan.value=sin(a.a-angle(a,p));let f={bell:865,hit:94,step:95,shoe:174,breath:62,out:311,roll:137,coin:1220}[k]||400
 let len=k==='bell'?.95:k==='out'?.65:k==='breath'?.42:.14
 o.type=k==='shoe'?'triangle':'sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(k==='coin'?1700:k==='bell'?840:f*.36,t+len)
 g.gain.setValueAtTime(.003*prefs.volume/(1+d*.35),t);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 o.connect(g).connect(pan).connect(ac.destination);o.start();o.stop(t+len)}
function line(s){notice(tr(s));if(prefs.voice&&window.speechSynthesis&&!speechSynthesis.speaking){let u=new SpeechSynthesisUtterance(tr(s));u.lang=document.documentElement.lang;u.volume=prefs.volume/100;speechSynthesis.speak(u)}}
