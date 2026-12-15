/* El Salón Recreativo de las Monfe — utilidades comunes */
(function(){
const ASSETS=(()=>{try{return new URL('.',document.currentScript.src).href}catch(e){return 'assets/'}})();
const LOGO='<img class="lg" src="'+ASSETS+'logo.png" alt="Logo de Diego Monferrer" width="40" height="40">';
const IC={
help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.3-2.7 4"/><circle cx="12" cy="17.6" r=".6" fill="currentColor"/></svg>',
snd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
mute:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5v14l-4.5-4.5H4z"/><path d="m16 9.5 5 5m0-5-5 5"/></svg>',
full:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7"/></svg>',
redo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.4-5.7"/><path d="M20 4v5h-5"/></svg>',
undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
cog:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.3"/><circle cx="10" cy="17" r="2.3"/></svg>',
play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.9l11.3-7.2a1 1 0 0 0 0-1.7L8.5 3.9A1 1 0 0 0 7 4.8z"/></svg>'
};
const store={get(k,d){try{const v=localStorage.getItem('srm:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('srm:'+k,JSON.stringify(v))}catch(e){}}};

/* ---------- Sonido (sintetizado, sin archivos) ---------- */
let AC=null,muted=store.get('mute',false);
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC}
function tone(f,d=.12,type='sine',vol=.18,delay=0,slide=0){const a=ac();if(!a||muted)return;const t=a.currentTime+delay,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(0.0001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.03)}
const SFX={
tap:()=>tone(520,.07,'triangle',.12),
move:()=>tone(330,.09,'triangle',.16,0,120),
drop:()=>{tone(260,.08,'sine',.2,0,-120);tone(140,.1,'triangle',.12,.06)},
pop:()=>tone(660,.08,'sine',.16,0,300),
flip:()=>tone(900,.05,'square',.05),
eat:()=>{tone(600,.06,'square',.08);tone(900,.07,'square',.07,.05)},
error:()=>{tone(180,.18,'sawtooth',.1);tone(140,.22,'sawtooth',.08,.08)},
win:()=>[523,659,784,1046].forEach((f,i)=>tone(f,.22,'triangle',.18,i*.11)),
lose:()=>[392,330,262,196].forEach((f,i)=>tone(f,.26,'triangle',.15,i*.13)),
draw:()=>{tone(440,.18,'triangle',.14);tone(440,.18,'triangle',.14,.2)},
tick:()=>tone(1200,.03,'square',.04),
boom:()=>{tone(120,.4,'sawtooth',.2,0,-80);tone(70,.5,'square',.12,.05,-30)},
note:f=>tone(f,.32,'sine',.22)
};
function sound(n,arg){try{SFX[n]&&SFX[n](arg)}catch(e){}}
function vibrate(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}

/* ---------- Avisos y ventanas ---------- */
let tt;function toast(msg,ms=2200){document.querySelectorAll('.toast').forEach(e=>e.remove());const t=document.createElement('div');t.className='toast';t.textContent=msg;document.body.appendChild(t);clearTimeout(tt);tt=setTimeout(()=>t.remove(),ms)}
function modal({title='',html='',buttons=[{label:'Cerrar',primary:true}],dismiss=true}){
 const m=document.createElement('div');m.className='modal';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');
 m.innerHTML=`<div class="box"><h2></h2><div class="mb"></div><div class="acts"></div></div>`;
 m.querySelector('h2').textContent=title;m.querySelector('.mb').innerHTML=html;
 const acts=m.querySelector('.acts');const close=()=>{m.remove();document.removeEventListener('keydown',esc)};
 buttons.forEach(b=>{const e=document.createElement('button');e.className='btn'+(b.primary?' primary':'');e.textContent=b.label;e.onclick=()=>{close();b.onClick&&b.onClick()};acts.appendChild(e)});
 const esc=e=>{if(e.key==='Escape'&&dismiss)close()};document.addEventListener('keydown',esc);
 if(dismiss)m.addEventListener('click',e=>{if(e.target===m)close()});
 document.body.appendChild(m);setTimeout(()=>{const p=acts.querySelector('.primary')||acts.querySelector('button');p&&p.focus()},30);return {close,el:m};
}
function result({title,big,sub='',win=false,lose=false,again,menu}){
 if(win){sound('win');confetti()}else if(lose)sound('lose');else sound('draw');
 const btns=[];if(menu)btns.push({label:'Cambiar opciones',onClick:menu});btns.push({label:'Jugar otra vez',primary:true,onClick:again});
 return modal({title,html:`${big?`<div class="big-res">${big}</div>`:''}<p class="res-sub">${sub}</p>`,buttons:btns});
}

/* ---------- Confeti ---------- */
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const c=document.createElement('canvas');c.className='confetti';document.body.appendChild(c);const x=c.getContext('2d');const W=c.width=innerWidth*devicePixelRatio,H=c.height=innerHeight*devicePixelRatio;c.style.width='100%';c.style.height='100%';
 const cols=['#0d9488','#f43f5e','#f59e0b','#3b82f6','#8b5cf6','#2dd4bf'];const P=Array.from({length:140},()=>({x:W/2+(Math.random()-.5)*W*.3,y:H*.55,vx:(Math.random()-.5)*W*.022,vy:-Math.random()*H*.03-H*.008,r:Math.random()*6+4,c:cols[Math.random()*6|0],a:Math.random()*6,s:(Math.random()-.5)*.3}));
 let f=0;(function step(){x.clearRect(0,0,W,H);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=H*.0009;p.vx*=.99;p.a+=p.s;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r*devicePixelRatio/2,-p.r*devicePixelRatio/4,p.r*devicePixelRatio,p.r*devicePixelRatio/2);x.restore()});if(++f<170)requestAnimationFrame(step);else c.remove()})();
}

/* ---------- Récords y estadísticas ---------- */
function pushRank(key,val,better){try{if(!/^https?:$/.test(location.protocol)||/claude|anthropic|usercontent/.test(location.hostname))return;const go=()=>window.Online&&window.Online.submit(key,val,better);if(window.Online)go();else{const sc=document.createElement('script');sc.src=ASSETS+'online.js';sc.onload=go;document.head.appendChild(sc)}}catch(e){}}
function record(key,val,better='high'){const k='rec:'+key,old=store.get(k,null);const isNew=old==null||(better==='high'?val>old:val<old);if(isNew){store.set(k,val);pushRank(key,val,better)}return {isNew,best:isNew?val:old,old}}
function getRecord(key){return store.get('rec:'+key,null)}
function stat(game,res){const s=store.get('stat:'+game,{w:0,l:0,d:0,p:0});s.p++;if(res==='win')s.w++;else if(res==='loss')s.l++;else if(res==='draw')s.d++;store.set('stat:'+game,s);return s}

/* ---------- Controles ---------- */
function seg(el,opts,val,onChange){el.classList.add('seg');el.setAttribute('role','radiogroup');el.innerHTML=opts.map(o=>`<button type="button" role="radio" data-v="${o.v}">${o.l}${o.s?`<small>${o.s}</small>`:''}</button>`).join('');
 const set=v=>{val=v;el.querySelectorAll('button').forEach(b=>{const on=b.dataset.v==String(v);b.classList.toggle('on',on);b.setAttribute('aria-checked',on)})};
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{sound('tap');set(b.dataset.v);onChange&&onChange(b.dataset.v)});set(val);return {get:()=>val,set}}
function swipe(el,cb,min=24){let sx,sy,t;el.addEventListener('touchstart',e=>{const p=e.touches[0];sx=p.clientX;sy=p.clientY;t=Date.now()},{passive:true});
 el.addEventListener('touchmove',e=>{if(sx!=null)e.preventDefault()},{passive:false});
 el.addEventListener('touchend',e=>{if(sx==null)return;const p=e.changedTouches[0],dx=p.clientX-sx,dy=p.clientY-sy;sx=null;if(Math.max(Math.abs(dx),Math.abs(dy))<min)return;cb(Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up'))})}
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function daySeed(){const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()}
function shuffle(a,r=Math.random){for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function fmtTime(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- Pantalla completa ---------- */
function fullscreen(){const d=document,el=d.documentElement;try{if(d.fullscreenElement||d.webkitFullscreenElement){(d.exitFullscreen||d.webkitExitFullscreen).call(d)}else{const r=(el.requestFullscreen||el.webkitRequestFullscreen);if(r){const p=r.call(el);p&&p.catch&&p.catch(()=>toast('Tu navegador no permite pantalla completa aquí'))}else toast('Tu navegador no permite pantalla completa aquí')}}catch(e){toast('Tu navegador no permite pantalla completa aquí')}}

/* ---------- Cabecera e instrucciones ---------- */
function init({id,title,steps=[],tips=''}){
 document.title=title+' · El Salón Recreativo de las Monfe';
 const bar=document.createElement('header');bar.className='bar';
 bar.innerHTML=`<a class="home" href="../index.html" aria-label="Volver al salón">${IC.back}${LOGO}<span>Salón</span></a><h1></h1>
 <button class="ib" id="srmHelp" aria-label="Instrucciones">${IC.help}</button>
 <button class="ib" id="srmSnd" aria-label="Sonido">${muted?IC.mute:IC.snd}</button>
 <button class="ib" id="srmFull" aria-label="Pantalla completa">${IC.full}</button>`;
 bar.querySelector('h1').textContent=title;document.body.prepend(bar);
 if(document.querySelector('script[src*="online.js"]'))steps=steps.concat([['Jugar en línea','Elige «En línea» (o «Jugar en línea»), escribe tu nombre y pulsa «Crear sala». Comparte el código, el QR o el enlace: quien lo abra entra directamente. Cuando estéis todos, el anfitrión pulsa «Empezar partida». Funciona en la versión publicada en la web.']]);
 const help=()=>modal({title:'Cómo se juega',html:`<ol class="steps">${steps.map(s=>`<li><div><b>${s[0]}</b><span>${s[1]}</span></div></li>`).join('')}</ol>${tips?`<p style="margin:16px 0 0;color:var(--muted);font-size:14px">${tips}</p>`:''}`,buttons:[{label:'¡Entendido!',primary:true}]});
 bar.querySelector('#srmHelp').onclick=help;
 const sb=bar.querySelector('#srmSnd');sb.onclick=()=>{muted=!muted;store.set('mute',muted);sb.innerHTML=muted?IC.mute:IC.snd;if(!muted)sound('tap')};
 bar.querySelector('#srmFull').onclick=fullscreen;
 const f=document.createElement('footer');f.className='foot';f.innerHTML=LOGO+'<br>El Salón Recreativo de las Monfe · Desarrollado por <a href="https://diegomonferrer.uji.es" target="_blank" rel="noopener">Diego Monferrer Tirado</a> · diegomonferrer.uji.es';document.body.appendChild(f);
 if(!store.get('seen:'+id,false)){store.set('seen:'+id,true);setTimeout(help,350)}
 document.addEventListener('pointerdown',ac,{once:true});
}

window.Salon={ASSETS,init,sound,vibrate,toast,modal,result,confetti,record,getRecord,stat,seg,swipe,rng,today,daySeed,shuffle,fmtTime,wait,store,IC,LOGO,fullscreen};
})();
