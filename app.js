{
const $=id=>document.getElementById(id);
const COL=['#ef3e36','#1f5fe0','#1fa35b','#ff8a1f','#7b3fc4','#1787a0'];
const PALS=['pup','pig','shark','dragon','spider','bot'];
let seed=Math.random()*2**32>>>0;
const luck=()=>{seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/2**32}; // repeatable, so a round can be started again just as it was
const rnd=n=>Math.floor(luck()*n),pick=a=>a[rnd(a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);

/* ---------- saved on this device only ---------- */
const KEY='block-pals';let saved={blocks:0,level:{},trace:{}};
try{saved={...saved,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{}};

/* ---------- voice and sound effects ---------- */
let ctx,buf,index={},playing=[],sayId=0;
const files=Promise.all([fetch('voice.mp3').then(r=>r.arrayBuffer()),fetch('voice.json').then(r=>r.json())]).catch(()=>null);
let ready;
function unlock(){ // sound may only start from a tap
  if(!ctx){
    ctx=new(window.AudioContext||window.webkitAudioContext)();
    try{navigator.audioSession.type='playback'}catch{}
    ready=files.then(async f=>{if(!f)return;index=f[1];buf=await new Promise((y,n)=>ctx.decodeAudioData(f[0],y,n))}).catch(()=>{});
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
}
for(const e of['pointerup','touchend','click'])addEventListener(e,unlock,true);
const hush=()=>{sayId++;playing.forEach(s=>{try{s.stop()}catch{}});playing=[];try{speechSynthesis.cancel()}catch{}};
async function say(...keys){ // plays clips one after another; resolves when finished
  hush();const id=sayId;if(!ctx)return;await ready;if(id!==sayId)return;
  if(!buf){try{speechSynthesis.speak(new SpeechSynthesisUtterance(keys.map(k=>index[k]?.[2]||'').join(' ')))}catch{}return}
  let t=ctx.currentTime+.03;
  for(const k of keys){
    if(typeof k==='number'){t+=k;continue}
    const c=index[k];if(!c)continue;
    const s=ctx.createBufferSource();s.buffer=buf;s.connect(ctx.destination);s.start(t,Math.max(0,c[0]-.02),c[1]+.1);playing.push(s);t+=c[1]+.1;
  }
  await new Promise(r=>setTimeout(r,(t-ctx.currentTime)*1000));
}
// counting aloud: each number is heard to its end before the next one starts
let queue=Promise.resolve(),waiting=0;
const count=k=>{const t=token;if(waiting>2)return;waiting++;queue=queue.then(()=>t===token?say(k):0).finally(()=>waiting--)};
function tone(f,d=.12,type='triangle',at=0,v=.12){if(!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+at;o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+d)}
const popS=()=>tone(520,.1),noS=()=>tone(180,.18,'sine'),yay=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.25,'triangle',i*.09));

/* ---------- shell ---------- */
const stage=$('stage');let cur,round=0,prompt=[],token=0;
const ask=(...k)=>{prompt=k;return say(...k)};
function party(...after){ // one block for the wall
  const t=token;yay();saved.blocks++;save();
  for(let i=0;i<22;i++){const b=document.createElement('i');b.style.cssText=`left:${10+rnd(80)}%;top:${35+rnd(30)}%;background:${pick([...COL,'#ffc928'])};--x:${rnd(160)-80}px;--r:${rnd(900)}deg`;$('fx').append(b);setTimeout(()=>b.remove(),1600)}
  setTimeout(()=>queue.then(()=>{if(t===token)say(...after,.15,'yes'+(1+rnd(4)))}),450);
}
const win=(...after)=>{$('next').hidden=false;party(...after)}; // every time a round is finished
let before; // how things stood when this round began
function play(replay){
  const g=GAMES[cur],own=['bag','bagL','off','seen','moved'];
  if(replay===true&&before){seed=before.seed;own.forEach(k=>g[k]=before.g[k]);g.bag&&=[...g.bag];saved.trace={...before.trace}}
  else before={seed,trace:{...saved.trace},g:Object.fromEntries(own.map(k=>[k,k==='bag'&&g.bag?[...g.bag]:g[k]]))};
  token++;hush();$('next').hidden=true;$('next').className='';$('fx').innerHTML='';stage.innerHTML='';stage.className='';stage.onclick=null;
  g.run(saved.level[cur]??g.start??0,round);
}
function levels(){
  $('game').classList.toggle('many',(GAMES[cur].levels||[]).length>4);
  const g=GAMES[cur],l=saved.level[cur]??g.start??0;
  $('levels').innerHTML=(g.levels||[]).map((x,i)=>`<button data-i="${i}" aria-pressed="${i===l}" aria-label="${x}">${/^(abc|ABC|Aa|123)$/.test(x)?G(x,{sw:12}):SCENES.some(q=>q.id===x)?`<svg viewBox="0 0 100 100" width="32">${SCENES.find(q=>q.id===x).icon}</svg>`:x==='*'?`<svg viewBox="0 0 120 120" width="36">${ART.fox}</svg>`:x}</button>`).join('');
}
function open(id){cur=id;round=0;$('home').hidden=true;$('game').hidden=false;$('game').style.setProperty('--c',GAMES[id].c);levels();play()}
function home(){token++;hush();$('fx').innerHTML='';stage.innerHTML='';$('game').hidden=true;$('home').hidden=false;wall()}
$('levels').onclick=e=>{const b=e.target.closest('button');if(!b)return;saved.level[cur]=+b.dataset.i;save();round=0;levels();play()};
$('back').onclick=home;$('again').onclick=()=>typeof prompt==='function'?prompt():say(...prompt);
$('redo').onclick=()=>GAMES[cur].clear?GAMES[cur].clear():play(true);
$('next').onclick=()=>{round++;play()};

/* ---------- finger follows a path (used by tracing and cutting) ---------- */
function follow(svg,strokes,{tol,rider,turn,line,onStroke,onDone}){
  const mk=(n,a,p=svg)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e};
  let s=0,i=0,down=false,last=null,over=false;
  const done=strokes.map(k=>{const p=mk('path',{d:k.d,transform:`translate(${k.x||0} 0)`,fill:'none','stroke-linecap':'round','stroke-linejoin':'round',...line(k)});p.style.visibility='hidden';return p});
  const start=mk('g',{}),head=mk('g',{});head.innerHTML=rider;
  const at=j=>{const k=strokes[s],p=k.pts[Math.min(j,k.pts.length-1)];return[p[0]+(k.x||0),p[1]]};
  function draw(){
    const k=strokes[s],n=k.pts.length-1,[x,y]=at(i),a=at(Math.min(n,i+4)),ang=Math.atan2(a[1]-y,a[0]-x)*180/Math.PI;
    if(i>0){done[s].style.visibility='';done[s].setAttribute('stroke-dasharray',`${k.L*i/n} 9999`)}
    head.setAttribute('transform',`translate(${x} ${y})${turn?` rotate(${ang})`:''}`);
    start.innerHTML=i===0&&!turn&&k.L>5?`<g transform="translate(${x} ${y}) rotate(${ang})"><path d="M20 -8L34 0 20 8z" fill="#1b1a3a"/></g>`:'';
  }
  const pt=e=>{const m=svg.getScreenCTM().inverse(),p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return[p.x,p.y]};
  function step(p){
    if(over)return;const n=strokes[s].pts.length-1;let b=-1,bd=tol;
    for(let j=i;j<=Math.min(n,i+9);j++){const q=at(j),d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d<bd-.01){bd=d;b=j}}
    if(b>i)i=b;
    if((n<=1&&b>=0)||i>=n-2){i=n;draw();s++;i=0;onStroke?.(s);if(s>=strokes.length){over=true;head.remove();start.remove();onDone();return}down=false}
    draw();
  }
  svg.addEventListener('pointerdown',e=>{e.preventDefault();try{svg.setPointerCapture(e.pointerId)}catch{}down=e.pointerId;last=pt(e);step(last)});
  svg.addEventListener('pointermove',e=>{if(down!==e.pointerId)return;const p=pt(e),d=Math.hypot(p[0]-last[0],p[1]-last[1]),m=Math.max(1,Math.ceil(d/4));for(let q=1;q<=m&&down!==false;q++)step([last[0]+(p[0]-last[0])*q/m,last[1]+(p[1]-last[1])*q/m]);last=p});
  for(const e of['pointerup','pointercancel'])svg.addEventListener(e,()=>down=false);
  svg.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  draw();
}

