# KaraoTIC

Karaokê de festa: a **TV** é o palco e cada convidado usa o **celular** como controle.

- `index.html` — tela da TV (abra no navegador da TV/computador ligado à TV e aperte **OK**).
- `celular.html` — controle: escaneie o QR da TV, escolha um apelido, peça músicas e reaja enquanto os outros cantam. A nota sai das reações da plateia.

## Como funciona

Site 100% estático. A TV guarda o estado da festa (pessoas, fila, nota) e cada celular se conecta a ela por um de dois caminhos. **Não é preciso estar na mesma rede**: TV e celular só precisam de internet.

1. **Direto** (WebRTC, via [PeerJS](https://peerjs.com/)): é o primeiro a ser tentado. O servidor público do PeerJS só ajuda os aparelhos a se encontrarem.
2. **Ponte** (`ponte.js`): se a ligação direta não abrir em 4 segundos, as mensagens passam por servidores públicos gratuitos de MQTT ([EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker) e [HiveMQ](https://www.hivemq.com/mqtt/public-mqtt-broker/), nas portas 8084 e 8884, e [shiftr.io](https://www.shiftr.io/try), na porta 443, a mesma dos sites).

Pela ponte, apelidos, pedidos de música e reações passam por esses servidores, cifrados com uma chave tirada do código da festa. O código tem só 4 caracteres: a cifra afasta curiosos, mas não resiste a alguém decidido a quebrá-la. Não use dados pessoais como apelido.

Se a TV ficar sem conexão, ela entra em modo local e o botão **OK · Simular festa** coloca cantores de exemplo na fila.

## Vídeos das músicas (YouTube)

O catálogo fica em `catalogo.js`. Cada música tem título, artista, o código do vídeo no YouTube e, nas internacionais, um `1` no fim:

```js
["Evidências", "Chitãozinho e Xororó", "CODIGO11CHR"],
["Piano Man", "Billy Joel", "CODIGO11CHR", 1],
```

O código é o trecho depois de `v=` na URL (`youtube.com/watch?v=CODIGO11CHR`) ou depois de `youtu.be/`, sempre com 11 caracteres. Com `null`, a música toca no palco simulado.

A TV usa o player sem cookies (`youtube-nocookie.com`), começa o vídeo no **OK · Começar a música** e vai para a nota quando o vídeo acaba. Se o dono do vídeo não permite incorporar em outros sites, ou se nada começa a rodar em 20 s, a TV avisa e passa para a próxima música. Se o YouTube passar um anúncio antes, a TV espera ele terminar. Prefira versões de karaokê ou clipes do canal oficial do artista, e confira se o vídeo abre fora do YouTube.

Na vez de cada pessoa, a faixa de baixo da TV tem dois botões. **⏭ Próxima música** termina a música na hora e mostra a nota. **⏹ Encerrar** serve para quem desistiu: a vez acaba sem nota e passa para o próximo da fila. No controle remoto, as setas andam entre os botões. Enquanto a música toca nenhum botão fica selecionado, então um OK sem querer não para a música.

## Rodar localmente

```powershell
python -m http.server 8765
```

Abra `http://localhost:8765/`.

## Limitações

- O catálogo tem 2.771 músicas fixas em `catalogo.js`, sem repetidas, com vídeos dos canais [Karaokê Melhor Do Brasil](https://www.youtube.com/@KaraokeMelhorDoBrasil), [Singer! Karaokê](https://www.youtube.com/@singerkaraoke), [RapOke](https://www.youtube.com/@RapOke), [Sing King](https://www.youtube.com/@singkingkaraoke), [Musisi Karaoke](https://www.youtube.com/@MusisiKaraoke) e [Let's Sing Karaoke](https://www.youtube.com/@letsingkaraoke). Músicas novas dos canais precisam ser acrescentadas à mão.
- O Sing King não deixa a maioria dos vídeos tocar fora do YouTube. Por isso só entraram 48 músicas dele.
- No celular, a lista mostra no máximo 50 músicas por vez. Para achar uma música, use a busca.
- Os vídeos precisam de internet na TV.
- Recarregar a TV encerra a festa (novo código).
- A ponte depende de servidores públicos de terceiros, sem garantia de ficarem no ar. Se a rede da TV bloquear todos eles, a tela do código avisa que celulares de outra rede podem não entrar.
- Pela ponte, o celular leva cerca de 1 minuto para perceber que a TV foi fechada.

Bibliotecas incluídas: veja `LICENCAS-TERCEIROS.md`.
