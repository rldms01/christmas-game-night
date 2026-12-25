'use strict';
const $=q=>document.querySelector(q);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);

// ---------- Saved data (this browser only) ----------
const WORDS='Decorating the tree\nBuilding a snowman\nWrapping a present\nSanta stuck in a chimney\nIce skating\nSnowball fight\nBaking cookies\nReindeer\nSinging carols\nOpening a present\nThe Grinch\nGingerbread house\nSledding\nHanging a stocking\nMistletoe\nElf making toys\nUgly sweater\nHot chocolate\nAngel\nShepherd\nThree wise men\nPenguin\nNutcracker\nShoveling snow\nTangled lights\nFrosty the Snowman\nRudolph\nCandy cane\nJingle bells\nFalling asleep waiting for Santa\nEating too much turkey\nMissing a flight home\nLast-minute shopping\nSnow angel\nPulling a sleigh\nA gift you hate';
const fresh=()=>({teams:[{n:'Team Santa',c:'Santa',s:0},{n:'Team Snowman',c:'Snowman',s:0}],tap:50,mute:false,songs:'',words:WORDS,secs:60,money:'$',movie:[],who:[],pixel:[],price:[]});
let S=fresh(),IMG={},dbp=null;
const db=()=>dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open('christmas-game-night',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
const tx=async(m,f)=>{const d=await db();return new Promise((ok,no)=>{const t=d.transaction('kv',m),q=f(t.objectStore('kv'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error)})};
let warned=false;
const oops=()=>{if(!warned){warned=true;alert('This browser could not save your changes. The game still works, but keep this tab open, or use "Save a backup" on the game page.')}};
const save=()=>tx('readwrite',s=>s.put(S,'state')).catch(oops);
const loadImg=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
const putImg=async u=>{const k='img-'+uid();IMG[k]=await loadImg(u);tx('readwrite',s=>s.put(u,k)).catch(oops);return k};
const dropImg=k=>{if(k){delete IMG[k];tx('readwrite',s=>s.delete(k)).catch(()=>{})}};
async function shrink(file){const u=URL.createObjectURL(file);try{const i=await loadImg(u),k=Math.min(1,1400/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.88)}finally{URL.revokeObjectURL(u)}}

// ---------- Sounds ----------
let ac;
const beep=(f,d=.12,at=0,type='square',v=.08)=>{if(S.mute)return;try{ac=ac||new AudioContext();ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};
const yay=()=>[523,659,784,1047].forEach((f,i)=>beep(f,.16,i*.09)),nope=()=>{beep(180,.18);beep(130,.3,.16)},boom=()=>[220,160,110,70].forEach((f,i)=>beep(f,.4,i*.13,'sawtooth',.14));

// ---------- Games ----------
const GAMES={
song:{t:'What song is it?',c:'Elf',at:'kingston',d:'Name it after one second.',pts:[300,200,100],wrong:'Wrong, hear more'},
movie:{t:'What movie is it?',c:'Polar bear',at:'newyork',d:'Name it from a single frame.',pts:[200]},
who:{t:'Who is it?',c:'Santa',at:'london',d:'Name them from a tiny piece.',pts:[400,300,200,100],wrong:'Wrong, show more'},
pixel:{t:'8-bit reveal',c:'Penguin',at:'seoul',d:'Guess the photo while it is still blocky.',pts:[600,500,400,300,200,100],wrong:'Sharpen'},
charades:{t:'Reindeer charades',c:'Reindeer',at:'boston',d:'Your team acts, you guess, against the clock.'},
price:{t:'Price is Christmas',c:'Gingerbread',at:'cabin',d:'Guess the price. Closest without going over wins.',pts:[300]}};
const LISTEN=[1,3,5],BLOCKS=[7,11,17,27,42,70],PICS=['movie','who','pixel','price'];
let V='home',G='song',at={song:0,movie:0,who:0,pixel:0,price:0},sel={movie:0,who:0,pixel:0,price:0},step=0,done=false,hist=null,timer=0,running=false;
let ch={team:0,deck:[],hits:0,state:'ready'},bids=[];
const lines=t=>t.split('\n').map(x=>x.trim()).filter(Boolean);
const count=g=>g=='song'?lines(S.songs).length:S[g]?.length||0;
const cur=()=>S[G]?.[V=='prep'?sel[G]:at[G]];
const answer=()=>G=='song'?lines(S.songs)[at.song]||'Check Spotify!':cur()?.ans||'Ask the host!';
const cash=n=>S.money+Number(n).toLocaleString('en-US',{maximumFractionDigits:2});
const num0=v=>{const t=String(v??'').replace(/[^\d.]/g,'');return t&&Number.isFinite(+t)?+t:null};
const fmt=s=>{s=Math.floor(s);const h=Math.floor(s/3600),m=Math.floor(s/60)%60,x=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+x:m+':'+x};
const parseT=t=>{const p=t.trim().split(':');if(p.length>3||!p.every(x=>/^\d+$/.test(x)))return null;return p.reduce((a,x)=>a*60+ +x,0)};
function parseLink(s){s=s.trim();if(/^[\w-]{11}$/.test(s))return{id:s,t:0};let u;try{u=new URL(/^https?:/i.test(s)?s:'https://'+s)}catch{return null}
 const h=u.hostname.replace(/^(www|m|music)\./,'');let id;if(h=='youtu.be')id=u.pathname.slice(1).split('/')[0];else if(h=='youtube.com'||h=='youtube-nocookie.com')id=u.searchParams.get('v')||(/^\/(?:shorts|embed|live|v)\/([^/]+)/.exec(u.pathname)||[])[1];
 if(!/^[\w-]{11}$/.test(id||''))return null;const m=/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(u.searchParams.get('t')||u.searchParams.get('start')||'')||[];return{id,t:(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0)}}

// ---------- YouTube frame ----------
let ytp=null,pl=null,tok=0,settle=0;
const loadYT=()=>ytp||(ytp=new Promise((ok,no)=>{if(window.YT?.Player)return ok();const s=document.createElement('script');const fail=()=>{ytp=null;s.remove();no()};const t=setTimeout(fail,12000);window.onYouTubeIframeAPIReady=()=>{clearTimeout(t);ok()};s.onerror=()=>{clearTimeout(t);fail()};s.src='https://www.youtube.com/iframe_api';document.head.append(s)}));
const kill=()=>{tok++;clearInterval(settle);try{pl?.destroy()}catch{}pl=null};
const YTERR=c=>c==101||c==150?'The owner of this video does not allow it on other sites. Try another upload, or use a screenshot.':c==100?'This video is private or was removed.':c==2?'That video link does not look right.':c==153?'YouTube needs the game to be opened from its web address, not from a file.':'YouTube could not play this video. Try another upload, or use a screenshot.';
function mount(el,r,prep){kill();const my=tok;el.className='film';
 if(r.img&&IMG[r.img]){el.innerHTML='<img alt="Movie frame">';el.firstChild.src=IMG[r.img].src;el.classList.add('open');return}
 const say=(m,b)=>{if(my!=tok)return;clearInterval(settle);el.classList.remove('open');el.querySelector('.curtain').innerHTML=`<p>${esc(m)}</p>${b?'<button data-a="retry">Try again</button>':''}`};
 el.innerHTML='<div class="yt crop"><div></div></div><div class="cover"></div><div class="curtain"></div>';
 if(!r.yt)return say(prep?'Paste a YouTube link, or add a screenshot':'No link was added for this round');
 say('Getting the frame ready…');let primed=false,slow=setTimeout(()=>{if(my==tok&&!primed)say('YouTube is taking a while.',true)},15000);
 loadYT().then(()=>{if(my!=tok)return;pl=new YT.Player(el.querySelector('.yt div'),{width:'100%',height:'100%',videoId:r.yt,playerVars:{controls:0,disablekb:1,fs:0,rel:0,playsinline:1,iv_load_policy:3,cc_load_policy:0,start:Math.max(0,Math.floor(r.t)-1),origin:location.origin},events:{
  onReady:e=>{if(my==tok){e.target.mute();e.target.playVideo()}},
  onStateChange:e=>{if(my!=tok||el.classList.contains('free'))return;const d=Math.floor(e.target.getDuration()||0);if(d&&d!=r.dur){r.dur=d;if(r.t>d)r.t=d;save();if(prep)range(r)}if(e.data!=1)return;e.target.pauseVideo();if(primed)return;primed=true;clearTimeout(slow);if(prep)range(r);seek(el,r)},
  onError:e=>{clearTimeout(slow);say(YTERR(e.data))}}})}).catch(()=>{clearTimeout(slow);say('Could not reach YouTube. Check the internet connection.',true)})}
// Jump to the chosen second, and open the curtain once the frame has loaded.
function seek(el,r){if(!pl?.seekTo)return;const my=tok,p=pl,want=Math.max(0,Math.min(r.t,(r.dur||1e9)-.5)),t0=Date.now();clearInterval(settle);p.seekTo(want,true);
 settle=setInterval(()=>{if(my!=tok)return clearInterval(settle);const w=Date.now()-t0,ok=p.getPlayerState()==2&&Math.abs(p.getCurrentTime()-want)<1.5;if((w>900&&ok)||w>9000){clearInterval(settle);el.classList.add('open')}},150)}
function range(r){const e=$('#range');if(!e)return;e.textContent=r.dur?`This clip runs from 0:00 to ${fmt(r.dur)}`:r.yt?'Finding the clip length…':'The clip length appears here after you add a link.';const m=$('#ms');m.max=r.dur||0;m.value=r.t;m.disabled=!r.dur;$('#mt').value=fmt(r.t)}

// ---------- Screens ----------
const award=(p,label='Who got it?')=>`<div class="stack"><p>${label} <span class="pts">${p>0?'+':'−'}${Math.abs(p)} points</span></p><div class="row">${S.teams.map((t,i)=>`<button data-a="award" data-v="${i}" data-p="${p}"><span class="row" style="flex-wrap:nowrap">${sp(t.c,32)}${esc(t.n)}</span></button>`).join('')||'<p>Add a team first.</p>'}</div></div>`;
const SCREEN={
home:()=>`<h1>Christmas<br>Game Night</h1><div class="row">${names.map(n=>sp(n,72)).join('')}</div><button class="red big" data-a="go" data-v="teams">Let's start!</button>`,
teams:()=>`<h2>Choose your team</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr))">${S.teams.map((t,i)=>`<div class="panel card team">${sp(t.c,96)}<div class="stack"><label>Team name<input id="n${i}" data-f="n" data-i="${i}" maxlength="24" value="${esc(t.n)}"></label><label>Score<input id="s${i}" data-f="s" data-i="${i}" type="number" step="50" value="${t.s}"></label></div><div class="chars">${names.map(n=>`<button class="${n==t.c?'on':''}" data-a="char" data-i="${i}" data-v="${n}" aria-label="${n}" aria-pressed="${n==t.c}">${sp(n,36)}</button>`).join('')}</div><button class="wide" data-a="del" data-v="${i}">Delete team</button></div>`).join('')}</div><div class="panel row"><label>Points for each + or − tap <input id="tap" data-f="tap" type="number" min="1" step="10" value="${S.tap}" style="width:120px"></label><button data-a="zero">Set all scores to 0</button></div><div class="row"><button class="green big" data-a="add">Add a team</button><button class="red big" data-a="go" data-v="games">Pick a game</button></div>`,
games:()=>`<h2>Pick a game</h2><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))">${Object.entries(GAMES).map(([k,g])=>{const n=PICS.includes(k)?S[k].length:1;return `<div class="panel card"><img class="stop" src="${sceneURL(g.at)}" alt="${PLACES[g.at]}"><h3>${g.t}</h3><p class="warn">${PLACES[g.at]}</p><p>${g.d}</p><div class="row"><button class="red" data-a="play" data-v="${k}" ${n?'':'disabled'}>Play</button><button data-a="prep" data-v="${k}">Prepare</button></div>${PICS.includes(k)?`<p>${n?n+(n==1?' round ready':' rounds ready'):'Prepare a round first'}</p>`:''}</div>`}).join('')}</div><div class="row"><button data-a="export">Save a backup</button><button data-a="import">Load a backup</button><input id="restore" type="file" accept=".json,application/json" hidden></div>`,
win:()=>{const r=[...S.teams].sort((a,b)=>b.s-a.s),rank=t=>1+r.filter(o=>o.s>t.s).length;return `<h2>Merry champions!</h2><div class="pod">${[1,0,2].filter(i=>r[i]).map(i=>`<div>${sp(r[i].c,[128,96,80][i])}<h3>${esc(r[i].n)}</h3><span class="pts">${r[i].s} pts</span><i style="height:${[0,150,105,70][rank(r[i])]}px;background:${['','#c78a12','var(--red)','var(--green)'][rank(r[i])]}">${rank(r[i])}</i></div>`).join('')}</div>${r.length>3?`<div class="row">${r.slice(3).map(t=>`<h3 style="background:#08122bd9;padding:4px 10px">${rank(t)}. ${esc(t.n)}, ${t.s} pts</h3>`).join('')}</div>`:''}`},
prep:()=>{const g=GAMES[G],head=`<h2>Prepare: ${g.t}</h2><p class="warn">Answers show here, so do this before guests can see the screen.</p>`,foot=`<div class="row"><button data-a="go" data-v="games">Back to games</button></div>`;
 if(G=='song')return head+`<div class="panel stack" style="text-align:left"><p>You play the songs in Spotify. This list is optional: add one title per line, in playing order, and the game shows it as the answer.</p><label>Song titles<textarea id="songs" data-f="songs" placeholder="Last Christmas">${esc(S.songs)}</textarea></label></div>`+foot;
 if(G=='charades')return head+`<div class="panel stack" style="text-align:left"><label>Seconds per turn<input id="secs" data-f="secs" type="number" min="10" max="600" value="${S.secs}"></label><label>Words, one per line<textarea id="words" data-f="words">${esc(S.words)}</textarea></label></div>`+foot;
 const L=S[G],r=cur(),tabs=`<div class="rounds">${L.map((x,i)=>`<button class="${i==sel[G]?'on':''}" data-a="pick" data-v="${i}">Round ${i+1}</button>`).join('')}<button class="green" data-a="newround">Add a round</button></div>`;
 if(!r)return head+`<div class="panel stack">${tabs}<p>No rounds yet. Add your first one.</p></div>`+foot;
 const ans=G=='price'?`<label>What is the gift?<input id="ans" data-f="ans" value="${esc(r.ans)}" placeholder="Shown to everyone"></label><label>Real price (kept hidden until the reveal)<input id="cost" data-f="cost" inputmode="decimal" value="${esc(r.cost)}" placeholder="24.99"></label><label>Money sign<input id="money" data-f="money" maxlength="4" value="${esc(S.money)}" style="width:90px"></label>`:`<label>Answer<input id="ans" data-f="ans" value="${esc(r.ans)}" placeholder="${G=='movie'?'Movie title':'Who or what is it?'}"></label>`,tools=`<div class="row" style="justify-content:flex-start"><button data-a="earlier" ${sel[G]?'':'disabled'}>Move earlier</button><button data-a="delround">Delete round</button></div>`,file=l=>`<label>${l}<input id="file" type="file" accept="image/*"></label>`;
 return head+`<div class="panel stack">${tabs}<div class="two top"><div class="stack">${G=='movie'?`<label>YouTube link<input id="yt" data-f="yt" value="${esc(r.link||'')}" placeholder="https://www.youtube.com/watch?v=..."></label><p id="lerr" class="warn" role="status"></p><p id="range"></p><label>Show the frame at<input id="mt" data-f="mt" value="${fmt(r.t)}" autocomplete="off"></label><p id="terr" class="warn" role="status"></p><input id="ms" data-f="ms" type="range" min="0" aria-label="Frame time"><div class="row" style="justify-content:flex-start"><button data-a="nudge" data-v="-1">1 sec back</button><button data-a="nudge" data-v="1">1 sec forward</button></div>${ans}${file('Or use a screenshot (choose a file or paste it)')}${r.img?'<button data-a="noimg">Remove screenshot</button>':''}`:`${file('Picture (choose a file or paste it)')}${G=='who'&&r.img?`<p>Drag the gold square to the part guests see first.</p><label>Size of the first piece<input id="bs" data-f="bs" type="range" min="6" max="70" value="${Math.round(r.box.w*100)}"></label>`:''}${ans}`}${tools}</div>${G=='movie'?'<div id="film" class="film"></div>':r.img?`<canvas id="${G=='who'?'pick':'prev'}" tabindex="0" role="img" aria-label="Your picture. In Who is it, arrow keys move the square." style="max-width:100%;max-height:52vh;justify-self:center"></canvas>`:'<p>Your picture appears here.</p>'}</div></div>`+foot},
intro:()=>{const g=GAMES[G];return `<div class="space"></div><div class="sign row arrive"><div><p>Next stop</p><h2>${PLACES[g.at]}</h2></div><button class="red big" data-a="start">Play ${g.t}</button></div>`},
play:()=>{const g=GAMES[G];return `<div class="row"><h2>${g.t}</h2><span class="sign">${PLACES[g.at]}</span></div><div class="panel ${PICS.includes(G)?'stage2':''}"><div id="media">${G=='movie'?'<div id="film" class="film"></div>':G=='price'&&!IMG[cur()?.img]?'<canvas id="gift" width="16" height="16" role="img" aria-label="A wrapped gift" style="width:min(44vh,100%);aspect-ratio:1"></canvas>':PICS.includes(G)?'<canvas id="shot" role="img" aria-label="Mystery picture"></canvas>':''}</div><div id="ctl" class="stack"></div></div>`}};

function ctl(){const g=GAMES[G],n=count(G);
 if(G=='charades'){const t=S.teams[ch.team];if(!t)return '<p>Add a team first.</p>';
  if(ch.state=='ready')return `<p>One player stands with their back to the screen. Their team acts out the word, and they guess. Each right guess is worth 50 points.</p><p>Whose turn is it?</p><div class="row">${S.teams.map((x,i)=>`<button class="${i==ch.team?'on':''}" data-a="turn" data-v="${i}"><span class="row" style="flex-wrap:nowrap">${sp(x.c,32)}${esc(x.n)}</span></button>`).join('')}</div><button class="green big" data-a="act">Start ${S.secs} seconds</button>`;
  if(ch.state=='run')return `<p class="pts"><span id="left">${ch.left}</span> seconds left, ${ch.hits} right</p><p class="huge">${esc(ch.deck[0])}</p><div class="row"><button class="green big" data-a="hit">Got it!</button><button class="big" data-a="skip">Skip</button></div>`;
  return `<p>${esc(t.n)} got</p><p class="huge" style="color:var(--gold)">${ch.hits} right</p><p class="pts">+${ch.hits*50} points</p><button class="green big" data-a="nextturn">Next team</button>`}
 const nav=`<div class="row"><button data-a="round" data-v="-1" ${at[G]?'':'disabled'}>Previous</button><p>Round ${at[G]+1}${n?' of '+n:''}</p><button data-a="round" data-v="1" ${n&&at[G]>=n-1?'disabled':''}>Skip</button></div>`;
 const more=n&&at[G]>=n-1?'<button class="green big" data-a="go" data-v="games">Pick another game</button>':'<button class="green big" data-a="round" data-v="1">Next round</button>';
 if(done&&G=='price'){const c=num0(cur().cost),w=winners(c);return `<p>The price is</p><p class="huge" style="color:var(--gold)">${esc(cash(c))}</p>${S.teams.map((t,i)=>{const b=num0(bids[i]);return `<p class="bid ${w.includes(i)?'won':''}">${sp(t.c,32)}<span>${esc(t.n)}</span><b>${b==null?'No guess':esc(cash(b))+(b>c?', too high':w.includes(i)?', wins!':'')}</b></p>`}).join('')}${w.length?'':'<p>Everyone went over. No points this time!</p>'}${more}`}
 if(done){const last=n&&at[G]>=n-1;return `<p>The answer is</p><p class="answer">${esc(answer())}</p><div class="row">${G=='movie'&&cur().yt&&!cur().img?'<button data-a="clip">Play the clip</button>':''}${last?'<button class="green big" data-a="go" data-v="games">Pick another game</button>':'<button class="green big" data-a="round" data-v="1">Next round</button>'}</div>`}
 if(G=='price'){const x=cur(),c=num0(x.cost);return `<p class="answer">${esc(x.ans||'What does this cost?')}</p>${c==null?'<p class="warn">No price was set for this round. Add one under Prepare.</p>':`<p>Closest without going over wins <span class="pts">+${g.pts[0]} points</span></p>${S.teams.map((t,i)=>`<label class="bid">${sp(t.c,32)}<span>${esc(t.n)}</span><input id="b${i}" data-f="bid" data-i="${i}" inputmode="decimal" autocomplete="off" placeholder="${esc(S.money)}" value="${esc(bids[i]??'')}"></label>`).join('')||'<p>Add a team first.</p>'}<p id="biderr" class="warn" role="status"></p><button class="green big" data-a="sold">Reveal the price</button>`}`+nav}
 const miss=g.wrong?`<button class="red big" data-a="miss" ${step==g.pts.length-1?'disabled':''}>${g.wrong}</button>`:'';
 return (G=='song'?`<div class="row">${LISTEN.map((s,i)=>`<button class="${i==step?'on':''}" data-a="step" data-v="${i}">${s} sec, ${g.pts[i]} pts</button>`).join('')}</div><div class="bar"><i id="fill"></i></div><p id="cue" class="answer" aria-live="polite">Ready?</p>`:'')+`<div class="row">${G=='song'?`<button class="green big" data-a="listen">Start ${LISTEN[step]}-second listen</button>`:''}${G=='pixel'?`<button class="green big" data-a="auto">${running?'Stop, someone knows!':'Sharpen by itself'}</button>`:''}${miss}<button data-a="reveal">Show answer</button></div>`+award(g.pts[step])+nav}

// Closest guess that is not over the price; ties share the win.
const winners=c=>{const ok=S.teams.map((t,i)=>num0(bids[i])).map(b=>b!=null&&b<=c?b:-1),m=Math.max(-1,...ok);return m<0?[]:ok.flatMap((b,i)=>b==m?[i]:[])};
function dock(){$('#dock').innerHTML=S.teams.map((t,i)=>`<div>${sp(t.c,44)}<span>${esc(t.n)}</span><button data-a="pt" data-i="${i}" data-v="-1" aria-label="Take ${S.tap} from ${esc(t.n)}">−</button><b>${t.s}</b><button data-a="pt" data-i="${i}" data-v="1" aria-label="Give ${S.tap} to ${esc(t.n)}">+</button></div>`).join('')+`<button data-a="undo" ${hist?'':'disabled'}>Undo score</button>`}
const bh=(r,i)=>Math.min(1,r.box.w*i.width/i.height);
function paint(){const r=cur(),i=r&&IMG[r.img];if(!i)return;let e;
 if(e=$('#pick')){const b=r.box,h=bh(r,i);b.x=Math.max(0,Math.min(1-b.w,b.x));b.y=Math.max(0,Math.min(1-h,b.y));const W=e.width=i.width,H=e.height=i.height,c=e.getContext('2d'),a=[b.x*W,b.y*H,b.w*W,h*H];c.drawImage(i,0,0);c.fillStyle='#08122bb0';c.fillRect(0,0,W,H);c.drawImage(i,...a,...a);c.strokeStyle='#ffd966';c.lineWidth=Math.max(W,H)/100;c.strokeRect(...a)}
 if(e=$('#prev')){e.width=i.width;e.height=i.height;e.getContext('2d').drawImage(i,0,0)}
 if(e=$('#shot')){const c=e.getContext('2d'),W=i.width,H=i.height;
  if(G=='who'){const t=done?1:step/4,l=(a,b)=>a+(b-a)*t,w=l(r.box.w,1)*W,h=l(bh(r,i),1)*H,k=1000/Math.max(w,h);e.width=w*k;e.height=h*k;c.drawImage(i,l(r.box.x,0)*W,l(r.box.y,0)*H,w,h,0,0,e.width,e.height);e.style.height=[30,36,42,48][done?3:step]+'vh';if(done)e.style.height='56vh'}
  else if(G=='price'){e.width=W;e.height=H;e.style.height='54vh';c.drawImage(i,0,0)}
  else{const n=BLOCKS[step];e.width=W;e.height=H;e.style.height='54vh';if(done)c.drawImage(i,0,0);else{const s=document.createElement('canvas');s.width=W>=H?n:Math.max(1,Math.round(n*W/H));s.height=W>=H?Math.max(1,Math.round(n*H/W)):n;const x=s.getContext('2d',{willReadFrequently:true}),p=document.createElement('canvas');
   // Halve the picture repeatedly so each block is a true average color.
   let w=W,h=H,from=i;while(w>s.width*2&&h>s.height*2){const q=document.createElement('canvas');q.width=w=Math.ceil(w/2);q.height=h=Math.ceil(h/2);q.getContext('2d').drawImage(from,0,0,w,h);from=q}
   x.drawImage(from,0,0,s.width,s.height);c.imageSmoothingEnabled=false;c.drawImage(s,0,0,W,H)}}}}
function gift(){const e=$('#gift');if(!e)return;const c=e.getContext('2d'),R=(k,...a)=>{c.fillStyle=k;c.fillRect(...a)};R('#1b1230',1,5,14,11);R('#dc2f3f',2,6,12,9);R('#8f1626',2,9,12,1);R('#ffd966',7,5,2,10);R('#ffd966',3,2,4,3);R('#ffd966',9,2,4,3);R('#c78a12',4,3,2,1);R('#c78a12',10,3,2,1);R('#ffd966',7,3,2,2)}

let mediaKey='';
function draw(){const f=document.activeElement?.dataset,q=f?.a&&`[data-a="${f.a}"]`+(f.v!=null?`[data-v="${f.v}"]`:'')+(f.i!=null?`[data-i="${f.i}"]`:'');
 setPlace(V=='prep'||V=='play'||V=='intro'?GAMES[G].at:'cabin');
 const here=V=='prep'||V=='play'||V=='intro'?'games':V;
 $('#nav').innerHTML=[['home','Title'],['teams','Teams'],['games','Games'],['win','Winners']].map(([k,n])=>`<button class="${k==here?'on':''}" data-a="go" data-v="${k}" ${k==here?'aria-current="page"':''}>${n}</button>`).join('')+`<span class="gap"></span><button data-a="mute">${S.mute?'Sound is off':'Sound is on'}</button><button data-a="full">Full screen</button>`;
 // Keep the video in place while only the controls change.
 const key=V=='play'?G+(cur()?.id||''):'';
 if(!key||key!=mediaKey){kill();$('#view').innerHTML=SCREEN[V]();const e=$('#film');if(e)mount(e,cur(),V=='prep');if(V=='prep'&&G=='movie'&&cur())range(cur())}
 mediaKey=key;if(V=='play')$('#ctl').innerHTML=ctl();
 dock();paint();gift();if(q)document.querySelector(q)?.focus({preventScroll:true})}

// ---------- Actions ----------
const snap=()=>{hist=S.teams.map(t=>({...t}))};
const stop=()=>{clearInterval(timer);clearTimeout(timer);running=false};
const reset=()=>{stop();step=0;done=false;bids=[]};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const deal=()=>{ch.deck.shift();if(!ch.deck.length)ch.deck=shuffle(lines(S.words).length?lines(S.words):lines(WORDS))};
const ACT={
go:v=>{reset();V=v;draw();scrollTo(0,0);if(v=='win')yay()},
play:v=>{reset();G=v;V='intro';if(at[v]!=null)at[v]=0;ch.state='ready';ch.team=Math.min(ch.team,Math.max(0,S.teams.length-1));mediaKey='';draw();scrollTo(0,0)},
start:()=>{V='play';mediaKey='';draw();scrollTo(0,0)},
prep:v=>{reset();G=v;V='prep';if(PICS.includes(v)&&!S[v].length)ACT.newround();else draw();scrollTo(0,0)},
round:v=>{reset();at[G]=Math.max(0,at[G]+ +v);mediaKey='';draw()},
step:v=>{stop();step=+v;draw()},
miss:()=>{if(G!='pixel')stop();nope();step=Math.min(step+1,GAMES[G].pts.length-1);draw()},
reveal:()=>{stop();done=true;draw()},
award:(v,d)=>{stop();snap();S.teams[v].s+=+d.p;done=true;+d.p>0?yay():nope();save();draw()},
clip:()=>{const e=$('#film');e.classList.add('free');e.querySelector('.yt')?.classList.remove('crop');try{pl.unMute();pl.playVideo()}catch{}},
retry:()=>{mount($('#film'),cur(),V=='prep')},
auto:()=>{if(running){stop();return draw()}running=true;timer=setInterval(()=>{if(step>=BLOCKS.length-1){stop();return draw()}step++;beep(440+step*60,.08);draw()},3500);draw()},
listen:()=>{if(running)return;running=true;const T=LISTEN[step]*1000,t0=performance.now();$('#cue').textContent='Play!';timer=setInterval(()=>{const p=Math.min(1,(performance.now()-t0)/T);$('#fill').style.width=p*100+'%';if(p==1){stop();$('#cue').textContent='Stop! What song is it?'}},30)},
sold:()=>{if(!S.teams.some((t,i)=>num0(bids[i])!=null)){$('#biderr').textContent='Type at least one guess first.';return}const w=winners(num0(cur().cost));done=true;if(w.length){snap();w.forEach(i=>S.teams[i].s+=GAMES.price.pts[0]);yay();save()}else nope();draw()},
turn:v=>{ch.team=+v;draw()},
act:()=>{stop();ch.deck.length>1?ch.deck.shift():(ch.deck=[],deal());ch.hits=0;ch.state='run';ch.left=S.secs;const end=Date.now()+S.secs*1000;draw();timer=setInterval(()=>{const n=Math.max(0,Math.ceil((end-Date.now())/1000));if(n==ch.left)return;ch.left=n;$('#left').textContent=n;if(n<=5)beep(700,.06);if(!n){stop();boom();snap();if(S.teams[ch.team])S.teams[ch.team].s+=ch.hits*50;ch.state='end';save();draw()}},100)},
hit:()=>{ch.hits++;beep(880,.1);beep(1175,.12,.08);deal();draw()},skip:()=>{deal();draw()},
nextturn:()=>{ch.team=(ch.team+1)%Math.max(1,S.teams.length);ch.state='ready';draw()},
pt:(v,d)=>{snap();S.teams[d.i].s+=v*S.tap;save();V=='win'||V=='teams'?draw():dock()},
undo:()=>{if(hist){S.teams=hist;hist=null;ch.team=Math.min(ch.team,Math.max(0,S.teams.length-1));save();draw()}},
add:()=>{snap();const used=S.teams.map(t=>t.c);S.teams.push({n:'New team',c:names.find(n=>!used.includes(n))||names[0],s:0});save();draw();$('#n'+(S.teams.length-1)).select()},
del:v=>{snap();S.teams.splice(v,1);ch.team=0;save();draw()},
char:(v,d)=>{S.teams[d.i].c=v;save();draw()},
zero:()=>{snap();S.teams.forEach(t=>t.s=0);save();draw()},
newround:()=>{S[G].push({id:uid(),ans:'',img:null,...(G=='movie'?{link:'',yt:'',t:0,dur:0}:{}),...(G=='who'?{box:{x:.35,y:.3,w:.25}}:{}),...(G=='price'?{cost:''}:{})});sel[G]=S[G].length-1;save();draw()},
pick:v=>{sel[G]=+v;draw()},
earlier:()=>{const i=sel[G],L=S[G];[L[i-1],L[i]]=[L[i],L[i-1]];sel[G]--;save();draw()},
delround:()=>{if(!confirm('Delete this round?'))return;dropImg(S[G].splice(sel[G],1)[0].img);sel[G]=Math.max(0,Math.min(sel[G],S[G].length-1));save();draw()},
noimg:()=>{const r=cur();dropImg(r.img);r.img=null;save();draw()},
nudge:v=>{const r=cur();setT(r.t+ +v)},
mute:()=>{S.mute=!S.mute;save();draw()},
full:()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})},
export:()=>{const imgs={};for(const g of PICS)for(const r of S[g])if(IMG[r.img])imgs[r.img]=IMG[r.img].src;const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({app:'christmas-game-night',S,imgs})],{type:'application/json'}));a.download='christmas-game-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)},
import:()=>$('#restore').click()};
function setT(t){const r=cur();r.t=Math.max(0,Math.min(t,r.dur||t));$('#terr').textContent='';range(r);save();if(pl&&r.dur)seek($('#film'),r)}
async function addPic(file){const g=G,r=cur();if(V!='prep'||!PICS.includes(g)||!r||!file)return;try{const k=await putImg(await shrink(file));dropImg(r.img);r.img=k;save();draw()}catch{alert('That picture could not be opened. Try a JPG or PNG.')}}
function clean(o){const b=fresh(),num=(v,d)=>Number.isFinite(+v)?+v:d,str=(v,d='')=>typeof v=='string'?v:d,key=v=>typeof v=='string'&&/^img-\w+$/.test(v)?v:null;if(!o||!Array.isArray(o.teams))throw 0;
 const rs=g=>(Array.isArray(o[g])?o[g]:[]).map(r=>({id:uid(),ans:str(r.ans),img:key(r.img),...(g=='movie'?{link:str(r.link),yt:/^[\w-]{11}$/.test(r.yt)?r.yt:'',t:num(r.t,0),dur:num(r.dur,0)}:{}),...(g=='who'?{box:{x:num(r.box?.x,.35),y:num(r.box?.y,.3),w:Math.max(.06,Math.min(.7,num(r.box?.w,.25)))}}:{}),...(g=='price'?{cost:str(r.cost)}:{})}));
 return{teams:o.teams.map(t=>({n:str(t.n,'Team').slice(0,24),c:CH[t.c]?t.c:'Santa',s:num(t.s,0)})),tap:num(o.tap,50),mute:!!o.mute,songs:str(o.songs),words:str(o.words,b.words),secs:num(o.secs,60),money:str(o.money,'$').slice(0,4),movie:rs('movie'),who:rs('who'),pixel:rs('pixel'),price:rs('price')}}