/* ---------- the games ---------- */
const abc='abcdefghijklmnopqrstuvwxyz'.split('');
const CHECK='<svg viewBox="0 0 48 48"><path d="M8 25l11 11 21-24" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const digits=(n,a='#1f5fe0',b='#ef3e36')=>n>9?[a,b]:[b];
// tens towers and single blocks, small, for the matching cards
const rods=n=>{const t=Math.floor(n/10),o=n%10,sq=(x,y,c)=>`<rect x="${x}" y="${y}" width="17" height="9" rx="2" fill="${c}"/>`;let s='';for(let k=0;k<t;k++)for(let j=0;j<10;j++)s+=sq(k*24,j*11,'#1f5fe0');for(let j=0;j<o;j++)s+=sq(t*24,(9-j)*11,'#ef3e36');return`<svg viewBox="-4 -4 ${t*24+(o?24:0)} 117">${s}</svg>`};
const WORDS=['cat','sun','dog','pig','bed','hat','bus','cup','bug','fox','jam','web','van','pen'];
const RANGES=[[1,10],[11,20],[20,30]];

const GAMES={
trace:{name:'Trace',c:'#ef3e36',levels:['abc','ABC','123'],run(l,r){
  const set=l===0?abc:l===1?abc.map(c=>c.toUpperCase()):range(0,30).map(String);
  let at=saved.trace[l]??(l===2?20:0);if(r>0&&this.moved!==false){at=(at+1)%set.length}this.moved=true;saved.trace[l]=at;save();
  const ch=set[at],{chars,w}=layout(ch,30),pal=PALS[at%6],low=/[a-z]/.test(ch);
  const vw=Math.max(w+46,96),x0=(vw-w)/2;
  const strokes=chars.flatMap(o=>STROKES[o.c].map(d=>({...sample(d),x:o.x+x0})));
  const ys=strokes.flatMap(q=>q.pts.map(p=>p[1])),y0=Math.min(45,...ys)-20,y1=Math.max(...ys)+20;
  stage.innerHTML=`<button class="round corner" aria-label="Choose another"><svg viewBox="0 0 48 48" fill="currentColor"><path d="M6 6h15v15H6zM27 6h15v15H27zM6 27h15v15H6zM27 27h15v15H27z"/></svg></button>
  <svg class="draw" viewBox="0 ${y0} ${vw} ${y1-y0}">${low?`<path d="M0 45H${vw}" stroke="#bcd0ff" stroke-width="1.500" stroke-dasharray="5 5"/>`:''}<path d="M0 100H${vw}" stroke="#bcd0ff" stroke-width="1.500"/>
  <g fill="none" stroke-linecap="round" stroke-linejoin="round">${[['#ffe39a',19],['#c98f00',1.6]].map(([c,sw],k)=>strokes.map(q=>`<path transform="translate(${q.x} 0)" d="${q.d}" stroke="${c}" stroke-width="${sw}" ${k?'stroke-dasharray="1 6"':''}/>`).join('')).join('')}</g></svg>${pic(pal,'friend')}`;
  const says=l===2?['n'+ch]:['s_'+ch.toLowerCase()];
  follow(stage.querySelector('.draw'),strokes,{tol:19,line:()=>({stroke:COL[at%6],'stroke-width':15}),rider:'<circle r="12" fill="#1fa35b" stroke="#fff" stroke-width="3"/><circle r="4" fill="#fff"/>',onStroke:popS,onDone:()=>win(...(l===2?says:['l_'+ch.toLowerCase(),'says',...says]))});
  ask(l===2?'tracenumber':'traceletter',.1,...(l===2?says:['l_'+ch.toLowerCase(),.2,...says]));
  stage.querySelector('.corner').onclick=()=>{
    const p=document.createElement('div');p.id='picker';p.innerHTML=set.map((c,i)=>`<button data-i="${i}" aria-label="${c}">${G(c,{sw:14})}</button>`).join('');stage.append(p);
    p.onclick=e=>{const b=e.target.closest('button');if(b){saved.trace[l]=+b.dataset.i;this.moved=false;play()}};
  };
}},

dot:{name:'Dot it',c:'#1f5fe0',levels:['abc','123'],run(l){
  let t,good,other;
  if(l===0){const pool=this.bag?.length?this.bag:(this.bag=shuffle(abc));t=pool.pop();good=[t,t.toUpperCase()];other=abc.filter(c=>c!==t).flatMap(c=>[c,c.toUpperCase()]).filter(c=>!('lI'.includes(c)&&'il'.includes(t)))}
  else{t=String(20+rnd(11));good=[t];other=range(11,30).map(String).filter(n=>n!==t)}
  const n=8,cells=shuffle([...range(1,n).map(i=>good[i%good.length]),...range(1,24-n).map(()=>pick(other))]);
  stage.innerHTML=`<div class="ask">${pic(pick(PALS))}${G(l?t:t.toUpperCase()+t,{colors:l?digits(+t):['#ef3e36']})}</div><div class="dots">${cells.map(c=>`<button data-c="${c}" aria-label="${c}">${G(c,{sw:12})}</button>`).join('')}</div>`;
  const snd=l?'n'+t:'s_'+t;let left=n;
  ask(l?'dotnumber':'dotletter',.1,snd);
  stage.querySelector('.dots').onclick=e=>{const b=e.target.closest('button');if(!b||b.done||!left)return;
    if(good.includes(b.dataset.c)){b.done=true;b.insertAdjacentHTML('beforeend','<i></i>');popS();if(--left)say(snd);else win(snd)}
    else wrong(b)};
}},

numbers:{name:'Numbers',c:'#1fa35b',levels:['1–10','11–20','20–30'],start:2,run(l,r){
  const[lo,hi]=RANGES[l],kind=r%3;
  if(!this.bag?.length||this.bagL!==l){this.bag=shuffle(range(lo,hi));this.bagL=l}
  let n=this.bag.pop();
  if(kind===0){ // build the number out of blocks
    const full=Math.floor((n-1)/10),need=n-full*10;let have=0,ok=false;
    stage.innerHTML=`<div class="build"><div class="big">${G(n,{colors:digits(n)})}<button class="ok" aria-label="Check">${CHECK}</button></div><div class="towers" style="--n:${full+1}">${range(1,full).map(()=>`<div class="tower" style="--c:#1f5fe0">${'<b class="on"></b>'.repeat(10)}</div>`).join('')}<div class="tower" id="ones" style="--c:#ef3e36">${range(1,10).map(i=>`<button data-i="${i}" aria-label="block ${i}"></button>`).join('')}</div></div></div>`;
    const ones=$('ones');
    ones.onclick=e=>{const b=e.target.closest('button');if(!b||ok)return;const i=+b.dataset.i;
      // a tap adds one block at a time, or takes the top one off, so she counts each one
      have=i<=have?have-1:have+1;[...ones.children].forEach((x,j)=>{x.classList.toggle('new',j===have-1&&i>=have);x.classList.toggle('on',j<have)});popS();count('n'+(full*10+have))};
    stage.querySelector('.ok').onclick=e=>{if(ok)return;if(have===need){ok=true;$('next').className='left';e.currentTarget.classList.add('wait');const t=Math.floor(n/10)*10,o=n%10;win(...(n>20&&o?['n'+t,'and_','n'+o,'makes','n'+n]:['n'+n]))}
      else{shake(e.currentTarget);say('again',.1,'build','n'+n)}};
    ask('build',.05,'n'+n);
  }else{
    if(kind===2&&n<lo+2)n=lo+2+rnd(hi-lo-1);
    const wrongs=shuffle(range(lo,hi).filter(x=>x!==n&&(kind===1||x!==n-1&&x!==n-2))).slice(0,kind===1?3:2),opts=shuffle([n,...wrongs]);
    const br=(x,i)=>`<button class="brick" data-n="${x}" style="--c:${COL[i]}" aria-label="${x}">${G(x)}</button>`;
    stage.innerHTML=kind===1?`<div class="ask">${pic(pick(PALS))}</div><div class="opts">${opts.map(br).join('')}</div>`
      :`<div class="train q">${[n-2,n-1].map(x=>`<div class="brick" style="--c:#1b1a3a">${G(x)}</div>`).join('')}<div class="hole" id="hole">?</div></div><div class="train" id="opts">${opts.map(br).join('')}</div>`;
    let ok=false;
    stage.onclick=e=>{const b=e.target.closest('button.brick');if(!b||ok)return;const x=+b.dataset.n;
      if(x!==n){b.classList.add('dim');wrong(b);say('thatis',.05,'n'+x,.25,...(kind===1?['find','n'+n]:['next']));return}
      ok=true;if(kind===2){const h=$('hole');h.outerHTML=`<div class="brick pop" style="--c:#1fa35b">${G(n)}</div>`}
      stage.querySelectorAll('button.brick').forEach(q=>q.classList.toggle('dim',q!==b));win(...(kind===2?['n'+(n-2),'n'+(n-1)]:[]),'n'+n)};
    kind===1?ask('find',.05,'n'+n):ask('next',.1,'n'+(n-2),.1,'n'+(n-1));
  }
}},

match:{name:'Match',c:'#7b3fc4',levels:['*','Aa','123'],run(l){
  let pairs;
  if(l===0)pairs=shuffle([...PALS,...WORDS.filter(w=>w!=='dog'&&w!=='pig')]).slice(0,6).map(p=>[[p,pic(p)],[p,pic(p)],index['w_'+p]?['w_'+p]:[]]);
  else if(l===1)pairs=shuffle(abc.filter(c=>!'il'.includes(c))).slice(0,4).map((c,i)=>[[c.toUpperCase(),G(c.toUpperCase(),{colors:['#ef3e36']})],[c,G(c,{colors:['#1f5fe0']})],['s_'+c]]);
  else pairs=shuffle(range(20,30)).slice(0,4).map(n=>[[n,G(n,{colors:digits(n)})],[n+' blocks',rods(n)],['n'+n]]);
  const cards=shuffle(pairs.flatMap((p,i)=>[[i,...p[0]],[i,...p[1]]]));let up=[],left=pairs.length,busy=false;
  stage.innerHTML=`<div class="cards" style="--a:${l?2:3};--b:4">${cards.map(c=>`<button class="card" data-p="${c[0]}" data-n="${c[1]}" aria-label="Card">${c[2]}</button>`).join('')}</div>`;
  ask('match');
  stage.querySelector('.cards').onclick=e=>{const b=e.target.closest('.card');if(!b||busy||b.classList.contains('up'))return;
    b.classList.add('up');b.setAttribute('aria-label',b.dataset.n);up.push(b);const snd=pairs[b.dataset.p][2];popS();
    if(up.length<2){say(...snd);return}
    const[a,c]=up;up=[];
    if(a.dataset.p===c.dataset.p){a.classList.add('got');c.classList.add('got');tone(784,.3);if(--left)say(...snd);else win(...snd)}
    else{busy=true;const t=token;say(...snd);setTimeout(()=>{if(t!==token)return;busy=false;[a,c].forEach(x=>{x.classList.remove('up');x.setAttribute('aria-label','Card')})},1300)}};
}},

read:{name:'Read',c:'#ff8a1f',run(l,r){
  if(!this.bag?.length)this.bag=r||this.seen?shuffle(WORDS):[...WORDS].reverse();this.seen=true;
  const w=this.bag.pop(),opts=shuffle([w,...shuffle(WORDS.filter(x=>x!==w&&x[0]!==w[0])).slice(0,2)]);
  stage.className='reading';stage.innerHTML=`<div class="word">${[...w].map((c,i)=>`<div class="brick" style="--c:${COL[i]}">${G(c,{sw:14}).replace(/viewBox="(\S+) -10 (\S+) \d+"/,'viewBox="$1 -10 $2 164"')}</div>`).join('')}</div>
  <svg class="slide" viewBox="0 0 300 45" aria-hidden="true"><path d="M25 22H262" stroke="#ffe39a" stroke-width="16" stroke-linecap="round"/><path d="M258 6l24 16-24 16z" fill="#c98f00"/><g id="snail" transform="translate(25 22)"><circle r="19" fill="#1fa35b" stroke="#fff" stroke-width="3"/><path d="M-7 -8L9 0-7 8z" fill="#fff"/></g></svg>
  <div class="pics wait">${opts.map(o=>`<button data-w="${o}" aria-label="picture">${pic(o)}</button>`).join('')}</div>`;
  const word=stage.querySelector('.word'),bs=[...word.children],sl=stage.querySelector('.slide'),pics=stage.querySelector('.pics');
  let lit=0,down=false,ok=false,blended=false;const t=token;
  const move=e=>{ // her finger lights each letter in order and it says its sound
    if(!down||lit>2)return;const x=e.clientX,b=bs[lit].getBoundingClientRect(),m=new DOMPoint(x,0).matrixTransform(sl.getScreenCTM().inverse());
    if(x<bs[Math.max(0,lit-1)].getBoundingClientRect().left-30)return;
    $('snail').setAttribute('transform',`translate(${Math.max(25,Math.min(262,m.x))} 22)`);
    if(x>b.left){bs[lit].classList.add('lit');say('s_'+w[lit]);lit++;
      if(lit===3){prompt=['which',.1,...[...w].map(c=>'s_'+c),.1,'slow_'+w];setTimeout(()=>{if(t!==token)return;word.classList.add('snap');say('slow_'+w,.35,'which');blended=true;pics.classList.remove('wait')},900)}}};
  for(const z of[word,sl]){z.addEventListener('pointerdown',e=>{e.preventDefault();try{z.setPointerCapture(e.pointerId)}catch{}
      if(lit>2){const i=bs.findIndex(b=>{const q=b.getBoundingClientRect();return e.clientX>=q.left&&e.clientX<=q.right});if(i>=0)say('s_'+w[i]);return}down=true;move(e)});
    z.addEventListener('pointermove',move);for(const u of['pointerup','pointercancel'])z.addEventListener(u,()=>down=false);z.addEventListener('touchmove',e=>e.preventDefault(),{passive:false})}
  pics.onclick=e=>{const b=e.target.closest('button');if(!b||ok||!blended)return;
    if(b.dataset.w===w){ok=true;b.classList.add('yes');win(...[...w].map(c=>'s_'+c),.1,'w_'+w)}else{wrong(b);say('thatis','w_'+b.dataset.w,.3,...[...w].map(c=>'s_'+c),.1,'slow_'+w)}};
  ask('slide');
}},

cut:{name:'Cut',c:'#1787a0',run(l,r){
  const LINES=['M20 150H280','M20 180L85 110 150 180 215 110 280 180','M20 150C60 70 110 70 150 150S240 230 280 150',null,'M20 175H75V115H140V175H205V115H280','M20 100C120 90 110 215 180 205S230 120 280 125',null,'M20 200L70 90 120 200 170 90 220 200 280 90',null];
  const SHAPES=['M150 38C80 38 40 88 40 150S80 262 150 262 260 212 260 150 220 38 150 38','M150 60C110 5 25 60 45 135 60 195 115 225 150 268 185 225 240 195 255 135 275 60 190 5 150 60','M150 30L268 150 150 270 32 150 150 30'];
  const k=r%LINES.length,shape=!LINES[k],d=LINES[k]||SHAPES[Math.floor(k/3)-1]||SHAPES[0],pal=PALS[(r*5+(this.off??=rnd(6)))%6],c=COL[(r+1)%6],q=sample(d);
  const top=d+'V20H20Z',bot=d+'V280H20Z';
  const pat=`<rect x="20" y="20" width="260" height="260" rx="${shape?14:4}" fill="${c}"/>${range(0,24).map(i=>`<circle cx="${50+(i%5)*50}" cy="${50+Math.floor(i/5)*50}" r="8" fill="#fff" opacity=".38"/>`).join('')}`;
  const buddy=(x,y,s)=>`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 120 120">${ART[pal]}</svg>`;
  stage.innerHTML=`<svg class="draw" viewBox="0 0 300 300"><defs><clipPath id="ca"><path d="${shape?d+'Z':top}"/></clipPath><clipPath id="cb"><path d="${bot}"/></clipPath></defs>
  ${shape?`<g id="waste">${pat}</g><g id="keep" clip-path="url(#ca)"><rect width="300" height="300" fill="#fff1c4"/>${buddy(85,85,130)}</g>`
         :`<g id="hid" style="visibility:hidden">${buddy(75,75,150)}</g><g id="pa"><g clip-path="url(#ca)">${pat}</g></g><g id="pb"><g clip-path="url(#cb)">${pat}</g></g>`}
  <path d="${d}" fill="none" stroke="#fff" stroke-width="13" id="gl" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#1b1a3a" stroke-width="3" stroke-dasharray="9 8" id="gd"/></svg>`;
  const sv=stage.querySelector('.draw'),slide=(el,to,op)=>{el.style.transformOrigin='150px 150px';el.style.transition='transform .9s ease-in-out,opacity .9s';requestAnimationFrame(()=>requestAnimationFrame(()=>{el.style.transform=to;if(op!=null)el.style.opacity=op}))};
  let snip=0;const tick=e=>{if(e.buttons||e.pointerType==='touch'){const n=Date.now();if(n-snip>170){snip=n;tone(1500,.03,'square',0,.025)}}};sv.addEventListener('pointermove',tick);
  follow(sv,[q],{tol:36,turn:true,line:()=>({stroke:'#1b1a3a','stroke-width':4}),rider:SCISSORS,onDone(){
    sv.removeEventListener('pointermove',tick);sv.querySelectorAll('#gl,#gd').forEach(x=>x.remove());[...sv.children].slice(-1)[0].remove();
    if(shape){slide($('waste'),'translateY(340px) rotate(25deg)',0);slide($('keep'),'scale(1.08)')}
    else{$('hid').style.visibility='';slide($('pa'),'translate(-20px,-175px) rotate(-14deg)');slide($('pb'),'translate(20px,190px) rotate(12deg)')}
    win()}});
  ask(shape?'cutout':'cut');
}},

join:{name:'Join',c:'#d6377f',levels:['1–10','1–20','20–30'],run(l,r){
  const[lo,hi]=[[1,10],[1,20],[20,30]][l];if(!this.bag?.length)this.bag=shuffle(JOIN);
  const o=this.bag.pop(),p=joinDots(o.p,hi-lo+1),N=p.length,R=l===1?7:9,H=l===1?17:21;
  const area=p.reduce((a,q,i)=>{const n=p[(i+1)%N];return a+q[0]*n[1]-n[0]*q[1]},0),sg=Math.sign(area);
  // each number sits just outside the shape next to its dot, or just inside when that spot is taken
  const unit=(a,b)=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/d,(b[1]-a[1])/d]};
  const spotFor=(q,i,side)=>{const a=unit(p[(i+N-1)%N],q),b=unit(q,p[(i+1)%N]);let x=(a[1]+b[1])*sg*side,y=-(a[0]+b[0])*sg*side;const d=Math.hypot(x,y)||1;x/=d;y/=d;
    const w=(layout(lo+i).w+20)*H/120,k=R+4+Math.abs(x)*w/2+Math.abs(y)*H/2;return[q[0]+x*k-w/2,q[1]+y*k-H/2,w,H]};
  const boxes=p.map((q,i)=>spotFor(q,i,1)),clash=(b,i)=>boxes.filter((c,j)=>j!==i&&b[0]<c[0]+c[2]&&c[0]<b[0]+b[2]&&b[1]<c[1]+H&&c[1]<b[1]+H).length+p.filter((q,j)=>j!==i&&q[0]>b[0]-R&&q[0]<b[0]+b[2]+R&&q[1]>b[1]-R&&q[1]<b[1]+H+R).length;
  for(let k=0;k<3;k++)p.forEach((q,i)=>{const now=clash(boxes[i],i);if(now)for(const side of[1,-1]){const b=spotFor(q,i,side);if(clash(b,i)<clash(boxes[i],i))boxes[i]=b}});
  const tag=(q,i)=>{const[x,y,w]=boxes[i];return`<g transform="translate(${x} ${y})">${G(lo+i,{sw:17}).replace('<svg ',`<svg width="${w}" height="${H}" `)}</g>`};
  const pts=p.map(q=>q.join(' ')).join('L');
  stage.innerHTML=`<svg class="draw" viewBox="-8 0 316 300"><g id="full" style="visibility:hidden"><path d="M${pts}Z" fill="${o.c}" stroke="#1b1a3a" stroke-width="7" stroke-linejoin="round"/>${o.d}</g><g id="lines" fill="none" stroke="#1b1a3a" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path id="made"/><path id="pull" stroke="${o.c}"/></g><g id="nums" color="#1b1a3a">${p.map((q,i)=>`<circle class="jd" data-i="${i}" cx="${q[0]}" cy="${q[1]}" r="${R}" fill="${o.c}" stroke="#fff" stroke-width="2"/>${tag(q,i)}`).join('')}</g></svg>`;
  const sv=stage.querySelector('.draw'),ds=[...sv.querySelectorAll('.jd')],t=token;let i=0,down=false,ok=false,last=null,idle;
  const hint=()=>ds[i]?.classList.add('hint'),wait=()=>{clearTimeout(idle);idle=setTimeout(()=>{if(t===token&&!ok)hint()},7000)};
  const at=e=>{const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(sv.getScreenCTM().inverse());return[q.x,q.y]};
  const near=(q,j,k)=>Math.hypot(p[j][0]-q[0],p[j][1]-q[1])<k;
  const reach=q=>{if(ok||!near(q,i,20))return false;ds[i].classList.remove('hint');ds[i].setAttribute('fill','#1b1a3a');i++;popS();$('made').setAttribute('d','M'+p.slice(0,i).map(z=>z.join(' ')).join('L'));wait();
    if(i===N){ok=true;clearTimeout(idle);$('lines').remove();$('nums').remove();$('full').style.visibility='';$('full').classList.add('fade');win('n'+hi)}else count('n'+(lo+i-1));return true};
  sv.addEventListener('pointerdown',e=>{e.preventDefault();if(ok)return;try{sv.setPointerCapture(e.pointerId)}catch{}down=true;last=at(e);
    if(reach(last))return;let b=-1;p.forEach((z,j)=>{if(j>i&&near(last,j,17)&&(b<0||Math.hypot(z[0]-last[0],z[1]-last[1])<Math.hypot(p[b][0]-last[0],p[b][1]-last[1])))b=j});
    if(b>=0){noS();hint();say('thatis',.05,'n'+(lo+b),.25,'find','n'+(lo+i))}});
  sv.addEventListener('pointermove',e=>{if(!down||ok)return;const q=at(e),m=Math.max(1,Math.ceil(Math.hypot(q[0]-last[0],q[1]-last[1])/8));for(let k=1;k<=m&&!ok;k++)reach([last[0]+(q[0]-last[0])*k/m,last[1]+(q[1]-last[1])*k/m]);last=q;if(i&&!ok)$('pull').setAttribute('d',`M${p[i-1].join(' ')}L${q.join(' ')}`)});
  for(const e of['pointerup','pointercancel'])sv.addEventListener(e,()=>{down=false;$('pull')?.setAttribute('d','')});
  sv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  wait();ask('join',.15,'find','n'+lo);
}},

