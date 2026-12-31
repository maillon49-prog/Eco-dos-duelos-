# Ecos do Tempo

Protótipo de RPG em português para navegador. Inclui prólogo, mapa de Aion, personagens e dois desafios programados de duelo. A arena beta usa OCGCore em um modo de combate reduzido.

## Executar localmente

Na raiz do repositório, execute `python3 -m http.server 8000 --bind 127.0.0.1` e abra http://127.0.0.1:8000/.

- `/cartas/` organiza fotos locais das cartas.
- `/ydk/` importa e exporta listas e empacota fotos fornecidas pelo usuário.

O progresso e as fotos ficam no navegador. As ilustrações das cartas não acompanham o projeto.

## Arena beta

`duelo/` executa OCGCore no navegador via WebAssembly. Este modo reduzido usa 4000 LP, treze cartas de cada lado e adversário automático. Os monstros funcionam como monstros normais, com atributos e tipos simplificados. A magia Raigeki usa uma implementação local em Lua. Esta versão não simula os três decks completos. No álbum, arquivos ZIP de fotos permitem importar os códigos dos três decks. As fotos e os dados do jogador não são enviados ao repositório.

### Componentes e fontes

- [OCGCore de Edoardo Lolletti e colaboradores](https://github.com/edo9300/ygopro-core), AGPL-3.0 ou posterior, veja `duelo/vendor/CORE-LICENSE`.
- [ocgcore-wasm 0.1.7](https://github.com/n1xx1/ocgcore-wasm), wrapper MIT, veja `duelo/vendor/LICENSE.md`. O pacote npm contém a compilação síncrona usada na arena. Para obter as fontes do motor, use o submódulo cpp/ygo da versão correspondente do wrapper.
- [fflate 0.8.4](https://github.com/101arrowz/fflate), MIT, veja `cartas/fflate-LICENSE.txt`.

### GitHub Pages

A raiz é estática. No repositório do jogo, abra Settings → Pages → Deploy from a branch → main → / (root) → Save. Para GitHub Free, o repositório precisa ser público. O histórico, as imagens dos personagens e as listas incluídas no repositório também ficam visíveis. Não inclua fotos privadas nos commits.
