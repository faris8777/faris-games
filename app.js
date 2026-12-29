'use strict';
const U=p=>(window.FILES_&&FILES_[p])||p;
const $=(s,r=document)=>r.querySelector(s),app=$('#app'),ar=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]),rnd=n=>Math.floor(Math.random()*n),shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const NUM=['','واحد','اثنين','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة'];
/* saved on the phone only */
const save={get(k,d){try{const v=JSON.parse(localStorage.getItem('fg_'+k));return v??d}catch{return d}},set(k,v){try{localStorage.setItem('fg_'+k,JSON.stringify(v))}catch{}}};
let sound=save.get('sound',true),live=0;
/* leaving a game raises `live`, so anything still waiting simply stops */
const wait=(ms,id)=>new Promise(r=>setTimeout(()=>{if(id===live)r()},ms));

/* ---------- sound ---------- */
let ac;
function tone(f,t0,d,v=.16,type='triangle',f2){if(!sound)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+t0;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}catch{}}
const fx={tap:()=>tone(520,0,.09),pop:()=>tone(380,0,.12,.16,'triangle',760),move:()=>tone(240,0,.14,.07,'sine',330),jump:()=>tone(300,0,.24,.14,'sine',720),eat:()=>{tone(880,0,.09,.12);tone(1320,.07,.14,.12)},no:()=>tone(230,0,.26,.13,'sine',150),yes:()=>[523,659,784].forEach((f,i)=>tone(f,i*.09,.2)),win:()=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,i*.13,.32,.17))};
let voice;
const findVoice=()=>{const v=speechSynthesis.getVoices().filter(v=>/^ar/i.test(v.lang));voice=v.find(x=>/SA/i.test(x.lang))||v[0]};
if('speechSynthesis'in window){findVoice();speechSynthesis.addEventListener?.('voiceschanged',findVoice)}
function say(t){if(!sound||!voice)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.voice=voice;u.lang=voice.lang;u.rate=.92;u.pitch=1.15;speechSynthesis.speak(u)}catch{}}
const hush=()=>{try{speechSynthesis.cancel()}catch{}};