maze:{name:'Maze',c:'#3a48a8',levels:['1','2','3'],run(l,r){
  const n=[4,5,7][l],S=300/n,wall=Array.from({length:n*n},()=>[1,1,1,1]),D=[[0,-1],[1,0],[0,1],[-1,0]],seen=new Set([0]),st=[0];
  const go=(c,d)=>{const x=c%n+D[d][0],y=Math.floor(c/n)+D[d][1];return x<0||y<0||x>=n||y>=n?-1:y*n+x};
  while(st.length){const c=st[st.length-1],o=[0,1,2,3].filter(d=>go(c,d)>=0&&!seen.has(go(c,d)));if(!o.length){st.pop();continue}const d=pick(o),e=go(c,d);wall[c][d]=0;wall[e][(d+2)%4]=0;seen.add(e);st.push(e)}
  const goal=n*n-1,who=PALS[(r+(this.off??=rnd(6)))%6],mid=c=>[(c%n+.5)*S,(Math.floor(c/n)+.5)*S];
  const treat=pick({pup:['bed','jam'],pig:['jam','hat'],shark:['sun','cup'],dragon:['sun','bed'],spider:['web','bug'],bot:['van','bus']}[who]);
  const route=(a,b,max)=>{const q=[[a]],s=new Set([a]);while(q.length){const w=q.shift(),c=w[w.length-1];if(c===b)return w;if(w.length>max)continue;for(let d=0;d<4;d++)if(!wall[c][d]){const e=go(c,d);if(!s.has(e)){s.add(e);q.push([...w,e])}}}return null};
  let lines='';for(let c=0;c<n*n;c++){const x=c%n*S,y=Math.floor(c/n)*S;if(wall[c][1]&&c%n<n-1)lines+=`M${x+S} ${y}v${S}`;if(wall[c][2]&&c<n*n-n)lines+=`M${x} ${y+S}h${S}`}
  const img=(w,c,k,id)=>{const[x,y]=mid(c),z=S*k;return`<g id="${id}" transform="translate(${x} ${y})"><svg x="${-z/2}" y="${-z/2}" width="${z}" height="${z}" viewBox="0 0 120 120">${ART[w]}</svg></g>`};
  stage.innerHTML=`<svg class="draw" viewBox="-6 -6 312 312"><rect width="300" height="300" rx="8" fill="#fff1c4"/><path id="trail" fill="none" stroke="#ffc928" stroke-width="${S*.3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${lines}M0 0H300V300H0z" fill="none" stroke="#3a48a8" stroke-width="${l===2?7:9}" stroke-linecap="round" stroke-linejoin="round"/>${img(treat,goal,.66,'goal')}${img(who,0,.76,'me')}</svg>`;
  const sv=stage.querySelector('.draw');let way=[0],down=false,last,ok=false;
  const draw=()=>{const[x,y]=mid(way[way.length-1]);$('me').setAttribute('transform',`translate(${x} ${y})`);$('trail').setAttribute('d','M'+way.map(c=>mid(c).join(' ')).join('L'))};
  const at=e=>{const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(sv.getScreenCTM().inverse());return[q.x,q.y]};
  const to=q=>{ // the friend follows the finger through gaps, never through a wall; going back rubs out the trail
    const x=Math.floor(q[0]/S),y=Math.floor(q[1]/S);if(ok||x<0||y<0||x>=n||y>=n)return;const c=y*n+x,w=route(way[way.length-1],c,2);if(!w)return;
    for(const s of w.slice(1)){const k=way.indexOf(s);if(k>=0)way.length=k+1;else way.push(s);tone(330+way.length*18,.06,'triangle',0,.07)}
    if(w.length>1)draw();
    if(way[way.length-1]===goal){ok=true;$('goal').style.visibility='hidden';$('me').firstChild.classList.add('hop');win()}};
  sv.addEventListener('pointerdown',e=>{e.preventDefault();try{sv.setPointerCapture(e.pointerId)}catch{}down=true;to(last=at(e))});
  sv.addEventListener('pointermove',e=>{if(!down)return;const q=at(e),m=Math.max(1,Math.ceil(Math.hypot(q[0]-last[0],q[1]-last[1])/(S/4)));for(let k=1;k<=m;k++)to([last[0]+(q[0]-last[0])*k/m,last[1]+(q[1]-last[1])*k/m]);last=q});
  for(const e of['pointerup','pointercancel'])sv.addEventListener(e,()=>down=false);
  sv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  draw();ask('maze');
}},

