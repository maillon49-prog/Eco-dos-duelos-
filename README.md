# Ecos do Tempo

RPG em português com prólogo, mapa de Aion e duelos individuais contra o computador. [Jogar no navegador](https://maillon49-prog.github.io/Eco-dos-duelos-/).

## História e tela cheia

Continuar usa o nome, a cena e as marcas em `aion1` no navegador. Rever abertura não altera esse progresso. A afinidade é lida separadamente de `aionBonds`. A versão das páginas não faz parte do save. Ao publicar uma versão nova, aumente o número em `version.txt` e na comparação em `index.html`, e atualize os identificadores dos arquivos alterados.

Em navegadores com suporte, Tela cheia fica no título e no menu do turno. Em paisagem, a conversa mostra os dois participantes. Em retrato, destaca quem está falando.

## Arena

Em `duelo/`, você usa Mitsurugi contra Kael (Sabre-X). Em `duelo/?rival=selene`, Selene usa Força Celeste. Cada partida começa com 8.000 PV, cinco cartas e embaralhamento novo. Você começa. OCGCore processa as regras, os scripts e as respostas. O adversário usa uma estratégia simples em JavaScript. Os dois desafios guiados do menu continuam separados do motor.

Toque na carta para abrir as ações daquela cópia ou na imagem grande para ampliar. O brilho azul indica uma jogada disponível, o dourado uma ativação e o laranja um ataque. Toque em Extra, Cem. ou Ban. para consultar a pilha. As cartas disponíveis aparecem primeiro.

Deslize a lista de alvos e materiais, marque as cartas e confirme. Use Ver mesa para recolher o painel e Voltar à escolha para recuperar a seleção. Para posicionar uma carta, toque em uma zona iluminada. Na barra central, Bat inicia a batalha, P2 abre a segunda fase principal e Fim encerra o turno. O menu de turno mostra o histórico. Use Passar para recusar uma resposta opcional. Em seleções múltiplas marque as cartas e confirme. A partida não é salva ao sair.

As 105 imagens enviadas para este projeto ficam em `pics/`. As substituições opcionais do álbum e o progresso da história ficam no navegador. Os textos das 105 cartas em português brasileiro foram conferidos no [banco oficial da Konami](https://www.db.yugioh-card.com/yugiohdb/card_search.action?request_locale=pt). As imagens mantêm o idioma original. Esta integração não implementa todas as mensagens possíveis de outras cartas do jogo.

## Executar localmente

Execute `python3 -m http.server 8000 --bind 127.0.0.1` na raiz e abra http://127.0.0.1:8000/. Os testes em `tests/idioma.py`, `tests/story.py`, `tests/arena.py` e `tests/positions.py` usam Python com Playwright e Chromium.

### Componentes e fontes

- [OCGCore de Edoardo Lolletti e colaboradores](https://github.com/edo9300/ygopro-core), AGPL-3.0 ou posterior, veja `duelo/vendor/CORE-LICENSE`.
- [ocgcore-wasm 0.1.7](https://github.com/n1xx1/ocgcore-wasm), wrapper MIT, veja `duelo/vendor/LICENSE.md`. O pacote npm contém a compilação síncrona usada na arena. Para obter as fontes do motor, use o submódulo cpp/ygo da versão correspondente do wrapper.
- [fflate 0.8.4](https://github.com/101arrowz/fflate), MIT, veja `cartas/fflate-LICENSE.txt`.

- [Project Ignis CardScripts](https://github.com/ProjectIgnis/CardScripts), scripts Lua incluídos em `duelo/rules.json` (AGPL, veja `duelo/COPYING`), com [BabelCDB](https://github.com/ProjectIgnis/BabelCDB) para os dados das cartas e identificadores da Konami via YGOPRODeck. O pacote inclui os três YDK de `ydk/`, dados de duas fichas e códigos de referência das artes alternativas.

O site estático é publicado pela raiz de `gh-pages`. Para trocar scripts ou dados, atualize também o pacote local de regras. Eles não são atualizados automaticamente.
