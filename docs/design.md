# Design

> **Resumo:** o site tem identidade própria, clara e convidativa: fundo quase branco, lilás nas ações, blocos em tons pastel e capas coloridas. Cada seção traz um exemplo que a pessoa pode clicar. Os ícones e as fontes são os do app. Sem mascotes por enquanto.

## Cores

| Token | Valor | Uso |
|---|---|---|
| `--bg` | `#FAF9F5` | Fundo da página |
| `--surface` | `#FFFFFF` | Cartões e controles |
| `--ink` | `#26222E` | Títulos, texto e moldura do telefone |
| `--ink-soft` | `#5F5A6B` | Texto de apoio |
| `--violet` | `#7450D0` | Botões, opção ativa e progresso |
| `--violet-deep` | `#5A37B3` | Marca, links, foco e botão sob o cursor |
| `--lilac`, `--lilac-strong` | `#EFEAFB`, `#DCD1F7` | Blocos de Stories e fechamento |
| `--peach`, `--peach-ink` | `#FFE9D8`, `#9A4210` | Sequência |
| `--mint`, `--mint-ink` | `#E0F2E8`, `#12633F` | Leitura em dupla |
| `--sky`, `--sky-ink` | `#E2EFFA`, `#0B5A7A` | Biblioteca |
| `--butter` | `#FDEEB5` | Anotação |
| `--line`, `--line-strong` | `#E7E3EE`, `#8B8598` | Divisões e contorno de controles |

Texto branco no botão: 5,5:1. O lilás claro das referências (`#9575E5`) dá 3,5:1 com branco e fica fora dos botões. Cada tom pastel só recebe a tinta do próprio par ou `--ink`. Os três fundos do story repetem os do app: Creme, Noite e Areia.

Gradiente só no fundo da abertura e no fechamento. Cor nova precisa de medição de contraste e de aprovação.

## Tipografia

- **Literata:** títulos e texto das anotações. Reserva: Georgia.
- **Inter:** corpo, menu e controles. Reserva: `system-ui`.
- As fontes ficam no próprio site, em WOFF2, sem chamada ao Google Fonts.

| Papel | Tamanho | Entrelinha |
|---|---|---|
| H1 | 40 a 72 px | 1,04 |
| H2 | 30 a 46 px | 1,12 |
| Corpo | 17 a 19 px | 1,55 |

Use `rem` e `clamp()`, sem travar o zoom. Parágrafos têm até 60 caracteres por linha, em média.

## Layout

- **Largura útil:** até 1184 px. Margens de 16 px (até 359 px), 20 px, 32 px (a partir de 768 px) e 48 px (a partir de 1024 px).
- **A partir de 900 px:** texto de um lado e exemplo do outro, com o lado alternando. Antes disso, uma coluna, com o texto primeiro.
- **Ritmo:** seções abertas no fundo claro alternam com blocos coloridos de cantos grandes.
- **Abertura:** título e ação à esquerda, telefone à direita. Os cartões flutuantes não cobrem texto.
- **Dúvidas:** coluna de até 768 px.
- **Entre seções:** 64 a 112 px.

## Componentes

- **Botão:** altura mínima de 56 px (48 px dentro do telefone) e raio de 18 px.
- **Opções em pílula:** grupo de opções nativas. A ativa fica preenchida, com texto branco.
- **Cartão:** branco, raio de 24 a 32 px.
- **Alvo de toque:** 44 por 44 px ou mais.
- **Foco:** contorno de 3 px com afastamento de 3 px, visível nos dois fundos.
- **Dúvidas:** `details` e `summary` independentes.
- **Menu estreito:** botão "Menu" com estado expandido. Fecha ao escolher um link. Esc fecha e devolve o foco ao botão.
- **Ícones:** só os desenhos próprios do Letrum.
- **Telefone:** reto. É uma composição marcada como "Exemplo de leitura", e o botão de iniciar funciona.
- **Rótulo de seção:** não use etiqueta acima do título. O título já apresenta a seção.

## Movimento

Só transição de opacidade e cor de até 160 ms, desligada com `prefers-reduced-motion`. Sem rolagem controlada por script, avanço automático ou animação obrigatória na abertura.

## Imagens

- As capas fictícias são SVG, com o título convertido em traço. Fotos e capturas usam WebP ou AVIF com alternativa compatível.
- Tamanhos responsivos e dimensões reservadas.
- A primeira imagem carrega sem atraso; as demais, sob demanda.
- Imagem que repete o texto ao lado leva `alt=""`. As outras descrevem o que mostram, como "Capa do livro A casa de agosto".
- Capas de livros reais só com autorização.
