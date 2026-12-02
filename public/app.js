const $=id=>document.getElementById(id);

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const types={
  course:'Curso',
  ai:'Inteligência artificial',
  system:'Sistema',
  pdf:'PDF'
};

let catalog=[],
    catalogStatus='loading',
    filter='all',
    user=null,
    online=false,
    active=null;

function local(key,fallback){
  try{
    return JSON.parse(localStorage.getItem(key))??fallback
  }catch{
    return fallback
  }
}

let progress=local('va-progress',{}),
    saved=local('va-saved',[]);

function persist(){
  localStorage.setItem('va-progress',JSON.stringify(progress));
  localStorage.setItem('va-saved',JSON.stringify(saved))
}

function url(s){
  try{
    let u=new URL(s,location.href);
    return (['http:','https:'].includes(u.protocol)||(location.protocol==='file:'&&u.protocol==='file:'&&/^assets\//.test(s)))?u.href:''
  }catch{
    return ''
  }
}

function external(s){
  try{
    let u=new URL(s);
    return u.protocol==='https:'?u.href:''
  }catch{
    return ''
  }
}

function toast(s){
  $('toast').textContent=s;
  $('toast').style.display='block';
  clearTimeout(toast.timer);
  toast.timer=setTimeout(()=>$('toast').style.display='none',3500)
}

async function api(path,body){
  let r=await fetch('/api/'+path,{
    cache:'no-store',
    method:body===undefined?'GET':'POST',
    headers:{'Content-Type':'application/json'},
    ...(body===undefined?{}:{body:JSON.stringify(body)})
  });

  let j=await r.json();

  if(!r.ok){
    throw Error(j.error||'Não foi possível concluir.')
  }

  return j
}

function sync(){
  persist();

  if(user){
    api('progress',{progress,saved}).catch(
      ()=>toast('Progresso salvo neste navegador; sincronização indisponível.')
    )
  }
}

function pct(c){
  let a=c.lessons||[];

  return a.length?
    Math.round(a.filter(l=>(progress[c.id]||[]).includes(l.id)).length/a.length*100):0
}

function available(c){
  return c.type==='course'?
    (c.lessons||[]).some(l=>external(l.url)):!!external(c.url)
}

function tile(c){
  let p=pct(c);

  return `<button class="tile" data-item="${esc(c.id)}" aria-label="${esc(c.title)}">
    <img loading="lazy" src="${esc(url(c.cover)||url('assets/hero.png'))}" alt="">
    <span class="tile-title">
      <span class="tile-type">${types[c.type]||''}</span>
      ${esc(c.title)}
    </span>
    ${p?`<span class="progress"><i style="width:${p}%"></i></span>`:c.isNew?'<span class="new">Novidade</span>':''}
  </button>`
}

function shelf(title,items){
  if(!items.length)return '';

  return `<section class="shelf">
    <h2>${esc(title)}</h2>
    <button class="arrow prev" aria-label="Anterior">‹</button>
    <div class="shelf-track">${items.map(tile).join('')}</div>
    <button class="arrow next" aria-label="Próximo">›</button>
  </section>`
}

function render(){

  if(catalogStatus!=='ready'){
    $('shelves').innerHTML=catalogStatus==='loading'?
      '<p class="empty">Carregando conteúdos...</p>':
      '<p class="empty">Não foi possível carregar os conteúdos. Atualize a página.</p>';

    return;
  }

  let q=$('search').value.trim().toLowerCase();

  let items=catalog.filter(
    c=>!q||(c.title+' '+c.description).toLowerCase().includes(q)
  );

  $('hero').hidden=filter!=='all'||!!q;

  let html='';

  if(filter==='all'&&!q){

    html=
      shelf('Continuar aprendendo',items.filter(c=>pct(c)>0&&pct(c)<100))+
      shelf('Cursos gratuitos',items.filter(c=>c.type==='course'))+
      shelf('Inteligências artificiais',items.filter(c=>c.type==='ai'))+
      shelf('Sistemas exclusivos',items.filter(c=>c.type==='system'))+
      shelf('Biblioteca de materiais',items.filter(c=>c.type==='pdf'));

  }else{

    if(filter==='saved'){
      items=items.filter(c=>saved.includes(c.id))
    }else if(filter!=='all'){
      items=items.filter(c=>c.type===filter)
    }

    html=shelf(
      q?'Resultados da busca':
      filter==='saved'?'Minha lista':
      ({
        course:'Cursos gratuitos',
        ai:'Inteligências artificiais',
        system:'Sistemas',
        pdf:'Materiais'
      })[filter]||'Conteúdos',
      items
    )
  }

  $('shelves').innerHTML=html||'<p class="empty">Nenhum conteúdo encontrado.</p>';

  document.querySelectorAll('[data-filter]').forEach(
    b=>b.classList.toggle('active',b.dataset.filter===filter)
  );

  document.querySelectorAll('.tile').forEach(
    b=>b.onclick=()=>openDetail(b.dataset.item)
  );

  document.querySelectorAll('.shelf').forEach(s=>{

    let t=s.querySelector('.shelf-track');
    let a=s.querySelector('.prev');
    let b=s.querySelector('.next');

    function update(){
      a.hidden=t.scrollLeft<5;
      b.hidden=t.scrollLeft+t.clientWidth>=t.scrollWidth-5
    }

    a.onclick=()=>t.scrollBy({
      left:-t.clientWidth*.8,
      behavior:'smooth'
    });

    b.onclick=()=>t.scrollBy({
      left:t.clientWidth*.8,
      behavior:'smooth'
    });

    t.onscroll=update;
    requestAnimationFrame(update)
  })
}

function select(f){
  filter=f;
  $('search').value='';
  $('nav').classList.remove('open');

  render();

  window.scrollTo({
    top:0,
    behavior:'smooth'
  })
}

function openDetail(id){

  let c=catalog.find(x=>x.id===id);

  if(!c)return;

  active=c;

  let lessons=c.lessons||[];
  let cover=url(c.cover)||url('assets/hero.png');

  $('detailBody').innerHTML=`
    <div class="detail-art">
      <h2>${esc(c.title)}</h2>
    </div>

    <div class="dialog-content">

      <div class="hero-meta">
        ${types[c.type]}
        <span>•</span> Gratuito
        ${c.type==='course'?`<span>•</span> ${lessons.length} aula(s)` : ''}
      </div>

      <p>${esc(c.description)}</p>

      <div class="hero-buttons">

        ${c.type==='course'?
          (available(c)?
            '<button class="primary" id="playFirst">▶ Assistir</button>':
            '<span class="hint">Aulas em breve</span>'
          ):
          (available(c)?
            `<a class="primary" target="_blank" rel="noopener noreferrer" href="${esc(external(c.url))}">
              ${c.type==='pdf'?'Abrir PDF':'Acessar agora'} ↗
            </a>`:
            '<span class="hint">Link ainda não cadastrado.</span>'
          )
        }

        <button class="outline" id="saveItem">
          ${saved.includes(c.id)?'✓ Na minha lista':'+ Minha lista'}
        </button>

      </div>

      <div id="playerArea"></div>

      ${c.type==='course'?`
        <h3>Aulas · ${pct(c)}% concluído</h3>

        ${lessons.length?lessons.map((l,i)=>`
          <div class="lesson">

            <span class="num">${i+1}</span>

            <div class="info">
              ${esc(l.title)}
              <small>${esc(l.duration||(!external(l.url)?'Em breve':''))}</small>
            </div>

            ${external(l.url)?`
              <button class="secondary lessonPlay" data-i="${i}">▶ Aula</button>
              <input type="checkbox"
                aria-label="Marcar ${esc(l.title)} como concluída"
                data-lesson="${esc(l.id)}"
                ${(progress[c.id]||[]).includes(l.id)?'checked':''}>
            `:''}

          </div>
        `).join(''):'<p>Em breve, novas aulas.</p>'}

      `:''}

    </div>
  `;

  $('detailBody').querySelector('.detail-art').style.backgroundImage=
    `url("${cover.replace(/["\\\n\r]/g,'')}")`;

  $('saveItem').onclick=()=>{

    saved=saved.includes(c.id)?
      saved.filter(x=>x!==c.id):
      [...saved,c.id];

    sync();

    $('saveItem').textContent=
      saved.includes(c.id)?'✓ Na minha lista':'+ Minha lista';

    render()
  };

  if($('playFirst')){
    $('playFirst').onclick=()=>play(
      lessons.find(l=>external(l.url))
    )
  }

  document.querySelectorAll('.lessonPlay').forEach(
    b=>b.onclick=()=>play(lessons[Number(b.dataset.i)])
  );

  document.querySelectorAll('[data-lesson]').forEach(
    b=>b.onchange=()=>{

      let a=new Set(progress[c.id]||[]);

      b.checked?
        a.add(b.dataset.lesson):
        a.delete(b.dataset.lesson);

      progress[c.id]=[...a];

      sync();

      $('detailBody').querySelector('h3').textContent=
        `Aulas · ${pct(c)}% concluído`;

      render()
    }
  );

  if(!$('detail').open){
    $('detail').showModal()
  }
}

function play(l){

  if(!l)return;

  let link=external(l.url);

  if(!link)return;

  let u=new URL(link);
  let embed='',m;

  if(['youtube.com','www.youtube.com','m.youtube.com'].includes(u.hostname)){

    let v=u.searchParams.get('v')||
      u.pathname.match(/^\/(?:embed|shorts)\/([\w-]+)/)?.[1];

    if(v&&/^[\w-]{11}$/.test(v)){
      embed='https://www.youtube-nocookie.com/embed/'+v
    }

  }else if(
    u.hostname==='youtu.be'&&
    /^[\w-]{11}$/.test(u.pathname.slice(1))
  ){

    embed='https://www.youtube-nocookie.com/embed/'+u.pathname.slice(1)

  }else if(
    u.hostname==='drive.google.com'&&
    (m=u.pathname.match(/\/file\/d\/([\w-]+)/))
  ){

    embed='https://drive.google.com/file/d/'+m[1]+'/preview'
  }

  $('playerArea').innerHTML=`
    <h3>${esc(l.title)}</h3>

    ${embed?`
      <iframe
        class="player"
        src="${esc(embed)}"
        title="${esc(l.title)}"
        allow="fullscreen; encrypted-media; picture-in-picture"
        allowfullscreen>
      </iframe>
    `:''}

    <p>
      <a href="${esc(link)}" target="_blank" rel="noopener noreferrer">
        Abrir vídeo em outra aba ↗
      </a>
    </p>
  `;

  $('playerArea').scrollIntoView({
    behavior:'smooth',
    block:'nearest'
  })
}

function account(mode='login'){

  let el=$('accountBody');

  if(user){

    el.innerHTML=`
      <h2>Olá, ${esc(user.name)}</h2>
      <p>${esc(user.email)}</p>
      <button class="secondary" id="logout">Sair da conta</button>
    `;

    $('logout').onclick=async()=>{

      try{

        await api('logout',{});

        user=null;
        progress={};
        saved=[];

        persist();

        $('profile').textContent='V';
        $('account').close();

        render()

      }catch(e){
        toast(e.message)
      }
    }

  }else if(!online){

    el.innerHTML=`
      <h2>Seu espaço de aprendizado</h2>
      <p>Você pode navegar gratuitamente sem cadastro. Sua lista e progresso ficam neste navegador. O login será habilitado quando a administração conectar o banco de dados.</p>
      <button class="primary" id="dismiss">Continuar navegando</button>
    `;

    $('dismiss').onclick=()=>$('account').close()

  }else{

    el.innerHTML=`
      <h2>${mode==='login'?'Entrar na Academy':'Criar conta gratuita'}</h2>

      <div class="tabs">
        <button class="secondary" id="loginTab">Entrar</button>
        <button class="secondary" id="registerTab">Cadastrar</button>
      </div>

      <form class="form" id="authForm">

        ${mode==='register'?
          '<label>Nome</label><input name="name" required maxlength="80" autocomplete="name">':
          ''
        }

        <label>E-mail</label>
        <input type="email" name="email" required autocomplete="email">

        <label>Senha</label>
        <input type="password"
          name="password"
          minlength="8"
          required
          autocomplete="${mode==='login'?'current-password':'new-password'}">

        <p class="hint">
          O cadastro é gratuito e opcional. Usamos seus dados para manter sua conta e progresso.
        </p>

        <p class="error" id="authError"></p>

        <button class="primary" type="submit">
          ${mode==='login'?'Entrar':'Criar conta'}
        </button>

      </form>
    `;

    $('loginTab').onclick=()=>account('login');
    $('registerTab').onclick=()=>account('register');

    $('authForm').onsubmit=async e=>{

      e.preventDefault();

      let b=e.target.querySelector('button');
      b.disabled=true;

      try{

        let j=await api(
          mode,
          Object.fromEntries(new FormData(e.target))
        );

        user=j.user;
        progress=j.progress||{};
        saved=j.saved||[];

        persist();

        $('profile').textContent=user.name[0].toUpperCase();

        $('account').close();

        render();

        toast('Bem-vindo à Academy!')

      }catch(err){

        $('authError').textContent=err.message

      }finally{

        b.disabled=false
      }
    }
  }

  if(!$('account').open){
    $('account').showModal()
  }
}

$('nav').onclick=e=>{
  if(e.target.dataset.filter){
    select(e.target.dataset.filter)
  }
};

$('searchToggle').onclick=()=>{

  $('searchbar').hidden=!$('searchbar').hidden;

  if(!$('searchbar').hidden){
    $('search').focus()
  }else{
    $('search').value='';
    render()
  }
};

$('search').oninput=()=>{
  filter='all';
  render()
};

$('menu').onclick=()=>$('nav').classList.toggle('open');

$('profile').onclick=()=>account();

$('start').onclick=()=>{

  let c=catalog.find(
    c=>c.type==='course'&&available(c)
  )||catalog.find(
    c=>c.type==='course'
  );

  c?openDetail(c.id):select('course')
};

$('more').onclick=()=>{

  select('all');

  $('shelves').scrollIntoView({
    behavior:'smooth'
  })
};

document.querySelectorAll('[data-close]').forEach(
  b=>b.onclick=()=>$(b.dataset.close).close()
);

document.querySelectorAll('dialog').forEach(
  d=>d.addEventListener('click',e=>{
    if(e.target===d)d.close()
  })
);

// CARREGAMENTO DO CATÁLOGO DIRETAMENTE DO BANCO D1

render();

(async()=>{

  try{

    const j=await api('catalog');

    if(!j.configured||!Array.isArray(j.items)){
      throw Error('Catálogo indisponível')
    }

    catalog=j.items;
    online=true;
    catalogStatus='ready';

    render();

  }catch(e){

    catalogStatus='error';

    render();

    console.error('Erro ao carregar catálogo:',e);

    return;
  }

  // O catálogo funciona independentemente da sessão do aluno.

  try{

    const a=await api('me');

    if(a.user){

      user=a.user;
      progress=a.progress||{};
      saved=a.saved||[];

      persist();

      $('profile').textContent=user.name[0].toUpperCase();

      render();
    }

  }catch(e){

    console.warn('Sessão do aluno indisponível:',e)
  }

})();
