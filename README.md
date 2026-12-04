# KaraoTIC

Karaokê de festa: a **TV** é o palco e cada convidado usa o **celular** como controle.

- `index.html` — tela da TV (abra no navegador da TV/computador ligado à TV e aperte **OK**).
- `celular.html` — controle: escaneie o QR da TV, escolha um apelido, peça músicas e reaja enquanto os outros cantam. A nota sai das reações da plateia.

## Como funciona

Site 100% estático. A TV guarda o estado da festa (pessoas, fila, nota) e os celulares se conectam **direto nela** (WebRTC, via [PeerJS](https://peerjs.com/)). O servidor público gratuito do PeerJS é usado só para os aparelhos se encontrarem; os dados da festa vão direto entre TV e celulares.

Se a TV ficar sem conexão, ela entra em modo local e o botão **OK · Simular festa** coloca cantores de exemplo na fila.

## Rodar localmente

```powershell
python -m http.server 8765
```

Abra `http://localhost:8765/`.

## Limitações

- Vídeo das músicas é simulado (sem YouTube) e o catálogo tem 12 músicas fixas em `celular.js`.
- Recarregar a TV encerra a festa (novo código).
- Em algumas redes móveis restritivas a conexão direta pode falhar (não há servidor TURN).

Bibliotecas incluídas: veja `LICENCAS-TERCEIROS.md`.