async function restore(file){try{const o=JSON.parse(await file.text());if(o.app!='christmas-game-night')throw 0;const s=clean(o.S);if(!confirm('Replace the teams, scores and rounds in this browser with this backup?'))return;const old=PICS.flatMap(g=>S[g].map(r=>r.img));for(const g of PICS)for(const r of s[g]){const u=o.imgs?.[r.img];r.img=typeof u=='string'&&u.startsWith('data:image/')?await putImg(u):null}S=s;old.forEach(dropImg);hist=null;at={song:0,movie:0,who:0,pixel:0,price:0};sel={movie:0,who:0,pixel:0,price:0};save();draw()}catch{alert('That file is not a backup from this game.')}}

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)ACT[b.dataset.a](b.dataset.v,b.dataset)});
let linkT=0;
document.addEventListener('input',e=>{const d=e.target.dataset,v=e.target.value,r=V=='prep'?cur():null,N=(lo,hi,def)=>Math.max(lo,Math.min(hi,Math.round(+v)||def));switch(d.f){
 case'n':S.teams[d.i].n=v;save();dock();break;
 case's':S.teams[d.i].s=Math.round(+v)||0;save();dock();break;
 case'tap':S.tap=N(1,10000,50);save();dock();break;
 case'songs':case'words':S[d.f]=v;if(d.f=='words')ch.deck=[];save();break;
 case'secs':S.secs=N(10,600,60);save();break;case'bid':bids[d.i]=v;$('#biderr').textContent='';break;case'cost':r.cost=v;save();break;case'money':S.money=v;save();break;
 case'ans':r.ans=v;save();break;
 case'ms':setT(+v);break;
 case'mt':{const t=parseT(v);if(t==null||(r.dur&&t>r.dur)){$('#terr').textContent=r.dur?`Type a time from 0:00 to ${fmt(r.dur)}`:'Type a time like 1:32';break}$('#terr').textContent='';r.t=t;$('#ms').value=t;save();if(pl&&r.dur){clearTimeout(linkT);linkT=setTimeout(()=>{if(cur()==r&&$('#film'))seek($('#film'),r)},350)}break}
 case'yt':{r.link=v;const p=parseLink(v);$('#lerr').textContent=v&&!p?'That does not look like a YouTube link.':'';if((p?.id||'')!=r.yt){r.yt=p?.id||'';r.dur=0;r.t=p?.t||0;range(r);mount($('#film'),r,true)}save();break}
 case'bs':{const o=r.box.w;r.box.w=v/100;r.box.x+=(o-r.box.w)/2;r.box.y+=(o-r.box.w)/2;paint();save()}}});
