// KaraoTIC · controle de celular: entra na festa, escolhe música, reage durante a vez dos outros.
(function () {
  const app = document.getElementById('app');
  // catálogo em catalogo.js: [título, artista, códigoDoVídeo, 1 = internacional]
  const semAcento = t => String(t).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const CATALOGO = (window.CATALOGO || []).map(([titulo, artista, video, intl], i) => ({ titulo, artista, video, intl: !!intl, i, chave: semAcento(titulo + ' ' + artista) }));
  // sem busca, a lista mostra sugestões numa ordem embaralhada uma vez por visita
  const SUGESTOES = CATALOGO.map(m => [Math.random(), m]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
  const LIMITE = 50;
  const REACOES = [
    ['🙉', 'Ai, meus ouvidos'], ['😂', 'Muito bom (de rir)'], ['🙂', 'Gostei'], ['👏', 'Aplausos'], ['❤️', 'Amei'],
  ];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const params = new URLSearchParams(location.search);
  let sala = (params.get('sala') || localStorage.getItem('kq-sala') || '').toUpperCase();
  let apelido = localStorage.getItem('kq-apelido') || '';
  let st = { pessoas: [], fila: [], atual: null, fase: 'espera', nota: null };
  let aba = 'cantar', busca = '', filtro = 'todas', aviso = '';

  const cab = () => `<header class="cel-cab"><div class="logo"><span class="logo-nome">KaraoTIC</span><span class="logo-balao">Bora cantar!</span></div>
    <span class="cel-festa">${sala ? 'Festa ' + esc(sala) : ''}</span></header>`;

  // ---------- conexão com a TV: direta (PeerJS) e, se não abrir, pela ponte (ponte.js) ----------
  const PREFIXO = 'karaotic-';
  let peer = null, conn = null, seq = 0, religando = false;
  const pendentes = new Map();
  function soltar() {
    const c = conn, p = peer;
    conn = null; peer = null;
    if (c) c.close();
    if (p) p.destroy();
  }
  function ligar(codigo) {
    return new Promise((ok, falha) => {
      soltar();
      let feito = false, ponte = null, sinalizou = false, semSala = false, espera = null;
      const abriu = c => { feito = true; clearTimeout(espera); conn = c; ok(); };
      function usarPonte() {
        if (feito || ponte) return;
        clearTimeout(espera);
        ponte = Ponte.celular(codigo, receber, c => { if (conn === c) caiu(); });
        ponte.promessa.then(c => {
          if (feito) return c.close();
          if (peer) { const p = peer; peer = null; p.destroy(); }
          abriu(c);
        }, e => {
          if (feito) return;
          feito = true; soltar();
          // se a sinalização achou a TV, o código está certo: o problema é de conexão
          falha({ codigo: semSala ? 'sala-nao-existe' : sinalizou ? 'sem-conexao' : e.codigo });
        });
      }
      if (typeof Peer !== 'function') return usarPonte();
      espera = setTimeout(usarPonte, 4000);       // a ligação direta tem esse prazo antes da ponte
      const p = new Peer();
      peer = p;
      p.on('open', () => {
        sinalizou = true;
        const c = p.connect(PREFIXO + codigo, { reliable: true });
        c.on('open', () => {
          if (feito) return c.close();
          if (ponte) ponte.cancelar();
          abriu(c);
        });
        c.on('data', m => { if (conn === c) receber(m); });
        c.on('close', () => { if (conn === c) caiu(); });
      });
      p.on('error', e => {
        if (peer !== p) return;
        if (e.type === 'peer-unavailable') semSala = true;
        if (!feito) usarPonte();
        else if (conn && (e.type === 'peer-unavailable' || e.type === 'network')) caiu();
      });
    });
  }
  function receber(m) {
    if (!m || typeof m !== 'object') return;
    if (m.tipo === 'estado') { st = m; desenhar(); }
    else if (m.tipo === 'resposta' && pendentes.has(m.id)) {
      const { ok, falha } = pendentes.get(m.id); pendentes.delete(m.id);
      m.ok ? ok(m) : falha({ codigo: m.erro || 'falha' });
    }
  }
  function pedir(tipo, dados) {
    return new Promise((ok, falha) => {
      if (!conn || !conn.open) return falha({ codigo: 'sem-conexao' });
      const id = ++seq;
      pendentes.set(id, { ok, falha });
      conn.send({ tipo, id, ...dados });
      setTimeout(() => { if (pendentes.has(id)) { pendentes.delete(id); falha({ codigo: 'sem-conexao' }); } }, 8000);
    });
  }
  // conexão caiu (TV recarregou, Wi-Fi oscilou...): tenta voltar sozinho
  function caiu() {
    conn = null;
    if (religando) return;
    religando = true;
    aviso = 'Conexão com a TV caiu. Reconectando…'; desenhar(true);
    const tentar = n => ligar(sala).then(() => pedir('entrar', { apelido }))
      .then(() => { religando = false; aviso = ''; desenhar(true); })
      .catch(e => {
        if (e.codigo === 'sala-nao-existe' && n >= 3) { religando = false; aviso = ''; telaEntrar('A festa acabou ou a TV foi recarregada. Use o novo código da TV.'); return; }
        setTimeout(() => tentar(n + 1), 3000);
      });
    tentar(0);
  }
  const MSG = { 'sala-nao-existe': 'Não achei essa festa. Confere o código na TV.', 'apelido-curto': 'Apelido com pelo menos 2 letras.', 'ja-na-fila': 'Essa música já está na fila.', falha: 'Algo deu errado. Tenta de novo.', 'sem-conexao': 'Não consegui falar com a TV. Confira a internet do celular e se a festa está aberta na TV.' };

  // ---------- entrada ----------
  function telaEntrar(erro = '') {
    app.innerHTML = `${cab()}
      <h1>Bora <em>cantar</em>?</h1>
      <p>Digite o código que aparece na TV e escolha um apelido.</p>
      <form id="f" class="campo" style="gap:14px" autocomplete="off">
        <div class="campo"><label for="c">Código da festa</label><input id="c" class="codigo-in" maxlength="4" value="${esc(sala)}" inputmode="text" autocapitalize="characters"></div>
        <div class="campo"><label for="a">Seu apelido</label><input id="a" maxlength="14" value="${esc(apelido)}"></div>
        <p class="erro" role="alert">${esc(erro)}</p>
        <button class="botao" type="submit">Entrar na festa</button>
      </form>`;
    const f = document.getElementById('f');
    (sala ? document.getElementById('a') : document.getElementById('c')).focus();
    f.addEventListener('submit', async e => {
      e.preventDefault();
      sala = document.getElementById('c').value.trim().toUpperCase();
      apelido = document.getElementById('a').value.trim();
      const botao = f.querySelector('button');
      botao.disabled = true; botao.textContent = 'Conectando…';
      try {
        await ligar(sala);
        await pedir('entrar', { apelido });
        localStorage.setItem('kq-sala', sala); localStorage.setItem('kq-apelido', apelido);
        telaFesta();
      } catch (er) { telaEntrar(MSG[er.codigo] || MSG.falha); }
    });
  }

  // ---------- tempo real ----------

  // ---------- tela da festa ----------
  const cantandoAgora = () => st.atual !== null && st.fila[st.atual] && st.fase !== 'espera' ? st.fila[st.atual] : null;
  function telaFesta() { desenhar(true); }
  function desenhar(forcar) {
    if (!sala || !apelido) return;
    // não recria a tela enquanto a pessoa digita na busca
    if (!forcar && document.activeElement && document.activeElement.id === 'busca') { atualizarListas(); return; }
    const agora = cantandoAgora();
    const euCanto = agora && agora.apelido === apelido;
    const faseTxt = { vez: 'vai começar', palco: 'preparando', cantando: 'cantando', nota: 'nota' }[st.fase];
    app.innerHTML = `${cab()}
      ${agora ? `<div class="agora"><small>${euCanto ? 'É a sua vez!' : 'No palco agora'}${faseTxt ? ' · ' + faseTxt : ''}</small><br><b>${esc(agora.apelido)}</b> · ${esc(agora.titulo)}${st.fase === 'nota' && st.nota !== null ? ` <b style="color:var(--lima)">· nota ${Math.round(st.nota * 10)}</b>` : ''}</div>` : ''}
      <nav class="abas" role="tablist">
        ${[['cantar', 'Cantar'], ['fila', 'Fila'], ['reagir', 'Reagir']].map(([k, n]) => `<button class="aba" role="tab" data-aba="${k}" aria-selected="${aba === k}">${n}</button>`).join('')}
      </nav>
      <section id="conteudo"></section>
      ${aviso ? `<div class="aviso" role="status">${esc(aviso)}</div>` : ''}`;
    app.querySelectorAll('.aba').forEach(b => b.addEventListener('click', () => { aba = b.dataset.aba; desenhar(true); }));
    renderAba();
  }
  function atualizarListas() { if (aba === 'cantar') renderLista(); else if (aba === 'fila') renderAba(); }

  function renderAba() {
    const c = document.getElementById('conteudo');
    if (aba === 'cantar') {
      c.innerHTML = `<div class="busca"><input id="busca" type="search" placeholder="Buscar música ou artista" value="${esc(busca)}"></div>
        <div class="filtros" role="group" aria-label="Filtrar músicas">${[['todas', 'Todas'], ['br', 'Brasileiras'], ['intl', 'Internacionais']].map(([k, n]) => `<button class="filtro" data-f="${k}" aria-pressed="${filtro === k}">${n}</button>`).join('')}</div>
        <p class="lista-info" id="lista-info" aria-live="polite"></p><ul class="lista" id="lista"></ul>`;
      const bi = document.getElementById('busca');
      bi.addEventListener('input', () => { busca = bi.value; renderLista(); });
      c.querySelectorAll('.filtro').forEach(b => b.addEventListener('click', () => {
        filtro = b.dataset.f;
        c.querySelectorAll('.filtro').forEach(x => x.setAttribute('aria-pressed', x === b));
        renderLista();
      }));
      renderLista();
    } else if (aba === 'fila') {
      const prox = st.fila.map((m, i) => ({ ...m, i })).filter(m => st.atual === null || m.i >= (st.fase === 'nota' ? st.atual + 1 : st.atual));
      c.innerHTML = prox.length
        ? `<ul class="lista">${prox.map((m, n) => `<li class="musica"><span class="pos">${n + 1}</span><span class="musica-texto"><b>${esc(m.apelido)}${m.apelido === apelido ? ' (você)' : ''}</b><small>${esc(m.titulo)} · ${esc(m.artista)}</small></span></li>`).join('')}</ul>`
        : `<p class="vazio">Fila vazia. Escolhe uma música na aba <b>Cantar</b> 🎤</p>`;
    } else {
      const agora = cantandoAgora();
      const ativo = agora && st.fase === 'cantando' && agora.apelido !== apelido;
      c.innerHTML = `<p style="margin-bottom:10px">${ativo ? `Reaja à música de <b>${esc(agora.apelido)}</b>! A nota vem de vocês.` : agora && agora.apelido === apelido && st.fase === 'cantando' ? 'Você está cantando — a plateia reage!' : 'As reações valem enquanto alguém está cantando.'}</p>
        <div class="reacao-cartoes">${REACOES.map(([e, n]) => `<button class="reacao-cartao" data-e="${e}" ${ativo ? '' : 'disabled'}><span class="reacao-emoji">${e}</span><small>${n}</small></button>`).join('')}</div>`;
      c.querySelectorAll('.reacao-cartao').forEach(b => b.addEventListener('click', () => {
        if (conn && conn.open) conn.send({ tipo: 'reacao', emoji: b.dataset.e });
        if (navigator.vibrate) navigator.vibrate(20);
      }));
    }
  }
  function renderLista() {
    const l = document.getElementById('lista');
    if (!l) return;
    const palavras = semAcento(busca).split(/\s+/).filter(Boolean);
    const itens = (palavras.length ? CATALOGO : SUGESTOES)
      .filter(m => (filtro === 'todas' || m.intl === (filtro === 'intl')) && palavras.every(p => m.chave.includes(p)));
    const naFila = m => st.fila.some((f, i) => f.apelido === apelido && f.titulo === m.titulo && f.artista === m.artista && (st.atual === null || i >= st.atual));
    const info = document.getElementById('lista-info');
    const num = n => n.toLocaleString('pt-BR');
    if (info) info.textContent = !itens.length ? '' : !palavras.length ? `Sugestões entre ${num(itens.length)} músicas. Busque pelo nome ou artista.`
      : itens.length > LIMITE ? `${num(itens.length)} músicas encontradas. Mostrando as ${LIMITE} primeiras.` : `${num(itens.length)} ${itens.length === 1 ? 'música encontrada' : 'músicas encontradas'}.`;
    l.innerHTML = itens.length ? itens.slice(0, LIMITE).map(m => `<li class="musica"><span class="musica-texto"><b>${esc(m.titulo)}</b><small>${esc(m.artista)}</small></span>
      <button class="quero" data-i="${m.i}" ${naFila(m) ? 'disabled' : ''}>${naFila(m) ? 'Na fila' : 'Quero!'}</button></li>`).join('')
      : `<li class="vazio">Nada encontrado${busca.trim() ? ` para “${esc(busca.trim())}”` : ''}.</li>`;
    l.querySelectorAll('.quero').forEach(b => b.addEventListener('click', async () => {
      const m = CATALOGO[+b.dataset.i];
      try { await pedir('fila', { apelido, titulo: m.titulo, artista: m.artista, video: m.video }); aviso = `“${m.titulo}” entrou na fila!`; }
      catch (er) { aviso = MSG[er.codigo] || MSG.falha; }
      setTimeout(() => { aviso = ''; if (!document.activeElement || document.activeElement.id !== 'busca') desenhar(true); }, 2500);
      desenhar(true);
    }));
  }

  // ---------- início ----------
  if (sala && apelido) {
    app.innerHTML = `${cab()}<p>Conectando na TV…</p>`;
    ligar(sala).then(() => pedir('entrar', { apelido })).then(() => telaFesta())
      .catch(e => { if (!params.get('sala')) { localStorage.removeItem('kq-sala'); sala = ''; } telaEntrar(MSG[e.codigo] || ''); });
  } else telaEntrar();
})();
