/* El Salón Recreativo de las Monfe — naipes dibujados en SVG (baraja española y francesa) */
(function(){
/* ---- palos españoles (dibujados en una caja de 20×20 centrada en 0,0) ---- */
const ES={
 o:{n:'oros',c:'#d97706',svg:'<circle r="8.6" fill="#fbbf24" stroke="#b45309" stroke-width="1.4"/><circle r="5.2" fill="none" stroke="#b45309" stroke-width="1.1"/><circle r="1.8" fill="#b45309"/>'},
 c:{n:'copas',c:'#dc2626',svg:'<path d="M-7-8h14c0 6-3 9.5-5.5 10.5v3.5h3.5l1 2.5h-11l1-2.5h3.5V2.5C-4 1.5-7-2-7-8z" fill="#ef4444" stroke="#991b1b" stroke-width="1.2" stroke-linejoin="round"/><path d="M-5-6h10" stroke="#fecaca" stroke-width="1.4" stroke-linecap="round"/>'},
 e:{n:'espadas',c:'#2563eb',svg:'<path d="M0-9.5l1.8 3V4h-3.6V-6.5z" fill="#93c5fd" stroke="#1e3a8a" stroke-width="1"/><path d="M-6 4h12v1.8H-6z" fill="#1d4ed8" stroke="#1e3a8a" stroke-width=".8"/><path d="M-1.2 5.8h2.4v3.4h-2.4z" fill="#92400e"/><circle cy="10" r="1.4" fill="#1d4ed8"/>'},
 b:{n:'bastos',c:'#15803d',svg:'<path d="M-3.5 9.5C-5 4-4.5-3 .5-9.5c3 .5 4.5 2.5 4 5.5-.5 3-3 5-3.5 8l-.5 5.5z" fill="#65a30d" stroke="#365314" stroke-width="1.1" stroke-linejoin="round"/><circle cx="1.5" cy="-5" r="1.1" fill="#365314"/><circle cx="-.8" cy="0" r="1.1" fill="#365314"/>'}};
const FR={
 s:{c:'#0f172a',p:'M0-9C3 -5 8-2 8 2.2 8 5 5.5 6.6 3.2 6 2 5.7 1 4.8.6 4L1.6 9h-3.2l1-5C-1 4.8-2 5.7-3.2 6-5.5 6.6-8 5-8 2.2-8-2-3-5 0-9z'},
 h:{c:'#dc2626',p:'M0 8.5C-4-1.5-8-2.5-8-5.5c0-3 2.4-4.6 4.4-4.6 1.8 0 3 1 3.6 2.4.6-1.4 1.8-2.4 3.6-2.4 2 0 4.4 1.6 4.4 4.6 0 3-4 4-8 14z'},
 d:{c:'#dc2626',p:'M0-9.5L6.5 0 0 9.5-6.5 0z'},
 c:{c:'#0f172a',p:'M0-9a4 4 0 0 1 3.4 6.2A4 4 0 1 1 1.2 4.4L2 9h-4l.8-4.6A4 4 0 1 1-3.4-2.8 4 4 0 0 1 0-9z'}};
const FRR={1:'A',11:'J',12:'Q',13:'K'};
const PIPS={1:[[30,45]],2:[[30,24],[30,66]],3:[[30,22],[30,45],[30,68]],4:[[20,24],[40,24],[20,66],[40,66]],5:[[20,24],[40,24],[30,45],[20,66],[40,66]],
 6:[[20,24],[40,24],[20,45],[40,45],[20,66],[40,66]],7:[[20,22],[40,22],[30,33.5],[20,45],[40,45],[20,68],[40,68]],8:[[20,22],[40,22],[30,33.5],[20,45],[40,45],[30,56.5],[20,68],[40,68]],
 9:[[20,22],[40,22],[20,37],[40,37],[30,45],[20,53],[40,53],[20,68],[40,68]],10:[[20,22],[40,22],[30,29.5],[20,37],[40,37],[20,53],[40,53],[30,60.5],[20,68],[40,68]]};
const card=(inner,cls='')=>`<svg class="naipe ${cls}" viewBox="0 0 60 90" xmlns="http://www.w3.org/2000/svg"><rect x=".6" y=".6" width="58.8" height="88.8" rx="6" fill="#fffdf8" stroke="#cbd5e1" stroke-width="1.2"/>${inner}</svg>`;
const sym=(svg,x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${svg}</g>`;
const FIG={10:'S',11:'C',12:'R'};
function es(rank,suit,cls){const S=ES[suit];const lbl=rank;let mid='';
 if(rank<=7){const pos=rank===1?[[30,45]]:PIPS[rank];const sc=rank===1?1.65:rank<=3?.95:.78;mid=pos.map(([x,y])=>sym(S.svg,x,y,sc)).join('')}
 else{mid=`<rect x="11" y="14" width="38" height="62" rx="5" fill="${S.c}18" stroke="${S.c}" stroke-width="1"/>`+
  (rank===12?`<path d="M20 26l4 4 6-7 6 7 4-4-2 10H22z" fill="#fbbf24" stroke="#92400e" stroke-width=".8"/>`:rank===11?`<path d="M23 36c0-7 5-11 11-10l2-3 1 4c3 2 4 6 3 9l-4-1-1 4h-8z" fill="#92400e" opacity=".85"/>`:`<circle cx="30" cy="27" r="5" fill="#fcd9b6" stroke="#92400e" stroke-width=".8"/><path d="M22 40c1-5 4-7 8-7s7 2 8 7z" fill="${S.c}" opacity=".8"/>`)+
  `<text x="30" y="56" text-anchor="middle" font-family="Fredoka,Inter,sans-serif" font-weight="700" font-size="13" fill="${S.c}">${FIG[rank]}</text>`+sym(S.svg,30,67,.62)}
 const breaks={o:'',c:'<path d="M3 30h4" stroke="#0005" stroke-width="1"/>',e:'<path d="M3 30h4M3 33h4" stroke="#0005" stroke-width="1"/>',b:'<path d="M3 30h4M3 33h4M3 36h4" stroke="#0005" stroke-width="1"/>'}[suit];
 return card(`<rect x="2.6" y="2.6" width="54.8" height="84.8" rx="4.5" fill="none" stroke="${S.c}" stroke-width=".9" opacity=".6"/>${breaks}<text x="5.2" y="13" font-family="Fredoka,Inter,sans-serif" font-weight="700" font-size="11" fill="${S.c}">${lbl}</text><text x="54.8" y="85" text-anchor="end" font-family="Fredoka,Inter,sans-serif" font-weight="700" font-size="11" fill="${S.c}">${lbl}</text>${mid}`,cls)}
function fr(rank,suit,cls){const S=FR[suit];const lbl=FRR[rank]||rank;const ico=(x,y,s)=>`<path d="${S.p}" transform="translate(${x} ${y}) scale(${s})" fill="${S.c}"/>`;let mid='';
 if(rank<=10)mid=(rank===1?ico(30,45,2.1):PIPS[rank].map(([x,y])=>ico(x,y,.78)).join(''));
 else mid=`<rect x="11" y="15" width="38" height="60" rx="5" fill="${S.c}12" stroke="${S.c}" stroke-width="1"/><text x="30" y="55" text-anchor="middle" font-family="Fredoka,Inter,sans-serif" font-weight="700" font-size="26" fill="${S.c}">${lbl}</text>`+(rank===13?`<path d="M21 28l3 3 6-6 6 6 3-3-1.5 7h-15z" fill="#fbbf24" stroke="#92400e" stroke-width=".7"/>`:rank===12?`<circle cx="30" cy="27" r="3.5" fill="#fbbf24" stroke="#92400e" stroke-width=".7"/><path d="M23 33q7-6 14 0" stroke="#92400e" fill="none" stroke-width="1"/>`:`<path d="M24 31h12M30 25v12" stroke="#92400e" stroke-width="1.6" stroke-linecap="round"/>`)+ico(30,66,.62);
 return card(`<text x="5" y="13" font-family="Fredoka,Inter,sans-serif" font-weight="700" font-size="11.5" fill="${S.c}">${lbl}</text>${ico(9.2,20.5,.42)}<g transform="rotate(180 30 45)"><text x="5" y="13" font-family="Fredoka,Inter,sans-serif" font-weight="700" font-size="11.5" fill="${S.c}">${lbl}</text>${ico(9.2,20.5,.42)}</g>${mid}`,cls)}
function back(cls){return `<svg class="naipe dorso ${cls||''}" viewBox="0 0 60 90" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="pt" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#0f766e"/><rect width="4" height="8" fill="#0d9488"/></pattern></defs><rect x=".6" y=".6" width="58.8" height="88.8" rx="6" fill="#fff" stroke="#cbd5e1" stroke-width="1.2"/><rect x="4" y="4" width="52" height="82" rx="4" fill="url(#pt)"/><circle cx="30" cy="45" r="11" fill="#f43f5e" stroke="#fff" stroke-width="2"/><path d="M26 40l4 10 4-10" stroke="#fff" stroke-width="2.4" fill="none" stroke-linejoin="round"/></svg>`}
function empty(label,cls){return `<svg class="naipe hueco ${cls||''}" viewBox="0 0 60 90"><rect x="1.5" y="1.5" width="57" height="87" rx="6" fill="#ffffff14" stroke="#ffffff70" stroke-width="2" stroke-dasharray="5 4"/>${label?`<text x="30" y="52" text-anchor="middle" font-family="Fredoka,Inter,sans-serif" font-weight="700" font-size="16" fill="#ffffffaa">${label}</text>`:''}</svg>`}
const esName=(r,s)=>({1:'As',10:'Sota',11:'Caballo',12:'Rey'}[r]||r)+' de '+ES[s].n;
const frName=(r,s)=>({1:'As',11:'Jota',12:'Reina',13:'Rey'}[r]||r)+' de '+{s:'picas',h:'corazones',d:'diamantes',c:'tréboles'}[s];
function baraja(){const a=[];for(const s of 'oceb')for(const r of [1,2,3,4,5,6,7,10,11,12])a.push({r,s});return a}
function francesa(){const a=[];for(const s of 'shdc')for(let r=1;r<=13;r++)a.push({r,s});return a}
window.Cartas={es,fr,back,empty,esName,frName,baraja,francesa,ES,FR};
})();
