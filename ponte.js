// KaraoTIC · ponte: caminho reserva quando a ligação direta (PeerJS) entre TV e celular não abre.
// As mensagens passam por um servidor público de MQTT, cifradas com uma chave tirada do código da festa.
// Usado pelas duas páginas. Cada ligação imita a do PeerJS: { open, send(obj), close() }.
(function () {
  // shiftr.io usa a porta 443 (a mesma dos sites): passa em redes que bloqueiam as portas 8084 e 8884
  const Ponte = { servidores: ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', { url: 'wss://public.cloud.shiftr.io', usuario: 'public', senha: 'public' }] };
  const txt = new TextEncoder(), dec = new TextDecoder();
  const hex = bytes => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  const sorteia = () => hex(crypto.getRandomValues(new Uint8Array(8)));

  // do código saem o nome do canal e a chave; a derivação lenta dificulta adivinhar o código por quem só escuta
  async function segredo(codigo) {
    const base = await crypto.subtle.importKey('raw', txt.encode(codigo), 'PBKDF2', false, ['deriveBits']);
    const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: txt.encode('karaotic-ponte-1'), iterations: 150000 }, base, 384));
    const chave = await crypto.subtle.importKey('raw', bits.slice(16), 'AES-GCM', false, ['encrypt', 'decrypt']);
    return { canal: 'karaotic/1/' + hex(bits.slice(0, 16)), chave };
  }
  async function cifra(chave, obj) {
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, chave, txt.encode(JSON.stringify(obj))));
    const saida = new Uint8Array(12 + c.length);
    saida.set(iv); saida.set(c, 12);
    return saida;
  }
  async function decifra(chave, bytes) {
    return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes.slice(0, 12) }, chave, bytes.slice(12))));
  }

  // ---------- MQTT 3.1.1 mínimo sobre WebSocket (só QoS 0) ----------
  const junta = (...partes) => {
    const r = new Uint8Array(partes.reduce((n, p) => n + p.length, 0));
    partes.reduce((i, p) => { r.set(p, i); return i + p.length; }, 0);
    return r;
  };
  const campo = s => { const b = txt.encode(s); return junta([b.length >> 8, b.length & 255], b); };
  function pacote(tipo, corpo) {
    const tam = [];
    let n = corpo.length;
    do { tam.push((n % 128) | (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n);
    return junta([tipo], tam, corpo);
  }
  // abre o servidor e assina o tópico; chama pronto() quando já dá para publicar e receber
  function mqtt(servidor, topico, { pronto, mensagem, fim }) {
    const { url, usuario, senha } = typeof servidor === 'string' ? { url: servidor } : servidor;
    let ws, resto = new Uint8Array(0), batida = null, acabou = false;
    const encerra = () => {
      if (acabou) return;
      acabou = true; clearInterval(batida); clearTimeout(limite);
      try { ws.close(); } catch { /* já fechado */ }
      fim();
    };
    const limite = setTimeout(encerra, 8000);
    const manda = p => { if (ws.readyState === 1) ws.send(p); };
    function trata(tipo, corpo) {
      if (tipo === 2) {                                  // CONNACK
        if (corpo[1] !== 0) return encerra();
        manda(pacote(0x82, junta([0, 1], campo(topico), [0])));
        batida = setInterval(() => manda(new Uint8Array([0xc0, 0])), 25000);
      } else if (tipo === 9) {                           // SUBACK
        clearTimeout(limite);
        if (corpo[2] === 0x80) encerra(); else pronto();
      } else if (tipo === 3) {                           // PUBLISH
        const n = (corpo[0] << 8) | corpo[1];
        mensagem(dec.decode(corpo.slice(2, 2 + n)), corpo.slice(2 + n));
      }
    }
    function le(dados) {
      resto = junta(resto, dados);
      for (;;) {
        let tam = 0, mult = 1, i = 1;
        for (;;) {
          if (i >= resto.length) return;                 // pacote incompleto: espera mais bytes
          const b = resto[i++];
          tam += (b & 127) * mult; mult *= 128;
          if (!(b & 128)) break;
        }
        if (resto.length < i + tam) return;
        const tipo = resto[0] >> 4, corpo = resto.slice(i, i + tam);
        resto = resto.slice(i + tam);
        trata(tipo, corpo);
      }
    }
    try {
      ws = new WebSocket(url, 'mqtt');
      ws.binaryType = 'arraybuffer';
      const login = usuario ? [campo(usuario), campo(senha)] : [];
      ws.onopen = () => manda(pacote(0x10, junta(campo('MQTT'), [4, usuario ? 0xc2 : 2, 0, 60], campo('ktic' + sorteia()), ...login)));
      ws.onmessage = e => le(new Uint8Array(e.data));
      ws.onclose = ws.onerror = encerra;
    } catch { setTimeout(encerra, 0); }
    return {
      publica: (t, bytes) => manda(pacote(0x30, junta(campo(t), bytes))),
      fechar: encerra,
    };
  }

  // um servidor com cifra: envia e recebe objetos, sempre na ordem
  function canal(url, seg, topico, { pronto, objeto, fim }) {
    let entrada = Promise.resolve(), saida = Promise.resolve();
    const m = mqtt(url, topico, {
      pronto, fim,
      mensagem: (_, bytes) => { entrada = entrada.then(async () => objeto(await decifra(seg.chave, bytes))).catch(() => { /* mensagem que não é desta festa */ }); },
    });
    return {
      envia: (t, obj) => { saida = saida.then(async () => m.publica(t, await cifra(seg.chave, obj))).catch(() => {}); return saida; },
      fechar: () => saida.then(m.fechar),                // só fecha depois de mandar o que está na fila
    };
  }

  // objeto parecido com a ligação do PeerJS
  function ligacao(enviar, aoFechar) {
    const ouvintes = {};
    const c = {
      open: true,
      on: (ev, f) => { (ouvintes[ev] = ouvintes[ev] || []).push(f); },
      emite: (ev, v) => (ouvintes[ev] || []).forEach(f => f(v)),
      send: m => { if (c.open) enviar(m); },
      close: () => { if (c.open) { c.open = false; aoFechar(); c.emite('close'); } },
    };
    return c;
  }

  // ---------- lado da TV: atende quem chegar ----------
  Ponte.tv = function (codigo, aoConectar) {
    const ligacoes = new Map(), canais = [];
    let fechada = false, faxina = null, pronta, recusada;
    const promessa = new Promise((ok, falha) => { pronta = ok; recusada = falha; });
    const limite = setTimeout(() => recusada(new Error('ponte indisponível')), 10000);
    const some = chave => { const l = ligacoes.get(chave); if (l) l.conn.close(); };
    function abre(url, i, seg) {
      const cn = canal(url, seg, seg.canal + '/tv', {
        pronto: () => { clearTimeout(limite); pronta(); },
        objeto: o => {
          if (!o || !/^[0-9a-f]{16}$/.test(o.de)) return;
          const chave = i + ':' + o.de, destino = `${seg.canal}/c/${o.de}`;
          if (o.t === 'tchau') return some(chave);
          let l = ligacoes.get(chave);
          const nova = !l;
          if (nova) {
            if (ligacoes.size >= 200) return;
            l = { conn: ligacao(m => cn.envia(destino, { t: 'msg', m }), () => ligacoes.delete(chave)) };
            ligacoes.set(chave, l);
          }
          l.visto = Date.now();
          if (o.t === 'oi') cn.envia(destino, { t: 'ola' });
          else if (o.t === 'ping') cn.envia(destino, { t: 'pong' });
          if (nova) { aoConectar(l.conn); l.conn.emite('open'); }
          if (o.t === 'msg') l.conn.emite('data', o.m);
        },
        fim: () => {                                     // servidor caiu: solta as ligações dele e reabre
          [...ligacoes.keys()].filter(k => k.startsWith(i + ':')).forEach(some);
          if (!fechada) setTimeout(() => { if (!fechada) abre(url, i, seg); }, 3000);
        },
      });
      canais[i] = cn;
    }
    segredo(codigo).then(seg => {
      if (fechada) return;
      Ponte.servidores.forEach((url, i) => abre(url, i, seg));
      faxina = setInterval(() => ligacoes.forEach((l, k) => { if (Date.now() - l.visto > 90000) some(k); }), 30000);
    }).catch(e => recusada(e));
    return {
      pronta: promessa,
      fechar() { fechada = true; clearTimeout(limite); clearInterval(faxina); ligacoes.clear(); canais.forEach(c => c.fechar()); },
    };
  };

  // ---------- lado do celular: tenta os servidores e fica com o primeiro em que a TV responder ----------
  Ponte.celular = function (codigo, aoReceber, aoCair) {
    let cancelar = () => {};
    const promessa = new Promise((ok, falha) => {
      const eu = sorteia(), canais = [], timers = [];
      let escolhido = null, terminado = false, chegou = false, caidos = 0;
      const limpa = () => { clearTimeout(limite); timers.forEach(clearInterval); };
      const desiste = erro => {
        if (terminado || escolhido) return;
        terminado = true; limpa(); canais.forEach(c => c.fechar());
        falha({ codigo: erro });
      };
      const limite = setTimeout(() => desiste(chegou ? 'sala-nao-existe' : 'sem-conexao'), 9000);
      cancelar = () => desiste('cancelado');
      segredo(codigo).then(seg => {
        if (terminado) return;
        const paraTv = seg.canal + '/tv';
        Ponte.servidores.forEach((url, i) => {
          let semResposta = 0, conn = null;
          const cn = canal(url, seg, `${seg.canal}/c/${eu}`, {
            pronto: () => {
              chegou = true;
              const oi = () => cn.envia(paraTv, { de: eu, t: 'oi' });
              oi(); timers.push(setInterval(() => { if (!escolhido) oi(); }, 2000));
            },
            objeto: o => {
              semResposta = 0;
              if (o.t === 'ola' && !escolhido && !terminado) {
                escolhido = cn; limpa();
                canais.forEach(c => { if (c !== cn) { c.envia(paraTv, { de: eu, t: 'tchau' }); c.fechar(); } });
                let batida = null;
                conn = ligacao(m => cn.envia(paraTv, { de: eu, t: 'msg', m }), () => {
                  clearInterval(batida);
                  cn.envia(paraTv, { de: eu, t: 'tchau' }); cn.fechar();
                });
                batida = setInterval(() => {             // 3 pings sem resposta: a TV sumiu
                  if (++semResposta > 3) return cai();
                  cn.envia(paraTv, { de: eu, t: 'ping' });
                }, 8000);
                conn.cair = cai;
                ok(conn);
              } else if (o.t === 'msg' && escolhido === cn) aoReceber(o.m);
            },
            fim: () => {
              if (conn) return cai();
              if (++caidos === Ponte.servidores.length) desiste(chegou ? 'sala-nao-existe' : 'sem-conexao');
            },
          });
          function cai() { if (conn && conn.open) { const c = conn; c.close(); aoCair(c); } }
          canais.push(cn);
        });
      }).catch(() => desiste('sem-conexao'));
    });
    return { promessa, cancelar: () => cancelar() };
  };

  globalThis.Ponte = Ponte;
})();
