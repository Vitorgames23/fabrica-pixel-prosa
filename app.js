/* Fábrica Pixel Prosa v2 — aplicativo estático, sem APIs, sem credenciais. */
(() => {
  'use strict';
  const KEY = 'fabrica-pixel-prosa:v2:projects';
  const CHANNELS = {
    pixel: { name: 'Pixel Prosa', short: 'PP', time: '15:00', target: [330, 390], wpm: 128, type: 'Teorias, trailers e novidades de jogos' },
    games: { name: 'Vitor Games', short: 'VG', time: '17:00', target: [240, 300], wpm: 135, type: 'Reviews de anime sem grandes spoilers' },
    max: { name: 'Vitormax tv', short: 'VM', time: 'A definir', target: null, wpm: 135, type: 'Conteúdo personalizado' }
  };
  const STATUSES = { idea: 'Ideia', script: 'Roteiro', review: 'Revisão', ready: 'Pronto', published: 'Publicado' };
  const FORMATS = { teoria: 'Teoria / detalhes', noticia: 'Novidades / notícia', guia: 'Guia / dicas', review: 'Review sem spoilers', livre: 'Livre' };
  const $ = id => document.getElementById(id);
  const panels = [...document.querySelectorAll('[data-panel]')];
  const navButtons = [...document.querySelectorAll('[data-view]')];
  let projects = [];
  let currentId = null;
  let savedSignature = '';
  let toastTimer = 0;
  let storageAvailable = true;

  function todayISO() {
    const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
    const get = type => p.find(part => part.type === type).value;
    return get('year') + '-' + get('month') + '-' + get('day');
  }
  function safeText(value, length = 80000) { return typeof value === 'string' ? value.slice(0, length) : ''; }
  function safeOption(value, valid, fallback) { return Object.prototype.hasOwnProperty.call(valid, value) ? value : fallback; }
  function validDate(value) { return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(value + 'T12:00:00').getTime()); }
  function countWords(value) { return (value.trim().match(/\S+/g) || []).length; }
  function escapeHTML(value) { return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]); }
  function fileSlug(value) { return (value || 'roteiro').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'roteiro'; }
  function formatDate(value) { if (!validDate(value)) return 'Sem data'; return new Date(value + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }); }
  function generateId() { return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'p-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10); }
  function toast(message) { const el = $('toast'); el.textContent = message; el.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 3600); }
  function normalizeProject(p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
    const topic = safeText(p.topic, 180).trim();
    if (!topic) return null;
    return {
      id: typeof p.id === 'string' && /^[\w-]{3,90}$/.test(p.id) ? p.id : generateId(),
      channel: safeOption(p.channel, CHANNELS, 'pixel'),
      format: safeOption(p.format, FORMATS, 'livre'),
      status: safeOption(p.status, STATUSES, 'idea'),
      date: validDate(p.date) ? p.date : todayISO(), topic,
      title: safeText(p.title, 180), description: safeText(p.description, 10000),
      notes: safeText(p.notes, 15000), script: safeText(p.script, 80000),
      createdAt: typeof p.createdAt === 'string' && !Number.isNaN(Date.parse(p.createdAt)) ? p.createdAt : new Date().toISOString(),
      updatedAt: typeof p.updatedAt === 'string' && !Number.isNaN(Date.parse(p.updatedAt)) ? p.updatedAt : new Date().toISOString()
    };
  }
  function loadProjects() {
    try {
      const data = JSON.parse(localStorage.getItem(KEY) || '[]');
      projects = Array.isArray(data) ? data.slice(0, 1000).map(normalizeProject).filter(Boolean) : [];
    } catch (err) {
      storageAvailable = false;
      projects = [];
      toast('Não foi possível ler o armazenamento local.');
    }
  }
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(projects)); storageAvailable = true; return true; }
    catch (err) { storageAvailable = false; toast('Não foi possível salvar neste navegador. Exporte um JSON.'); return false; }
  }
  function formData() {
    return {
      channel: $('channel').value, format: $('format').value, status: $('status').value,
      date: $('planned-date').value, topic: $('topic').value.trim(), title: $('title').value.trim(),
      description: $('description').value, notes: $('notes').value, script: $('script').value
    };
  }
  function signature() { return JSON.stringify(formData()); }
  function isDirty() { return signature() !== savedSignature; }
  function confirmDiscard() { return !isDirty() || window.confirm('Há alterações não salvas no estúdio. Deseja descartá-las?'); }
  function showView(view, force = false) {
    if (!panels.some(p => p.dataset.panel === view)) return;
    if (!force && !confirmDiscard()) return;
    panels.forEach(panel => { panel.hidden = panel.dataset.panel !== view; });
    navButtons.forEach(button => {
      const selected = button.dataset.view === view;
      button.classList.toggle('active', selected);
      if (selected) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
    });
    $('page-title').textContent = ({ dashboard: 'Visão geral', studio: 'Estúdio de roteiros', library: 'Biblioteca', schedule: 'Agenda', settings: 'Backup e dados' })[view];
    if (view === 'library') renderLibrary();
    if (view === 'schedule') renderSchedule();
    if (view === 'dashboard') renderDashboard();
    if (view === 'settings') renderSettings();
    if (window.innerWidth <= 740) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function renderMetrics() {
    const channel = CHANNELS[$('channel').value];
    const words = countWords($('script').value);
    const seconds = Math.round(words * 60 / channel.wpm);
    $('word-counter').textContent = words + (words === 1 ? ' palavra' : ' palavras');
    $('duration-counter').textContent = 'Narração estimada: ' + Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    $('target-counter').textContent = channel.target ? 'Meta do canal: ' + channel.target[0] + '–' + channel.target[1] + ' palavras' : 'Meta do canal: personalizável';
    const hint = $('word-hint');
    hint.className = words > 0 ? 'metric-' + (channel.target && words >= channel.target[0] && words <= channel.target[1] ? 'good' : 'warn') : '';
    hint.textContent = !words ? 'Preencha o roteiro para medir.' : !channel.target ? 'Duração aproximada; ajuste ao estilo do vídeo.' : words < channel.target[0] ? 'Faltam ' + (channel.target[0] - words) + ' palavras para a meta.' : words > channel.target[1] ? 'Excede a meta em ' + (words - channel.target[1]) + ' palavras.' : 'Dentro da meta editorial.';
    $('save-indicator').textContent = isDirty() ? 'Alterações não salvas' : currentId ? 'Projeto salvo' : 'Novo projeto';
  }
  function clearForm(ask = true) {
    if (ask && !confirmDiscard()) return false;
    $('draft-form').reset();
    $('planned-date').value = todayISO();
    $('script').value = '';
    currentId = null;
    savedSignature = signature();
    renderMetrics();
    return true;
  }
  function saveForm(event) {
    if (event) event.preventDefault();
    const data = normalizeProject(Object.assign({}, formData(), { id: currentId || generateId() }));
    if (!data) { toast('Preencha o assunto antes de salvar.'); $('topic').focus(); return; }
    const previous = projects.find(p => p.id === currentId);
    data.createdAt = previous ? previous.createdAt : new Date().toISOString();
    data.updatedAt = new Date().toISOString();
    const next = projects.filter(p => p.id !== data.id).concat(data);
    const before = projects;
    projects = next;
    if (!persist()) { projects = before; return; }
    currentId = data.id;
    savedSignature = signature();
    renderEverything();
    toast('Projeto salvo neste navegador.');
  }
  function editProject(id) {
    if (!confirmDiscard()) return;
    const p = projects.find(item => item.id === id);
    if (!p) return;
    currentId = p.id;
    const values = { channel: p.channel, format: p.format, status: p.status, 'planned-date': p.date, topic: p.topic, title: p.title, description: p.description, notes: p.notes, script: p.script };
    for (const [key, value] of Object.entries(values)) $(key).value = value;
    savedSignature = signature();
    renderMetrics(); showView('studio', true);
    $('topic').focus();
  }
  function removeProject(id) {
    const p = projects.find(item => item.id === id);
    if (!p || !window.confirm('Excluir o projeto “' + p.topic + '” deste navegador?')) return;
    const previous = projects;
    projects = projects.filter(item => item.id !== id);
    if (!persist()) { projects = previous; return; }
    if (id === currentId) clearForm(false);
    renderEverything(); toast('Projeto excluído.');
  }
  function setStatus(id, status) {
    const p = projects.find(item => item.id === id);
    if (!p || !Object.prototype.hasOwnProperty.call(STATUSES, status)) return;
    const oldStatus = p.status;
    p.status = status;
    p.updatedAt = new Date().toISOString();
    if (!persist()) { p.status = oldStatus; return; }
    if (currentId === id && !isDirty()) { $('status').value = status; savedSignature = signature(); }
    renderEverything(); toast('Status atualizado manualmente.');
  }
  function renderDashboard() {
    $('stat-total').textContent = projects.length;
    $('stat-ready').textContent = projects.filter(p => p.status === 'ready').length;
    $('stat-published').textContent = projects.filter(p => p.status === 'published').length;
    $('stat-pending').textContent = projects.filter(p => !['ready', 'published'].includes(p.status)).length;
    $('nav-count').textContent = projects.length;
    $('channel-overview').innerHTML = Object.entries(CHANNELS).map(([key, ch]) => '<div class="channel-row"><div class="channel-title"><span class="channel-icon">' + ch.short + '</span><div><strong>' + escapeHTML(ch.name) + '</strong><small>' + projects.filter(p => p.channel === key).length + ' projetos · ' + escapeHTML(ch.type) + '</small></div></div><span class="time">' + ch.time + '</span></div>').join('');
    const latest = [...projects].sort((a,b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);
    $('recent-list').innerHTML = latest.length ? latest.map(p => '<div class="project-row"><div><strong>' + escapeHTML(p.title || p.topic) + '</strong><small>' + escapeHTML(CHANNELS[p.channel].name) + ' · ' + escapeHTML(STATUSES[p.status]) + ' · ' + formatDate(p.date) + '</small></div><button class="mini-button" data-action="edit" data-id="' + p.id + '">Abrir</button></div>').join('') : '<div class="empty">Nenhum projeto salvo. Crie seu primeiro roteiro no estúdio.</div>';
  }
  function renderLibrary() {
    const q = $('search-drafts').value.toLocaleLowerCase('pt-BR').trim();
    const channel = $('filter-channel').value, status = $('filter-status').value;
    const filtered = [...projects].filter(p => (channel === 'all' || channel === p.channel) && (status === 'all' || status === p.status) && (!q || [p.topic, p.title, p.description].join(' ').toLocaleLowerCase('pt-BR').includes(q))).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt));
    $('library-list').innerHTML = filtered.length ? filtered.map(p => '<article class="library-item"><div><h3>' + escapeHTML(p.title || p.topic) + '</h3><p><span class="badge">' + escapeHTML(CHANNELS[p.channel].name) + '</span><span class="badge">' + escapeHTML(STATUSES[p.status]) + '</span> ' + formatDate(p.date) + ' · ' + countWords(p.script) + ' palavras</p></div><div class="item-actions"><button class="mini-button" data-action="edit" data-id="' + p.id + '">Editar</button><button class="mini-button" data-action="download" data-id="' + p.id + '">TXT</button><button class="mini-button" data-action="advance" data-id="' + p.id + '">' + (p.status === 'published' ? 'Revisar' : 'Avançar') + '</button><button class="mini-button delete" data-action="delete" data-id="' + p.id + '">Excluir</button></div></article>').join('') : '<div class="empty">Nenhum projeto corresponde aos filtros.</div>';
  }
  function renderSchedule() {
    $('schedule-channels').innerHTML = Object.values(CHANNELS).map(ch => '<article class="schedule-card"><h3>' + escapeHTML(ch.name) + '</h3><strong>' + escapeHTML(ch.time) + '</strong><p>Horário de Brasília · ' + escapeHTML(ch.type) + '</p></article>').join('');
    const future = [...projects].filter(p => p.status !== 'published').sort((a, b) => a.date.localeCompare(b.date)).slice(0, 25);
    $('schedule-projects').innerHTML = future.length ? future.map(p => '<div class="project-row"><div><strong>' + escapeHTML(p.title || p.topic) + '</strong><small>' + escapeHTML(CHANNELS[p.channel].name) + ' · ' + formatDate(p.date) + ' · ' + escapeHTML(STATUSES[p.status]) + (p.date < todayISO() ? ' · Data passou' : '') + '</small></div><button class="mini-button" data-action="edit" data-id="' + p.id + '">Abrir</button></div>').join('') : '<div class="empty">Sem projetos pendentes na agenda.</div>';
  }
  function renderSettings() {
    const size = new Blob([JSON.stringify(projects)]).size;
    $('storage-info').textContent = projects.length + ' projeto(s) · Aproximadamente ' + (size / 1024).toFixed(1) + ' KB · ' + (storageAvailable ? 'armazenamento local disponível' : 'armazenamento local indisponível');
  }
  function renderEverything() { renderDashboard(); renderLibrary(); renderSchedule(); renderSettings(); renderMetrics(); }

  function makeTemplate() {
    const t = $('topic').value.trim();
    if (!t) { toast('Informe o assunto antes de criar a estrutura.'); $('topic').focus(); return; }
    if ($('script').value.trim() && !window.confirm('Substituir o texto atual por uma estrutura inicial?')) return;
    const c = CHANNELS[$('channel').value];
    const f = $('format').value;
    const cleanTopic = t.replace(/[\r\n]+/g, ' ');
    const intro = f === 'review' || $('channel').value === 'games' ?
      'Fala, galera! Hoje eu vou comentar ' + cleanTopic + ', sem entregar grandes spoilers. Bora ver se vale seu tempo?' :
      'Fala, galera! Hoje vamos falar de ' + cleanTopic + '. Separei os detalhes mais interessantes para analisar com vocês!';
    let sections;
    if (f === 'review' || $('channel').value === 'games') {
      sections = [
        'O QUE É — Explique rapidamente a premissa, sem spoilers importantes. [Complete com informações verificadas.]',
        'PONTOS POSITIVOS — Conte o que funciona: animação, personagens, direção ou ritmo. [Acrescente exemplos próprios.]',
        'PONTOS A MELHORAR — Dê uma crítica específica e justa, sem revelar acontecimentos-chave.',
        'NOTA E INDICAÇÃO — Minha nota é [0–10]. Recomendo para quem gosta de [perfil do público].'
      ];
    } else if (f === 'teoria') {
      sections = [
        'FATO CONFIRMADO — [Descreva o trecho do trailer ou anúncio e cite uma fonte oficial.]',
        'DETALHE OBSERVADO — [Mostre o que realmente aparece ou é dito, sem exagerar.]',
        'TEORIA — [Explique a hipótese claramente como especulação e por que faz sentido.]',
        'OUTRA POSSIBILIDADE — [Mostre uma interpretação alternativa e o que ainda falta confirmar.]'
      ];
    } else if (f === 'noticia') {
      sections = [
        'O QUE ACONTECEU — [Data e anúncio oficial. Não especule.]',
        'POR QUE IMPORTA — [Explique o impacto para quem joga ou acompanha o tema.]',
        'O QUE AINDA NÃO SABEMOS — [Separe rumores de confirmação.]',
        'PRÓXIMOS PASSOS — [Onde acompanhar atualizações oficiais.]'
      ];
    } else {
      sections = [
        'CONTEXTO — [Explique o assunto e por que ele interessa.]',
        'PONTO 1 — [Dica, informação ou observação verificada.]',
        'PONTO 2 — [Exemplo prático, comparação ou demonstração.]',
        'CONCLUSÃO — [Resuma o que o público deve levar do vídeo.]'
      ];
    }
    $('script').value = intro + '\n\n' + sections.join('\n\n') + '\n\nE aí, o que você achou? Deixa sua opinião nos comentários, se inscreve no canal e até o próximo vídeo!';
    if (!$('title').value.trim()) $('title').value = cleanTopic;
    $('status').value = 'script';
    renderMetrics(); toast('Estrutura criada. Complete os campos com fatos verificados.');
    if (c.target) $('script').focus();
  }
  function makePrompt() {
    const d = formData();
    const c = CHANNELS[d.channel];
    return [
      'Você é roteirista da Fábrica do Vitor. Escreva em português do Brasil, com linguagem natural, dinâmica e acessível, no estilo de um apresentador gamer.',
      'CANAL: ' + c.name, 'TEMA: ' + (d.topic || '[definir tema]'),
      'FORMATO: ' + FORMATS[d.format], 'DATA PREVISTA: ' + d.date,
      'META DE NARRAÇÃO: ' + (c.target ? c.target[0] + ' a ' + c.target[1] + ' palavras' : 'adaptar ao tema'),
      'DIRETRIZES: separar fatos confirmados de teorias; não inventar notícias, datas, fontes nem citações; identificar claramente qualquer informação que precisa de verificação; não alegar que houve pesquisa na internet sem fazê-la; em reviews evitar spoilers grandes.',
      'ENTREGAR: 3 opções de título, roteiro com contagem real de palavras, narração limpa, descrição, sugestões de cenas e texto curto de thumbnail.',
      'FONTES/OBSERVAÇÕES FORNECIDAS: ' + (d.notes || 'Nenhuma fonte informada; sinalize os pontos que exigem verificação.'),
      'TÍTULO SUGERIDO: ' + (d.title || '[criar]'),
      'RASCUNHO ATUAL: ' + (d.script || '[criar roteiro do zero]')
    ].join('\n\n');
  }
  async function copyText(text) {
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); toast('Prompt copiado. Cole na IA de sua preferência.'); return; } } catch (error) { /* Use fallback. */ }
    const temp = document.createElement('textarea'); temp.value = text; temp.style.position = 'fixed'; temp.style.left = '-10000px'; document.body.appendChild(temp); temp.select();
    const ok = document.execCommand('copy'); temp.remove();
    toast(ok ? 'Prompt copiado. Cole na IA de sua preferência.' : 'Seu navegador bloqueou a cópia. Use um navegador atualizado.');
  }
  function exportText(p) {
    return ['FÁBRICA PIXEL PROSA — PACOTE EDITORIAL', 'Canal: ' + CHANNELS[p.channel].name, 'Data planejada: ' + p.date,
      'Assunto: ' + p.topic, 'Título: ' + (p.title || '(não definido)'), 'Status: ' + STATUSES[p.status],
      '', 'DESCRIÇÃO', p.description || '(vazia)', '', 'FONTES / NOTAS', p.notes || '(vazias)',
      '', 'ROTEIRO / NARRAÇÃO', p.script || '(vazio)', '', 'Palavras na narração: ' + countWords(p.script),
      'Observação: exportado localmente; não confirma envio ao YouTube.'].join('\n');
  }
  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = name;
    document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  function exportCurrent(asJSON) {
    const p = normalizeProject(Object.assign({}, formData(), { id: currentId || generateId() }));
    if (!p) { toast('Preencha o assunto antes de exportar.'); $('topic').focus(); return; }
    const name = p.date + '-' + fileSlug(p.title || p.topic);
    if (asJSON) downloadFile(name + '.json', JSON.stringify({ app: 'fabrica-pixel-prosa', schemaVersion: 2, project: p }, null, 2), 'application/json;charset=utf-8');
    else downloadFile(name + '.txt', exportText(p), 'text/plain;charset=utf-8');
    toast('Arquivo preparado para download.');
  }
  function backupAll() {
    downloadFile('fabrica-pixel-prosa-backup-' + todayISO() + '.json', JSON.stringify({ app: 'fabrica-pixel-prosa', schemaVersion: 2, exportedAt: new Date().toISOString(), projects }, null, 2), 'application/json;charset=utf-8');
    toast('Backup exportado. Guarde o arquivo em lugar seguro.');
  }
  async function importAll(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    try {
      if (file.size > 5_000_000) throw new Error('Arquivo maior que 5 MB.');
      const parsed = JSON.parse(await file.text());
      if (parsed.app !== 'fabrica-pixel-prosa' || parsed.schemaVersion !== 2) throw new Error('Arquivo não reconhecido como backup v2.');
      const raw = Array.isArray(parsed.projects) ? parsed.projects : parsed.project ? [parsed.project] : null;
      if (!raw || raw.length > 1000) throw new Error('Lista de projetos inválida ou muito grande.');
      const valid = raw.map(normalizeProject).filter(Boolean);
      if (!valid.length) throw new Error('Nenhum projeto válido encontrado.');
      if (!window.confirm('Importar ' + valid.length + ' projeto(s)? Itens com o mesmo ID serão atualizados.')) return;
      const before = projects;
      const byId = new Map(projects.map(p => [p.id, p]));
      valid.forEach(p => byId.set(p.id, p));
      projects = [...byId.values()].slice(0, 1000);
      if (!persist()) { projects = before; return; }
      if (currentId && valid.some(p => p.id === currentId)) clearForm(false);
      renderEverything(); toast(valid.length + ' projeto(s) importado(s).');
    } catch (err) { toast('Falha na importação: ' + err.message); }
    finally { event.target.value = ''; }
  }
  function handleAction(event) {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const id = button.dataset.id;
    const p = projects.find(item => item.id === id);
    if (!p) return;
    if (button.dataset.action === 'edit') editProject(id);
    else if (button.dataset.action === 'delete') removeProject(id);
    else if (button.dataset.action === 'download') { downloadFile(p.date + '-' + fileSlug(p.title || p.topic) + '.txt', exportText(p), 'text/plain;charset=utf-8'); toast('TXT exportado.'); }
    else if (button.dataset.action === 'advance') { const order = ['idea', 'script', 'review', 'ready', 'published']; setStatus(id, order[(order.indexOf(p.status) + 1) % order.length]); }
  }
  function bind() {
    navButtons.forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
    document.querySelectorAll('[data-jump]').forEach(b => b.addEventListener('click', () => showView(b.dataset.jump)));
    $('quick-create').addEventListener('click', () => { if (clearForm()) showView('studio', true); });
    $('draft-form').addEventListener('submit', saveForm);
    $('new-project').addEventListener('click', () => { if (clearForm()) toast('Editor limpo.'); });
    $('generate-template').addEventListener('click', makeTemplate);
    $('copy-prompt').addEventListener('click', () => copyText(makePrompt()));
    $('export-txt').addEventListener('click', () => exportCurrent(false));
    $('export-package').addEventListener('click', () => exportCurrent(true));
    $('backup-all').addEventListener('click', backupAll);
    $('library-backup').addEventListener('click', backupAll);
    $('import-backup').addEventListener('change', importAll);
    $('delete-all').addEventListener('click', () => {
      if (!projects.length) { toast('Não há projetos para excluir.'); return; }
      if (!window.confirm('Apagar TODOS os ' + projects.length + ' projetos locais? Faça backup antes.')) return;
      const previous = projects; projects = [];
      if (!persist()) { projects = previous; return; }
      clearForm(false); renderEverything(); toast('Projetos locais excluídos.');
    });
    $('library-list').addEventListener('click', handleAction);
    $('recent-list').addEventListener('click', handleAction);
    $('schedule-projects').addEventListener('click', handleAction);
    ['search-drafts', 'filter-channel', 'filter-status'].forEach(id => $(id).addEventListener('input', renderLibrary));
    ['channel', 'format', 'planned-date', 'status', 'topic', 'title', 'description', 'notes', 'script'].forEach(id => $(id).addEventListener('input', renderMetrics));
    window.addEventListener('beforeunload', event => { if (isDirty() && $('topic').value.trim()) { event.preventDefault(); event.returnValue = ''; } });
  }
  function init() {
    loadProjects();
    $('today').textContent = new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: 'short' }).format(new Date());
    $('planned-date').value = todayISO();
    savedSignature = signature();
    bind(); renderEverything();
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./service-worker.js', { scope: './app.html' }).catch(() => {});
  }
  init();
})();
