








/* Viralize Academy — complementos independentes. Não altera catálogo ou banco. */
(() => {
  'use strict';
  const questions = [
    { title: 'Em que momento seu negócio está?', options: ['Tenho uma empresa em funcionamento', 'Trabalho como profissional autônomo', 'Estou planejando começar um negócio'] },
    { title: 'Qual é sua maior prioridade agora?', options: ['Atrair novos clientes', 'Transformar contatos em vendas', 'Melhorar minha presença nas redes sociais', 'Organizar meu negócio'] },
    { title: 'Como você divulga seu negócio?', options: ['Já invisto em anúncios pagos', 'Divulgo principalmente de forma orgânica', 'Ainda não tenho uma estratégia de divulgação'] },
    { title: 'Você possui uma presença digital própria?', options: ['Tenho um site ou página profissional', 'Uso apenas Instagram e WhatsApp', 'Ainda não tenho uma presença digital organizada'] },
    { title: 'Como você acompanha seus contatos e vendas?', options: ['Utilizo um sistema ou planilha', 'Organizo tudo pelo WhatsApp', 'Ainda não tenho um processo definido'] },
    { title: 'Com que frequência você cria conteúdo?', options: ['Tenho uma rotina de publicações', 'Publico quando sobra tempo', 'Não sei o que publicar'] }
  ];
  const priorities = [
    { title:'Atrair novos clientes', text:'Defina seu público, escolha uma oferta clara e teste uma campanha pequena. Acompanhe o custo por contato e a qualidade das oportunidades.' },
    { title:'Converter contatos em vendas', text:'Crie uma abordagem de atendimento, registre os contatos e programe retornos. Acompanhe quantas conversas viram propostas e vendas.' },
    { title:'Fortalecer sua marca', text:'Organize sua bio, identidade visual e três temas de conteúdo. Mostre seu trabalho, responda dúvidas e use chamadas claras para contato.' },
    { title:'Organizar o negócio', text:'Defina uma rotina semanal, registre suas oportunidades e acompanhe entradas, vendas e pendências em um único lugar.' }
  ];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function recommendations(a) {
    return [
      { label:'Sua prioridade', ...priorities[a[1]] },
      { label:'Divulgação', title: a[2]===0?'Melhore seus anúncios':'Estruture sua divulgação', text: a[2]===0?'Revise a oferta, o público e os resultados antes de aumentar o orçamento.':a[2]===1?'Mantenha uma rotina de conteúdo e teste anúncios somente quando houver uma oferta e um orçamento definidos.':'Comece com canais gratuitos, valide sua oferta e defina um orçamento antes de anunciar.' },
      { label:'Presença digital', title:a[3]===0?'Revise sua página profissional':'Crie uma presença profissional', text:a[3]===0?'Confira se o site está rápido, claro e fácil de navegar pelo celular, com um contato visível.':'Organize seus contatos, serviços e redes em uma página de links. Explore o LINK BIO PRO na Academy.' },
      { label:'Gestão comercial', title:a[4]===0?'Acompanhe os indicadores':'Crie um funil simples', text:a[4]===0?'Revise semanalmente contatos, propostas, vendas e taxa de conversão.':'Registre nome, etapa, próximo contato e resultado de cada oportunidade em uma planilha ou sistema.' },
      { label:'Conteúdo', title:a[5]===0?'Melhore sua rotina de conteúdo':'Planeje suas próximas publicações', text:a[5]===0?'Identifique os temas que geram conversas e repita os formatos que funcionam.':'Separe três temas: dúvidas dos clientes, demonstrações do seu trabalho e ofertas. Use as ferramentas gratuitas da Academy como apoio.' }
    ];
  }
  function init() {
    const start=document.getElementById('start'), more=document.getElementById('more');
    if(!start || !more || document.getElementById('vaExtraDialog')) return;
    const style=document.createElement('style');
    style.textContent=`
#vaExtraDialog{--vax:#ffda00;width:min(840px,94vw);max-height:90vh;max-height:90dvh;padding:0;border:1px solid #383838;border-radius:16px;background:#181818;color:#fff;overflow:auto;overscroll-behavior:contain;box-shadow:0 24px 100px #000c;font-family:Arial,Helvetica,sans-serif}
#vaExtraDialog::backdrop{background:#000b}
#vaExtraDialog *{box-sizing:border-box}
#vaExtraDialog .va-hero{position:relative;min-height:285px;display:flex;flex-direction:column;justify-content:flex-end;padding:38px 30px 28px;overflow:hidden;background:linear-gradient(90deg,#090909 5%,#090909d9 42%,#09090966),linear-gradient(0deg,#181818,transparent 65%),var(--va-hero-image,url('assets/hero.png')) right center/cover no-repeat,#101010}
#vaExtraDialog[data-va-mode="story"]{--va-hero-image:url('assets/historia-popup.png')}
#vaExtraDialog[data-va-mode="diagnosis"]{--va-hero-image:url('assets/diagnostico-popup.png')}
#vaExtraDialog .va-hero:after{content:'';position:absolute;inset:auto 0 0;height:3px;background:linear-gradient(90deg,var(--vax),transparent 75%);pointer-events:none}
#vaExtraDialog .va-kicker{font-size:11px;letter-spacing:2.5px;font-weight:800;color:var(--vax);margin:0 0 15px;text-transform:uppercase}
#vaExtraDialog .va-hero h2{font-size:clamp(30px,6vw,61px);line-height:1.01;letter-spacing:-.055em;margin:0;max-width:620px;overflow-wrap:break-word}
#vaExtraDialog .va-hero h2 span{display:block;color:var(--vax)}
#vaExtraDialog .va-hero p{color:#ddd;max-width:420px;margin:12px 0 0;line-height:1.45}
#vaExtraDialog .va-close{position:sticky;top:12px;float:right;margin:12px 12px -52px 0;z-index:4;width:40px;height:40px;border:1px solid #555;border-radius:50%;background:#111e;color:white;font-size:27px;line-height:1;display:grid;place-items:center;padding:0}
#vaExtraDialog .va-body{padding:26px 30px 34px;clear:none}
#vaExtraDialog .va-body h3{font-size:clamp(19px,3vw,25px);letter-spacing:-.03em;margin:0 0 12px;line-height:1.25}
#vaExtraDialog .va-body p{font-size:15px;color:#ccc;line-height:1.65;margin:0 0 14px}
#vaExtraDialog .va-meta{display:flex;gap:12px;align-items:center;flex-wrap:wrap;color:#bbb;font-size:13px;margin-bottom:17px}
#vaExtraDialog .va-free{color:#65d48b;font-weight:800}
#vaExtraDialog .va-btn{display:inline-flex;justify-content:center;align-items:center;gap:8px;padding:13px 20px;min-height:44px;border-radius:30px;font-size:14px;font-weight:800;background:var(--vax);color:#121212;border:1px solid transparent;text-decoration:none;cursor:pointer;line-height:1.2}
#vaExtraDialog .va-btn:hover{background:#ffe65b}
#vaExtraDialog .va-btn.va-secondary{background:#292929;color:white;border-color:#555}
#vaExtraDialog .va-btn.va-secondary:hover{background:#3b3b3b}
#vaExtraDialog .va-actions{display:flex;gap:10px;flex-wrap:wrap;margin:18px 0 0}
#vaExtraDialog .va-section{margin-top:25px;padding-top:23px;border-top:1px solid #363636}
#vaExtraDialog .va-checks{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:11px;color:#ddd;font-size:14px}
#vaExtraDialog .va-checks li{display:flex;gap:10px;line-height:1.4}
#vaExtraDialog .va-checks li:before{content:'✓';color:var(--vax);font-weight:900}
#vaExtraDialog .va-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0 0}
#vaExtraDialog .va-stat{padding:18px 13px;background:#262626;border:1px solid #363636;border-radius:10px;min-width:0}
#vaExtraDialog .va-stat strong{display:block;color:var(--vax);font-size:clamp(25px,5vw,42px);letter-spacing:-.045em;line-height:1.15}
#vaExtraDialog .va-stat small{display:block;color:#ccc;font-size:12px;margin-top:6px;line-height:1.3}
#vaExtraDialog .va-timeline{display:grid;gap:0;margin:12px 0 0;padding:0;list-style:none}
#vaExtraDialog .va-timeline li{border-left:2px solid #555;padding:0 0 20px 16px;position:relative}
#vaExtraDialog .va-timeline li:last-child{padding-bottom:0}
#vaExtraDialog .va-timeline li:before{content:'';position:absolute;left:-6px;top:4px;width:10px;height:10px;border-radius:50%;background:var(--vax)}
#vaExtraDialog .va-timeline b{display:block;color:#fff;margin-bottom:4px;font-size:15px}
#vaExtraDialog .va-timeline p{font-size:14px;margin:0}
#vaExtraDialog .va-quote{background:#101010;border-left:3px solid var(--vax);padding:16px 18px;font-size:18px;font-weight:800;line-height:1.4;color:#fff;margin:16px 0}
#vaExtraDialog .va-facts{display:grid;gap:10px;font-size:14px;color:#ddd;line-height:1.5}
#vaExtraDialog .va-facts b{color:#999;font-weight:400}
#vaExtraDialog .va-progress-label{display:flex;justify-content:space-between;color:#ccc;font-size:13px;margin-bottom:8px}
#vaExtraDialog .va-progress{height:5px;border-radius:10px;background:#383838;overflow:hidden;margin-bottom:24px}
#vaExtraDialog .va-progress i{height:100%;display:block;background:var(--vax)}
#vaExtraDialog .va-options{display:grid;gap:10px;margin:16px 0}
#vaExtraDialog .va-option{display:flex;justify-content:space-between;align-items:center;gap:12px;text-align:left;background:#292929;border:1px solid #444;border-radius:9px;padding:15px;min-height:52px;color:#fff;font-size:15px;cursor:pointer}
#vaExtraDialog .va-option:after{content:'›';color:var(--vax);font-size:24px;line-height:1}
#vaExtraDialog .va-option:hover,#vaExtraDialog .va-option[aria-pressed=true]{border-color:var(--vax);background:#38321c}
#vaExtraDialog .va-result{border:1px solid #383838;border-radius:10px;padding:16px;background:#242424;margin:10px 0}
#vaExtraDialog .va-result small{color:var(--vax);font-size:11px;font-weight:800;letter-spacing:1px;text-transform:uppercase}
#vaExtraDialog .va-result h4{font-size:17px;margin:7px 0 5px}
#vaExtraDialog .va-result p{font-size:14px;margin:0}
#vaExtraDialog .va-note{font-size:12px!important;color:#aaa!important;margin-top:18px!important}
#vaExtraDialog button:focus-visible,#vaExtraDialog [tabindex]:focus-visible{outline:2px solid var(--vax);outline-offset:3px}
@media(max-width:720px){#vaExtraDialog{width:94vw;border-radius:12px}#vaExtraDialog .va-hero{min-height:225px;padding:25px 18px 22px;background-position:center}#vaExtraDialog .va-body{padding:20px 18px 26px}#vaExtraDialog .va-grid{gap:6px}#vaExtraDialog .va-stat{padding:12px 8px}#vaExtraDialog .va-stat small{font-size:11px}#vaExtraDialog .va-actions .va-btn{flex:1 1 150px}#vaExtraDialog .va-close{top:8px;margin:8px 8px -48px 0}}
@media(prefers-reduced-motion:reduce){#vaExtraDialog *{scroll-behavior:auto!important;transition:none!important}}
`;
    document.head.append(style);
    const dialog=document.createElement('dialog');
    dialog.id='vaExtraDialog'; dialog.setAttribute('aria-labelledby','vaExtraTitle');
    dialog.innerHTML='<button type="button" class="va-close" aria-label="Fechar janela">×</button><div class="va-view"></div>';
    document.body.append(dialog);
    const view=dialog.querySelector('.va-view');
    let step=-1, answers=[], opener=null, mode='';
    const hero=(kicker,title,sub)=>`<header class="va-hero"><div class="va-kicker">⚡ ${kicker}</div><h2 id="vaExtraTitle" tabindex="-1">${title}</h2><p>${sub}</p></header>`;
    const button=(action,label,secondary=false)=>`<button type="button" class="va-btn${secondary?' va-secondary':''}" data-va-action="${action}">${label}</button>`;
    function setView(html,focus=true){
      view.innerHTML=html; dialog.scrollTop=0;
      if(focus) view.querySelector('#vaExtraTitle')?.focus({preventScroll:true});
    }
    function story(){
      setView(hero('Viralize Original','VIRALIZE<span>Nossa história.</span>','Uma trajetória construída na prática.')+`<div class="va-body">
        <div class="va-meta"><span class="va-free">Desde 2018</span><span>Marketing • Tecnologia • Inovação</span></div>
        <h3>Tudo começou com uma pessoa e uma visão.</h3>
        <p>Em 2018, nossa caminhada no marketing digital começou com um trabalho individual. Com dedicação, criatividade e aprendizado contínuo, aquele início deu origem à Viralize.</p>
        <p>Após a pandemia, ganhamos experiência e atendemos um volume crescente de empresas. Muitos profissionais passaram pela nossa equipe, trazendo novas perspectivas e contribuindo para nossa evolução. Conquistamos uma agência física e hoje contamos com mais de 100 clientes ativos e uma equipe de cinco pessoas.</p>
        <div class="va-grid"><div class="va-stat"><strong>2018</strong><small>Início da trajetória</small></div><div class="va-stat"><strong>100+</strong><small>Clientes ativos</small></div><div class="va-stat"><strong>5</strong><small>Pessoas na equipe</small></div></div>
        <section class="va-section"><h3>Nossa caminhada</h3><ol class="va-timeline"><li><b>2018 — O início</b><p>Uma jornada individual no marketing digital.</p></li><li><b>Pós-pandemia — Evolução</b><p>Mais experiência, novos clientes e desafios profissionais.</p></li><li><b>Consolidação — Agência física</b><p>Construção de uma estrutura própria e crescimento da carteira de clientes.</p></li><li><b>Viralize Academy — Um novo capítulo</b><p>Compartilhamos conhecimento e ferramentas com empreendedores.</p></li></ol></section>
        <section class="va-section"><h3>Por que criamos a Academy?</h3><p>Percebemos que muitos empreendedores locais têm bons produtos e serviços, mas ainda não conhecem as possibilidades do marketing digital. Criamos a Academy para tornar esse conhecimento mais acessível e ajudar empresários a tomar decisões mais conscientes, reconhecer oportunidades e usar a tecnologia com mais autonomia.</p><div class="va-quote">Conhecimento não deve ser um privilégio. Deve ser uma oportunidade de crescimento.</div></section>
        <section class="va-section"><h3>Sobre a Viralize</h3><div class="va-facts"><div><b>Início da trajetória:</b> 2018</div><div><b>Especialidades:</b> marketing digital, tráfego pago, social media, design, sites, sistemas e automação.</div><div><b>Estrutura:</b> agência física e equipe própria.</div><div><b>Propósito:</b> conhecimento que transforma negócios.</div><div><b>Academy:</b> acesso gratuito.</div></div><p class="va-note">Os números apresentados refletem as informações da agência no lançamento da Academy.</p></section>
      </div>`);
    }
    function preview(){
      setView(hero('Viralize Original','Seu diagnóstico<span>gratuito.</span>','Descubra o próximo passo para o seu negócio.')+`<div class="va-body"><div class="va-meta"><span class="va-free">100% gratuito</span><span>• Cerca de 2 minutos</span><span>• Resultado imediato</span></div><p>Responda a seis perguntas rápidas e receba recomendações automáticas para melhorar sua presença digital, sua divulgação e sua organização comercial. Você também pode participar se ainda estiver começando.</p><div class="va-actions">${button('begin','▶ Iniciar diagnóstico')}</div><section class="va-section"><h3>O que você vai descobrir</h3><ul class="va-checks"><li>Qual deve ser sua prioridade no marketing.</li><li>Como melhorar a divulgação e o atendimento.</li><li>Como organizar sua presença digital.</li><li>Quais próximos passos colocar em prática.</li></ul></section><p class="va-note">Sem cadastro. As respostas ficam somente nesta janela e não são enviadas à agência. As recomendações são orientações gerais, não garantias de resultados.</p></div>`);
    }
    function question(){
      const q=questions[step];
      const done=Math.round(step/questions.length*100);
      setView(hero('Diagnóstico gratuito','Seu negócio.<span>Seu próximo passo.</span>','Responda de acordo com sua realidade.')+`<div class="va-body"><div class="va-progress-label"><span>Pergunta ${step+1} de ${questions.length}</span><span>${done}%</span></div><div class="va-progress" role="progressbar" aria-label="Progresso" aria-valuenow="${done}" aria-valuemin="0" aria-valuemax="100"><i style="width:${done}%"></i></div><h3 id="vaQuestion" tabindex="-1">${esc(q.title)}</h3><div class="va-options">${q.options.map((o,i)=>`<button type="button" class="va-option" data-va-option="${i}" aria-pressed="${answers[step]===i}">${esc(o)}</button>`).join('')}</div><div class="va-actions">${button('back','← Voltar',true)}</div></div>`,false);
      view.querySelector('#vaQuestion').focus({preventScroll:true});
    }
    function result(){
      const recs=recommendations(answers);
      const stage=answers[0]===2?'Como você está começando, valide sua oferta e converse com potenciais clientes antes de investir alto.':answers[0]===1?'Como profissional autônomo, priorize uma oferta clara, portfólio e um atendimento ágil.':'Como seu negócio já está em funcionamento, priorize melhorias mensuráveis na operação atual.';
      setView(hero('Diagnóstico concluído','Seu plano<span>de ação.</span>','Recomendações baseadas nas suas respostas.')+`<div class="va-body"><div class="va-meta"><span class="va-free">✓ 6 de 6 respostas</span><span>• Resultado personalizado</span></div><h3>Por onde começar</h3><p>${esc(stage)}</p>${recs.map(r=>`<article class="va-result"><small>${esc(r.label)}</small><h4>${esc(r.title)}</h4><p>${esc(r.text)}</p></article>`).join('')}<div class="va-actions">${button('copy','Copiar meu plano')}${button('explore','Explorar a Academy',true)}${button('restart','Refazer diagnóstico',true)}</div><p class="va-note" role="status" id="vaExtraStatus"></p><p class="va-note">Este diagnóstico é educativo, baseado em regras e nas suas respostas. Não prevê faturamento nem substitui uma análise individual.</p></div>`);
    }
    function open(kind,trigger){
      opener=trigger; mode=kind; dialog.dataset.vaMode=kind; step=-1; answers=[];
      if(kind==='story') story(); else preview();
      if(!dialog.open) dialog.showModal();
      dialog.scrollTop=0; view.querySelector('#vaExtraTitle')?.focus({preventScroll:true});
    }
    function close(){if(dialog.open) dialog.close();}
    dialog.querySelector('.va-close').addEventListener('click',close);
    dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();}});
    dialog.addEventListener('close',()=>{step=-1;answers=[];mode='';opener?.focus({preventScroll:true});});
    dialog.addEventListener('click',async e=>{
      const b=e.target.closest('button');if(!b||!view.contains(b)||mode!=='diagnosis')return;
      if(b.hasAttribute('data-va-option')&&step>=0&&step<questions.length){const i=Number(b.dataset.vaOption);if(!Number.isInteger(i)||i<0||i>=questions[step].options.length)return;answers[step]=i;step++;if(step===questions.length)result();else question();return;}
      switch(b.dataset.vaAction){
        case 'begin': step=0;answers=[];question();break;
        case 'back': step--;if(step<0)preview();else question();break;
        case 'restart': step=-1;answers=[];preview();break;
        case 'explore': close();document.getElementById('shelves')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});break;
        case 'copy': {
          const status=view.querySelector('#vaExtraStatus');
          const text='VIRALIZE ACADEMY — Meu plano de ação\n\n'+recommendations(answers).map(r=>r.title+'\n'+r.text).join('\n\n');
          try{await navigator.clipboard.writeText(text);status.textContent='Plano copiado!';}catch{status.textContent='Não foi possível copiar automaticamente. Você pode selecionar e copiar as recomendações.';}
          break;
        }
      }
    });
    // O app.js original registra onclick; substituímos só os dois botões do banner.
    start.onclick=()=>open('diagnosis',start);
    more.onclick=()=>open('story',more);
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();




