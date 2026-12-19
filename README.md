# Christmas World · V2

Entre na vila, abra a oficina, escolha um enfeite e toque nos galhos. Volte à vila, encontre um presente e use **Usar na árvore**. Na oficina, **Criar cartão** leva a decoração para um PNG de 1080 × 1350. No teclado, use Tab para focar a árvore, setas para posicionar, Enter para colocar ou selecionar e Delete para remover.

## Rodar

Com Python 3.10+ e a base de fusos IANA, execute na raiz do repositório.

```sh
python -m pip install -r requirements.txt
python app.py
```

Abra [a prévia local](http://127.0.0.1:8000/). No Windows com o runtime do Codex, use também `.\preview.ps1`. Encerre com Ctrl+C. Para simular a virada em desenvolvimento, rode `python app.py --dev-at 2026-12-01T23:59:50`. Esse modo escuta apenas no endereço de loopback. Reinicie sem o argumento para voltar ao relógio real.

## Decisões

- A interface em módulos substitui o iframe para manter a rádio tocando e compartilhar a árvore entre oficina e cartões. Canvas gera a prévia e os PNGs. Os três cenários são ilustrações geradas para o projeto e comprimidas em WebP.
- O servidor Python original serve apenas `public/` e a API. `advent.py` usa America/Sao_Paulo e valida cada abertura. `content.py` e `public/data.js` separam o conteúdo. No Windows, tzdata fornece os fusos.
- Árvore, álbum, visitas anuais, rascunho e preferências ficam no localStorage deste navegador. Reiniciar a caça preserva a decoração aplicada. O compartilhamento depende do navegador.
- Web Audio sintetiza sob demanda arranjos instrumentais próprios de Jingle Bells, Silent Night e Deck the Halls. Não há gravações externas nem reprodução automática.

## Testes

`python -m unittest -v` testa viradas de data, contagem, 24 recompensas e autorização HTTP. Com o servidor ativo e Chrome instalado, em outro terminal execute os testes de interface. Node é usado apenas na automação.

```sh
npm install --no-save --package-lock=false playwright
node flow.cjs
```

O roteiro usa 360 × 760 e 390 × 844 com toque emulado e 1366 × 768 no desktop. Cobre decoração, presentes, recarga, PNGs, rádio, Advento, preferências, foco e falhas. Para testar as recompensas fora de dezembro, inicie o servidor com `--dev-at`.
