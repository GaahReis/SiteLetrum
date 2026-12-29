# Design

> **Resumo:** uma cor chapada por momento, números e frases grandes no lugar de cartões e um livro que atravessa a página. O lilás é a cor da marca no site. Os ícones e as fontes são os do app. Sem mascotes por enquanto.

```mermaid
flowchart LR
  A["Lilás<br/>telefone"] --> B["Branco<br/>modos"] --> C["Lilás claro<br/>anotação"] --> M["Lilás<br/>metas"] --> D["Branco<br/>sequência"]
  D --> E["Noite<br/>dupla"] --> R["Branco<br/>avaliação"] --> F["Lilás<br/>stories"] --> G["Branco<br/>estante"] --> H["Cinza claro<br/>recursos e dúvidas"] --> I["Lilás<br/>fechamento"]
```

## Cores

| Token | Valor | Uso |
|---|---|---|
| `--paper`, `--soft` | `#FFFFFF`, `#F6F4FA` | Fundos neutros |
| `--lilac` | `#D8CBF6` | Abertura, stories e fechamento |
| `--mist` | `#EFEAFB` | Fundo de Anotações |
| `--butter` | `#F9DC6B` | Só o marcador da dupla. Nunca fundo de seção: o dono não gostou |
| `--night` | `#2A2140` | Leitura em dupla |
| `--ink`, `--ink-soft` | `#26222E`, `#5B5666` | Texto e texto de apoio |
| `--violet`, `--violet-deep` | `#6741C4`, `#4D2BA3` | Botões, progresso, links e foco |
| `--violet-tint` | `#E4DBF8` | Trilho, descanso e botão secundário |
| `--line-strong` | `#8B8598` | Contorno de controles |

Texto branco no botão tem mais de 4,5:1. Os três fundos do story repetem os do app: Creme, Noite e Areia. Sem gradiente, brilho ou sombra colorida. Cor nova precisa de medição de contraste e de aprovação.

## Tipografia

- **Literata:** títulos e texto das anotações. Reserva: Georgia.
- **Inter:** corpo, menu e controles. Reserva: `system-ui`.
- As fontes ficam no próprio site, em WOFF2, sem chamada ao Google Fonts.

| Papel | Tamanho | Entrelinha |
|---|---|---|
| H1 | 42 a 84 px | 1,03 |
| Frase da anotação | 44 a 116 px | 1,02 |
| Número do modo | 80 a 208 px | 1 |
| H2 | 32 a 52 px | 1,1 |
| Corpo | 17 a 19 px | 1,55 |

Use `rem` e `clamp()`, sem travar o zoom. Parágrafos têm até 60 caracteres por linha, em média.

## Layout

- **Largura útil:** até 1280 px. Margens de 16 px (até 359 px), 20 px, 32 px (a partir de 768 px) e 48 px (a partir de 1024 px).
- **Cada seção tem uma forma própria:** telefone, número gigante, frase com os cartões de anotação, minutos do dia e estante do ano nas metas, semana, linha de capítulos, capa com estrelas e reações, imagem do story, estante e lombadas que abrem um livro ao lado do telefone no fechamento. Não repita texto e cartão lado a lado em sequência.
- **Um elemento domina cada seção.** O controle fica junto do resultado que ele muda.
- **No celular:** título, texto e ação vêm antes do telefone. As opções do story ficam logo acima da imagem.
- **Entre seções:** 72 a 136 px.

## Componentes

- **Botão de loja:** fundo `--night`, texto branco, altura mínima de 60 px e ícone próprio de download, sem o logo das lojas. Desabilitado, continua sólido e diz "Em breve".
- **Botão:** pílula com altura mínima de 54 px (48 px dentro do telefone).
- **Opções em pílula:** grupo de opções nativas. A ativa fica escura, com texto branco. As de fundo mostram uma amostra da cor.
- **Resposta ao toque:** todo controle muda ao ser pressionado.
- **Aviso falado:** contagem, comentário e exemplo que mudam sozinhos são anunciados ao leitor de tela.
- **Alvo de toque:** 44 por 44 px ou mais.
- **Foco:** contorno de 3 px com afastamento de 3 px, visível nos dois fundos.
- **Dúvidas:** `details` e `summary` independentes.
- **Menu estreito:** botão "Menu" com estado expandido. Fecha ao escolher um link. Esc fecha e devolve o foco ao botão.
- **Ícones:** só os desenhos próprios do Letrum.
- **Telefone:** reto, sombra neutra e nada encostado nele. É uma composição, sem legenda, e o botão de iniciar e as três ferramentas do topo funcionam. A ferramenta aberta cobre o anel sem mudar a altura do telefone.
- **Cartão de anotação:** fundo branco, faixa colorida à esquerda e leve inclinação a partir de 640 px. O spoiler começa escondido.
- **Captura do app:** na moldura do telefone, cortada pelo fim da seção. Pode ser recortada, nunca retocada. Use uma só por seção, para o site não virar cópia do app.
- **Sem legenda de exemplo:** nenhuma imagem ou demonstração leva "Exemplo de…" na página. O nome de cada figura fica em `aria-label`, para o leitor de tela.
- **Rótulo de seção:** não use etiqueta acima do título. O título já apresenta a seção.

## Movimento

O movimento só responde a uma escolha: cor, opacidade e deslocamento de até 260 ms, sem mola. Tudo é desligado com `prefers-reduced-motion`. Sem rolagem controlada por script, avanço automático ou animação na abertura.

## Imagens

- As capas e as lombadas são desenhos próprios em SVG, com o título convertido em traço. As lombadas seguem as encadernações clássicas: nervuras, tecido estampado, filetes dourados e o nome da editora no pé. Todas ficam na mesma base, da maior para a menor, com "Letrum" do mesmo tamanho e na mesma linha. Nenhuma sobe ao passar o mouse ou ao abrir. Fotos e capturas usam WebP; captura de tela, sem perda.
- Tamanhos responsivos e dimensões reservadas.
- A primeira imagem carrega sem atraso; as demais, sob demanda.
- Imagem que repete o texto ao lado leva `alt=""`. As outras descrevem o que mostram, como "Capa do livro Frankenstein".
- Capas de livros reais só com autorização.