spot:{name:'Spot it',c:'#0f766e',levels:['3','4','5'],run(l,r){
  const k=3+l,spots=[[42,42,56],[150,40,56],[256,42,56],[38,150,70],[113,152,70],[188,150,70],[262,152,70]],HUE=['#ef3e36','#1f5fe0','#ffc928','#7b3fc4','#ff8a1f'];
  const sky=shuffle(['balloon','star','kite']),low=shuffle([['pal',shuffle(PALS)[0]],['pal',pick(['cat','fox','bug'])],['pal',pick(['cup','hat','bus','van','jam'])],['thing',pick(['flower','block'])]]);
  const base=[...sky.map(x=>['thing',x]),...low].map(x=>x[0]==='thing'?{t:x[1],c:pick(HUE),s:1}:{a:x[1],s:1});
  const draw=(o,[x,y,z])=>{if(!o)return'';const q=z*o.s;return`<svg x="${x-q/2}" y="${y+z/2-q}" width="${q}" height="${q}" viewBox="0 0 120 120">${o.a?ART[o.a]:THINGS[o.t](o.c)}</svg>`};
  const used=new Set(base.map(b=>b.a)),fresh=()=>{const a=pick([...PALS,'cat','fox','bug','cup','hat','bus','jam'].filter(a=>!used.has(a)));used.add(a);return a};
  const diff=shuffle(range(0,6)).slice(0,k),other=base.map((o,i)=>{if(!diff.includes(i))return o;
    const how=pick(o.a?['gone','swap','small']:['gone','colour','colour']);
    return how==='gone'?null:how==='small'?{...o,s:.55}:how==='colour'?{...o,c:pick(HUE.filter(c=>c!==o.c))}:{...o,a:fresh()}});
  const flip=rnd(2),bg=PLACES[(r+(this.off??=rnd(3)))%3],scene=a=>`<svg class="scene" viewBox="0 0 300 200">${bg}${a.map((o,i)=>`<g data-i="${i}">${draw(o,spots[i])}</g>`).join('')}<g class="rings" fill="none" stroke="#ef3e36" stroke-width="6"></g></svg>`;
  stage.innerHTML=`<div class="pair">${scene(flip?other:base)}${scene(flip?base:other)}</div><div class="tally">${'<i></i>'.repeat(k)}</div>`;
  const found=new Set();let miss=0;
  stage.querySelector('.pair').onclick=e=>{const sv=e.target.closest('.scene');if(!sv||found.size===k)return;
    const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(sv.getScreenCTM().inverse());
    const i=spots.map((s,j)=>[Math.hypot(s[0]-q.x,s[1]-q.y),j]).sort((a,b)=>a[0]-b[0])[0];if(i[0]>50||found.has(i[1]))return;
    if(diff.includes(i[1])){found.add(i[1]);miss=0;const[x,y,z]=spots[i[1]];stage.querySelectorAll('.rings').forEach(g=>g.insertAdjacentHTML('beforeend',`<circle cx="${x}" cy="${y}" r="${z/2+5}"/>`));stage.querySelectorAll('.tally i')[found.size-1].className='on';popS();
      found.size===k?win('n'+k):say('n'+found.size)}
    else{noS();if(++miss>=3){miss=0;const h=diff.find(d=>!found.has(d));say('again');stage.querySelectorAll(`[data-i="${h}"]`).forEach(g=>{g.classList.remove('wig');void g.getBBox();g.classList.add('wig')})}}};
  ask('spot',.1,'n'+k);
}},

