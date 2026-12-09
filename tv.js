// KaraoTIC · TV. A TV guarda o estado da festa; celulares conectam direto nela (PeerJS) ou pela ponte (ponte.js).
// Fluxo observado: "porta" (OK) -> "Quem vai comandar a festa?" (QR + código).
(function () {
  const app = document.getElementById('app');
  const NS = 'http://www.w3.org/2000/svg';
  const CORES = ['#BAFC00', '#FFFFFF'];

  // --- palco 960x540 escalado para a janela ---
  const palco = document.createElement('div');
  palco.className = 'palco';
  app.appendChild(palco);
  function escalar() {
    const k = Math.min(innerWidth / 960, innerHeight / 540);
    const x = (innerWidth - 960 * k) / 2, y = (innerHeight - 540 * k) / 2;
    palco.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
  }
  escalar();
  addEventListener('resize', escalar);

  // --- enfeites: guirlanda de 22 lâmpadas + 15 flocos ---
  function guirlanda(lampadas, largura) {
    const n = largura / lampadas;
    let d = 'M0 4';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'enfeite-pisca');
    svg.setAttribute('viewBox', `0 0 ${largura} 24`);
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    svg.appendChild(path);
    for (let i = 0; i < lampadas; i++) {
      const x = i * n;
      d += ` Q${x + n / 2} 20 ${x + n} 4`;
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', x + n / 2);
      c.setAttribute('cy', 15);
      c.setAttribute('r', 5);
      c.setAttribute('fill', CORES[i % CORES.length]);
      svg.appendChild(c);
    }
    path.setAttribute('d', d);
    return svg;
  }
  function enfeite() {
    const el = document.createElement('div');
    el.className = 'enfeite enfeite-tv';
    el.setAttribute('aria-hidden', 'true');
    const neve = document.createElement('div');
    neve.className = 'enfeite-neve';
    for (let i = 0; i < 15; i++) {
      const f = document.createElement('i');
      const t = 3 + Math.round(Math.random() * 3);
      f.style.cssText = `left:${(Math.random() * 100).toFixed(1)}%;width:${t}px;height:${t}px;` +
        `animation-duration:${8 + Math.round(Math.random() * 7)}s;animation-delay:-${Math.round(Math.random() * 12)}s`;
      neve.appendChild(f);
    }
    el.append(neve, guirlanda(22, 960));
    return el;
  }

  // mascote: poses em mascote.js (window.mascote)

  const logo = `<div class="tv-logo"><div class="logo"><span class="logo-nome">KaraoTIC</span><span class="logo-balao">Bora cantar!</span></div></div>`;

  // --- ligação com os celulares (direta via PeerJS, com a ponte de reserva; a TV guarda o estado da festa) ---
  const PREFIXO = 'karaotic-';
  const FILA = [];            // fila viva: [{apelido,titulo,artista}] (só cresce)
  let pessoas = [], online = false, onEstado = null, salaAtual = '', proximo = 0;
  let linkCelular = new URL('celular.html', location.href).href;
  let reacoesAtual = null;    // contagem de emojis durante a música
  const PESO = { '🙉': 0.1, '😂': 0.6, '🙂': 0.55, '👏': 0.85, '❤️': 1 };
  let peer = null, ponte = null, semPonte = false, palcoEstado = { atual: null, fase: 'espera', nota: null };
  const conexoes = new Set();
  const limpa = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>&"]/g, '').trim().slice(0, n);
  const estadoAtual = () => ({ pessoas, fila: FILA, ...palcoEstado });
  function emitirEstado() {
    const m = { tipo: 'estado', ...estadoAtual() };
    conexoes.forEach(c => { if (c.open) c.send(m); });
  }
  const postPalco = (atual, fase, nota) => { palcoEstado = { atual, fase, nota: nota ?? null }; emitirEstado(); };
  function fecharSala() {
    if (peer) peer.destroy();
    if (ponte) ponte.fechar();
    peer = null; ponte = null; semPonte = false; conexoes.clear(); online = false; onEstado = null;
    FILA.length = 0; pessoas = []; proximo = 0; palcoEstado = { atual: null, fase: 'espera', nota: null };
  }
  function novoCodigo() {
    const letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    return Array.from({ length: 4 }, () => letras[Math.floor(Math.random() * letras.length)]).join('');
  }
  // abre os dois caminhos com o mesmo código: o direto e a ponte (para celulares que não alcançam a TV)
  async function abrirSala() {
    let codigo = null;
    try { codigo = await abrirDireta(); } catch { /* sem o caminho direto, tenta só a ponte */ }
    const daPonte = codigo || novoCodigo();
    ponte = Ponte.tv(daPonte, receber);
    if (codigo) {
      const minha = ponte;
      minha.pronta.catch(() => {   // sem a ponte, só entra quem consegue a ligação direta: avisa na tela
        if (ponte !== minha) return;
        semPonte = true;
        const el = document.getElementById('info'); if (el) el.textContent = infoTxt();
      });
      return codigo;
    }
    try { await ponte.pronta; } catch (e) { ponte.fechar(); ponte = null; throw e; }
    salaAtual = daPonte; online = true;
    return daPonte;
  }
  // registra a TV no servidor de sinalização com o id "karaotic-<código>"
  function abrirDireta() {
    return new Promise((ok, falha) => {
      if (typeof Peer !== 'function') return falha(new Error('sem PeerJS'));
      const tentar = n => {
        const codigo = novoCodigo();
        const p = new Peer(PREFIXO + codigo);
        const limite = setTimeout(() => { p.destroy(); falha(new Error('tempo esgotado')); }, 12000);
        p.on('open', () => {
          clearTimeout(limite);
          peer = p; salaAtual = codigo; online = true;
          p.on('connection', receber);
          p.on('disconnected', () => { if (peer === p) p.reconnect(); });   // mantém o código registrado
          ok(codigo);
        });
        p.on('error', e => {
          if (peer === p) return;                     // erros depois de aberta não derrubam a festa
          clearTimeout(limite); p.destroy();
          if (e.type === 'unavailable-id' && n < 5) tentar(n + 1); else falha(e);
        });
      };
      tentar(0);
    });
  }
  function receber(conn) {
    conexoes.add(conn);
    conn.on('open', () => conn.send({ tipo: 'estado', ...estadoAtual() }));
    conn.on('close', () => conexoes.delete(conn));
    conn.on('error', () => conexoes.delete(conn));
    conn.on('data', m => tratar(conn, m));
  }
  function tratar(conn, m) {
    if (!m || typeof m !== 'object') return;
    const responder = (ok, extra) => conn.send({ tipo: 'resposta', id: m.id, ok, ...extra });
    if (m.tipo === 'reacao') {
      if (!(m.emoji in PESO) || !reacoesAtual) return;
      reacoesAtual[m.emoji] = (reacoesAtual[m.emoji] || 0) + 1;
      voaEmoji(m.emoji);
      return;
    }
    if (m.tipo === 'entrar') {
      const apelido = limpa(m.apelido, 14);
      if (apelido.length < 2) return responder(false, { erro: 'apelido-curto' });
      if (!pessoas.includes(apelido)) pessoas.push(apelido);
      responder(true, { apelido });
    } else if (m.tipo === 'fila') {
      const apelido = limpa(m.apelido, 14), titulo = limpa(m.titulo, 90), artista = limpa(m.artista, 90);
      if (!apelido || !titulo) return responder(false, { erro: 'dados-invalidos' });
      const desde = palcoEstado.atual ?? proximo;
      if (FILA.some((f, i) => i >= desde && f.apelido === apelido && f.titulo === titulo && f.artista === artista)) return responder(false, { erro: 'ja-na-fila' });
      const video = typeof m.video === 'string' && /^[A-Za-z0-9_-]{11}$/.test(m.video) ? m.video : null;   // código do YouTube
      FILA.push({ apelido, titulo, artista, video });
      responder(true, { posicao: FILA.length - 1 });
    } else return;
    emitirEstado();
    if (onEstado) onEstado();
  }
  function voaEmoji(emoji) {
    const v = document.getElementById('video');
    if (!v) return;
    const el = document.createElement('span');
    el.className = 'voa'; el.textContent = emoji;
    el.style.left = (40 + Math.random() * 720) + 'px';
    v.appendChild(el); setTimeout(() => el.remove(), 1800);
  }
  function notaDasReacoes() {
    let n = 0, soma = 0;
    for (const [e, q] of Object.entries(reacoesAtual || {})) { n += q; soma += (PESO[e] ?? .5) * q; }
    return n === 0 ? null : Math.round((6 + 4 * soma / n) * 10) / 10;
  }

  // --- QR (biblioteca qrcode-generator, MIT, em qrcode.js) ---
  const urlEntrar = codigo => `${linkCelular}?sala=${encodeURIComponent(codigo)}`;
  function qr(url, lado, rotulo) {
    try {
      const q = qrcode(0, 'M');
      q.addData(url); q.make();
      return `<div class="qr" style="width:${lado}px;height:${lado}px"><img src="${q.createDataURL(8, 0)}" alt="${rotulo}: ${url}"></div>`;
    } catch { return `<div class="qr qr-vazio" style="width:${lado}px;height:${lado}px"></div>`; }
  }

  // --- telas ---
  function telaPorta() {
    return `<section class="tv-tela">${logo}
      <div class="tv-centro">${mascote('espera', 'tv-mascote')}
        <div class="tv-pilha">
          <h1 class="tv-grande">Microfone ligado.<br>Aperta o <em>OK</em>!</h1>
          <p class="tv-medio">Prometo não desafinar sozinho 🎶</p>
          <button class="tv-botao" id="ok" type="button">OK · Abrir o KaraoTIC</button>
        </div>
      </div>
      <p class="tv-rodape">Esta tela é o palco. Quem vai cantar entra pelo celular. <a href="celular.html">Abrir no celular</a></p>
    </section>`;
  }
  function infoTxt() {
    const p = pessoas.length, f = FILA.length - proximo;
    return online ? `${p} ${p === 1 ? 'pessoa' : 'pessoas'} na festa · ${f > 0 ? f + ' na fila' : 'esperando a primeira música'}${semPonte ? ' · ⚠ a rede desta TV bloqueia a ponte: celulares de outra rede podem não entrar' : ''}` : 'Modo sem celulares (sem conexão)';
  }
  function telaCodigo(codigo) {
    return `<section class="tv-tela">${logo}
      <div class="tv-centro">
        ${qr(urlEntrar(codigo), 300, "QR para entrar na festa")}
        <div class="tv-pilha">
          <h1 class="tv-grande">Escaneia e<br><em>entra</em><br>na festa!</h1>
          <p class="tv-medio">Aponte a câmera do celular</p>
          <p class="tv-pequeno">Ou abra <b>${linkCelular.replace(/^https?:\/\//, '')}</b> e digite o código</p>
          <p class="tv-pequeno" id="info">${infoTxt()}</p>
          <div class="tv-codigo">${codigo}</div>
        </div>
      </div>
      <button class="tv-canto" id="simular" type="button">OK · Simular festa</button>
    </section>`;
  }

  function telaVez(c, seg) {
    const pct = Math.min(100, seg / 15 * 100);
    return `<section class="tv-tela"><div class="tv-intervalo">
      <div class="tv-chamada">
        <div class="tv-vez-linha">
          <span class="foto foto-sem tv-foto" style="width:120px;height:120px;font-size:60px" aria-hidden="true">${c.apelido[0].toUpperCase()}</span>
          <h1 class="tv-vez com-foto">Agora é a vez de <span class="junto"><em>${c.apelido}</em>! 🎤</span></h1>
        </div>
        <p class="tv-musica">${c.titulo}<span>${c.artista}</span></p>
        <div class="tv-contagem"><span class="tv-contagem-num" id="num">${seg}</span><span class="tv-contagem-barra"><i id="barra" style="width:${pct}%"></i></span></div>
      </div>
      <div class="tv-entrada">
        <div class="tv-entrada-par">${qr(urlEntrar(c.sala), 250, "QR para entrar na festa")}${mascote('vez', 'tv-mascote-entrada')}</div>
        <span class="tv-entrada-rot">Quer cantar também? Escaneia aqui</span>
      </div>
    </div><button class="tv-canto" id="menu" type="button">OK · Menu</button></section>`;
  }

  const DEMO = [
    { apelido: 'Duda', titulo: 'Evidências', artista: 'Chitãozinho e Xororó', video: 'mGeOoNAK8pc' },
    { apelido: 'Beto', titulo: 'Boate Azul', artista: 'Bruno e Marrone', video: 'gcDkxXrWm9Y' },
    { apelido: 'Lia', titulo: 'Pé Na Areia', artista: 'Thiaguinho', video: '4NrILrI27h8' },
  ];
  let timer = null;
  function vez(sala, i) {
    clearInterval(timer); clearTimeout(timer);
    const c = { ...FILA[i], sala };
    postPalco(i, 'vez');
    let seg = 15;
    mostrar(telaVez(c, seg));
    const menu = document.getElementById('menu');
    menu.focus();
    menu.addEventListener('click', () => { clearInterval(timer); porta(); });
    timer = setInterval(() => {
      seg -= 1;
      if (seg < 0) { palcoMusica(sala, i); return; }   // sobe para o palco
      document.getElementById('num').textContent = seg;
      document.getElementById('barra').style.width = (seg / 15 * 100) + '%';
    }, 1000);
  }

  // botões do palco: "Próxima música" termina agora e vai para a nota; "Encerrar" é para quem desistiu (sem nota)
  const acoes = tocando => `<span class="tv-acoes">${tocando ? '<button class="tv-acao" id="proxima" type="button">⏭ Próxima música</button>' : ''}<button class="tv-acao" id="encerrar" type="button">⏹ Encerrar</button></span>`;
  function ligarAcoes(c, sala, i) {
    const p = document.getElementById('proxima'), e = document.getElementById('encerrar');
    if (p) p.addEventListener('click', () => pararMusica(c, sala, i, true));
    if (e) e.addEventListener('click', () => pararMusica(c, sala, i, false));
  }
  function pararMusica(c, sala, i, comNota) {
    clearInterval(timer); clearTimeout(timer);
    if (videoAtivo) { clearTimeout(videoAtivo.vigia); videoAtivo.frame.remove(); videoAtivo = null; }
    if (comNota) {
      const r = online ? resultado(c.apelido) : sorteio(c.apelido);
      reacoesAtual = null;
      fimDaNota(sala, i, r);
      return;
    }
    reacoesAtual = null;
    mostrar(`<section class="tv-tela tv-revela"><div class="tv-centro">${mascote('espera', 'tv-mascote')}<div class="tv-pilha">
        <div class="tv-nota-quem"><em>${c.apelido}</em> encerrou a vez</div>
        <p class="tv-nota-frase">Tudo bem, fica pra próxima! 🎤</p></div></div></section>`);
    postPalco(i, 'nota', null);
    proximo = i + 1;
    timer = setTimeout(() => (FILA[i + 1] ? vez(sala, i + 1) : podio(sala)), 4000);
  }

  // tela do palco: vídeo (832x468) + coluna lateral (128px) + faixa inferior (72px)
  function telaPalco(c, i, tocando) {
    const prox = [1, 2].map(k => FILA[i + k]).filter(Boolean).map(m => m.apelido);
    const faixa = tocando
      ? `<span class="tv-faixa-txt">🎤 <em>${c.apelido}</em> <span class="mut">· ${c.titulo}</span></span>${acoes(true)}`
      : `<button class="tv-botao tv-botao-faixa" id="comecar" type="button">OK · Começar a música</button><span class="tv-faixa-txt"><em>${c.apelido}</em> <span class="mut">· ${c.titulo}</span></span>${acoes(false)}`;
    return `<section class="tv-tela">
      <div class="tv-video" id="video" aria-label="Vídeo da música (simulado)">
        <div class="tv-video-cena"><div class="eq" aria-hidden="true">${'<i></i>'.repeat(9)}</div>
        <p class="tv-letra" id="letra">${tocando ? '♪' : 'Já vai começar…'}</p></div>
        <span class="tv-progresso"><i id="prog"></i></span>
      </div>
      <div class="tv-coluna">
        <div>${qr(urlEntrar(c.sala), 104, "QR para entrar na festa")}
        <div class="tv-coluna-convite">Vem cantar! 🎤</div></div>
        <div class="tv-proximos">
          <div class="tv-coluna-rot">Rodada 1</div>
          ${prox.length === 0 ? '<div class="tv-coluna-rot">Ninguém na fila</div>' : ''}${prox.map((n, d) => `<div><div class="tv-coluna-rot">${d === 0 ? 'Próximo' : 'Depois'}</div><div class="${d === 0 ? 'tv-prox' : 'tv-prox tv-prox-depois'}">${n}</div></div>`).join('')}
        </div>
      </div>
      <p class="tv-faixa">${faixa}</p>
    </section>`;
  }
  const LETRA = ['♪ Quando o sol bater na janela do teu quarto ♪', '♪ Lembra e vê que o caminho é um só ♪', '♪ Vem cantar comigo, não fica de fora ♪', '♪ Todo mundo junto agora! ♪'];
  function palcoMusica(sala, i) {
    clearInterval(timer);
    const c = { ...FILA[i], sala };
    postPalco(i, 'palco');
    mostrar(telaPalco(c, i, false));
    ligarAcoes(c, sala, i);
    const bt = document.getElementById('comecar');
    bt.focus();
    bt.addEventListener('click', () => {
      reacoesAtual = {};
      postPalco(i, 'cantando');
      mostrar(telaPalco(c, i, true));
      ligarAcoes(c, sala, i);   // sem foco nos botões: um OK sem querer não para a música
      document.getElementById('video').classList.add('tocando');
      if (c.video) { tocarVideo(c, sala, i); return; }   // com vídeo, o fim vem do player
      const DUR = 20; let t = 0;
      timer = setInterval(() => {
        t += 1;
        document.getElementById('prog').style.width = (t / DUR * 100) + '%';
        document.getElementById('letra').textContent = LETRA[Math.min(LETRA.length - 1, Math.floor(t / DUR * LETRA.length))];
        if (t >= DUR) { const r = online ? resultado(c.apelido) : sorteio(c.apelido); reacoesAtual = null; fimDaNota(sala, i, r); }   // acabou: nota
      }, 1000);
    });
  }

  // ---- vídeo do YouTube (player sem cookies, sem a biblioteca do YouTube) ----
  // O player avisa por postMessage: estado 1 = tocando, 0 = acabou, onError = não pode tocar.
  const YT = 'https://www.youtube-nocookie.com';
  let videoAtivo = null;
  function ouvirVideo(e) {
    const v = videoAtivo;
    if (!v || e.source !== v.frame.contentWindow || e.origin !== YT) return;
    let d = e.data;
    if (typeof d === 'string') { try { d = JSON.parse(d); } catch { return; } }
    if (!d || typeof d !== 'object') return;
    if (d.event === 'onError') return v.falhou();
    const estado = d.event === 'onStateChange' ? d.info : d.info && d.info.playerState;
    // durante um anúncio o estado fica -1 (não começou), mas o tempo já anda: não é falha, espere
    if (estado === 1 || (d.info && d.info.currentTime > 0)) clearTimeout(v.vigia);
    if (estado === 0) v.terminou();
  }
  window.addEventListener('message', ouvirVideo);

  function tocarVideo(c, sala, i) {
    const area = document.getElementById('video');
    const frame = document.createElement('iframe');
    const origem = location.protocol.startsWith('http') ? '&origin=' + encodeURIComponent(location.origin) : '';
    frame.src = `${YT}/embed/${c.video}?autoplay=1&rel=0&playsinline=1&enablejsapi=1${origem}`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.title = `${c.titulo} · ${c.artista}`;
    // sem id e channel o player não manda eventos
    frame.addEventListener('load', () => frame.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YT));
    const v = { frame, vigia: null, falhou: null, terminou: null };
    v.falhou = () => acabaVideo(v, sala, i, c, false);
    v.terminou = () => acabaVideo(v, sala, i, c, true);
    v.vigia = setTimeout(v.falhou, 20000);   // nada andou em 20 s (nem anúncio): pula
    videoAtivo = v;
    area.classList.add('com-video');
    area.appendChild(frame);
  }

  function acabaVideo(v, sala, i, c, ok) {
    if (videoAtivo !== v) return;
    videoAtivo = null; clearTimeout(v.vigia); v.frame.remove();
    if (ok) {
      const r = online ? resultado(c.apelido) : sorteio(c.apelido);
      reacoesAtual = null;
      fimDaNota(sala, i, r);
      return;
    }
    // o vídeo não pôde tocar (bloqueado para incorporar, sem rede...): pula para a próxima
    mostrar(`<section class="tv-tela tv-revela"><div class="tv-centro">${mascote('erro', 'tv-mascote')}<div class="tv-pilha">
        <div class="tv-nota-quem"><em>${c.apelido}</em>, esse vídeo não pôde tocar aqui</div>
        <p class="tv-nota-frase">Vamos para a próxima música 🎶</p></div></div></section>`);
    postPalco(i, 'nota', null);
    proximo = i + 1;
    timer = setTimeout(() => (FILA[i + 1] ? vez(sala, i + 1) : podio(sala)), 4000);
  }

  // ---- nota: sacola de emojis -> suspense (roleta) -> revelação ----
  const EMOJIS = ['🙉', '😂', '🙂', '👏', '❤️'];
  const FRASES = {
    cem: ['CEM! A TV até piscou! 💯', 'Nota máxima! Alguém grava isso! 📹', '100! Esse microfone é seu agora 🎤', 'CEM! Pode pedir música de novo! 🔁'],
    alta: ['Que voz! A sala inteira cantou junto 🎉', 'Tá pronto pro palco grande! 🌟', 'Aplausos de pé (pelo celular) 👏', 'Isso foi show de verdade! 🎶'],
    media: ['Mandou bem! Mais uma e vira hit 🎵', 'Afinadinho, hein! 😄', 'A plateia curtiu! 🙌'],
    baixa: ['Coragem nota 10! 💪', 'O que vale é a diversão 😅', 'Na próxima o refrão sai redondinho 🎤'],
  };

  const nivel = n => (n >= 10 ? 'cem' : n >= 9 ? 'alta' : n >= 7.5 ? 'media' : 'baixa');
  const fmt = n => String(Math.round(n * 10));
  const ease = x => 1 - Math.pow(1 - x, 3);
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function resultado(apelido) {          // nota vinda das reações reais dos celulares
    const emojis = {}; EMOJIS.forEach(e => emojis[e] = (reacoesAtual && reacoesAtual[e]) || 0);
    return { apelido, nota: notaDasReacoes(), emojis, total: Object.values(emojis).reduce((a, b) => a + b, 0) };
  }
  function sorteio(apelido) {
    const nota = Math.round((6 + Math.random() * 4) * 10) / 10;   // 6,0 a 10,0
    const emojis = {}; EMOJIS.forEach(e => emojis[e] = Math.floor(Math.random() * 12));
    return { apelido, nota, emojis, total: Object.values(emojis).reduce((a, b) => a + b, 0) };
  }
  function confete() {
    const cores = ['var(--lima)', 'var(--lima)', 'var(--texto)', 'var(--branco)'];
    return `<div class="confete" aria-hidden="true">${Array.from({ length: 24 }, (_, t) =>
      `<i style="left:${t * 37 % 100}%;animation-delay:${t * 7 % 12 * .1}s;background:${cores[t % 4]}"></i>`).join('')}</div>`;
  }

  function fimDaNota(sala, i, r) {
    clearInterval(timer);
    if (r.nota === null) { revela(); return; }   // ninguém reagiu: só "cantou!"
    // 1) sacola: conta emojis e sobe o termômetro até a nota
    const T1 = 5000, t0 = Date.now();
    const marcas = [100, 90, 80, 70, 60].map(m => `<span class="tv-termo-marca" style="top:${380 - ((m - 60) / 40 * 350 + 30)}px">${m}</span>`).join('');
    mostrar(`<section class="tv-tela">
      <div class="tv-sacola-texto">
        <div class="tv-nota-quem">Somando as reações<br>para <em>${r.apelido}</em>…</div>
        <div class="tv-sacola-emojis" aria-hidden="true">${EMOJIS.join('')}</div>
        <div class="tv-sacola-conta"><b id="cont">0</b> emojis</div>
      </div>
      ${mascote('espera', 'tv-mascote tv-sacola-heroi')}
      <div class="tv-termo" aria-hidden="true"><div class="tv-termo-tubo"><i id="tubo" style="height:30px"></i></div><div class="tv-termo-bulbo"></div>${marcas}</div>
    </section>`);
    timer = setInterval(() => {
      const x = Math.min(1, (Date.now() - t0) / (T1 * .85));
      document.getElementById('cont').textContent = Math.round(r.total * x);
      document.getElementById('tubo').style.height = ((60 + (r.nota * 10 - 60) * ease(x) - 60) / 40 * 350 + 30) + 'px';
      if (Date.now() - t0 >= T1) suspense();
    }, 100);

    // 2) suspense: roleta de números + mascote tremendo + tambor
    function suspense() {
      clearInterval(timer);
      const T2 = 5000, t1 = Date.now();
      mostrar(`<section class="tv-tela"><div class="tv-centro">
        ${mascote('vez', 'tv-mascote tv-treme')}
        <div class="tv-pilha">
          <span class="foto foto-sem tv-foto" style="width:96px;height:96px;font-size:48px" aria-hidden="true">${r.apelido[0].toUpperCase()}</span>
          <div class="tv-nota-quem">E a nota de <em>${r.apelido}</em> é…</div>
          <div class="tv-nota-num tv-roleta" id="roleta">60</div>
          <div class="tv-tambor" aria-hidden="true">🥁</div>
        </div></div></section>`);
      timer = setInterval(() => {
        const dt = Date.now() - t1;
        document.getElementById('roleta').textContent = dt >= T2 - 500 ? fmt(r.nota) : 60 + Math.floor(Math.random() * 41);
        if (dt >= T2) revela();
      }, 90);
    }

    // 3) revelação: nota grande + frase + confete (>= 9)
    function revela() {
      clearInterval(timer);
      mostrar(`<section class="tv-tela tv-revela">${r.nota >= 9 ? confete() : ''}
        <div class="tv-centro">
          ${mascote(r.nota !== null && r.nota >= 7.5 ? 'festa' : 'espera', 'tv-mascote tv-nota-heroi')}
          <div class="tv-pilha">
            ${r.nota === null
              ? `<div class="tv-nota-quem"><em>${r.apelido}</em> cantou!</div><p class="tv-nota-frase">Ninguém reagiu... a plateia tava de boca aberta 😮</p>`
              : `<div class="tv-nota-quem"><em>${r.apelido}</em> tirou</div>
            <div class="tv-nota-num">${fmt(r.nota)}</div>
            <p class="tv-nota-frase">${pick(FRASES[nivel(r.nota)])}</p>`}
          </div></div>
        <p class="tv-faixa">Curtiu? <span class="mut">Reaja pelo celular na próxima 📱</span></p>
      </section>`);
      postPalco(i, 'nota', r.nota);
      if (r.nota !== null) placar.push({ apelido: r.apelido, nota: r.nota });
      proximo = i + 1;
      timer = setTimeout(() => (FILA[i + 1] ? vez(sala, i + 1) : podio(sala)), 7000);
    }
  }

  // ---- pódio final: 2º, 1º e 3º lugares ----
  let placar = [];
  function podio(sala) {
    clearInterval(timer); clearTimeout(timer);
    postPalco(null, 'espera');
    const ord = [...placar].sort((a, b) => b.nota - a.nota);
    const [p1, p2, p3] = ord;
    const deg = (y, d) => !y ? '' : `<div class="tv-degrau tv-degrau-${d}">
        ${d === 1 ? mascote('festa', 'tv-mascote-podio') : ''}
        <span class="tv-degrau-foto">${d === 1 ? '<span class="tv-foto-coroa">👑</span>' : ''}<span class="foto foto-sem tv-foto" style="width:${d === 1 ? 84 : 70}px;height:${d === 1 ? 84 : 70}px;font-size:${d === 1 ? 42 : 35}px">${y.apelido[0].toUpperCase()}</span></span>
        <span class="tv-degrau-nome">${y.apelido}</span><span class="tv-degrau-nota">${fmt(y.nota)}</span>
        <div class="tv-degrau-bloco">${d}</div></div>`;
    mostrar(`<section class="tv-tela">
      <div class="tv-podio">
        <h1 class="tv-grande tv-podio-titulo">O pódio <em>da festa ${sala}</em> 🏆</h1>
        <div class="tv-degraus">${deg(p2, 2)}${deg(p1, 1)}${deg(p3, 3)}</div>
      </div>
      ${confete()}
      <p class="tv-faixa"><em>KaraoTIC</em> <span class="mut">· chama a galera pra próxima festa 🎤</span></p>
      <button class="tv-canto" id="continuar" type="button">OK · Continuar</button>
    </section>`);
    const b = document.getElementById('continuar');
    b.focus();
    b.addEventListener('click', () => aguardar(sala));
  }

  function mostrar(html) {
    palco.innerHTML = '';
    palco.insertAdjacentHTML('beforeend', html);
    palco.appendChild(enfeite());
  }

  function aguardar(sala) {
    clearInterval(timer); clearTimeout(timer);
    postPalco(null, 'espera');
    mostrar(telaCodigo(sala));
    const sim = document.getElementById('simular');
    sim.focus();
    const tentar = () => { const el = document.getElementById('info'); if (el) el.textContent = infoTxt(); if (FILA.length > proximo) { onEstado = null; vez(sala, proximo); } };
    onEstado = tentar;
    sim.addEventListener('click', () => {      // sem celulares: coloca 3 cantores de exemplo na fila
      DEMO.forEach(m => FILA.push(m)); emitirEstado(); tentar();
    });
    tentar();
  }

  // controle remoto: as setas andam entre os botões da tela (se nenhum está selecionado, vai para o primeiro)
  document.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
    const bs = [...palco.querySelectorAll('button')];
    if (!bs.length) return;
    const k = bs.indexOf(document.activeElement);
    const passo = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
    (k < 0 ? bs[0] : bs[(k + passo + bs.length) % bs.length]).focus();
    e.preventDefault();
  });

  function porta() {
    clearInterval(timer); clearTimeout(timer);
    fecharSala(); placar = [];
    mostrar(telaPorta());
    const ok = document.getElementById('ok');
    ok.focus();
    ok.addEventListener('click', async () => {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
      if ('wakeLock' in navigator) navigator.wakeLock.request('screen').catch(() => {});
      let codigo;
      try {
        codigo = await abrirSala();
      } catch {
        codigo = novoCodigo();   // sem internet / sem sinalização: modo local com "Simular festa"
        online = false;
      }
      aguardar(codigo);
    });
  }
  porta();
})();
