# KaraoTIC

Karaokê de festa: a **TV** é o palco e cada convidado usa o **celular** como controle.

- `index.html` — tela da TV (abra no navegador da TV/computador ligado à TV e aperte **OK**).
- `celular.html` — controle: escaneie o QR da TV, escolha um apelido, peça músicas e reaja enquanto os outros cantam. A nota sai das reações da plateia.

## Como funciona

Site 100% estático. A TV guarda o estado da festa (pessoas, fila, nota) e os celulares se conectam **direto nela** (WebRTC, via [PeerJS](https://peerjs.com/)). O servidor público gratuito do PeerJS é usado só para os aparelhos se encontrarem; os dados da festa vão direto entre TV e celulares.

Se a TV ficar sem conexão, ela entra em modo local e o botão **OK · Simular festa** coloca cantores de exemplo na fila.

## Vídeos das músicas (YouTube)

O catálogo fica no início de `celular.js`. Cada música tem título, artista e o código do vídeo no YouTube:

```js
['Evidências', 'Chitãozinho & Xororó', 'CODIGO11CHR'],
```

O código é o trecho depois de `v=` na URL (`youtube.com/watch?v=CODIGO11CHR`) ou depois de `youtu.be/`, sempre com 11 caracteres. Com `null`, a música toca no palco simulado.

A TV usa o player sem cookies (`youtube-nocookie.com`), começa o vídeo no **OK · Começar a música** e vai para a nota quando o vídeo acaba. Se o dono do vídeo não permite incorporar em outros sites, ou se o vídeo não começa em 20 s, a TV avisa e passa para a próxima música. Prefira versões de karaokê ou clipes do canal oficial do artista, e confira se o vídeo abre fora do YouTube.

## Rodar localmente

```powershell
python -m http.server 8765
```

Abra `http://localhost:8765/`.

## Limitações

- O catálogo tem 185 músicas fixas em `celular.js`, com vídeos do canal [Karaokê Melhor Do Brasil](https://www.youtube.com/@KaraokeMelhorDoBrasil). Músicas novas do canal precisam ser acrescentadas à mão.
- Os vídeos precisam de internet na TV.
- Recarregar a TV encerra a festa (novo código).
- Em algumas redes móveis restritivas a conexão direta pode falhar (não há servidor TURN).

Bibliotecas incluídas: veja `LICENCAS-TERCEIROS.md`.
