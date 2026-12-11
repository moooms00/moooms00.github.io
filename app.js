const R=document.documentElement,K='theme',mq=matchMedia('(prefers-color-scheme:dark)');
const mode=()=>localStorage.getItem(K)||'auto',paint=()=>{const m=mode();R.dataset.theme=m=='auto'?(mq.matches?'dark':'light'):m;tb.textContent={auto:'◐',light:'☀',dark:'☾'}[m];tb.title='Тема: '+{auto:'авто',light:'светлая',dark:'тёмная'}[m]};
const tb=document.getElementById('tb');tb.onclick=()=>{localStorage.setItem(K,{auto:'light',light:'dark',dark:'auto'}[mode()]);paint()};mq.onchange=paint;paint();
const mn=document.getElementById('menu');document.getElementById('mb').onclick=()=>mn.classList.add('on');
mn.onclick=e=>{if(e.target.tagName=='A'||e.target.id=='mx')mn.classList.remove('on')};addEventListener('keydown',e=>e.key=='Escape'&&mn.classList.remove('on'));
if(matchMedia('(hover:hover)').matches&&!matchMedia('(prefers-reduced-motion:reduce)').matches)document.querySelectorAll('.tilt').forEach(c=>{
c.onmousemove=e=>{const b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;c.style.setProperty('--ry',x*6+'deg');c.style.setProperty('--rx',-y*6+'deg')};c.onmouseleave=()=>{c.style.removeProperty('--rx');c.style.removeProperty('--ry')}});
const f=document.getElementById('bf');f&&(f.onsubmit=async e=>{e.preventDefault();const m=document.getElementById('fm'),d=Object.fromEntries(new FormData(f));m.textContent='Отправляем…';
try{const r=await fetch('/api/booking',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(d)}),j=await r.json();if(!r.ok)throw j.error;m.textContent='Заявка принята. Мы перезвоним вам.';f.reset()}catch(x){m.textContent=(typeof x=='string'?x:'Не удалось отправить.')+' Позвоните нам: '+f.dataset.ph}});
