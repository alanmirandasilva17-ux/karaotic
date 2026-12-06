// KaraoTIC · mascote "Técnico do Karaokê" em 4 poses (SVG, viewBox 400x480).
// Desenho vindo do arquivo "Técnico do Karaokê — Personagem.html", recolorido para a paleta do site.
// As animações (classes m-*) ficam em estilo.css.
(function () {
  const C = {
    linha: '#00134D',   // contorno: azul-marinho, casa com o fundo #0231CC
    camisa: '#BAFC00',  // lima da marca
    gola: '#86C200',    // lima mais escuro
    calca: '#0B1E66',
    pele: '#F2B98A',
    cabelo: '#3B2416',
    tenis: '#FFFFFF',
    claro: '#DCE4FF',   // vapor, microfone, notebook
    boca: '#7A1E3E',
    lingua: '#FF7A9A',
    fumaca: '#9AA8CC',
    gota: '#CFE0FF',
  };

  // partes repetidas
  const sombra = (cls = '') => `<ellipse ${cls} cx="200" cy="462" rx="110" ry="12" fill="#000" opacity="0.3"/>`;
  const tronco = (pernas) => `
    <g stroke="${C.linha}" stroke-width="5" stroke-linejoin="round">
      ${pernas}
      <rect x="185" y="232" width="30" height="34" fill="${C.pele}"/>
      <path d="M140 270 Q200 248 260 270 L268 382 Q200 394 132 382 Z" fill="${C.camisa}"/>
      <path d="M174 258 L200 292 L226 258" fill="${C.gola}"/>
    </g>`;
  const pernasRetas = `
      <rect x="160" y="368" width="34" height="84" rx="10" fill="${C.calca}"/>
      <rect x="206" y="368" width="34" height="84" rx="10" fill="${C.calca}"/>
      <ellipse cx="174" cy="456" rx="30" ry="13" fill="${C.tenis}"/>
      <ellipse cx="226" cy="456" rx="30" ry="13" fill="${C.tenis}"/>`;
  const cracha = `
    <g stroke="${C.linha}" stroke-width="5" stroke-linejoin="round"><rect x="215" y="305" width="36" height="44" rx="6" fill="#FFFFFF"/></g>
    <text x="233" y="334" font-family="'Baloo 2', sans-serif" font-weight="800" font-size="18" text-anchor="middle" fill="${C.linha}">TI</text>`;
  // fone no pescoço (faixa clara com contorno)
  const fone = (cabo) => `
    <path d="M163 262 Q200 286 237 262" fill="none" stroke="${C.linha}" stroke-width="20" stroke-linecap="round"/>
    <path d="M163 262 Q200 286 237 262" fill="none" stroke="#FFFFFF" stroke-width="11" stroke-linecap="round"/>
    ${cabo ? `<path d="${cabo}" fill="none" stroke="${C.linha}" stroke-width="18" stroke-linecap="round"/>
    <path d="${cabo}" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round"/>` : ''}`;
  // braços: [ombro→cotovelo, cotovelo→mão] de cada lado
  const bracos = (esq1, esq2, dir1, dir2) => `
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${esq1}" stroke="${C.linha}" stroke-width="34"/><path d="${esq2}" stroke="${C.linha}" stroke-width="30"/>
      <path d="${dir1}" stroke="${C.linha}" stroke-width="34"/><path d="${dir2}" stroke="${C.linha}" stroke-width="30"/>
      <path d="${esq1}" stroke="${C.camisa}" stroke-width="24"/><path d="${esq2}" stroke="${C.pele}" stroke-width="20"/>
      <path d="${dir1}" stroke="${C.camisa}" stroke-width="24"/><path d="${dir2}" stroke="${C.pele}" stroke-width="20"/>
    </g>`;
  const mao = (x, y) => `<circle cx="${x}" cy="${y}" r="15" fill="${C.pele}"/>`;
  const cabeca = (extra = '') => `
    <g stroke="${C.linha}" stroke-width="5" stroke-linejoin="round">
      <circle cx="108" cy="176" r="18" fill="${C.pele}"/>
      <circle cx="292" cy="176" r="18" fill="${C.pele}"/>
      <circle cx="200" cy="160" r="92" fill="${C.pele}"/>
      <path d="M110 142 Q104 70 170 60 Q186 34 216 52 Q252 38 270 76 Q302 96 290 142 Q272 112 246 120 Q230 96 206 112 Q186 92 166 116 Q140 104 110 142 Z" fill="${C.cabelo}"/>
      ${extra}
    </g>`;
  const sobrancelhas = d => `<path d="${d}" fill="none" stroke="${C.cabelo}" stroke-width="6" stroke-linecap="round"/>`;
  const olhos = (dx = 0, dy = 0, r = 9) => `
    <g class="m-olhos">
      <circle cx="${155 + dx}" cy="${174 + dy}" r="${r}" fill="${C.linha}"/>
      <circle cx="${231 + dx}" cy="${174 + dy}" r="${r}" fill="${C.linha}"/>
      <circle cx="${152 + dx}" cy="${171 + dy}" r="3" fill="#FFFFFF"/>
      <circle cx="${228 + dx}" cy="${171 + dy}" r="3" fill="#FFFFFF"/>
    </g>`;
  const oculos = `
    <g fill="none" stroke="${C.linha}" stroke-width="6">
      <circle cx="162" cy="172" r="30"/><circle cx="238" cy="172" r="30"/>
      <path d="M192 170 Q200 162 208 170"/>
    </g>
    <path d="M146 158 L156 150 M222 158 L232 150" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
  const bocaAberta = (d1, d2, dente = '') => `
    <path d="${d1}" fill="${C.boca}" stroke="${C.linha}" stroke-width="5" stroke-linejoin="round"/>
    ${dente}
    <path d="${d2}" fill="${C.lingua}"/>`;

  const POSES = {
    // 01 · esperando, tomando café
    espera: {
      rotulo: 'Técnico do Karaokê tomando café, esperando',
      svg: `${sombra()}
      <g class="m-corpo m-respira">
        ${tronco(pernasRetas)}
        ${cracha}
        ${fone('M230 268 Q244 300 232 322')}
        <rect x="222" y="318" width="20" height="22" rx="3" fill="${C.linha}" stroke="${C.linha}" stroke-width="4"/>
        ${bracos('M146 284 L112 340', 'M112 340 L100 302', 'M254 284 L276 340', 'M276 340 L272 386')}
        <path class="m-vapor" d="M92 248 q-8 -10 0 -20 q8 -10 0 -20 M110 248 q-8 -10 0 -20 q8 -10 0 -20" fill="none" stroke="${C.claro}" stroke-width="4" stroke-linecap="round"/>
        <g stroke="${C.linha}" stroke-width="5" stroke-linejoin="round">
          <path d="M118 268 q20 0 20 14 q0 14 -20 14" fill="none"/>
          <rect x="80" y="256" width="40" height="44" rx="6" fill="#FFFFFF"/>
          <rect x="80" y="270" width="40" height="10" fill="${C.camisa}"/>
          ${mao(100, 302)}${mao(272, 390)}
        </g>
        ${cabeca()}
        ${sobrancelhas('M144 134 Q160 128 178 134 M222 134 Q240 128 256 134')}
        ${olhos()}
        ${oculos}
        <path d="M185 222 Q200 233 215 222" fill="none" stroke="${C.linha}" stroke-width="5" stroke-linecap="round"/>
      </g>`,
    },

    // 02 · próxima música: ergue o microfone e aponta para o público
    vez: {
      rotulo: 'Técnico do Karaokê erguendo o microfone e chamando o próximo cantor',
      svg: `${sombra()}
      <g class="m-corpo m-balanca">
        ${tronco(pernasRetas)}
        ${cracha}
        ${fone('M230 268 Q244 300 232 322')}
        <rect x="222" y="318" width="20" height="22" rx="3" fill="${C.linha}" stroke="${C.linha}" stroke-width="4"/>
        <g stroke="${C.linha}" stroke-width="5" stroke-linejoin="round">
          <rect x="310" y="140" width="16" height="56" rx="6" fill="${C.calca}"/>
          <circle cx="318" cy="128" r="20" fill="${C.claro}"/>
        </g>
        <path d="M304 120 H332 M302 130 H334 M306 140 H330" stroke="${C.linha}" stroke-width="3"/>
        ${bracos('M146 284 L100 264', 'M100 264 L54 250', 'M254 284 L304 240', 'M304 240 L316 184')}
        <g stroke="${C.linha}" stroke-width="5" stroke-linejoin="round">
          <rect x="20" y="240" width="34" height="13" rx="6.5" fill="${C.pele}"/>
          ${mao(52, 250)}${mao(318, 180)}
        </g>
        ${cabeca()}
        ${sobrancelhas('M142 128 Q160 116 178 126 M222 126 Q240 116 258 128')}
        ${olhos(7, -1, 10)}
        ${oculos}
        ${bocaAberta('M176 214 Q200 256 224 214 Z', 'M188 234 Q200 228 212 234 Q206 244 200 244 Q194 244 188 234 Z')}
      </g>
      <g class="m-notas">
        <g fill="${C.camisa}" stroke="${C.linha}" stroke-width="3">
          <ellipse cx="352" cy="96" rx="9" ry="7"/><ellipse cx="374" cy="150" rx="8" ry="6"/>
        </g>
        <path d="M360 94 V64 L372 70 M381 148 V122" fill="none" stroke="${C.linha}" stroke-width="4" stroke-linecap="round"/>
      </g>`,
    },

    // 03 · comemorando: pula com os braços para cima, mouse como microfone
    festa: {
      rotulo: 'Técnico do Karaokê pulando de alegria entre confetes',
      svg: `<ellipse class="m-sombra" cx="200" cy="466" rx="80" ry="10" fill="#000" opacity="0.3"/>
      <g class="m-confete" stroke="${C.linha}" stroke-width="3">
        <rect x="40" y="40" width="14" height="8" fill="${C.camisa}" transform="rotate(25 47 44)"/>
        <rect x="76" y="96" width="12" height="7" fill="#FFFFFF" transform="rotate(-30 82 99)"/>
        <rect x="30" y="150" width="12" height="7" fill="${C.claro}" transform="rotate(50 36 153)"/>
        <rect x="350" y="40" width="14" height="8" fill="#FFFFFF" transform="rotate(-20 357 44)"/>
        <rect x="364" y="200" width="12" height="7" fill="${C.camisa}" transform="rotate(35 370 203)"/>
        <rect x="190" y="8" width="12" height="7" fill="${C.camisa}" transform="rotate(-40 196 11)"/>
        <rect x="44" y="260" width="12" height="7" fill="#FFFFFF" transform="rotate(-15 50 263)"/>
        <rect x="340" y="290" width="12" height="7" fill="${C.claro}" transform="rotate(60 346 293)"/>
      </g>
      <g class="m-pulo"><g transform="translate(0 -22)">
        ${tronco(`
          <rect x="160" y="368" width="34" height="80" rx="10" fill="${C.calca}" transform="rotate(8 177 368)"/>
          <rect x="206" y="368" width="34" height="80" rx="10" fill="${C.calca}" transform="rotate(-8 223 368)"/>
          <ellipse cx="166" cy="452" rx="30" ry="13" fill="${C.tenis}"/>
          <ellipse cx="234" cy="452" rx="30" ry="13" fill="${C.tenis}"/>`)}
        ${cracha}
        ${fone('M230 268 Q254 296 248 322')}
        <rect x="238" y="318" width="20" height="22" rx="3" fill="${C.linha}" stroke="${C.linha}" stroke-width="4" transform="rotate(-15 248 329)"/>
        <path d="M322 168 Q350 200 336 240 Q324 270 346 300" fill="none" stroke="${C.linha}" stroke-width="4" stroke-linecap="round"/>
        <g stroke="${C.linha}" stroke-width="5" stroke-linejoin="round"><rect x="304" y="122" width="30" height="44" rx="15" fill="#FFFFFF"/></g>
        <path d="M319 124 V140" stroke="${C.linha}" stroke-width="3"/>
        ${bracos('M146 284 L106 232', 'M106 232 L86 180', 'M254 284 L296 232', 'M296 232 L316 180')}
        <g stroke="${C.linha}" stroke-width="5" stroke-linejoin="round">${mao(84, 174)}${mao(318, 170)}</g>
        ${cabeca()}
        ${sobrancelhas('M142 126 Q160 114 178 124 M222 124 Q240 114 258 126')}
        <path d="M148 178 Q162 162 176 178 M224 178 Q238 162 252 178" fill="none" stroke="${C.linha}" stroke-width="6" stroke-linecap="round"/>
        ${oculos}
        ${bocaAberta('M170 210 Q200 258 230 210 Z', 'M188 238 Q200 230 212 238 Q206 248 200 248 Q194 248 188 238 Z',
          '<path d="M176 212 H224 L220 220 H180 Z" fill="#FFFFFF"/>')}
      </g></g>`,
    },

    // 04 · deu erro: coça a cabeça, notebook soltando fumaça
    erro: {
      rotulo: 'Técnico do Karaokê preocupado com o notebook soltando fumaça',
      svg: `${sombra()}
      <g class="m-corpo m-tremor">
        ${tronco(pernasRetas)}
        ${fone('')}
        ${bracos('M146 284 L128 340', 'M128 340 L160 356', 'M254 284 L306 232', 'M306 232 L290 130')}
        <g stroke="${C.linha}" stroke-width="5" stroke-linejoin="round">
          <path d="M146 292 L254 292 L262 352 L138 352 Z" fill="${C.calca}"/>
          <path d="M156 300 L244 300 L250 344 L150 344 Z" fill="#001040"/>
          <path d="M118 352 H282 L272 368 H128 Z" fill="${C.claro}"/>
          ${mao(160, 360)}
        </g>
        <g class="m-alerta">
          <path d="M200 308 L218 336 L182 336 Z" fill="${C.camisa}" stroke="${C.camisa}" stroke-width="3" stroke-linejoin="round"/>
          <path d="M200 316 V326" stroke="${C.linha}" stroke-width="4" stroke-linecap="round"/>
          <circle cx="200" cy="331" r="2.5" fill="${C.linha}"/>
        </g>
        <g class="m-fumaca" fill="${C.fumaca}" stroke="${C.linha}" stroke-width="4">
          <circle cx="112" cy="300" r="16"/><circle cx="88" cy="270" r="20"/>
          <circle cx="70" cy="232" r="14"/><circle cx="64" cy="204" r="9"/>
        </g>
        ${cabeca(mao(288, 124))}
        <path d="M140 134 L180 122 M220 122 L260 134" fill="none" stroke="${C.cabelo}" stroke-width="6" stroke-linecap="round"/>
        <circle cx="165" cy="166" r="9" fill="${C.linha}"/><circle cx="241" cy="166" r="9" fill="${C.linha}"/>
        <circle cx="162" cy="163" r="3" fill="#FFFFFF"/><circle cx="238" cy="163" r="3" fill="#FFFFFF"/>
        ${oculos}
        <path d="M182 226 q6 -6 12 0 q6 6 12 0 q6 -6 12 0" fill="none" stroke="${C.linha}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
        <path class="m-suor" d="M128 128 Q118 144 128 150 Q138 144 128 128 Z" fill="${C.gota}" stroke="${C.linha}" stroke-width="3" stroke-linejoin="round"/>
      </g>`,
    },
  };

  // mascote('vez', 'tv-mascote') -> <svg> pronto para pôr no HTML
  window.mascote = function (pose, classe) {
    const p = POSES[pose] || POSES.espera;
    return `<svg class="mascote ${classe || ''}" viewBox="0 0 400 480" role="img" aria-label="${p.rotulo}">${p.svg}</svg>`;
  };
})();
