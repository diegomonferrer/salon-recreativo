/* El Salón Recreativo de las Monfe — modo online (Firebase Realtime Database) */
(function(){
const CFG={apiKey:"AIzaSyAirDgMtoaCK6hbHt-tYT4IhoSkrbUVh3M",authDomain:"codigo-secreto-9f041.firebaseapp.com",databaseURL:"https://codigo-secreto-9f041-default-rtdb.europe-west1.firebasedatabase.app",projectId:"codigo-secreto-9f041",storageBucket:"codigo-secreto-9f041.firebasestorage.app",messagingSenderId:"373426617179",appId:"1:373426617179:web:2d8def75f7889720c1387e"};
const SDK='https://www.gstatic.com/firebasejs/10.12.2/';
const ROOT='salon';
const S=window.Salon;
const available=()=>/^https?:$/.test(location.protocol)&&!/claude|anthropic|usercontent/.test(location.hostname);
let ready=null,db=null,uid=null;
function load(src){return new Promise((res,rej)=>{if(document.querySelector(`script[src="${src}"]`))return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('No se ha podido cargar '+src));document.head.appendChild(s)})}
function init(){if(ready)return ready;ready=(async()=>{if(!available())throw new Error('local');await load(SDK+'firebase-app-compat.js');await load(SDK+'firebase-auth-compat.js');await load(SDK+'firebase-database-compat.js');
 const app=firebase.apps.length?firebase.app():firebase.initializeApp(CFG);const cred=await firebase.auth().signInAnonymously();uid=cred.user.uid;db=firebase.database();return {db,uid}})();ready.catch(()=>{ready=null});return ready}
const getName=()=>S.store.get('nombre','');const setName=n=>S.store.set('nombre',n.trim().slice(0,20));
const ALPHA='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';const newCode=()=>Array.from({length:5},()=>ALPHA[Math.random()*ALPHA.length|0]).join('');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* ---------- sala ---------- */
let room=null;
function roomRef(code){return db.ref(`${ROOT}/salas/${code}`)}
async function create(game,opts,min,max){await init();let code,snap;for(let k=0;k<6;k++){code=newCode();snap=await roomRef(code).once('value');if(!snap.exists())break}
 await roomRef(code).set({juego:game,opts:opts||{},min,max,host:uid,creada:firebase.database.ServerValue.TIMESTAMP,fase:'espera',jug:{[uid]:{n:getName()||'Anfitrión',s:0,on:true}}});return attach(code)}
async function join(code,game){await init();code=code.toUpperCase().trim();const snap=await roomRef(code).once('value');if(!snap.exists())throw new Error('No existe ninguna sala con ese código');const r=snap.val();
 if(r.juego!==game)throw new Error('Esa sala es de otro juego');if(r.jug&&r.jug[uid]){return attach(code)}
 if(r.fase!=='espera')throw new Error('La partida de esa sala ya ha empezado');
 const res=await roomRef(code).child('jug').transaction(j=>{j=j||{};const used=Object.values(j).map(p=>p.s);if(Object.keys(j).length>=r.max)return;let s=0;while(used.includes(s))s++;j[uid]={n:getName()||('Jugador '+(s+1)),s,on:true};return j});
 if(!res.committed)throw new Error('La sala está completa');return attach(code)}
function attach(code){const ref=roomRef(code);ref.child('jug/'+uid+'/on').onDisconnect().set(false);ref.child('jug/'+uid+'/on').set(true);room={code,ref,data:null,listeners:[]};return room}
function leave(){if(!room)return;room.listeners.forEach(f=>f());room.ref.child('jug/'+uid+'/on').set(false);room=null}
/* ---------- lobby ---------- */
let modalEl=null;
function closeModal(){if(modalEl){modalEl.remove();modalEl=null}}
function box(title,html){closeModal();const m=document.createElement('div');m.className='modal';m.innerHTML=`<div class="box"><h2>${title}</h2>${html}</div>`;document.body.appendChild(m);modalEl=m;return m}
const field='width:100%;min-height:50px;border-radius:12px;border:1px solid var(--line);background:var(--surface);color:var(--ink);font:600 18px var(--fb);padding:0 14px';
/* opciones: {game,title,min,max,opts,onStart(info),onCancel} */
function open(o){if(!available()){S.modal({title:'Modo en línea',html:'<p>El juego en línea funciona en la versión publicada del salón (en tu web o en GitHub Pages). Esta vista previa no permite conectarse a internet.</p>',buttons:[{label:'Entendido',primary:true,onClick:o.onCancel}]});return}
 const m=box('Jugar en línea',`<p style="margin:0 0 12px;color:var(--muted)">Crea una sala y comparte el código (o el QR) con quien quieras jugar, o únete a una sala que ya exista.</p>
 <label class="t" for="olN" style="font:600 13px var(--fb);color:var(--muted)">Tu nombre</label><input id="olN" maxlength="20" autocomplete="nickname" style="${field};margin:4px 0 14px" value="${esc(getName())}" placeholder="Por ejemplo: Diego">
 <div style="display:grid;gap:10px"><button class="btn primary big" id="olC" type="button">Crear sala nueva</button>
 <div style="display:flex;gap:8px"><input id="olJ" maxlength="5" placeholder="Código" style="${field};text-transform:uppercase;letter-spacing:3px;flex:1"><button class="btn big" id="olU" type="button">Unirme</button></div>
 <button class="btn" id="olX" type="button">Cancelar</button></div><p id="olE" style="color:var(--rose);font-weight:600;min-height:22px;margin:10px 0 0"></p>`);
 const err=t=>m.querySelector('#olE').textContent=t;const nm=()=>{const v=m.querySelector('#olN').value.trim();if(!v){err('Escribe tu nombre');return false}setName(v);return true};
 m.querySelector('#olX').onclick=()=>{closeModal();o.onCancel&&o.onCancel()};
 m.querySelector('#olC').onclick=async()=>{if(!nm())return;err('Conectando…');try{await create(o.game,o.opts,o.min,o.max);waiting(o)}catch(e){err(msg(e))}};
 m.querySelector('#olU').onclick=async()=>{if(!nm())return;const c=m.querySelector('#olJ').value;if(c.trim().length<5){err('El código tiene 5 caracteres');return}err('Conectando…');try{await join(c,o.game);waiting(o)}catch(e){err(msg(e))}}}
const msg=e=>e&&e.message==='local'?'Esta versión no puede conectarse.':(e&&e.message)||'No se ha podido conectar. Revisa tu conexión.';
function link(code){return location.origin+location.pathname+'?sala='+code}
function waiting(o){const code=room.code;const m=box('Sala '+code,`<div style="display:grid;gap:12px;justify-items:center;text-align:center">
 <div style="font:700 44px var(--fd);letter-spacing:6px">${code}</div><div id="olQ" style="background:#fff;padding:10px;border-radius:14px"></div>
 <button class="btn" id="olL" type="button">Copiar enlace de invitación</button>
 <div id="olP" style="width:100%;display:grid;gap:6px"></div><p id="olS" style="margin:0;color:var(--muted)"></p>
 <div class="acts" style="display:flex;gap:8px;justify-content:center"><button class="btn" id="olX" type="button">Salir</button><button class="btn primary" id="olGo" type="button" disabled>Empezar partida</button></div></div>`);
 load('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js').then(()=>{try{new QRCode(m.querySelector('#olQ'),{text:link(code),width:170,height:170})}catch(e){}}).catch(()=>{m.querySelector('#olQ').remove()});
 m.querySelector('#olL').onclick=()=>{try{navigator.clipboard.writeText(link(code)).then(()=>S.toast('Enlace copiado'),()=>S.toast(link(code),4000))}catch(e){S.toast(link(code),4000)}};
 m.querySelector('#olX').onclick=()=>{leave();closeModal();o.onCancel&&o.onCancel()};
 const cb=room.ref.on('value',snap=>{const r=snap.val();if(!r||!room)return;room.data=r;const ps=players();const host=r.host===uid;
  m.querySelector('#olP').innerHTML=ps.map(p=>`<div style="display:flex;justify-content:space-between;padding:10px 14px;border-radius:12px;background:var(--surface2);font-weight:600"><span>${esc(p.n)}${p.uid===uid?' (tú)':''}${p.uid===r.host?' · anfitrión':''}</span><span style="color:${p.on?'var(--teal-ink)':'var(--muted)'}">${p.on?'conectado':'fuera'}</span></div>`).join('');
  const goB=m.querySelector('#olGo');if(goB){goB.classList.toggle('hidden',!host);goB.disabled=ps.length<r.min}
  m.querySelector('#olS').textContent=host?(ps.length<r.min?`Esperando jugadores (mínimo ${r.min})…`:'¡Listos! Pulsa «Empezar partida».'):'Esperando a que el anfitrión empiece…';
  if(r.fase==='jugando'){room.ref.off('value',cb);closeModal();started(o)}});
 room.listeners.push(()=>room&&room.ref.off('value',cb));
 m.querySelector('#olGo').onclick=()=>{room.ref.update({fase:'jugando'})}}
function players(){const j=(room&&room.data&&room.data.jug)||{};return Object.entries(j).map(([u,p])=>({uid:u,...p})).sort((a,b)=>a.s-b.s)}
function started(o){const r=room.data;const me=players().find(p=>p.uid===uid);history.replaceState(null,'',location.pathname+'?sala='+room.code);
 const info={code:room.code,seat:me?me.s:0,host:r.host===uid,players:players(),opts:r.opts||{},n:players().length};
 let lastOn={};const pcb=room.ref.child('jug').on('value',s=>{const j=s.val()||{};Object.entries(j).forEach(([u,p])=>{if(u!==uid&&lastOn[u]===true&&p.on===false)S.toast(p.n+' se ha desconectado',2500);if(u!==uid&&lastOn[u]===false&&p.on===true)S.toast(p.n+' ha vuelto',1800);lastOn[u]=p.on});room&&(room.data.jug=j)});
 room.listeners.push(()=>room&&room.ref.child('jug').off('value',pcb));o.onStart(info)}
/* ---------- estado de la partida ---------- */
function send(state){if(!room)return;room.ref.child('log').push({j:JSON.stringify(state),by:uid})}
function onState(cb){if(!room)return;const f=room.ref.child('log').on('child_added',s=>{const v=s.val();if(!v||v.by===uid)return;try{cb(JSON.parse(v.j))}catch(e){console.error(e)}});room.listeners.push(()=>room&&room.ref.child('log').off('child_added',f))}
function nameOf(seat){const p=players().find(p=>p.s===seat);return p?p.n:'Jugador '+(seat+1)}
/* entrada directa por enlace o QR: ?sala=CODE */
function autoJoin(o){const code=new URLSearchParams(location.search).get('sala');if(!code||!available())return false;
 (async()=>{box('Entrando en la sala '+esc(code.toUpperCase()),'<p style="color:var(--muted)">Conectando…</p>');try{if(!getName())setName('Invitado '+(Math.random()*90+10|0));await join(code,o.game);waiting(o)}catch(e){closeModal();history.replaceState(null,'',location.pathname);S.modal({title:'No se ha podido entrar',html:`<p>${esc(msg(e))}</p>`,buttons:[{label:'Vale',primary:true}]})}})();return true}
/* ---------- rankings ---------- */
async function submit(key,val,better){try{await init();const ref=db.ref(`${ROOT}/rankings/${key}/${uid}`);const s=await ref.once('value');const old=s.val();
 if(old&&(better==='low'?old.puntos<=val:old.puntos>=val))return;await ref.set({nombre:getName()||'Anónimo',puntos:val})}catch(e){}}
async function top(key,better,n=10){await init();const q=db.ref(`${ROOT}/rankings/${key}`).orderByChild('puntos');const s=await(better==='low'?q.limitToFirst(n):q.limitToLast(n)).once('value');const a=[];s.forEach(c=>{a.push({...c.val(),me:c.key===uid})});return better==='low'?a:a.reverse()}
window.Online={available,init,open,send,onState,nameOf,players,leave,autoJoin,submit,top,getName,setName,get uid(){return uid},get room(){return room}};
})();