puzzle:{name:'Puzzle',c:'#4f8a10',levels:['3×3','4×4','5×5'],run(l,r){
  const n=l+3,S=300/n,pal=PALS[(r+(this.off??=rnd(6)))%6],put=(a,x,y,z)=>`<svg x="${x-z/2}" y="${y-z/2}" width="${z}" height="${z}" viewBox="0 0 120 120">${a}</svg>`,th=(t,x,y,z)=>put(THINGS[t](pick(COL)),x,y,z);
  const pal2=pick(PALS.filter(p=>p!==pal)),sky=shuffle(['balloon','star','kite']);
  const scene=`<svg width="300" height="300" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice">${pick(PLACES).replaceAll('width="300"','width="200"').replaceAll('cx="282"','cx="182"')}</svg>`+put(ART.sun,46,46,78)+th(sky[0],140,40,62)+th(sky[1],245,50,82)+put(ART[pal],150,170,190)+th('flower',42,150,70)+put(ART[pal2],258,170,82)+th('block',45,254,82)+th('flower',118,276,50)+put(ART[pick(['cup','hat','jam','bus','van'])],245,256,84);
  // knobs: the same edge bulges out of one piece and into its neighbour
  const H=range(0,n*n-1).map(()=>rnd(2)*2-1),V=range(0,n*n-1).map(()=>rnd(2)*2-1);
  const edge=(ax,ay,bx,by,k)=>{const dx=bx-ax,dy=by-ay,P=(u,v)=>`${(ax+u*dx+v*k*dy).toFixed(1)} ${(ay+u*dy-v*k*dx).toFixed(1)}`;return k?`L${P(.37,0)}C${P(.43,0)} ${P(.42,.05)} ${P(.4,.09)}C${P(.34,.23)} ${P(.66,.23)} ${P(.6,.09)}C${P(.58,.05)} ${P(.57,0)} ${P(.63,0)}L${P(1,0)}`:`L${P(1,0)}`};
  const shape=i=>{const c=i%n,w=Math.floor(i/n),x=c*S,y=w*S;return`M${x} ${y}`+edge(x,y,x+S,y,w?-V[i-n]:0)+edge(x+S,y,x+S,y+S,c<n-1?H[i]:0)+edge(x+S,y+S,x,y+S,w<n-1?V[i]:0)+edge(x,y+S,x,y,c?-H[i-1]:0)+'Z'};
  const all=range(0,n*n-1),mid=i=>[(i%n+.5)*S,(Math.floor(i/n)+.5)*S];
  stage.innerHTML=`<svg class="draw"><defs><g id="pz">${scene}</g>${all.map(i=>`<clipPath id="pc${i}"><path d="${shape(i)}"/></clipPath>`).join('')}</defs><rect x="-5" y="-5" width="310" height="310" rx="10" fill="#4f8a10"/><rect width="300" height="300" fill="#fff"/><use href="#pz" opacity=".22"/><g fill="none" stroke="#4f8a10" stroke-opacity=".5" stroke-width="1.500">${all.map(i=>`<path id="ps${i}" d="${shape(i)}"/>`).join('')}</g><g id="set"></g><g id="tray"></g></svg>`;
  const sv=stage.querySelector('.draw'),left=shuffle(all),t=token,piece=i=>`<g clip-path="url(#pc${i})"><use href="#pz"/></g><path d="${shape(i)}" fill="none" stroke="#fff" stroke-width="2.200"/><path d="${shape(i)}" fill="none" stroke="#1b1a3a" stroke-width=".8"/>`;
  let slots=[],where=[],hold=null,miss=0,done=0;const fit=Math.min(1,82/(S*1.42));
  const place=(g,x,y,k)=>{const[a,b]=mid(+g.dataset.i);g.setAttribute('transform',`translate(${x} ${y}) scale(${k}) translate(${-a} ${-b})`)};
  const fill=()=>{slots.forEach((s,j)=>{if(where[j]==null&&left.length){const i=where[j]=left.pop();$('tray').insertAdjacentHTML('beforeend',`<g data-i="${i}">${piece(i)}<rect x="${mid(i)[0]-S*.7}" y="${mid(i)[1]-S*.7}" width="${S*1.4}" height="${S*1.4}" fill="transparent"/></g>`)}const g=where[j]!=null&&$('tray').querySelector(`[data-i="${where[j]}"]`);if(g&&g!==hold)place(g,...s,fit)})};
  const arrange=()=>{ // tray under the board, or beside it when the screen is wide
    if(t!==token){removeEventListener('resize',arrange);return}
    const b=stage.getBoundingClientRect(),tall=b.height>=b.width,k=Math.max(b.height/b.width,b.width/b.height)>1.45?2:1;
    slots=[];for(let j=0;j<k;j++)for(const q of[50,150,250])slots.push(tall?[q,358+j*98]:[358+j*98,q]);
    const put=where.filter(x=>x!=null);where=slots.map((_,j)=>put[j]??null);put.slice(slots.length).forEach(i=>{left.push(i);$('tray').querySelector(`[data-i="${i}"]`).remove()});
    sv.setAttribute('viewBox',tall?`-8 -8 316 ${320+k*98}`:`-8 -8 ${320+k*98} 316`);fill()};
  addEventListener('resize',arrange);
  const at=e=>{const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(sv.getScreenCTM().inverse());return[q.x,q.y]};
  const drop=()=>{if(!hold)return;const g=hold,i=+g.dataset.i,[x,y]=g.at,[a,b]=mid(i);hold=null;
    if(Math.hypot(x-a,y-b)<S*.55){place(g,a,b,1);g.lastChild.remove();$('set').append(g);where[where.indexOf(i)]=null;miss=0;tone(660,.12);tone(880,.16,'triangle',.08);fill();if(++done===n*n){$('set').classList.add('fade');win()}}
    else{fill();if(x>-S/2&&x<300+S/2&&y>-S/2&&y<300+S/2){noS();if(++miss>1){const p=$('ps'+i);p.classList.remove('glow');void p.getBBox();p.classList.add('glow')}}}};
  sv.addEventListener('pointerdown',e=>{e.preventDefault();const g=e.target.closest('#tray>g');if(!g||hold)return;try{sv.setPointerCapture(e.pointerId)}catch{}hold=g;$('tray').append(g);popS();move(e)});
  const lift=()=>S*.25,move=e=>{if(!hold)return;const[x,y]=at(e);hold.at=[x,y-lift()];place(hold,...hold.at,1)}; // held a little above the finger so she can see it
  sv.addEventListener('pointermove',move);for(const e of['pointerup','pointercancel'])sv.addEventListener(e,drop);
  sv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  arrange();ask('puzzle');
}},

