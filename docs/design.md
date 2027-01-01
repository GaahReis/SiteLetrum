# Design

> **Resumo:** o livro escolhido na estante e o mesmo telefone seguem a pessoa pela página, e o fundo alterna entre duas cores: página de livro e roxo do app. Ícones, fontes e mascotes são os do app.

```mermaid
flowchart LR
  A["Página<br/>estante, tempo e meta"] --> B["Roxo<br/>sessão e Ler junto"] --> C["Página<br/>avaliação e story"] --> D["Roxo<br/>conquistas"] --> E["Página<br/>Biblioteca e dúvidas"] --> F["Roxo<br/>fechamento"]
```

## Cores

| Token | Valor | Uso |
|---|---|---|
| `--paper` | `#F8F0ED` | Página de livro: fundo claro das seções, do cabeçalho, do rodapé e do Fale conosco |
| `--purple` | `#3D2C66` | Roxo do app: sessão, Ler junto, conquistas e fechamento |
| `--screen`, `--soft` | `#F5F1FC`, `#E6DDF8` | Tela do telefone e cartões dentro dela |
| `--lilac`, `--mist` | `#D8CBF6`, `#D3C6F1` | Opção ativa no roxo e cartões do telefone |
| `--night` | `#2A2140` | Botões de loja |
| `--ink`, `--ink-soft` | `#26222E`, `#4A4456` | Texto e texto de apoio |
| `--violet`, `--violet-deep` | `#5A35B5`, `#4D2BA3` | Botões, progresso, links e foco |
| `--violet-tint` | `#E4DBF8` | Trilho, descanso e botão secundário |
| `--line-strong` | `#736B85` | Contorno de controles |

Uma seção só usa `--paper` ou `--purple` como fundo. Texto branco no botão tem mais de 4,5:1. Os três fundos do story repetem os do app: Creme, Noite e Areia. Sem gradiente, brilho ou sombra colorida. Cor nova precisa de medição de contraste e de aprovação.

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
- **Telas largas** (900 por 560 px ou mais): o texto rola, e o telefone fica parado e troca de tela. No Ler junto, dois telefones ficam lado a lado a partir de 1100 px.
- **Telas estreitas:** texto, controle e telefone em sequência. No Ler junto, abaixo de 700 px, saem as molduras de telefone: a parte de cada pessoa fica uma embaixo da outra, como em uma conversa, com a legenda de quem fez o quê.
- **Página de um assunto** (`ler-junto.html`): as mesmas peças, paradas. A estante vira a linha dos capítulos, e cada mascote fica sobre o que já terminou; cada cena mostra os próprios telefones, sem depender da rolagem.
- **O comentário da Thata** é o envelope na linha de leitura do cabeçalho. Fica na posição exata em que o comentário abre.
- **Um elemento domina cada cena.** O controle fica junto do resultado que ele muda.
- **Entre seções:** 72 a 136 px.

## Componentes

- **Botão de loja:** fundo `--night`, texto branco e altura mínima de 60 px. Só existe com link.
- **Botão:** pílula com altura mínima de 54 px (48 px dentro do telefone).
- **Conquistas:** a escolhida aparece grande, e as seis ficam em uma prateleira, como os livros da abertura. É um grupo de opções nativas. Sem JavaScript, as seis aparecem com nome e critério.
- **Opções em pílula:** grupo de opções nativas. Nas partes claras, o fundo é branco. A ativa fica escura, com texto branco. As de fundo mostram uma amostra da cor.
- **Resposta ao toque:** todo controle muda ao ser pressionado.
- **Aviso falado:** contagem, comentário e exemplo que mudam sozinhos são anunciados ao leitor de tela.
- **Alvo de toque:** 44 por 44 px ou mais.
- **Foco:** contorno de 3 px com afastamento de 3 px, visível nos dois fundos.
- **Dúvidas:** `details` e `summary` independentes, em duas colunas a partir de 900 px. Abrir uma pergunta move só a coluna dela.
- **Menu estreito:** botão "Menu" com estado expandido. Fecha ao escolher um link. Esc fecha e devolve o foco ao botão.
- **Ícones:** só os desenhos próprios do Letrum. As exceções são os símbolos do Google Play, da Apple, do Instagram, do Telegram e da Amazon, nos botões que levam a cada um. Seguem o desenho atual de cada marca, sem mudar formas nem cores (origem: gilbarbara/logos e Simple Icons, CC0).
- **Telefone:** composição, sem legenda, com sombra neutra. A tela é sempre clara, também sobre o roxo, para se destacar do fundo. Só o cartão do comentário aberto passa da borda.
- **Lombada:** opção nativa do grupo "Qual livro você quer começar?". A escolhida gira e mostra a capa.
- **Meta do dia:** mostrador com 60 traços, um por minuto.
- **Sem legenda de exemplo:** nenhuma imagem ou demonstração leva "Exemplo de…" na página. O nome de cada figura fica em `aria-label`, para o leitor de tela.
- **Rótulo de seção:** não use etiqueta acima do título. O título já apresenta a seção.

## Movimento

- A rolagem é a do navegador, sem prender nem acelerar. O script só lê a posição e escreve `--p` (0 a 1) em cada cena.
- Tudo anda para a frente e para trás. `data-at` e `data-until` marcam o ponto em que um elemento aparece ou some.
- Escreva variáveis no elemento que as usa, nunca no `body`: lá, cada quadro recalcula a página inteira.
- O que sai some na hora e só o que entra se move. Dois textos nunca dividem o mesmo lugar, nem durante a troca.
- A cor da seleção é transparente: as linhas dos títulos se encostam, e uma cor sólida cobriria a de cima.
- Com `prefers-reduced-motion`, cada cena aparece no estado final, sem transição.

## Imagens

- As capas são ilustrações em WebP: `cover-<livro>.webp` (560 por 840) e `cover-<livro>-small.webp` (200 por 300), usada nas miniaturas e antes de a página terminar de carregar. As lombadas também são ilustrações em WebP (`spine-<livro>.webp`), todas com a mesma largura. A altura muda de livro para livro, e "Letrum" fica do mesmo tamanho e na mesma linha em todas.
- Tamanhos responsivos e dimensões reservadas.
- A primeira imagem carrega sem atraso; as demais, sob demanda.
- Imagem que repete o texto ao lado leva `alt=""`. As outras descrevem o que mostram, como "Capa do livro Frankenstein".
- Capas de livros reais só com autorização.