document.addEventListener('change',e=>{const f=e.target.files?.[0];if(!f)return;if(e.target.id=='file')addPic(f);if(e.target.id=='restore'){restore(f);e.target.value=''}});
document.addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])].find(x=>x.type.startsWith('image/'));if(f&&V=='prep'){e.preventDefault();addPic(f)}});
let drag=false;const mv=e=>{const c=$('#pick'),r=c.getBoundingClientRect(),o=cur(),i=IMG[o.img];o.box.x=(e.clientX-r.left)/r.width-o.box.w/2;o.box.y=(e.clientY-r.top)/r.height-bh(o,i)/2;paint()};
document.addEventListener('pointerdown',e=>{if(e.target.id=='pick'){drag=true;mv(e)}});
document.addEventListener('pointermove',e=>{if(drag&&$('#pick'))mv(e)});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>{if(drag){drag=false;save()}});
document.addEventListener('keydown',e=>{const m={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(m&&e.target.id=='pick'){e.preventDefault();const b=cur().box;b.x+=m[0]*.02;b.y+=m[1]*.02;paint();save()}});

(async()=>{try{const s=await tx('readonly',x=>x.get('state'));if(s)S={...fresh(),...s};for(const g of PICS)for(const r of S[g])if(r.img){const u=await tx('readonly',x=>x.get(r.img));if(u)IMG[r.img]=await loadImg(u).catch(()=>undefined)}}catch{}draw()})();
