# Design

> **Resumo:** o site usa a identidade do app: cores, fontes, ícones e componentes do Letrum. A composição lembra a edição de um livro contemporâneo, com título grande, espaço e a mesma capa atravessando as seções. Sem mascotes por enquanto.

## Cores

Base no **Ameixa**, o tema claro principal do app.

| Token | Valor | Uso |
|---|---|---|
| `--bg-app` | `#F8F0EC` | Fundo da página |
| `--bg-surface` | `#FDF8F5` | Cartões e painéis |
| `--bg-selected` | `#F3E3EE` | Opção ativa e área de demonstração |
| `--text-body` | `#2E1A2B` | Títulos e texto |
| `--text-secondary` | `#6E5A69` | Texto de apoio |
| `--action-primary` | `#6B2A5F` | Botões, links e foco |
| `--action-primary-text` | `#FFFFFF` | Texto do botão |
| `--border-subtle` | `#EADCD5` | Divisões decorativas |
| `--border-strong` | `#8E7F88` | Contorno de controles |
| `--bg-hero` | `#4A1D42` | Faixa escura da marca |
| `--text-on-hero` | `#EBD9E6` | Texto na faixa |
| `--text-on-hero-strong` | `#FBF5EA` | Título na faixa |
| `--accent-on-hero` | `#F2C46B` | Detalhe dourado, só na faixa escura |

Contraste calculado: texto no fundo 14,4:1, texto de apoio 5,6:1 (5,1:1 na área de demonstração), botão 9,9:1, contorno 3,4:1, dourado na faixa 8,3:1. **O dourado no fundo claro dá 1,4:1 e é proibido ali.**

Sem gradientes decorativos. As linhas da folha e a fita da anotação usam `linear-gradient` só para desenhar traços, como no app. Cor nova precisa de medição de contraste e de aprovação.

## Tipografia

- **Literata:** títulos e texto das anotações. Reserva: Georgia.
- **Inter:** corpo, menu e controles. Reserva: `system-ui`.
- As fontes ficam no próprio site, em WOFF2, sem chamada ao Google Fonts.

| Papel | Tamanho | Entrelinha |
|---|---|---|
| H1 | 38 a 68 px | 1,08 |
| H2 | 28 a 44 px | 1,15 |
| Corpo | 17 a 19 px | 1,55 |

Use `rem` e `clamp()`, sem travar o zoom. Parágrafos têm até 60 caracteres por linha, em média.

## Layout

| Largura | Colunas | Margem | Intervalo |
|---|---|---|---|
| 1024 px ou mais | 12, em até 1160 px | 48 px ou mais | 24 px |
| 768 a 1023 px | 8 | 32 px | 20 px |
| 360 a 767 px | 4 | 20 px | 12 px |
| até 359 px | 4 | 16 px | 12 px |

- **Abertura larga:** texto nas colunas 1 a 6 e tela do app nas 8 a 12. No celular, a ordem é título, texto, ação e tela.
- **Anotações:** a nota ocupa mais espaço que a moldura.
- **Dúvidas:** coluna de até 720 px.
- **Entre seções:** 56 a 96 px. Entre título e texto, 12 a 16 px. Até a ação, 24 px.

## Componentes

- **Botão:** altura mínima de 48 px e raio de 12 px.
- **Alvo de toque:** 44 por 44 px ou mais.
- **Foco:** contorno de 3 px com afastamento de 3 px, visível nos dois fundos.
- **Opção ativa:** contorno e marca de seleção, nunca só a cor.
- **Dúvidas:** `details` e `summary` independentes.
- **Menu estreito:** botão "Menu" com estado expandido. Fecha ao escolher um link. Esc fecha e devolve o foco ao botão.
- **Ícones:** só os desenhos próprios do Letrum.
- **Tela do app:** reta, sem telefone inclinado nem botão falso que pareça clicável.

- **Número da página:** 84, 91 e 96 em Literata, grandes, junto da tela de cada momento. São decorativos para o leitor de tela, porque a página já está escrita ao lado.

## Movimento

Só transição de opacidade de até 160 ms, desligada com `prefers-reduced-motion`. Sem rolagem controlada por script, avanço automático ou animação obrigatória na abertura.

## Imagens

- As capas fictícias são SVG, com o título convertido em traço. Fotos e capturas usam WebP ou AVIF com alternativa compatível.
- Tamanhos responsivos e dimensões reservadas.
- A primeira imagem carrega sem atraso; as demais, sob demanda.
- Imagem que repete o texto ao lado leva `alt=""`. As outras descrevem o que mostram, como "A casa de agosto em leitura, página 84".
- Capas de livros reais só com autorização.