snap:{name:'Snap',c:'#2a2857',levels:['*','Aa','123'],run(l){
  const pool=l===0?shuffle([...PALS,'cat','fox','bug','sun','bus','hat']).slice(0,5):l===1?shuffle(abc.filter(c=>!'il'.includes(c))).slice(0,5):shuffle(range(20,30)).slice(0,5);
  const card=(x,s)=>l===0?pic(x):l===1?G(s?x:x.toUpperCase(),{colors:[s?'#1f5fe0':'#ef3e36']}):G(x,{colors:digits(x)});
  const need=5,t=token;let v=[null,null],turn=0,dry=0,got=0,timer,hot=false,lock=false;
  stage.innerHTML=`<div class="duo"><div class="flip"></div><div class="flip"></div></div><button class="snapbtn" aria-label="Snap">${G('SNAP',{sw:15})}</button><div class="tally">${'<i></i>'.repeat(need)}</div>`;
  const cs=stage.querySelectorAll('.flip'),btn=stage.querySelector('.snapbtn');
  const show=i=>{cs[i].innerHTML=card(v[i],i);cs[i].classList.remove('pop');void cs[i].offsetWidth;cs[i].classList.add('pop');tone(300+i*60,.06,'triangle',0,.08)};
  const later=(f,ms)=>{clearTimeout(timer);timer=setTimeout(()=>{if(t===token)f()},ms)};
  const flip=()=>{ // one card turns over at a time; a matching pair waits for her as long as she needs
    lock=false;const o=v[1-turn],same=dry>=3||(dry>0&&rnd(5)<2);v[turn]=same?o:pick(pool.filter(x=>x!==o&&x!==v[turn]));show(turn);turn=1-turn;hot=same;
    if(same){dry=0;later(nudge,5000)}else{dry++;later(flip,2600)}};
  const nudge=()=>{btn.classList.remove('hop');void btn.offsetWidth;btn.classList.add('hop');later(nudge,4000)};
  const deal=()=>{v=[pick(pool),null];v[1]=pick(pool.filter(x=>x!==v[0]));show(0);show(1);hot=false;lock=false;dry=1;later(flip,2600)};
  btn.onclick=()=>{if(got===need||lock)return;
    if(!hot){shake(btn);noS();return}
    hot=false;lock=true;clearTimeout(timer);btn.classList.remove('hop');stage.querySelectorAll('.tally i')[got++].className='on';cs.forEach(c=>c.classList.add('hit'));yay();
    const snd=l===1?['s_'+v[0]]:l===2?['n'+v[0]]:[];
    if(got===need)win('snapped',.1,...snd);else{say('snapped',.1,...snd);later(()=>{cs.forEach(c=>c.classList.remove('hit'));deal()},2000)}};
  deal();ask('snap');
}},

