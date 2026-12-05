// KaraoTIC · controle de celular: entra na festa, escolhe música, reage durante a vez dos outros.
(function () {
  const app = document.getElementById('app');
  // [título, artista, vídeo]. Vídeo: código do YouTube (11 caracteres, o final da URL: youtube.com/watch?v=CÓDIGO) ou null.
  // Com null, a música entra na fila e o palco fica simulado (sem vídeo).
  // Vídeos do canal Karaokê Melhor Do Brasil (youtube.com/@KaraokeMelhorDoBrasil), lista completa de 2026-12-04.
  const CATALOGO = [
    ["@Tentação","Fred e Fabrício, Bruno e Marrone","UfTy6toi2Ss"],
    ["085","Rogerinho","7BILp00sdQQ"],
    ["30 Cadeados","Gusttavo Lima, Mari Fernandez","5ORLieGBuw0"],
    ["5 Da Manhã","Raí Saia Rodada, João Gomes","U1hHCmwbvrw"],
    ["5 Regras","Jorge e Mateus","-vVcRHUT1Oc"],
    ["50 Vezes","Sorriso Maroto, Dilsinho","3UCXaJor1dY"],
    ["A Culpa é Nossa","Maiara e Maraísa","pNtijLrBZ7U"],
    ["A Dama De Vermelho","Bruno e Marrone","OgS1E5lKnY4"],
    ["A Gente Se Entrega","Nattan","IwbfEub3Jrw"],
    ["A Maior Saudade","Henrique e Juliano","LBFz6806JX0"],
    ["A Solidão É Uma Ressaca","Maiara e Maraísa, Marília Mendonça","Ql6RkmIFC9w"],
    ["Abalo Emocional","Luan Santana","0xJuUObft-8"],
    ["Abismo","Manu Bahtidão, Mari Fernandez","x4LcwwCAo-g"],
    ["Acordo Pra Beber","Zé Vaqueiro, Tarcísio do Acordeon","Juj7BQ_I2Gs"],
    ["Agora Estou Sofrendo","Raquel dos Teclados","NhAHSiFWIQM"],
    ["Aí Eu Chorei","Clayton e Romário","WogNyrltMlg"],
    ["Ai Meu Deus","Hugo e Guilherme","QI5AEKYAbEM"],
    ["Ai Que Delícia o Verão (Ombrim)","Marina Sena, Chicão do Piseiro, MTS no Beat","AjWABYSbDPo"],
    ["Ainda Tem Amor","Os Barões da Pisadinha, Manu Bahtidão","RkSphL0kZ0g"],
    ["Alô Tranqueira","Zé Neto e Cristiano","tvI-NC2-KEw"],
    ["Altas Locurinhas","Matheus Fernandes","Op7lWWa4wk0"],
    ["Alucinado","Doce Encontro","apzOJagr9fQ"],
    ["Ambiente Errado","Luan Santana","7CnsNF8v_Y4"],
    ["Americana na Vaquejada","Nattan, Grandão Vaqueiro","0kpe8wsmKno"],
    ["Amor Não Dá Em Copo","Israel e Rodolffo, Hugo e Guilherme","eOVvETqz34s"],
    ["Anestesiado","Murilo Huff","xLR4BsvXhck"],
    ["Arranhão","Henrique e Juliano","8sslRUYBsTE"],
    ["Assunto Delicado","Guilherme e Benuto, Xand Avião","7oFag9uNh6Q"],
    ["Até Que Durou","Péricles","7Jrl7jGm_Cw"],
    ["Balanço Da Rede","Matheus Fernandes, Xand Avião","aOmcE-ithpQ"],
    ["Barquinha de Ouro","Guilherme Silva","MUgfXR82CSQ"],
    ["Barulho do Foguete","Zé Neto e Cristiano","vWl8phZ3tzs"],
    ["Beijo de Glicose","Diego e Victor Hugo, Jorge e Mateus","G5rPu3SqL3Q"],
    ["Beijo Equivocado","George Henrique e Rodrigo, Guilherme e Benuto","3tf2XCgEH9s"],
    ["Bijuteria","Bruno e Marrone","n3CUDvyg248"],
    ["Bloqueado","Gusttavo Lima","ChORBRNJSLs"],
    ["Boate Azul","Bruno e Marrone","gcDkxXrWm9Y"],
    ["Bombonzinho","Israel e Rodolffo, Ana Castela","D1MXyA4WSHs"],
    ["Cadê Seu Namorado Moça","Nadson o Ferinha, Thales Lessa","TthL0TXzAe0"],
    ["Cafézin de Vó","Avine Vinny, João Gomes","QPkW5bT41yg"],
    ["Calafrio","Diego e Victor Hugo, Henrique e Juliano","aiVIu6TRp34"],
    ["Cama Repetida","Léo Santana, Zé Felipe","1bYMpcsAPVU"],
    ["Canudinho","Gusttavo Lima, Ana Castela","HHGvaPHHEyE"],
    ["Cara da Derrota","Gusttavo Lima","HF9F36MpL5g"],
    ["Carinho e Respeito","Luíza Martins","XPfhddvHtRM"],
    ["Cê Não Me Superou","Luiza Martins, Matheus e Kauan","u32vE3mncFY"],
    ["Cê Tá Preparada","Tayrone, Marília Mendonça","SeugDBczglg"],
    ["Cheia de Manias","Raça Negra","HTwhYVQJuEo"],
    ["Chorei Na Vaquejada","Eric Land, Tarcísio Do Acordeon","vxLIWiZeT0M"],
    ["Cidade Acordada","Gusttavo Lima","zOohoHROmaQ"],
    ["Cobertor - Ainda Bem","Jorge e Mateus","3gttSxBuhZc"],
    ["Coisas Que Eu Sei","Felipe Amorim","OruQG6PSn4w"],
    ["Coladin (Minha Deusa)","Zé Vaqueiro","GZLWs2Q53JM"],
    ["Comunicação Falhou","Mari Fernandez, Nattan","pGQLxfID-mw"],
    ["Conselho","Grupo Revelação","XLazDq6ZUhQ"],
    ["Coração Bandido","Marília Mendonça, Maiara e Maraísa","aqP13w4Sn8M"],
    ["Coração Bipolar","Ana Castela, Matheus e Kauan","mjlsjZ0w2zw"],
    ["Coração de Gelo","WIU","WX3g-TODoHw"],
    ["Corpo Sexy","Guilherme e Benuto, Maiara e Maraísa","HwqHW7aQKtA"],
    ["Covardia","Wesley Safadão, Ana Castela","GL5gZZF_ywY"],
    ["Cuida da Sua Vida","George Henrique e Rodrigo","CgDOJwPb924"],
    ["Cumbia De Amor","Marília Mendonça","SH-MMJvwHZg"],
    ["Dano Sarrada","Marina Sena, Japãozin","pdAgj0tqw44"],
    ["Daqui Pra Frente","Manu Bahtidão, Simone Mendes","8vSmCpDfqx0"],
    ["Deixa Ela Em Paz","Bruno e Marrone, Henrique e Juliano","_J9YhQm0D74"],
    ["Deixa Eu Viver","Mari Fernandez, Luísa Sonza","P1NBy9eN974"],
    ["Deja Vu","Luan Santana, Ana Castela","p__B3wsiGqM"],
    ["Dentro da Hilux","Luan Pereira, Mc Daniel, Mc Ryan SP","QVf-1530Rt4"],
    ["Desandei","Lauana Prado, Guilherme e Benuto","WsckDdirOvU"],
    ["Desejo Imortal","Gusttavo Lima","m0A0_ih1IXs"],
    ["Devia Ser Proibido","Henrique e Juliano","amRAdJ-6yq4"],
    ["Dia de Fluxo","AgroPlay, Ana Castela, Ludmilla","bx4lXFM7-co"],
    ["Dia De Sorte - Quem Ama Cuida - Chá De Costa","Xand Avião, João Gomes","GYU-PsuKRl8"],
    ["Diferentão","Dilsinho","KnRj_67ZzIc"],
    ["Diga Pra Mim (Nem Uma Carta Pra Lembrar)","Evoney Fernandes","2NwDDEFnMl8"],
    ["Dói","Jorge e Mateus","_wwGAkO_kuY"],
    ["Dois Fugitivos","Simone Mendes","jWO1v1mLIk0"],
    ["Dois Tristes","Simone Mendes","8mzYA__0Kcg"],
    ["Dormi Na Praça","Bruno e Marrone","btLnCSyV35U"],
    ["Duas","Dilsinho, Nadson o Ferinha","tbpb5Yglt-g"],
    ["Duas Três","Guilherme e Benuto, Ana Castela","MPIZbPWEsR8"],
    ["E Aí","Luan Santana","Tp3igLL7lc0"],
    ["Elevador","Hugo e Guilherme","6-JBF4ryGuI"],
    ["Erro Gostoso","Simone Mendes","uJ75YINHiak"],
    ["Erro Planejado","Luan Santana, Henrique e Juliano","-ieitHCFPZ0"],
    ["Esqueça-Me Se For Capaz","Maiara e Maraísa, Marília Mendonça","HEfzQmj-tS8"],
    ["Esqueci De Te Esquecer","Grupo Revelação","AExvaoo3sRw"],
    ["Esse BO é Meu","Guilherme e Benuto, Matheus e Kauan","x1W0Zd7x2kA"],
    ["Eu E Você Sempre","Jorge Aragão","5j7LZb75Y7U"],
    ["Eu Gosto Assim","Gustavo Mioto, Mari Fernandes","-8gtrT-uHbQ"],
    ["Eu Não Dou Conta","Israel e Rodolffo, João Gomes, MC Don Juan","in6J09EXtLU"],
    ["Eu Nunca Amei Assim","Jeito Moleque","sNpi4mFDHjw"],
    ["Evento Cancelado","Henrique e Juliano","2r3bCUzzrBs"],
    ["Evidências","Chitãozinho e Xororó","mGeOoNAK8pc"],
    ["Ex Dos Meus Sonhos","Gusttavo Lima","1h1Lpexwuj4"],
    ["Facas","Diego e Victor Hugo, Bruno e Marrone","Z7kQw3t6_bg"],
    ["Fala Mal de Mim","Gusttavo Lima","NFuyGmeDZ2Y"],
    ["Falta Você","Thiaguinho","iQcTeZ7_KLU"],
    ["Fatalmente - Separação - Temporal","Grupo Menos É Mais","3sSB9lfSvNM"],
    ["Felina","WIU, MC Ryan SP","IuByZszZPz4"],
    ["Folha Seca","Amado Batista, Simone e Simaria","K4vGa2dDjks"],
    ["Fronteira","Ana Castela, Gustavo Mioto","U5z6XTdnEuw"],
    ["Fulminante","Mumuzinho","fyvTebn6fDs"],
    ["Furduncinho do Rogerinho","MC Rogerinho","EhTiYmkEjII"],
    ["Gostosinha é Ela","Felipe Amorim","YUQTs-oYd-Y"],
    ["Hackearam-me","Marília Mendonça","Udejfp4rLhs"],
    ["Haja Colírio","Guilherme e Benuto, Hugo e Guilherme","I6Kx_blnmCg"],
    ["Halls na Língua","Kadu Martins","-TqhVVuIqjA"],
    ["Haverá Sinais","Jorge e Mateus, Lauana Prado","AamZdmFnwXU"],
    ["Inquilina","Xand Avião","SVdAiX6CzTw"],
    ["Lapada Dela","Grupo Menos é Mais, Matheus Fernandes","h6wEaqwW28A"],
    ["Leão","Marilia Mendonça","cKTMoHF2u50"],
    ["Let's Go 4","DJ GBR, MC Davi, MC Don Juan, MC Kadu, MC PH, MC Ryan SP, TrapLaudo","ocB7cVw0ik8"],
    ["Love +18","Gustavo Mioto, Manu Bahtidão","zQwhp9qvmpI"],
    ["Love Gostosinho","Nattan, Felipe Amorim","Pfzk6r0FJbg"],
    ["Love, Love","Melody, Naldo Benny","nsUrn941ZUU"],
    ["Lua","Ana Castela, Hungria e Alok","L20vV6eWrBU"],
    ["Luz Do Luar","Zé Felipe","uYCeDwcq-C4"],
    ["Macetando","Ivete Sangalo, Ludmilla","9bCGZ7QrXSk"],
    ["Mágica","Hugo e Guilherme","jFngSoL54iU"],
    ["Mal Acostumado","AraKetu","JQkowuM-wjM"],
    ["Mal Feito","Hugo e Guilherme, Marília Mendonça","Of-LU-We8vc"],
    ["Mala dos Porta-Mala","Gusttavo Lima, Matheus e Kauan","UpPYLkTT1GA"],
    ["Malícia","Murilo Huff, Mari Fernandez","2acl_4fyT90"],
    ["Manda Um Oi","Guilherme e Benuto, Simone Mendes","5HSgyDi2Qz0"],
    ["Mande um Sinal","Nadson o Ferinha","-4B870FIbCw"],
    ["Maria Mariah - Você Não Sai Da Minha Cabeça","MC Meno Dani, Silva MC, JC no Beat","k_F2jrkCzYI"],
    ["Me Leva Pra Casa - Escrito Nas Estrelas - Saudade","Lauana Prado","3U9jNlYAwv0"],
    ["Me Usa","Banda Magníficos","td0Ef7VAuXc"],
    ["Me Usa","Mariana Fagundes, Kevi Jonny","6PpNuwT7CcA"],
    ["Média Boa","Felipe e Rodrigo","Mukr4wrI66I"],
    ["Meio Termo","Luan Santana","oyFVwFBq7AY"],
    ["Melhor Eu Ir","Grupo Menos É Mais","zma1UhhVfq0"],
    ["Melhor Eu Ir, Ligando Os Fatos, Sonho de Amor, Deixa Eu Te Querer","Menos É Mais","94AD9HX7dSc"],
    ["Metade de Mim","Hugo e Guilherme","sFOjzS8mYIs"],
    ["Meu Mel","Zé Vaqueiro","tair9dSKDvE"],
    ["Meu Número","Hugo e Guilherme, Jorge e Mateus","Epal4LEHnBs"],
    ["Meu Pedaço De Pecado","João Gomes","cAtDzgPo-jI"],
    ["Milionário","Guilherme e Benuto, Wesley Safadão","vaJ9Hne6T14"],
    ["Moça do Cabelão Preto","Léo e Raphael","GMYtsvM9EIw"],
    ["Moletom","Gustavo Mioto, Luan Pereira","PqWCRCJcYkI"],
    ["Molhando o Volante","Jorge e Mateus","-aUp2RU0zHo"],
    ["Morena","Clayton e Romário","83hrGXac0KQ"],
    ["Mulher Segura","Luan Santana","h7EIKWKp2h0"],
    ["Música do Carnaval","Psirico","lZHjIBrjIBg"],
    ["Namorando ou Não","Clayton e Romário, Luan Santana","AFymx96PnIw"],
    ["Não Deixa Eu Saber","Os Barões da Pisadinha, Diego e Victor Hugo","rcZ1ue6iZww"],
    ["Não Recomendo","Matheus e Kauan","WlxyY_JQyNo"],
    ["Não Sei O Que Lá","Maiara e Maraisa, Marília Mendonça","KCdOAv57VgE"],
    ["Não Vai Ver Nunca","Ana Castela, Simone Mendes","NF2HG4xZ-hE"],
    ["Não Vitalício","Matheus e Kauan, Mari Fernandes","9v0ruhj48GE"],
    ["Narcisista","Maiara e Maraísa","NK8r3tQ1vd4"],
    ["Nem É Bom Lembrar","Marília Mendonça","RYHI2aP_Sc0"],
    ["Nem Namorado e Nem Ficante","Israel e Rodolffo, Maiara e Maraísa","POZyLLHoR-o"],
    ["No Ouvidinho","Felipe Amorim","5tCT45Uu9BA"],
    ["Nosso Quadro","Ana Castela, Agroplay","Xv6WIb6aFqA"],
    ["Novinha do Onlyfans","Xand Avião, Kadu Martins","8IgXYvRfhWY"],
    ["O Menino De Vó Vai Deixar Vovó","Piseiro Do Barão","DaLD1a2GT-I"],
    ["Oficializar","Gusttavo Lima, Maiara e Maraisa","fe6NdR4YQ4c"],
    ["Oi Balde","Zé Neto e Cristiano","CCZ4GJCHaLo"],
    ["Oi Deus","Hugo e Guilherme","ABNc_P7QeGI"],
    ["Oi Vida","Gusttavo Lima, Wesley Safadão","AyysC8zyRGM"],
    ["Oxe","Cleber e Cauan, Diego e Victor Hugo","6bAVkqlDjQ8"],
    ["Paciência","Ferrugem, Ludmilla","h4_1iN2rjn4"],
    ["Pactos","Matheus e Kauan, Jorge e Mateus","d-71kCldzOg"],
    ["Página De Amigos","Chitãozinho e Xororó (Versão Marcos e Belutti)","pOoV9IfOh8Q"],
    ["Palhaça","Naiara Azevedo, Ana Castela","VgUgzLM_PCw"],
    ["Passada De Mão","Dilsinho, Ana Castela","FOXKz962juo"],
    ["Pássaro Noturno","Heitor Costa","mH0X0QsPVd8"],
    ["Passin do Mexicano","Kysha, Mine Querida, DJ 2F","ojKcMsHw-vY"],
    ["Pátio do Posto","Zé Neto e Cristiano","lg0h14MfoX4"],
    ["Pé Na Areia","Thiaguinho","4NrILrI27h8"],
    ["Pede Pra Eu Ficar (Listen To Your Heart)","Pabllo Vittar","LUSEF0HU3fY"],
    ["Pega o Guanabara","Wesley Safadão, Alanzim Coreano","Lnyt_axRo1U"],
    ["Perdoou Nada","Israel e Rodolffo, Jorge e Mateus","9saqfe-KGNc"],
    ["Pi Po Po Po Ro Po","Pedrinha Moraes","PfwopAXt6Cs"],
    ["Pirulito Vermelho","Diego e Victor Hugo, Luan Pereira","sBw0fEPdjbg"],
    ["Posturado e Calmo","Léo Santana","qffjb8gWWts"],
    ["Presepada","Maiara e Maraísa, Marília Mendonça","KwMsv0VJcxs"],
    ["Quem Tá Pegando","Murilo Huff, Wesley Safadão","YAV1ZG1nsC8"],
    ["Ram Tchum","Dennis, Ana Castela, MC GW","e3FtMACRmvM"],
    ["Rancorosa","Henrique e Juliano","18XVn4uwkMY"],
    ["Relação Errada","Gusttavo Lima, Bruno e Marrone","Wz0BOHlhFSY"],
    ["Resolve seus BO","Paulo e Nathan, Israel e Rodolffo","i5-oY8xaX2k"],
    ["Roça Em Mim","Zé Felipe, Ana Castela, Luan Pereira","hYv1iJ4J2Ng"],
    ["Sarradinha","Mari Fernandez, MC Pedrinho","7Rl3tA1Mp_w"],
    ["Saudade da Minha Vida","Gusttavo Lima","-BwW0B1QHLo"],
    ["Sem Lovezinho","Felipe Amorim, Ya Malb","Zq9rkf1dUxg"],
    ["Sequência de Lovezinho","Neto LX, Treyce","pZr0VNEcQ4s"],
    ["Seu Brilho Sumiu","Israel e Rodolffo, Mari Fernandes","OFxHFnyYx4o"],
    ["Seu Perfil","Henrique e Juliano","BKM2vX-xkMA"],
    ["Só Penso No Lar","Grupo Clareou","n9TqPjPBq20"],
    ["Solteiro Forçado","Ana Castela","ib2f-LGQ4X8"],
    ["Solteiro Frustrado","Gusttavo Lima","I03UfbQ7wTY"],
    ["Solteirou","Luan Santana","VMkKAUks1fc"],
    ["Sonho Lindo","João Gomes, Raquel dos Teclados","awnGzr5uW3I"],
    ["Sozinha","Gusttavo Lima, George Henrique e Rodrigo","7s3XwVAvrpg"],
    ["Tá Na Cara","Ferrugem","WmJX4QkHFcA"],
    ["Tá No Seu DNA","Solange Almeida, Hungria","E92aLuMUMzg"],
    ["Tá Ok","Dennis DJ, Kevin o Chris","4IssChb4rSM"],
    ["Tchuco Nela","MC Rogerinho, Wesley Safadão","IZ7Fe0H6Ols"],
    ["Te Esqueci Sem Querer","Henrique e Juliano","UuLjTX2NAHc"],
    ["Tem Cabaré Essa Noite","Nattan, Nivaldo Marques","GiPjFwZzGfo"],
    ["Tem Café","Dj Kevin, Andrezin Araújo","yh2afvQhl6A"],
    ["Tempo de Aprender, Energia Surreal, Não Pedi Pra Me Apaixonar","Grupo Menos é Mais","_eE1HujD9gE"],
    ["Termina Comigo Antes","Gusttavo Lima","4QKXCNHFoNQ"],
    ["Terminei Mal Terminado","Henrique e Juliano","G0wUiQCYWu0"],
    ["Teus Sinais","Felipe Amorim","PVxBFxU_Ayc"],
    ["Tô Bem Melhor","Hugo e Guilherme","yJ3hPeD-REk"],
    ["Toca o Trompete","Felipe Amorim","ZZVSRRBlCRA"],
    ["Todo Seu","Jorge e Mateus","_0hre2nQbtY"],
    ["Torce o Olho","Gusttavo Lima, Hugo e Guilherme","K3y8vhXUSoA"],
    ["Torre Eiffel","Manu Bahtidão, Guilherme e Benuto","nTk9vY6q1hU"],
    ["Transplante","Marília Mendonça, Bruno e Marrone","77BzfZFXJaA"],
    ["Traumatizei","Henrique e Juliano","hPUyAPpcJVY"],
    ["Última Noite","Felipe Araújo, Luan Santana","l18gagpedIM"],
    ["Um Mês e Pouco","Zé Neto e Cristiano","OoGGWLzhy04"],
    ["Uma Ex","Murilo Huff, Jorge e Mateus","3QAO7eZwVAw"],
    ["Vacilão","Zé Felipe, Igowigoww, Wesley Safadão","Nm0FLj6CXHI"],
    ["Vai Lá Em Casa Hoje","George Henrique e Rodrigo, Marília Mendonça","LEZRiCc1xIU"],
    ["Vai Novinha","Dj Dyamante, Mano Walter","0DzhdMmrmts"],
    ["Vai Viver","Mari Fernandez","ksU3tWscr70"],
    ["Vazou Na Braquiara","Hugo e Guilherme","gmqxJthrNC0"],
    ["Velocidade Da Luz","Grupo Revelação","3IcT3MF52f0"],
    ["Vestido Curto","Diego e Victor Hugo, Guilherme e Benuto","410rupY0Q_U"],
    ["Virou Love","Melody, Mari Fernandez","tlqB8pIpOQI"],
    ["Voando Pro Pará (Tomar um Tacacá)","Joelma","Cld_aZSGkH8"],
    ["Voltou Com Quem Não Voltava","Israel e Rodolffo","wDDKDhc2NGM"],
    ["Zona de Perigo","Léo Santana","fAZ8n3ZBuhU"],
  ].map(([titulo, artista, video]) => ({ titulo, artista, video }));
  const REACOES = [
    ['🙉', 'Ai, meus ouvidos'], ['😂', 'Muito bom (de rir)'], ['🙂', 'Gostei'], ['👏', 'Aplausos'], ['❤️', 'Amei'],
  ];
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const params = new URLSearchParams(location.search);
  let sala = (params.get('sala') || localStorage.getItem('kq-sala') || '').toUpperCase();
  let apelido = localStorage.getItem('kq-apelido') || '';
  let st = { pessoas: [], fila: [], atual: null, fase: 'espera', nota: null };
  let aba = 'cantar', busca = '', aviso = '';

  const cab = () => `<header class="cel-cab"><div class="logo"><span class="logo-nome">KaraoTIC</span><span class="logo-balao">Bora cantar!</span></div>
    <span class="cel-festa">${sala ? 'Festa ' + esc(sala) : ''}</span></header>`;

  // ---------- conexão direta com a TV (PeerJS) ----------
  const PREFIXO = 'karaotic-';
  let peer = null, conn = null, seq = 0, religando = false;
  const pendentes = new Map();
  function ligar(codigo) {
    return new Promise((ok, falha) => {
      if (typeof Peer !== 'function') return falha({ codigo: 'sem-conexao' });
      if (peer) peer.destroy();
      const p = new Peer();
      peer = p;
      let feito = false;
      const fim = (f, v) => { if (!feito) { feito = true; clearTimeout(limite); f(v); } };
      const limite = setTimeout(() => fim(falha, { codigo: 'sem-conexao' }), 15000);
      p.on('open', () => {
        const c = p.connect(PREFIXO + codigo, { reliable: true });
        c.on('open', () => { conn = c; fim(ok); });
        c.on('data', receber);
        c.on('close', () => { if (conn === c) caiu(); });
      });
      p.on('error', e => {
        if (!feito) fim(falha, { codigo: e.type === 'peer-unavailable' ? 'sala-nao-existe' : 'sem-conexao' });
        else if (e.type === 'peer-unavailable' || e.type === 'network') caiu();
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
  const MSG = { 'sala-nao-existe': 'Não achei essa festa. Confere o código na TV.', 'apelido-curto': 'Apelido com pelo menos 2 letras.', 'ja-na-fila': 'Essa música já está na fila.', falha: 'Algo deu errado. Tenta de novo.', 'sem-conexao': 'Não consegui falar com a TV. Ela está ligada nessa festa?' };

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
      c.innerHTML = `<div class="busca"><input id="busca" type="search" placeholder="Buscar música ou artista" value="${esc(busca)}"></div><ul class="lista" id="lista" style="margin-top:8px"></ul>`;
      const bi = document.getElementById('busca');
      bi.addEventListener('input', () => { busca = bi.value; renderLista(); });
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
    const q = busca.trim().toLowerCase();
    const itens = CATALOGO.filter(m => !q || (m.titulo + ' ' + m.artista).toLowerCase().includes(q));
    const naFila = m => st.fila.some((f, i) => f.apelido === apelido && f.titulo === m.titulo && f.artista === m.artista && (st.atual === null || i >= st.atual));
    l.innerHTML = itens.length ? itens.map((m, i) => `<li class="musica"><span class="musica-texto"><b>${esc(m.titulo)}</b><small>${esc(m.artista)}</small></span>
      <button class="quero" data-i="${CATALOGO.indexOf(m)}" ${naFila(m) ? 'disabled' : ''}>${naFila(m) ? 'Na fila' : 'Quero!'}</button></li>`).join('')
      : `<li class="vazio">Nada encontrado para “${esc(busca)}”.</li>`;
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
