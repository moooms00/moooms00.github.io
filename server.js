// Сервер без зависимостей: раздаёт dist/, принимает заявки, уведомляет владельца, обслуживает админку.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto'),{execFileSync}=require('child_process');
const D=__dirname,F=D+'/data/content.json',BK=D+'/data/bookings.jsonl',P=process.env.PORT||3000,PW=process.env.ADMIN_PASSWORD,TT=process.env.TELEGRAM_BOT_TOKEN,TC=process.env.TELEGRAM_CHAT_ID;
if(!PW)console.warn('ВНИМАНИЕ: ADMIN_PASSWORD не задан — вход в админку закрыт.');
const SEC=process.env.SESSION_SECRET||crypto.randomBytes(32).toString('hex');
const sign=v=>(v=String(v))+'.'+crypto.createHmac('sha256',SEC).update(v).digest('hex'),okc=c=>{const[v,s]=(c||'').split('.');return s&&v&&sign(v)==c&&+v>Date.now()};
const hits=new Map(),limit=(k,n,ms)=>{const t=Date.now(),a=(hits.get(k)||[]).filter(x=>t-x<ms);a.push(t);hits.set(k,a);return a.length>n};
const esc=s=>String(s||'').replace(/[&<>]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
const cl=(s,n)=>String(s||'').replace(/[\u0000-\u001f]/g,' ').trim().slice(0,n);
const body=r=>new Promise((ok,no)=>{let d='';r.on('data',c=>{d+=c;if(d.length>2e5){no();r.destroy()}});r.on('end',()=>{try{ok(JSON.parse(d||'{}'))}catch{no()}})});
const send=(s,c,o,h={})=>{s.writeHead(c,{'Content-Type':'application/json','X-Robots-Tag':'noindex, nofollow',...h});s.end(JSON.stringify(o))};
async function notify(b){const t=`🔧 Новая заявка — Прайм Авто\n${esc(b.name)}, ${esc(b.phone)}\nУслуга: ${esc(b.service)||'—'}\nАвто: ${esc(b.car)||'—'}\nКогда: ${esc(b.when)||'—'}\n${esc(b.comment)}`;
 if(TT&&TC)try{await fetch(`https://api.telegram.org/bot${TT}/sendMessage`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({chat_id:TC,text:t,parse_mode:'HTML'})})}catch(e){console.error('telegram',e.message)}else console.log('[заявка, Telegram не настроен]',t)}
const M={'.html':'text/html;charset=utf-8','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.txt':'text/plain'};
http.createServer(async(q,s)=>{const u=new URL(q.url,'http://x'),ip=q.socket.remoteAddress,adm=okc((q.headers.cookie||'').match(/pa=([^;]+)/)?.[1]);
try{
if(u.pathname=='/api/booking'&&q.method=='POST'){if(limit('b'+ip,5,36e5))return send(s,429,{error:'Слишком много заявок'});const d=await body(q);
 if(d.site)return send(s,200,{ok:1});const r={name:cl(d.name,80),phone:cl(d.phone,30),service:cl(d.service,120),car:cl(d.car,80),when:cl(d.when,30),comment:cl(d.comment,500),at:new Date().toISOString()};
 if(!r.name||r.phone.replace(/\D/g,'').length<10||!d.consent)return send(s,400,{error:'Проверьте имя, телефон и согласие.'});
 fs.appendFileSync(BK,JSON.stringify(r)+'\n');notify(r);return send(s,200,{ok:1})}
if(u.pathname=='/api/admin/login'&&q.method=='POST'){if(limit('l'+ip,8,9e5))return send(s,429,{error:'Подождите 15 минут'});const d=await body(q);
 if(!PW||!crypto.timingSafeEqual(crypto.createHash('sha256').update(String(d.password)).digest(),crypto.createHash('sha256').update(PW).digest()))return send(s,401,{error:'Неверный пароль'});
 return send(s,200,{ok:1},{'Set-Cookie':`pa=${sign(Date.now()+864e5)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=86400`})}
if(u.pathname.startsWith('/api/admin/')){if(!adm)return send(s,401,{error:'auth'});
 if(u.pathname.endsWith('/content')){if(q.method=='PUT'){const d=await body(q);if(!d.business||!Array.isArray(d.categories))return send(s,400,{error:'Неверные данные'});
  fs.writeFileSync(F+'.bak',fs.readFileSync(F));fs.writeFileSync(F,JSON.stringify(d,null,1));execFileSync('node',[D+'/build.js']);return send(s,200,{ok:1})}
  return send(s,200,JSON.parse(fs.readFileSync(F,'utf8')))}
 if(u.pathname.endsWith('/bookings'))return send(s,200,fs.existsSync(BK)?fs.readFileSync(BK,'utf8').trim().split('\n').filter(Boolean).map(l=>JSON.parse(l)):[])}
let p=path.normalize(decodeURIComponent(u.pathname)).replace(/^(\.\.[\/\\])+/,'');if(p.endsWith('/')||p=='.')p=path.join(p,'index.html');
const fp=path.join(D,'dist',p);if(!fp.startsWith(D+'/dist')||!fs.existsSync(fp)||fs.statSync(fp).isDirectory()){s.writeHead(404);return s.end('404')}
s.writeHead(200,{'Content-Type':M[path.extname(fp)]||'application/octet-stream','X-Robots-Tag':'noindex, nofollow'});fs.createReadStream(fp).pipe(s)}catch(e){send(s,400,{error:'Ошибка запроса'})}
}).listen(P,()=>console.log('http://localhost:'+P));
