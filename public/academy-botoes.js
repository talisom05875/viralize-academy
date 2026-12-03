






/* Viralize Academy — botões personalizados. Carregar depois de app.js ou admin.js. */
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const safeLink = value => {
    if (typeof value !== 'string' || value.length > 3000) return '';
    try { const u = new URL(value); return u.protocol === 'https:' ? u.href : ''; }
    catch { return ''; }
  };
  const direct = c => c?.buttonMode === 'link' ? safeLink(c.buttonUrl) : '';
  const label = c => typeof c?.buttonLabel === 'string' ? c.buttonLabel.trim().slice(0, 60) : '';

  // Página pública: preserva a abertura original e muda somente o botão principal.
  if (get('detailBody') && typeof openDetail === 'function') {
    const original = openDetail;
    openDetail = function(id) {
      original(id);
      const c = catalog.find(x => x.id === id);
      const body = get('detailBody');
      if (!c || !body) return;
      const group = body.querySelector('.hero-buttons');
      const savedButton = get('saveItem');
      if (!group || !savedButton) return;
      const destination = direct(c);
      if (destination) {
        const previous = group.firstElementChild;
        if (previous && previous !== savedButton) previous.remove();
        const a = document.createElement('a');
        a.className = 'primary';
        a.href = destination;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = (label(c) || 'Entrar no portal') + ' ↗';
        group.insertBefore(a, savedButton);
        const player = get('playerArea');
        if (player && c.type === 'course') {
          // O portal tem seu próprio progresso; não mostra aulas fictícias.
          while (player.nextElementSibling) player.nextElementSibling.remove();
          player.remove();
          const meta = body.querySelector('.hero-meta');
          if (meta) meta.textContent = 'Curso • Gratuito • Treinamento interativo';
        }
      } else if (label(c)) {
        const primary = group.querySelector('.primary');
        if (primary) primary.textContent = label(c);
      }
    };
    return;
  }

  // Administração: campos adicionais, salvos no mesmo catálogo JSON do D1.
  const form = get('itemForm');
  if (!form || typeof edit !== 'function' || typeof typeChange !== 'function') return;
  if (get('vaButtonSettings')) return;
  const section = document.createElement('div');
  section.id = 'vaButtonSettings';
  section.className = 'panel';
  section.style.margin = '18px 0';
  section.innerHTML = `
    <h3 style="margin:0 0 8px">Botão principal do conteúdo</h3>
    <label for="vaButtonMode">O que o botão deve fazer?</label>
    <select id="vaButtonMode" name="buttonMode">
      <option value="default">Funcionamento padrão (vídeo ou link da categoria)</option>
      <option value="link">Abrir link direto / Entrar no portal</option>
    </select>
    <label for="vaButtonLabel">Texto do botão (opcional)</label>
    <input id="vaButtonLabel" name="buttonLabel" maxlength="60" placeholder="Ex.: Entrar no portal">
    <div id="vaButtonLink" hidden>
      <label for="vaButtonUrl">Link de destino (HTTPS)</label>
      <input id="vaButtonUrl" name="buttonUrl" type="url" maxlength="3000" placeholder="https://...">
    </div>
    <p class="hint">No modo de link direto, o botão abre uma nova aba. Para cursos, a lista de aulas fica oculta; as aulas já cadastradas são preservadas.</p>`;
  form.insertBefore(section, get('linkFields'));
  const fields = form.elements;
  const oldTypeChange = typeChange;
  typeChange = function() {
    oldTypeChange();
    const isDirect = fields.buttonMode.value === 'link';
    get('vaButtonLink').hidden = !isDirect;
    fields.buttonUrl.disabled = !isDirect;
    fields.buttonUrl.required = isDirect;
    if (isDirect) {
      for (const id of ['lessonFields', 'linkFields']) {
        const el = get(id);
        el.hidden = true;
        el.querySelectorAll('input').forEach(input => input.disabled = true);
      }
    }
  };
  fields.type.onchange = typeChange;
  fields.buttonMode.onchange = typeChange;
  const oldEdit = edit;
  edit = function(c) {
    oldEdit(c);
    fields.buttonMode.value = c?.buttonMode === 'link' ? 'link' : 'default';
    fields.buttonLabel.value = label(c);
    fields.buttonUrl.value = typeof c?.buttonUrl === 'string' ? c.buttonUrl : '';
    typeChange();
  };
  typeChange();
  let saving = false;
  const notice = document.createElement('p');
  notice.className = 'hint';
  notice.setAttribute('role', 'status');
  form.append(notice);
  const report = s => { msg(s); notice.textContent = s; };
  form.onsubmit = async e => {
    e.preventDefault();
    if (saving || (typeof busy !== 'undefined' && busy)) return;
    const f = form.elements;
    const previous = items.find(x => x.id === editing);
    const c = {
      ...previous, id: editing || crypto.randomUUID(), title: f.title.value.trim(),
      type: f.type.value, description: f.description.value.trim(),
      cover: f.cover.value.trim() || 'assets/hero.svg', isNew: f.isNew.checked,
      buttonMode: f.buttonMode.value === 'link' ? 'link' : 'default',
      buttonLabel: f.buttonLabel.value.trim(), buttonUrl: ''
    };
    if (!c.title) return report('Informe o título.');
    if (c.cover.startsWith('assets/') && !/^assets\/[\w./-]+$/.test(c.cover)) {
      try { const u = new URL(c.cover, location.href); if (u.origin === location.origin && u.pathname.startsWith('/assets/') && u.protocol === 'https:') c.cover = u.href; } catch {}
    }
    if (!safeLink(c.cover) && !/^assets\/[\w./-]+$/.test(c.cover)) return report('Use uma capa HTTPS ou um caminho assets/.');
    if (c.buttonMode === 'link') {
      c.buttonUrl = safeLink(f.buttonUrl.value.trim());
      if (!c.buttonUrl) return report('Informe um link de destino HTTPS válido.');
    }
    if (c.type === 'course') {
      c.lessons = c.buttonMode === 'link' ? (Array.isArray(previous?.lessons) ? previous.lessons : []) :
        [...get('lessons').children].map(d => ({id:d.dataset.id,title:d.querySelector('.lt').value.trim(),duration:d.querySelector('.ld').value.trim(),url:d.querySelector('.lu').value.trim()}));
      if (c.lessons.some(l => !l.title || (l.url && !safeLink(l.url)))) return report('Verifique os títulos e links HTTPS das aulas.');
    } else {
      c.url = c.buttonMode === 'link' ? c.buttonUrl : f.url.value.trim();
      if (c.url && !safeLink(c.url)) return report('Use um link HTTPS.');
    }
    const next = items.slice();
    const i = next.findIndex(x => x.id === c.id);
    if (i < 0) next.push(c); else next[i] = c;
    saving = true;
    const editor = get('editor');
    if (typeof lock === 'function') lock(true); else editor.inert = true;
    report('Salvando conteúdo…');
    try {
      if (online) {
        if (!authorized) throw Error('Sessão administrativa indisponível. Entre novamente.');
        await api('admin/catalog', {items:next});
      }
      items = next;
      list();
      edit(c);
      report(online ? 'Conteúdo salvo no banco e publicado com sucesso.' : 'Alteração local. Exporte o catálogo para publicar.');
    } catch (err) { report('Não foi salvo: ' + err.message); }
    finally { saving = false; if (typeof lock === 'function') lock(false); else editor.inert = false; }
  };
})();




