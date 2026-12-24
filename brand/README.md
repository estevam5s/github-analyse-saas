# GitAnalytica · guia da marca

<img src="readme-banner.png" alt="GitAnalytica" width="100%" />

## A ideia

Um **nó de commit metade aceso, metade invertido dentro de uma placa**. A metade da esquerda é o que foi feito no código; a da direita, dentro da placa, é o mesmo nó lido pelos números. Metade código, metade métrica: o que o produto faz.

A construção segue a referência pedida (símbolo chapado dividido ao meio, duas cores fortes) sem usar nenhum elemento da marca do GitHub.

## Construção

- Grade de 256 × 256.
- Nó: anel com raio externo 60 e interno 28, centrado em (128, 128).
- Hastes: espessura 28 com pontas arredondadas (raio 14).
- Placa: metade direita, de x 128 a 224 e de y 32 a 224, cantos de raio 32.
- Na placa, o anel e a haste são vazados (`fill-rule="evenodd"`): a inversão é geometria, não sobreposição.

## Cores

| Nome | HEX | RGB | Uso |
| --- | --- | --- | --- |
| Tinta | `#0E1116` | 14 17 22 | placa do ícone, texto, fundo escuro |
| Menta | `#3DD6A3` | 61 214 163 | símbolo sobre fundo escuro |
| Verde | `#0F8A62` | 15 138 98 | símbolo e botões sobre fundo claro (contraste AA com branco) |
| Papel | `#F6F7F8` | 246 247 248 | fundos de seção |

## Tipografia

Inter (500 e 600) para o nome e os textos; JetBrains Mono para números e código. O nome é escrito sempre assim: **GitAnalytica** (G e A maiúsculos, junto).

## Arquivos

| Arquivo | Para quê |
| --- | --- |
| `simbolo.svg` | símbolo em duas cores para fundo claro (verde + tinta) |
| `simbolo-preto.svg` / `simbolo-branco.svg` | versões de uma cor |
| `icone-app.svg` | ícone de app: placa tinta com símbolo menta |
| `web/` | favicon (`.ico` e `.svg`), ícones 16, 32, 180, 192 e 512 |
| `logotipo-claro.png` / `logotipo-escuro.png` | logotipo horizontal |
| `og.png` | imagem de compartilhamento 1200 × 630 |
| `readme-banner.png` | banner do README |
| `conceitos/concepts.png` | os três caminhos estudados (A escolhido) |

No código, use `components/brand/logo.tsx`: `LogoSimbolo` (só o símbolo, aceita cor) e `LogoIcone` (placa escura com símbolo menta).

## Regras de uso

- Área de respiro: no mínimo a espessura de uma haste (28/256 da altura do símbolo) em volta.
- Tamanho mínimo: 16 px para o ícone em placa; 20 px para o símbolo solto.
- Sobre fundo escuro use menta ou branco; sobre fundo claro use verde e tinta, ou só tinta.
- Não girar, não espelhar, não separar as metades, não aplicar sombra, gradiente ou contorno.
- Não colocar o símbolo dentro de outro círculo ou forma.

## Testes feitos

- Auditoria do SVG (script da skill de logo): 2 cores, sem texto vivo, sem filtros, nota 99/100.
- Leitura em 64, 32 e 16 px na prancha de conceitos.
- Conceito C (monograma G) descartado por lembrar a marca do Google; conceito B por ler como fone de ouvido.

A checagem de marca registrada não foi feita; recomenda-se uma busca no INPI antes de registrar.