pattern:{name:'Pattern',c:'#b3315f',levels:['1','2','3'],run(l){
  const names=shuffle(Object.keys(SHAPES)),hue=shuffle(COL),rule=pick([['AB'],['AAB','ABB','ABC'],['AABB','ABCD','ABAC','ABBC']][l]),p=rule.length;
  const item=c=>{const i='ABCD'.indexOf(c);return{n:names[i],h:`<svg viewBox="0 0 100 100" fill="${hue[i]}" stroke="${hue[i]}">${SHAPES[names[i]]}</svg>`}};
  const len=p===2?4+rnd(2):p===3?6+rnd(2):8+rnd(2),seq=range(0,len-1).map(i=>item(rule[i%p])),want=item(rule[len%p]);
  const kinds=[...new Set(rule)],opts=shuffle([...kinds,...'ABCD'].filter((c,i,a)=>a.indexOf(c)===i&&item(c).n!==want.n).slice(0,2).map(item).concat(want));
  const total=len+1;
  stage.innerHTML=`<div class="seq" style="--n:${total};--m:${total>6?Math.ceil(total/2):total}">${seq.map(o=>`<div>${o.h}</div>`).join('')}<div class="gap" id="hole">?</div></div><div class="picks">${opts.map(o=>`<button data-n="${o.n}" aria-label="${o.n}">${o.h}</button>`).join('')}</div>`;
  const cells=[...stage.querySelectorAll('.seq>div')],t=token;let ok=false,reading=0;
  const read=async()=>{ // says each shape in turn and lifts it, so she can hear the pattern too
    const me=++reading,off=()=>cells.forEach(c=>c.classList.remove('now'));hush();
    for(let i=0;i<len;i++){if(t!==token||me!==reading)return off();off();cells[i].classList.add('now');await say('p_'+seq[i].n)}
    off();if(t===token&&me===reading)say('pattern')};
  stage.querySelector('.picks').onclick=e=>{const b=e.target.closest('button');if(!b||ok)return;reading++;cells.forEach(c=>c.classList.remove('now'));
    if(b.dataset.n!==want.n){b.classList.add('dim');wrong(b);const me=reading;say('again').then(()=>{if(t===token&&me===reading&&!ok)read()});return}
    ok=true;b.classList.add('yes');const h=$('hole');h.className='pop filled';h.innerHTML=want.h;win('p_'+want.n)};
  prompt=read;read();
}},

