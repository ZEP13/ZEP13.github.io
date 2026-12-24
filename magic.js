// adresse de l'application web Google Apps Script (se termine par /exec)
const API='https://script.google.com/macros/s/AKfycbzgy8wJmZzjJ7m8ybhkN_lVUBhtu06Glvc6ZE1yXaa6R3oUPdIY_5GFlYpusQxGNo4-cQ/exec';

const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const add=(tag,cls,html)=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;document.body.appendChild(e);return e};

for(let n=0;n<60;n++){
  const s=add('div','snow',Math.random()>.5?'❄':'•');
  s.style.left=Math.random()*100+'%';
  s.style.fontSize=8+Math.random()*16+'px';
  s.style.animationDuration=6+Math.random()*9+'s';
  s.style.animationDelay=-Math.random()*15+'s';
}

add('div','elf',`<svg viewBox="0 0 100 120" aria-hidden="true">
<path d="M28 42Q40 0 82 16L66 42Z" fill="#1f9d55"/><circle cx="83" cy="17" r="6" fill="#ffd23f"/>
<path d="M30 46L12 34 30 60M66 46l18-12-18 26" fill="#f2bd93"/>
<circle cx="48" cy="55" r="20" fill="#f7cba4"/><rect x="27" y="38" width="42" height="8" rx="4" fill="#d62839"/>
<circle cx="41" cy="54" r="3"/><circle cx="56" cy="54" r="3"/><path d="M40 63q8 8 17 0" stroke="#7a2e1d" stroke-width="3" fill="none"/>
<path d="M32 74h32l8 28H24Z" fill="#1f9d55"/><path d="M34 100l-8 16H14M60 100l8 16h14" stroke="#d62839" stroke-width="8" fill="none"/>
<rect x="56" y="74" width="34" height="28" fill="#d62839"/><path d="M73 74v28M56 86h34" stroke="#ffd23f" stroke-width="5"/></svg>`);

// couleurs des lettres : a, i, P
const paint=(el,name)=>el.innerHTML=[...name].map(c=>
  `<span class="l ${'aiPrDz'.includes(c)?c:''}" aria-hidden="true">${c}</span>`).join('');

// progression commune : la feuille Google
// "pending" garde sur ce téléphone les cadeaux pas encore enregistrés, et les renvoie
const everyone=['Nathalie','Philippe','Ulysse','Lily','Celia'];
// les lettres cachées dans chaque cadeau
const loot={Nathalie:'aa',Philippe:'Pi',Lily:'i',Celia:'ia'};
let pending=[],remote=[],timer;
try{pending=(JSON.parse(localStorage.getItem('attente'))||[]).filter(n=>loot[n])}catch(e){}
const keep=()=>{try{localStorage.setItem('attente',JSON.stringify(pending))}catch(e){}};
const read=()=>everyone.filter(n=>remote.includes(n)||pending.includes(n));
// bouton "précédent" du navigateur : recharger pour afficher les nouvelles lettres
addEventListener('pageshow',e=>{if(e.persisted)location.reload()});

// accueil : un nom prend ses couleurs une fois son lutin attrapé
const team=()=>document.querySelectorAll('.team li').forEach(e=>{
  const ok=read().includes(e.dataset.name);
  if(ok===e.classList.contains('found'))return;
  e.classList.toggle('found',ok);
  if(ok)paint(e,e.dataset.name);else e.textContent=e.dataset.name;
  e.querySelectorAll('span').forEach(s=>s.removeAttribute('aria-hidden'));
});

const title=document.querySelector('.name');
if(title){
  const name=title.dataset.name;
  paint(title,name);
  if(window.gsap&&!calm){
    const from={swing:{rotation:-60,y:-80},bounce:{y:120,ease:'bounce.out'},flip:{rotationX:90},pop:{scale:0,ease:'back.out(3)'},drop:{y:-160,ease:'bounce.out'}}[document.body.dataset.fx];
    gsap.from('.name .l',{opacity:0,duration:1.2,stagger:.12,...from});
    gsap.to('.name .l',{y:-12,duration:.8,delay:2.2,repeat:-1,yoyo:true,stagger:.1,ease:'sine.inOut'});
  }
}else if(window.gsap&&!calm){
  gsap.from('h1',{y:-80,opacity:0,duration:1.4,ease:'bounce.out'});
  gsap.from('.team li',{scale:0,duration:.7,delay:.4,stagger:.15,ease:'back.out(2)'});
}

const gift=document.querySelector('.gift');
if(gift)gift.onclick=()=>{
  const me=title.dataset.name;
  paint(document.querySelector('.got'),loot[me]);
  document.querySelector('.got').setAttribute('aria-label',[...loot[me]].join(' '));
  document.querySelectorAll('.got span').forEach(e=>e.removeAttribute('aria-hidden'));
  if(!read().includes(me)){pending.push(me);keep();sync()}
  if(calm)return;
  const r=gift.getBoundingClientRect();
  for(let n=0;n<28;n++){
    const b=add('span','bit',['✨','⭐','🔔','🍬','❄'][n%5]);
    b.style.left=r.left+r.width/2+'px';b.style.top=r.top+'px';
    b.animate([{transform:'none',opacity:1},{transform:`translate(${Math.random()*360-180}px,${Math.random()*360-240}px) rotate(300deg)`,opacity:0}],{duration:1300,easing:'ease-out'}).onfinish=()=>b.remove();
  }
};

// accueil : lettres en désordre (ordre fixe), à échanger deux par deux
const box=document.getElementById('letters');
let letters=()=>{};
if(box){
  // [prénom, position de la lettre dans son cadeau]
  let tiles=[['Nathalie',0],['Lily',0],['Philippe',0],['Celia',1],['Celia',0],['Nathalie',1],['Philippe',1]];
  let pick=null;
  const show=()=>{
    box.innerHTML='';
    const ok=read();
    tiles.forEach(([n,k],i)=>{
      const c=ok.includes(n)?loot[n][k]:'?';
      const b=document.createElement('button');
      b.type='button';paint(b,c);b.setAttribute('aria-label',c);
      b.disabled=c==='?';
      if(i===pick)b.className='pick';
      b.onclick=()=>{
        if(pick===null)pick=i;
        else{[tiles[pick],tiles[i]]=[tiles[i],tiles[pick]];pick=null}
        show();
      };
      box.appendChild(b);
    });
  };
  // ne redessiner que si un nouveau cadeau est ouvert
  let last=null;
  letters=()=>{const now=read().join();if(now!==last){last=now;pick=null;show()}};
}

// envoie les cadeaux en attente, reçoit ceux de tout le monde ; l'accueil recommence toutes les 5 s
async function sync(){
  clearTimeout(timer);
  if(API&&(pending.length||!document.hidden)){
    const oops=document.getElementById('oops');
    try{
      const save=pending.map(n=>n+':'+loot[n]).join();
      const r=await fetch(API+'?save='+encodeURIComponent(save),{cache:'no-store',keepalive:true,signal:AbortSignal.timeout(15000)});
      remote=await r.json();
      pending=pending.filter(n=>!remote.includes(n));keep();
      if(oops)oops.textContent='';
    }catch(e){if(oops)oops.textContent='Le village ne répond pas, nouvel essai…'}
    team();letters();
  }
  clearTimeout(timer);
  if(API&&(box||pending.length))timer=setTimeout(sync,5000);
}
team();letters();sync();
