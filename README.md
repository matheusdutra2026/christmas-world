# Christmas World · V2

Entre na vila, abra a oficina, escolha um enfeite e toque nos galhos. Volte à vila, encontre um presente e use **Usar na árvore**. Na oficina, **Criar cartão** (ou **Salvar cena como cartão** depois de acender) leva a decoração para um PNG de 1080 × 1350. No teclado, use Tab para focar a árvore, setas para posicionar, Enter para colocar ou selecionar e Delete para remover.

## Rodar

Com Python 3.10+ e a base de fusos IANA, execute na raiz do repositório.

```sh
python -m pip install -r requirements.txt
python app.py --local-port 8021
```

Abra [a prévia local](http://127.0.0.1:8021/). No Windows com o runtime do Codex, use também `.\preview.ps1`. Encerre com Ctrl+C. Para simular a virada em desenvolvimento, rode `python app.py --local-port 8021 --dev-at 2026-12-01T23:59:50`. Esse modo escuta apenas no endereço de loopback. Reinicie sem o argumento para voltar ao relógio real.

## Decisões

- A interface em módulos substitui o iframe para manter a rádio tocando e compartilhar a árvore entre oficina e cartões. Canvas gera a prévia e os PNGs. Os três cenários são ilustrações geradas para o projeto e comprimidas em WebP.
- O servidor Python original serve apenas `public/` e a API. `advent.py` usa America/Sao_Paulo e valida cada abertura. `content.py` e `public/data.js` separam o conteúdo. No Windows, tzdata fornece os fusos.
- Árvore, álbum, visitas anuais, rascunho e preferências ficam no localStorage deste navegador. Reiniciar a caça preserva a decoração aplicada. O compartilhamento depende do navegador.
- Web Audio sintetiza sob demanda arranjos instrumentais próprios de Jingle Bells, Silent Night e Deck the Halls. Não há gravações externas nem reprodução automática.

## Novidades da 2.1

- Encontre os enfeites, leia as histórias no álbum e procure o sinal `>_` da praça. Na Oficina Secreta, comece com `ajuda`. O terminal só mostra desenhos e respostas locais.
- Ao acender, as luzes sobem pelos galhos. Em Ajustes, **Reduzir animações** mostra a cena pronta. Nos cartões, escolha um dos quatro estilos, gere outra sugestão ou escreva. A prévia acompanha a edição.
- Em Rádio → Colar link, use links HTTPS de vídeos ou playlists de youtube.com, youtu.be e music.youtube.com ou de faixas e playlists de open.spotify.com. Os [players incorporados do YouTube](https://developers.google.com/youtube/iframe_api_reference) e [Spotify Embeds](https://developer.spotify.com/documentation/embeds) carregam sob demanda. O app abre o player em uma WebView separada, sem ponte de imagens. Os serviços podem restringir o conteúdo a prévias, exigir login ou bloquear a incorporação. Há opção de abrir no serviço e voltar à rádio local. Não há download de áudio desses serviços.

## Testes

`python -m unittest -v` testa viradas de data, contagem, 24 recompensas e autorização HTTP. Com o servidor ativo e Chrome instalado, em outro terminal execute os testes de interface. Node é usado apenas na automação.

```sh
npm install --no-save --package-lock=false playwright
node flow.cjs
node review.cjs
```

O roteiro usa 360 × 760 e 390 × 844 com toque emulado e 1366 × 768 no desktop. Cobre decoração, presentes, recarga, PNGs, rádio, Advento, preferências, foco e falhas. Para testar as recompensas fora de dezembro, inicie o servidor com `--dev-at`.

## APK de teste

Android 10 ou posterior, ARM64 ou x86-64, com Android System WebView atualizado. O APK inclui os cenários, a rádio e o Python via Chaquopy. A API local aplica as mesmas regras do site, usando o relógio do dispositivo em America/Sao_Paulo. O conteúdo da vila e as frases ficam no pacote. A primeira execução em um Android físico ainda precisa ser validada. Alterar o relógio do Android pode alterar as liberações locais. A coleção do aplicativo é independente do navegador.

Para compilar, use JDK 17 ou 21, Android SDK 35 com Build Tools 34.0.0 e Python 3.12 no PATH (ou defina BUILD_PYTHON com o caminho do executável). Defina ANDROID_HOME e JAVA_HOME. Na raiz, execute no Windows:

```powershell
.\android\gradlew.bat -p android assembleDebug
```

O Gradle gera `android/build/outputs/apk/debug/ChristmasWorld-debug.apk`. A assinatura de depuração serve para testes. Para conferir no Android, salve uma árvore e um cartão em **Imagens → Christmas World**, abra o compartilhamento e confira o progresso depois de fechar e reabrir o app. O teste web simula a ponte de exportação.

Para instalar no celular, transfira o APK, toque no arquivo e confirme a instalação. Caso o Android solicite, permita a instalação apenas para a origem usada e revogue essa autorização depois. Para o teste de primeira abertura, use um perfil limpo e **ative o modo avião antes de abrir**. Consulte o [diagnóstico e roteiro Android](android/VALIDACAO.md), que também traz o teste offline do conteúdo extraído.

## Publicar futuramente no Render

O serviço atual deve permanecer como está até a confirmação do responsável. Estas instruções não disparam publicação.

1. Revise o PR da branch `v2/vila-ilustrada`, rode os testes e registre o commit em produção para eventual reversão. Confira no painel a branch e a opção de deploy automático **antes** de qualquer merge. Um push na branch monitorada pode disparar publicação.
2. Após aprovação explícita da publicação, configure um [Web Service Python](https://render.com/docs/web-services) com raiz na pasta do repositório. Para validar em separado, use um serviço de homologação que não substitua o domínio público. Selecione a branch aprovada, mantenha deploy manual e use os comandos abaixo.
   - Build — `python -m pip install -r requirements.txt`
   - Início — `python app.py`
   - Health check — `/api/natal`
3. Deixe o Render fornecer `PORT`. O servidor escuta em `0.0.0.0` quando a porta está definida. Não use `--dev-at`. Não há etapa Node ou Gradle no site. Somente `public/` e as rotas da API são servidas.
4. Inicie o deploy autorizado. No endereço HTTPS, confira a data em São Paulo, um dia bloqueado, a oficina, a prévia de PNG e os links externos. Se houver regressão, reverta para o deploy anterior registrado. Um merge na `main` exige aprovação própria.