stickers:{name:'Stickers',c:'#1b7f9e',levels:SCENES.map(q=>q.id),run(l){
  const q=SCENES[l],t=token,own=q.set.split(' '),list=[...own.slice(0,6),...PALS,...own.slice(6),...SCENES.flatMap(z=>z.set.split(' ')),'cat','fox'].filter((n,i,a)=>a.indexOf(n)===i),PER=6;
  saved.stick??={};let on=(saved.stick[l]||[]).filter(o=>stickerArt(o.n)).map(o=>({...o})),page=0,sel=null,hold=null,slots=[],party8=on.length>=8;const past=[];
  const keep=()=>{saved.stick[l]=on.map(({n,x,y,s,f})=>({n,x:Math.round(x),y:Math.round(y),s,f}));save()};
  const mark=()=>{past.push(JSON.stringify(on));if(past.length>40)past.shift()};
  const BTN={less:'<path d="M-8 0H8"/>',more:'<path d="M-8 0H8M0-8V8"/>',flip:'<path d="M0-9V9M-4-6L-10 6H-4zM4-6L10 6H4z"/>',bin:'<path d="M-8-6H8M-3-6V-9H3V-6M-6-6L-5 9H5L6-6"/>'};
  stage.innerHTML=`<svg class="draw"><defs><clipPath id="sc"><rect width="300" height="300" rx="10"/></clipPath>${list.map(n=>`<g id="k-${n}"><g stroke="#fff" stroke-width="10" stroke-linejoin="round">${stickerArt(n)}</g>${stickerArt(n)}</g>`).join('')}</defs><g clip-path="url(#sc)">${q.bg}<g id="on"></g></g><g id="bar"></g><g id="shelf"></g><g id="held" pointer-events="none"></g></svg>`;
  const sv=stage.querySelector('.draw');
  const one=(o,i)=>`<g class="st" ${i==null?'':`data-i="${i}"`} transform="translate(${o.x} ${o.y}) scale(${o.f?-o.s:o.s} ${o.s})"><use href="#k-${o.n}" x="-60" y="-60"/>${i==null?'':'<rect x="-60" y="-60" width="120" height="120" fill="transparent"/>'}</g>`;
  const round=(x,y,k,on_)=>`<g class="kb" data-k="${k}" transform="translate(${x} ${y})" opacity="${on_===false?.3:1}"><circle r="19" fill="${k==='bin'?'#ef3e36':'#1b1a3a'}" stroke="#fff" stroke-width="3"/><g fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round">${BTN[k]||''}</g></g>`;
  const draw=()=>{
    $('on').innerHTML=on.map((o,i)=>hold?.i===i?'':one(o,i)).join('');
    const o=!hold&&on[sel];$('bar').innerHTML=o?`<circle cx="${o.x}" cy="${o.y}" r="${o.s*68}" fill="none" stroke="#1b1a3a" stroke-width="3" stroke-dasharray="7 6" pointer-events="none" clip-path="url(#sc)"/>`+['less','more','flip','bin'].map((k,i)=>round(84+i*44,o.y>150?26:274,k)).join(''):'';
    $('held').innerHTML=hold?one(hold.o):''};
  const pages=Math.ceil(list.length/PER);
  const shelf=()=>{$('shelf').innerHTML=list.slice(page*PER,page*PER+PER).map((n,i)=>{const[x,y]=slots[i<3?i:i+1];return`<g class="tk" data-n="${n}" transform="translate(${x} ${y})"><circle r="35" fill="#e3f4f9"/><use href="#k-${n}" transform="scale(.4) translate(-60 -60)"/></g>`}).join('')
    +`<g class="kb" data-k="undo" opacity="${past.length?1:.3}" transform="translate(${slots[3]})"><circle r="26" fill="#1b1a3a"/><path d="M-11 7Q-4-9 12 3M-13-7L-12 8 2 6" fill="none" stroke="#fff" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round"/></g><g class="kb" data-k="page" transform="translate(${slots[7]})"><circle r="26" fill="#1fa35b"/><path d="M-6-12L8 0-6 12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g>`};
  const arrange=()=>{if(t!==token){removeEventListener('resize',arrange);return}
    const b=stage.getBoundingClientRect(),tall=b.height>=b.width;slots=range(0,7).map(i=>{const a=38+(i%4)*75,c=342+Math.floor(i/4)*76;return tall?[a,c]:[c,a]});sv.setAttribute('viewBox',tall?'-4 -4 308 462':'-4 -4 462 308');shelf()};
  addEventListener('resize',arrange);
  const at=e=>{const z=new DOMPoint(e.clientX,e.clientY).matrixTransform(sv.getScreenCTM().inverse());return[z.x,z.y]};
  const act=k=>{
    if(k==='page'){page=(page+1)%pages;tone(440,.08);shelf();return}
    if(k==='undo'){if(!past.length)return;on=JSON.parse(past.pop());sel=null}
    else{const o=on[sel];if(!o)return;mark();if(k==='less')o.s=Math.max(.28,o.s/1.22);if(k==='more')o.s=Math.min(1.7,o.s*1.22);if(k==='flip')o.f=!o.f;if(k==='bin'){on.splice(sel,1);sel=null}}
    popS();keep();draw();shelf()};
  this.clear=()=>{if(!on.length)return;mark();on=[];sel=null;party8=false;keep();draw();shelf();tone(300,.2)}; // the back arrow on the shelf brings them all back
  sv.addEventListener('pointerdown',e=>{e.preventDefault();if(hold)return;const k=e.target.closest('.kb');if(k){act(k.dataset.k);return}
    const p=at(e),tk=e.target.closest('.tk'),st=e.target.closest('.st');if(!tk&&!st){sel=null;draw();return}
    try{sv.setPointerCapture(e.pointerId)}catch{}
    if(tk)hold={id:e.pointerId,o:{n:tk.dataset.n,x:p[0],y:p[1]-14,s:.48,f:false},dx:0,dy:-14,p};
    else{const i=+st.dataset.i,o=on[i];hold={id:e.pointerId,i,o:{...o},dx:o.x-p[0],dy:o.y-p[1],p,tap:true}}
    popS();draw()});
  sv.addEventListener('pointermove',e=>{if(!hold||hold.id!==e.pointerId)return;const p=at(e);if(hold.tap&&Math.hypot(p[0]-hold.p[0],p[1]-hold.p[1])<7)return;hold.tap=false;hold.o.x=p[0]+hold.dx;hold.o.y=p[1]+hold.dy;$('held').innerHTML=one(hold.o)});
  const up=e=>{if(!hold||hold.id!==e.pointerId)return;const h=hold;hold=null;
    if(h.tap){sel=sel===h.i?null:h.i;draw();return}
    const{x,y}=h.o,inside=x>-6&&x<306&&y>-6&&y<306;sel=null;
    if(e.type==='pointercancel'||(h.i==null&&(!inside||on.length>=60))){draw();return}
    mark();if(h.i!=null)on.splice(h.i,1); // let go off the picture to take a sticker away
    if(inside){on.push({...h.o,x:Math.max(8,Math.min(292,x)),y:Math.max(8,Math.min(292,y))});tone(700,.09)}else tone(260,.12);
    keep();draw();shelf();if(on.length>=8&&!party8){party8=true;party()}};
  for(const e of['pointerup','pointercancel'])sv.addEventListener(e,up);
  sv.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  arrange();draw();ask('stickers');
}}};
const shake=b=>{b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')};
function wrong(b){shake(b);noS()}

/* ---------- home ---------- */
const mini=(id)=>({
trace:`<svg viewBox="0 0 160 100"><g fill="none" stroke-linecap="round" stroke-linejoin="round" transform="translate(52 -34) scale(1.05)"><path d="${STROKES.a[0]}" stroke="#ffffff66" stroke-width="17"/><path d="${STROKES.a[0]}" stroke="#ffc928" stroke-width="17" stroke-dasharray="150 999"/></g><circle cx="84" cy="70" r="0"/></svg>`,
dot:`<svg viewBox="0 0 160 100">${[0,1,2,3,4,5].map(i=>`<circle cx="${40+(i%3)*40}" cy="${28+Math.floor(i/3)*42}" r="17" fill="${[1,3,5].includes(i)?'#ffc928':'#fff'}"/>`).join('')}</svg>`,
numbers:`<svg viewBox="0 0 160 100"><g transform="translate(34 12) scale(.72)" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"><path d="${STROKES[2][0]}"/><path transform="translate(80)" d="${STROKES[3][0]}"/></g></svg>`,
match:`<svg viewBox="0 0 160 100"><g transform="rotate(-7 50 50)"><rect x="14" y="10" width="62" height="78" rx="9" fill="#fff"/><svg x="20" y="22" width="50" height="54" viewBox="0 0 120 120">${ART.dragon}</svg></g><g transform="rotate(7 110 50)"><rect x="84" y="10" width="62" height="78" rx="9" fill="#fff"/><svg x="90" y="22" width="50" height="54" viewBox="0 0 120 120">${ART.dragon}</svg></g></svg>`,
read:`<svg viewBox="0 0 160 100">${['c','a','t'].map((c,i)=>`<rect x="${10+i*48}" y="16" width="44" height="70" rx="6" fill="${['#ef3e36','#1f5fe0','#1fa35b'][i]}"/><g transform="translate(${20+i*48} 17) scale(.5)" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round">${STROKES[c].map(d=>`<path d="${d}"/>`).join('')}</g>`).join('')}</svg>`,
join:`<svg viewBox="0 0 160 100"><path d="M80 12L92 40 122 42 99 61 107 90 80 74" fill="none" stroke="#fff" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><g fill="#ffc928">${[[80,12],[92,40],[122,42],[99,61],[107,90],[80,74],[53,90],[61,61],[38,42],[68,40]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6"/>`).join('')}</g></svg>`,
maze:`<svg viewBox="0 0 160 100"><path d="M38 8H122V92H38V34M62 92V58H98M62 8V34H98V58" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cx="80" cy="75" r="9" fill="#ffc928"/></svg>`,
spot:`<svg viewBox="0 0 160 100"><rect x="6" y="14" width="70" height="72" rx="9" fill="#fff"/><rect x="84" y="14" width="70" height="72" rx="9" fill="#fff"/><svg x="14" y="23" width="54" height="54" viewBox="0 0 120 120">${ART.fox}</svg><svg x="92" y="23" width="54" height="54" viewBox="0 0 120 120">${ART.cat}</svg></svg>`,
pattern:`<svg viewBox="0 0 160 100">${[['circle','#ffc928'],['triangle','#fff'],['circle','#ffc928']].map(([n,c],i)=>`<svg x="${6+i*51}" y="27" width="46" height="46" viewBox="0 0 100 100" fill="${c}" stroke="${c}">${SHAPES[n]}</svg>`).join('')}</svg>`,
stickers:`<svg viewBox="0 0 400 80">${['teddy','crown','fish','cake','octopus'].map((n,i)=>`<svg x="${12+i*78}" y="5" width="70" height="70" viewBox="-6 -6 132 132"><g stroke="#fff" stroke-width="11" stroke-linejoin="round">${STICK[n]}</g>${STICK[n]}</svg>`).join('')}</svg>`,
puzzle:`<svg viewBox="0 0 160 100"><path d="M44 14H76C70 30 90 30 84 14H116V44C100 38 100 60 116 54V88H84C90 72 70 72 76 88H44V54C28 60 28 38 44 44z" fill="#ffc928"/><g transform="translate(58 30) scale(.36)">${face(60,46,20)}</g></svg>`,
snap:`<svg viewBox="0 0 160 100"><g transform="rotate(-9 56 50)"><rect x="24" y="10" width="58" height="78" rx="9" fill="#fff"/><svg x="29" y="24" width="48" height="50" viewBox="0 0 120 120">${ART.shark}</svg></g><g transform="rotate(9 104 50)"><rect x="78" y="10" width="58" height="78" rx="9" fill="#ffc928"/><svg x="83" y="24" width="48" height="50" viewBox="0 0 120 120">${ART.shark}</svg></g></svg>`,
cut:`<svg viewBox="0 0 160 100"><path d="M8 50h144" stroke="#fff" stroke-width="5" stroke-dasharray="11 9"/><g transform="translate(76 50) scale(1.5)">${SCISSORS.replace('stroke="#ef3e36"','stroke="#ffc928"')}</g></svg>`})[id];
$('tiles').innerHTML=Object.entries(GAMES).map(([id,g])=>`<button data-g="${id}" style="--c:${g.c}">${mini(id)}${g.name}</button>`).join('');
$('tiles').onclick=e=>{const b=e.target.closest('button');if(b){unlock();open(b.dataset.g)}};
const onWall=()=>saved.blocks?((saved.blocks-1)%30)+1:0;
function wall(){ // three rows of ten: every finished round adds a block, so the wall is a number up to 30
  const n=onWall();
  const b=range(0,29).map(i=>{const x=(i%10)*36,y=206-Math.floor(i/10)*24,on=i<n,c=COL[(i+Math.floor(i/10)*2)%6];return on?`<g><path d="M${x+6} ${y-4}h9v5h-9zM${x+21} ${y-4}h9v5h-9z" fill="${c}"/><rect x="${x+.5}" y="${y}" width="35" height="23" rx="3" fill="${c}"/><rect x="${x+.5}" y="${y+18}" width="35" height="5" rx="2" fill="#0003"/></g>`:`<rect x="${x+1.500}" y="${y+1}" width="33" height="21" rx="3" fill="#e0a500" opacity=".55"/>`}).join('');
  const spots=[[0,70,70],[58,58,76],[232,60,76],[292,68,70],[176,82,68]];
  const g=PALS.filter(p=>p!=='dragon').map((p,i)=>`<svg x="${spots[i][0]}" y="${158-spots[i][2]-(0)}" width="${spots[i][2]}" height="${spots[i][2]}" viewBox="0 0 120 120">${ART[p]}</svg>`).join('');
  const num=String(n);
  $('wall').innerHTML=`<svg viewBox="0 0 360 232"><circle cx="180" cy="100" r="98" fill="#ffdc6b"/><svg x="112" y="28" width="132" height="132" viewBox="0 0 120 120">${ART.dragon}</svg>${g}${b}<g transform="translate(286 0)"><rect width="74" height="56" rx="10" fill="#1b1a3a"/><g transform="translate(${n>9?10:23} 11) scale(.34)" fill="none" stroke="#fff" stroke-width="15" stroke-linecap="round" stroke-linejoin="round">${layout(num,24).chars.map(o=>`<g transform="translate(${o.x})">${STROKES[o.c].map(d=>`<path d="${d}"/>`).join('')}</g>`).join('')}</g></g></svg>`;
}
$('wall').onclick=()=>{unlock();const n=onWall();n?say('blocks',.05,'n'+n):say('hello')};
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
document.addEventListener('contextmenu',e=>e.preventDefault());
wall();
}
