import { onRequest } from './functions/api/[[path]].js';

const enc = new TextEncoder();
const COOKIE = '__Host-va_academy';
const AGE = 7 * 24 * 60 * 60;
const hex = b => Array.from(new Uint8Array(b), v => v.toString(16).padStart(2, '0')).join('');
const hash = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
function equal(a,b) { if (a.length !== b.length) return false; let n=0; for(let i=0;i<a.length;i++) n |= a.charCodeAt(i)^b.charCodeAt(i); return n===0; }
async function sign(env, value) {
  const key = await crypto.subtle.importKey('raw', enc.encode('academy-gate-v1\n'+env.ADMIN_PASSWORD+'\n'+env.ACADEMY_PASSWORD), {name:'HMAC',hash:'SHA-256'}, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(value)));
}
function configured(env) { return typeof env.ACADEMY_PASSWORD==='string' && env.ACADEMY_PASSWORD.length>=8 && typeof env.ADMIN_PASSWORD==='string' && env.ADMIN_PASSWORD.length>=16 && env.ACADEMY_PASSWORD!==env.ADMIN_PASSWORD && !!env.DB; }
async function authorized(req,env) {
  const token = (req.headers.get('Cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(COOKIE+'='))?.slice(COOKIE.length+1)||'';
  if (!/^\d{10,11}\.[a-f0-9]{32}\.[a-f0-9]{64}$/.test(token)) return false;
  const [expiry,nonce,sig]=token.split('.');
  const now=Math.floor(Date.now()/1000);
  if (+expiry<=now || +expiry>now+AGE) return false;
  return equal(sig,await sign(env,expiry+'.'+nonce));
}
async function sessionCookie(env) {
  const value = (Math.floor(Date.now()/1000)+AGE)+'.'+hex(crypto.getRandomValues(new Uint8Array(16)));
  return `${COOKIE}=${value}.${await sign(env,value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${AGE}`;
}
function safeNext(value,origin) {
  if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||value.includes('\\')) return '/';
  try { const u=new URL(value,origin); return u.origin===origin && !/^\/(?:acesso(?:\/|$)|api(?:\/|$))/.test(u.pathname) ? u.pathname+u.search : '/'; } catch { return '/'; }
}
const escape = s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const common = {'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
function redirect(path,cookie) {return new Response(null,{status:303,headers:{...common,Location:path,...(cookie?{'Set-Cookie':cookie}:{})}});}
function login(next='/',error='',status=200) {
  return new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Acesso | Viralize Academy</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px;background:radial-gradient(ellipse at 80% 5%,#493813 0,transparent 43%),radial-gradient(ellipse at 0% 95%,#2a2416 0,transparent 40%),#101010;color:#fafafa;font:16px system-ui,sans-serif}.card{width:min(100%,440px);padding:40px;border:1px solid #39352b;border-radius:24px;background:#191919;box-shadow:0 28px 90px #0008}.brand{display:flex;align-items:center;gap:12px;font-weight:900;font-size:28px;font-style:italic;letter-spacing:-1.3px}.brand svg{width:42px;height:52px;flex:none}.brand small{display:block;color:#ffda4d;font-size:11px;letter-spacing:5px;font-style:normal}.eyebrow{color:#ffda4d;font-size:11px;letter-spacing:2px;font-weight:700;margin-top:38px}h1{font-size:32px;line-height:1.12;letter-spacing:-1.3px;margin:10px 0}p{color:#bdbdbd;line-height:1.6;margin:0 0 26px}label{font-size:13px;font-weight:700;display:block;margin-bottom:8px}input{width:100%;border:1px solid #525252;background:#101010;color:white;font:inherit;border-radius:12px;padding:15px;outline:none}input:focus{border-color:#ffda4d;box-shadow:0 0 0 3px #ffda4d20}button{width:100%;margin-top:14px;background:#ffda4d;color:#121212;border:0;border-radius:12px;padding:15px;font:700 16px system-ui;cursor:pointer}button:hover{background:#ffe681}.error{color:#ff9a94;background:#392120;padding:12px;border-radius:10px;font-size:13px;margin:0 0 14px}.foot{border-top:1px solid #333;padding-top:20px;margin-top:26px;font-size:12px;color:#aaa}.foot a{color:#ffda4d;text-decoration:none}@media(max-width:480px){.card{padding:27px}h1{font-size:29px}}
</style></head><body><main class="card"><div class="brand"><svg viewBox="0 0 40 50" aria-hidden="true"><path fill="#ffda4d" d="M22 0 2 29h16L12 50 39 19H23L30 0Z"/></svg><div>VIRALIZE<small>ACADEMY</small></div></div><div class="eyebrow">ACESSO EXCLUSIVO</div><h1>Aprenda. Aplique.<br><span style="color:#ffda4d">Cresça.</span></h1><p>Digite a senha de acesso para explorar os cursos, ferramentas e inteligências artificiais.</p>${error?'<div class="error" role="alert">'+escape(error)+'</div>':''}<form method="post" action="/acesso"><input type="hidden" name="next" value="${escape(next)}"><label for="password">Senha de acesso</label><input id="password" name="password" type="password" required maxlength="256" autocomplete="current-password" placeholder="Digite sua senha"><button type="submit">Entrar na Academy &rarr;</button></form><div class="foot">Ainda não tem a senha? <a href="https://wa.me/5585996746870">Fale com a Viralize.</a></div></main></body></html>`,{status,headers:{...common,'Referrer-Policy':'same-origin','Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'"}});
}
async function rate(env,req) {
  const now=Date.now(), key=await hash('academy-gate:'+ (req.headers.get('CF-Connecting-IP')||'unknown'));
  const r=await env.DB.prepare('INSERT INTO attempts(key,count,expires) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN expires<=? THEN 1 ELSE count+1 END, expires=CASE WHEN expires<=? THEN excluded.expires ELSE expires END RETURNING count').bind(key,now+900000,now,now).first();
  return r.count<=12;
}
export default {async fetch(request,env){
  const url=new URL(request.url),path=url.pathname;
  if(!configured(env)) return new Response('Acesso temporariamente indisponível. Entre em contato com a Viralize.',{status:503,headers:{...common,'Content-Type':'text/plain; charset=utf-8'}});
  if(path==='/acesso') {
    if(request.method==='GET') {const next=safeNext(url.searchParams.get('next'),url.origin);return await authorized(request,env)?redirect(next):login(next);}
    if(request.method!=='POST')return new Response('Método não permitido',{status:405,headers:common});
    if(request.headers.get('Origin')!==url.origin)return new Response('Origem não autorizada',{status:403,headers:common});
    if(!(request.headers.get('Content-Type')||'').startsWith('application/x-www-form-urlencoded'))return new Response('Formato inválido',{status:415,headers:common});
    try {const raw=await request.text(); if(raw.length>4096)return login('/','Dados inválidos.',400); const form=new URLSearchParams(raw),next=safeNext(form.get('next'),url.origin),password=form.get('password')||'';
      if(!await rate(env,request))return login(next,'Muitas tentativas. Tente novamente em 15 minutos.',429);
      if(password.length>256||!equal(await hash(password),await hash(env.ACADEMY_PASSWORD)))return login(next,'Senha incorreta. Confira e tente novamente.',401);
      return redirect(next,await sessionCookie(env));
    } catch(e){console.error('Academy gate',e?.message);return login('/','Serviço indisponível. Tente novamente mais tarde.',503);}
  }
  if(path==='/acesso/sair' && request.method==='POST' && request.headers.get('Origin')===url.origin) return redirect('/acesso',`${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
  if(!await authorized(request,env)) {
    if(path==='/api'||path.startsWith('/api/')) return new Response(JSON.stringify({error:'Acesso à Academy necessário.'}),{status:401,headers:{...common,'Content-Type':'application/json; charset=utf-8'}});
    if(request.method==='GET'||request.method==='HEAD')return redirect('/acesso?next='+encodeURIComponent(safeNext(path+url.search,url.origin)));
    return new Response('Acesso restrito',{status:401,headers:common});
  }
  // Preserve the existing Academy API and static files.
  if(path.startsWith('/api/'))return onRequest({request,env});
  if(path==='/api')return new Response('Not found',{status:404,headers:common});
  const res=await env.ASSETS.fetch(request);
  const headers=new Headers(res.headers);headers.set('Cache-Control','private, no-store');
  return new Response(res.body,{status:res.status,statusText:res.statusText,headers});
}};