/* ---------- characters ---------- */
const SP={goat:[5,338/560],goat_walk:[12,179/400],camel:[4,.6429],hen:[3,.82],hen_walk:[8,.82]};
const sp=(n,f=0,h='30vh',c='bob')=>`<div class="sp ${c}" style="--s:url(${U('img/'+n+'.webp')});--n:${SP[n][0]};--r:${SP[n][1]};--f:${f};--h:${h}"><i class="sh"></i><i></i></div>`;
const pose=(el,f)=>el.style.setProperty('--f',f);
const hop=el=>{el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop')};
const img=s=>{const i=new Image();i.src=s;return i},svgImg=s=>img('data:image/svg+xml,'+encodeURIComponent(s.replace('<svg ','<svg width="'+(+s.match(/viewBox="0 0 (\d+)/)[1]*3)+'" ')));
const IM={walk:img(U('img/goat_walk.webp')),goat:img(U('img/goat.webp')),hw:img(U('img/hen_walk.webp')),h:img(U('img/hen.webp')),c:img(U('img/camel.webp'))};

/* ---------- frame shared by the games ---------- */
function screen(cls,html,top=''){live++;hush();app.innerHTML=`<section class="scr ${cls}">${html}<div class="bar">${top}<button class="rb" id="snd" aria-label="الصوت">${A.snd(sound)}</button></div></section>`;$('#snd').onclick=()=>{sound=!sound;save.set('sound',sound);$('#snd').innerHTML=A.snd(sound);sound?fx.tap():hush()};const h=$('#home');if(h)h.onclick=()=>{fx.tap();history.state?.game?history.back():home()};return live}
const TOP=(id='pips')=>`<button class="rb" id="home" aria-label="الرئيسية">${A.home}</button><div class="pips" id="${id}"></div>`;
const pips=(k,n=5)=>{$('#pips').innerHTML=Array.from({length:n},(_,i)=>A.star(i<k)).join('')};
function open(g,push=true){if(push)history.pushState({game:g},'');GAMES[g]()}
addEventListener('popstate',e=>e.state?.game?open(e.state.game,false):home());

/* ---------- home ---------- */
let prompt_;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();prompt_=e});
const installed=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone;
function home(){
  const H=[['pot','وين القدر؟','camel','#e2573c','#b53d28'],['run','نطّي يا عنز!','goat','#1b9a94','#11716c'],['count','كم دجاجة؟','hen','#f0a51f','#c47d10']];
  screen('home',BG.home+`<h1 class="title">العاب فارس</h1><div class="houses">${H.map(h=>`<button class="house" data-g="${h[0]}" aria-label="${h[1]}">${A.house(h[3],h[4])}${sp(h[2],0)}<b>${h[1]}</b></button>`).join('')}</div>${installed()?'':'<button class="inst" id="inst">ثبّت التطبيق على الجوال</button>'}`,
  save.get('stars',0)?`<div class="pips">${A.star(1)}<span class="n" style="min-width:26px">${ar(save.get('stars',0))}</span></div>`:'<span></span>');
  app.querySelectorAll('.house').forEach(b=>b.onclick=()=>{fx.pop();open(b.dataset.g)});
  const i=$('#inst');if(i)i.onclick=async()=>{fx.tap();if(prompt_){const p=prompt_;prompt_=null;p.prompt();const r=await p.userChoice;if(r.outcome==='accepted')i.remove();return}
    const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||(/Mac/.test(navigator.platform)&&navigator.maxTouchPoints>1);
    sheet('ثبّت التطبيق',ios?['افتح الصفحة في Safari','اضغط زر المشاركة','اختر «إضافة إلى الشاشة الرئيسية»']:['افتح الصفحة في Chrome','اضغط النقاط الثلاث فوق','اختر «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»'])}
}
function sheet(t,l){const d=document.createElement('div');d.className='over';d.innerHTML=`<div class="sheet"><h3>${t}</h3><ol>${l.map(x=>`<li>${x}</li>`).join('')}</ol><button>تمام</button></div>`;d.querySelector('button').onclick=()=>d.remove();app.append(d)}
function win(g,who){
  const id=live;save.set('stars',save.get('stars',0)+1);fx.win();setTimeout(()=>{if(id===live)say('كفو عليك!')},900);
  const C=['#f6b62f','#e2573c','#fff6e0','#8ed6e6'],d=document.createElement('div');d.className='over';
  d.innerHTML=Array.from({length:26},(_,i)=>`<i class="cf" style="left:${rnd(100)}%;background:${C[i%4]};animation-duration:${2.2+Math.random()*2}s;animation-delay:${-Math.random()*4}s"></i>`).join('')+`<div class="big">${A.star(1)}</div><h2>كفو!</h2>${sp(who,1,'34vh')}<div class="go"><button class="rb" id="ag" aria-label="مرة ثانية">${A.again}</button><button class="rb" id="hm" aria-label="الرئيسية">${A.home}</button></div>`;
  app.firstChild.append(d);$('#ag').onclick=()=>{fx.pop();GAMES[g]()};$('#hm').onclick=()=>$('#home').click();
}

/* ---------- 1: where is the pot? ---------- */
const GAMES={};
GAMES.pot=async()=>{
  const id=screen('g1',BG.room+`<div class="ask">وين القدر؟</div><div class="camel">${sp('camel',3,'min(47vh,96vw)')}</div><div class="mat">${BG.mat}</div><div class="cups">${[['#c0392b','#1b9a94'],['#1f6fa8','#f6b62f'],['#7a3f8f','#e2573c']].map((c,i)=>`<button class="cup" aria-label="غطا ${NUM[i+1]}">${A.none}${A.lid(c[0],c[1])}</button>`).join('')}</div>`,TOP());
  const root=app.firstChild,camel=$('.camel .sp'),cups=[...app.querySelectorAll('.cup')],box=$('.cups'),slot=[0,1,2],X=s=>box.clientWidth*(.035+s*.315),at=(c,s)=>c.style.transform=`translateX(${X(s)}px)`;
  const place=()=>cups.forEach((c,i)=>at(c,slot[i]));place();const ro=new ResizeObserver(()=>id===live?place():ro.disconnect());ro.observe(box);
  const swap=async(a,b,ms)=>{fx.move();const go=(c,s0,s1,front)=>{c.style.zIndex=front?3:1;const m=(X(s0)+X(s1))/2;at(c,s1);return c.animate([{transform:`translateX(${X(s0)}px)`},{transform:`translate(${m}px,${front?20:-26}px) scale(${front?1.1:.88})`},{transform:`translateX(${X(s1)}px)`}],{duration:ms,easing:'ease-in-out'})};const sa=slot[a],sb=slot[b];slot[a]=sb;slot[b]=sa;go(cups[a],sa,sb,true);go(cups[b],sb,sa,false);await wait(ms+50,id)};
  say('وين القدر؟');
  for(let r=0;r<5;r++){
    pips(r);const pot=rnd(3);cups.forEach((c,i)=>{c.querySelector('.in').outerHTML=i===pot?A.pot:A.none});
    pose(camel,3);await wait(r?500:900,id);cups[pot].classList.add('open');fx.pop();await wait(1500,id);cups[pot].classList.remove('open');fx.tap();await wait(550,id);
    pose(camel,0);const n=[2,3,4,5,7][r],ms=[760,680,580,500,430][r];let last=-1;
    for(let k=0;k<n;k++){let skip;do skip=rnd(3);while(skip===last&&n>2);last=skip;const [a,b]=shuf([0,1,2].filter(i=>i!==skip));await swap(a,b,ms)}
    root.classList.add('pick');
    for(let ok=false;!ok;){
      const c=await new Promise(res=>cups.forEach((c,i)=>c.onclick=()=>{if(!c.classList.contains('open')&&id===live)res(i)}));cups.forEach(c=>c.onclick=null);cups[c].classList.add('open');ok=c===pot;
      if(ok){root.classList.remove('pick');fx.yes();pose(camel,1);hop(camel);say('هذا هو!');pips(r+1)}else{fx.no();pose(camel,2);say('لا، جرّب مرة ثانية');await wait(500,id)}
    }
    await wait(1500,id);cups.forEach(c=>c.classList.remove('open'));await wait(400,id);
  }
  win('pot','camel');
};

/* ---------- 2: jump, goat! ---------- */
GAMES.run=()=>{
  const id=screen('g2',`<canvas></canvas><div class="tip">المس الشاشة عشان تنط</div>`,TOP()),cv=$('canvas'),x=cv.getContext('2d'),GOAL=15,pic={rock:svgImg(A.rock),bush:svgImg(A.bush),jar:svgImg(A.jar),date:svgImg(A.date),palm:svgImg(A.palm)};
  let W,H,S,VW,gx,gy,got=0,jumps=0,t=0,dist=0,v=0,y=0,air=-1,buf=0,hurt=0,done=0,next=300,obs=[],dates=[],pops=[],last=0,dark={};
  const GH=170,T=.98,JH=175,score=()=>$('#pips').innerHTML=A.date+`<span class="n">${ar(got)} من ${ar(GOAL)}</span>`;score();
  const size=()=>{const d=Math.min(devicePixelRatio||1,2.5);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;S=Math.max(H/700,W/900);VW=W/S;const VH=H/S;gy=VH*.76;gx=VW>520?VW*.6:VW*.7;x.setTransform(d*S,0,0,d*S,0,0)};size();const ro=new ResizeObserver(()=>id===live?size():ro.disconnect());ro.observe(cv);
  /* shadow = the same frame, blackened */
  const black=(im,n)=>{if(dark[n])return dark[n];if(!im.complete||!im.naturalWidth)return im;const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d');g.drawImage(im,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);return dark[n]=c};
  const jump=()=>{buf=.16};
  cv.onpointerdown=e=>{e.preventDefault();if(!done)jump()};const key=e=>{if(id!==live)return removeEventListener('keydown',key);if(e.code==='Space'||e.code==='ArrowUp'){e.preventDefault();jump()}};addEventListener('keydown',key);
  const dunes=(base,amp,len,par,c)=>{x.fillStyle=c;x.beginPath();x.moveTo(0,2000);for(let i=0;i<=VW+20;i+=10){const u=(i-dist*par)/len;x.lineTo(i,base-amp*(Math.sin(u)+.45*Math.sin(u*2.3+1)))}x.lineTo(VW+20,2000);x.fill()};
  function spawn(){const kind=['rock','bush','jar'][rnd(3)];if(got<1&&jumps<1||Math.random()<.72){obs.push({k:kind,x:-70});[-46,0,46].forEach((d,i)=>dates.push({x:-70+d,y:i===1?238:214}))}else for(let i=0;i<3;i++)dates.push({x:-60-i*46,y:92});next=dist+330+rnd(130)}
  function step(dt){
    t+=dt;const want=done?120:hurt>0?45:Math.min(215,138+got*5);v+=(want-v)*Math.min(1,dt*5);const dx=v*dt;dist+=dx;hurt=Math.max(0,hurt-dt);buf-=dt;
    if(buf>0&&air<0&&hurt<=.25){air=0;buf=0;jumps++;fx.jump();if(jumps===2)$('.tip').style.opacity=0}
    if(air>=0){air+=dt/T;if(air>=1){air=-1;y=0}else y=4*JH*air*(1-air)}
    for(const o of obs)o.x+=dx;for(const d of dates)d.x+=dx;if(!done&&dist>next)spawn();
    for(const o of obs)if(!o.hit&&Math.abs(o.x-gx)<34&&y<38){o.hit=1;if(!done){hurt=.75;fx.no()}}
    for(const d of dates)if(!d.g&&Math.abs(d.x-gx)<44&&d.y>y-8&&d.y<y+GH+8){d.g=1;if(!done){got++;fx.eat();pops.push({x:d.x,y:d.y,t:0});score();if(got>=GOAL){done=t;say('أكلت التمر كله!')}}}
    obs=obs.filter(o=>o.x<VW+80);dates=dates.filter(d=>!d.g&&d.x<VW+60);for(const p of pops)p.t+=dt;pops=pops.filter(p=>p.t<.5);
  }
  function draw(){
    const g=x.createLinearGradient(0,0,0,gy);g.addColorStop(0,'#5cc0de');g.addColorStop(1,'#d8f1ea');x.fillStyle=g;x.fillRect(0,0,VW+2,2000);
    x.fillStyle='#fff3c4';x.beginPath();x.arc(VW*.24,190,50,0,7);x.fill();x.fillStyle='#ffdf73';x.beginPath();x.arc(VW*.24,190,38,0,7);x.fill();
    dunes(gy-130,26,95,.12,'#f8e2ad');dunes(gy-62,20,75,.3,'#f2cd85');
    const gap=310,per=Math.ceil(VW/gap)+2;for(let i=0;i<per;i++){const px=((i*gap+dist*.55)%(per*gap))-120;if(pic.palm.complete)x.drawImage(pic.palm,px,gy-210,130,211)}
    x.fillStyle='#e9b765';x.fillRect(0,gy-4,VW+2,2000);x.fillStyle='#d79f4c';x.fillRect(0,gy-4,VW+2,7);
    x.fillStyle='#d9a253';for(let i=0;i<14;i++){const px=((i*83+dist)%(14*83))-60,py=gy+34+(i*47%5)*28;x.beginPath();x.ellipse(px,py,20,4,0,0,7);x.fill()}
    for(const o of obs){const im=pic[o.k];x.save();x.globalAlpha=.2;x.transform(1,0,-.5,-.25,o.x,gy);x.drawImage(black(im,o.k),-36,-55,72,55);x.restore();x.save();x.translate(o.x,gy+3);if(o.hit)x.rotate(.12);x.drawImage(im,-36,-55,72,55);x.restore()}
    for(const d of dates)x.drawImage(pic.date,d.x-19,gy-d.y-14+Math.sin(t*4+d.x*.02)*3,38,28);
    const up=air>=0,sad=hurt>0,cheer=done&&!up,sheet=up||sad||cheer?IM.goat:IM.walk,n=sheet===IM.goat?'goat':'walk',N=n==='goat'?5:12,f=sad?2:up?3:cheer?1:Math.floor(dist/9.2)%12,fw=sheet.naturalWidth/N,fh=sheet.naturalHeight,w=GH*fw/fh;
    if(fh){const k=1-y/JH*.35;x.save();x.globalAlpha=.22*k;x.transform(k,0,-.5*k,-.22*k,gx,gy+2);x.drawImage(black(sheet,n),f*fw,0,fw,fh,-w/2,-GH,w,GH);x.restore();
      x.save();x.translate(gx+(sad?Math.sin(t*45)*3:0),gy+4-y);if(up)x.rotate(-.1+air*.16);x.drawImage(sheet,f*fw,0,fw,fh,-w/2,-GH,w,GH);x.restore()}
    x.strokeStyle='#fff';x.lineWidth=5;x.lineCap='round';for(const p of pops)for(let i=0;i<6;i++){const a=i*1.047,r=16+p.t*60;x.globalAlpha=1-p.t*2;x.beginPath();x.moveTo(p.x+Math.cos(a)*r,gy-p.y+Math.sin(a)*r);x.lineTo(p.x+Math.cos(a)*(r+9),gy-p.y+Math.sin(a)*(r+9));x.stroke()}x.globalAlpha=1;
  }
  let over=0;
  const loop=now=>{if(id!==live)return;let dt=Math.min(.05,(now-(last||now))/1000);last=now;for(;dt>0;dt-=1/90)step(Math.min(dt,1/90));draw();if(done&&!over&&t-done>1.4&&air<0){over=1;win('run','goat')}if(!over)requestAnimationFrame(loop)};
  say('نطّي يا عنز!');requestAnimationFrame(loop);
};

/* ---------- 3: how many hens? ---------- */
GAMES.count=async()=>{
  const id=screen('g3',BG.farm+`<div class="ask">كم دجاجة؟</div><div class="yard"></div><div class="ans wait"></div>`,TOP()),yard=$('.yard'),ans=$('.ans');let prev=0;
  for(let r=0;r<5;r++){
    pips(r);const [lo,hi]=[[1,3],[2,5],[4,7],[5,9],[7,10]][r];let n;do n=lo+rnd(hi-lo+1);while(n===prev);prev=n;
    const rows=n<=3?[n]:n<=6?[Math.ceil(n/2),n>>1]:n<=9?[Math.ceil(n/3),Math.ceil((n-Math.ceil(n/3))/2),n-Math.ceil(n/3)-Math.ceil((n-Math.ceil(n/3))/2)]:[4,3,3],YW=yard.clientWidth,YH=yard.clientHeight,R=rows.length,m=Math.max(...rows),h=Math.min(YH*(R===1?.72:R===2?.5:.36),YW/m*1.08,230);
    ans.className='ans wait';ans.innerHTML='';yard.innerHTML='';const hens=[];
    rows.forEach((c,ri)=>{for(let i=0;i<c;i++){const b=document.createElement('button');b.className='hen';b.setAttribute('aria-label','دجاجة');const X=YW*((i+.5)/c*(c===1?1:.94)+(c===1?0:.03))+(R>1&&c===m&&c>1?0:0),Y=R===1?YH*.86:h+(YH-h)*ri/(R-1);b.style.cssText=`left:${X}px;top:${Y}px;z-index:${ri+1};--h:${h}px`;b.innerHTML=sp('hen_walk',0,h+'px','')+'<em></em>';yard.append(b);hens.push(b)}});
    /* they walk in from the right; feet speed matches the ground */
    say('كم دجاجة؟');
    await Promise.all(hens.map((b,i)=>new Promise(done=>{const s=b.firstChild,far=YW-parseFloat(b.style.left)+h+(innerWidth-YW)/2,sp0=h*2.1,t0=performance.now()+i*70,start=far;b.style.marginLeft=start+'px';const go=now=>{if(id!==live)return;const d=Math.max(0,start-Math.max(0,now-t0)/1000*sp0);b.style.marginLeft=d+'px';pose(s,Math.floor((start-d)/(h*.055))%8);if(d>0)requestAnimationFrame(go);else{s.outerHTML=sp('hen',0,h+'px','bob');done()}};requestAnimationFrame(go)})));
    let c=0;hens.forEach(b=>b.onclick=()=>{if(b.classList.contains('on')||ans.classList.contains('end'))return;c++;b.querySelector('em').textContent=ar(c);b.classList.add('on');hop(b.firstChild);fx.pop();say(NUM[c])});
    const o=new Set([n]);while(o.size<3){const k=n+[-2,-1,1,2][rnd(4)];if(k>=1&&k<=10)o.add(k)}
    ans.className='ans';ans.innerHTML=[...o].sort((a,b)=>a-b).map(k=>`<button data-n="${k}">${ar(k)}</button>`).join('');
    await new Promise(res=>ans.onclick=e=>{const b=e.target.closest('button');if(!b||ans.classList.contains('wait')||id!==live)return;if(+b.dataset.n===n){b.classList.add('yes');ans.classList.add('wait','end');fx.yes();res()}else{b.classList.add('no');fx.no();hens.forEach(h=>pose(h.firstChild,2));say('عدّ مرة ثانية');setTimeout(()=>{if(id===live&&!ans.classList.contains('end'))hens.forEach(h=>pose(h.firstChild,0))},900)}});
    hens.forEach(b=>b.classList.remove('on'));await wait(550,id);
    for(let i=0;i<n;i++){const b=hens[i];b.querySelector('em').textContent=ar(i+1);b.classList.add('on');pose(b.firstChild,1);hop(b.firstChild);fx.pop();say(NUM[i+1]);await wait(n>6?560:680,id)}
    pips(r+1);await wait(900,id);
  }
  win('count','hen');
};

document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden){hush();ac?.suspend()}else ac?.resume()});
if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{});
history.replaceState(null,'');home();
