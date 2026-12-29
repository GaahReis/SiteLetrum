# Design

> **Resumo:** cada seção de destaque é um painel com as cores e o desenho de um livro. A fita marcadora é o elemento que se repete: mostra a página em que a pessoa parou, os dias de leitura e o capítulo de cada leitor. Os ícones e as fontes são os do app. Sem mascotes por enquanto.

```mermaid
flowchart LR
  A["Lilás<br/>os cinco livros"] --> B["Branco<br/>frases e hábito"] --> C["Lilás claro<br/>sequência"]
  C --> D["Noite<br/>Drácula"] --> E["Azul-claro<br/>Alice"] --> F["Terracota<br/>Orgulho e preconceito"]
  F --> G["Branco<br/>avaliação, Biblioteca e dúvidas"] --> H["Roxo<br/>fechamento"]
```

## Cores

| Token ou seção | Valor | Uso |
|---|---|---|
| `--paper`, `--soft` | `#FFFFFF`, `#F6F4FA` | Página e toque nos controles |
| `--lilac` | `#D8CBF6` | Abertura |
| `--mist` | `#EFEAFB` | Sequência |
| `--ink`, `--ink-soft` | `#26222E`, `#5B5666` | Texto, texto de apoio e estante |
| `--violet`, `--violet-deep` | `#6741C4`, `#4D2BA3` | Botões, fitas, links, foco e fechamento |
| `--violet-tint` | `#E4DBF8` | Trilho e descanso |
| `--line-strong` | `#8B8598` | Contorno de controles |
| Drácula | `#2A1B2E` | Painel da leitura |
| Alice | `#C4E2E9` | Painel das anotações |
| Orgulho e preconceito | `#B0452A` | Painel de Ler junto |

Na abertura, o fundo acompanha o livro escolhido. Amarelo só dentro dos desenhos, nunca como fundo de seção: o dono não gostou. Os três fundos da imagem para compartilhar repetem os do app. Sem gradiente nem brilho. Cor nova precisa de medição de contraste e de aprovação.

## Tipografia

- **Literata:** títulos. O itálico é a voz de quem lê: frases, comentário e resenha. Reserva: Georgia.
- **Inter:** corpo, menu e controles. Reserva: `system-ui`.
- As fontes ficam no próprio site, em WOFF2, sem chamada ao Google Fonts.

| Papel | Tamanho | Entrelinha |
|---|---|---|
| H1 | 46 a 100 px | 0,98 |
| Título do hábito e do fechamento | 38 a 96 px | 1 a 1,04 |
| H2 dos painéis | 36 a 68 px | 1,04 |
| Frase de quem lê | 26 a 46 px | 1,12 |
| Corpo | 17 a 19 px | 1,55 |

Use `rem` e `clamp()`, sem travar o zoom. Parágrafos têm até 60 caracteres por linha, em média.

## Layout

- **Seção aberta** (`.open`): direto na página, até 1280 px. **Painel** (`.panel`): cantos arredondados, quase toda a largura da tela, até 1600 px.
- **Um elemento domina cada seção:** os livros, as frases, a estante que enche, as fitas, o castelo, o coelho, o pavão e a imagem para compartilhar.
- **O controle fica junto do resultado que ele muda.** No celular, o telefone vem antes das ferramentas, para a resposta aparecer logo acima do toque.
- **As cenas saem das capas.** São decorativas (`alt=""`) e nunca ficam atrás de texto.
- **Entre seções abertas:** 72 a 136 px.

## Componentes

- **Botão:** pílula com altura mínima de 54 px (48 px dentro do telefone).
- **Opções em pílula:** grupo de opções nativas. A ativa fica escura, com texto branco. As de fundo mostram uma amostra da cor.
- **Resposta ao toque:** todo controle muda ao ser pressionado.
- **Aviso falado:** contagem, comentário e exemplo que mudam sozinhos são anunciados ao leitor de tela.
- **Alvo de toque:** 44 por 44 px ou mais.
- **Foco:** contorno de 3 px com afastamento de 3 px, branco nos painéis escuros.
- **Dúvidas:** `details` e `summary` independentes.
- **Menu estreito:** botão "Menu" com estado expandido. Fecha ao escolher um link. Esc fecha e devolve o foco ao botão.
- **Ícones:** só os desenhos próprios do Letrum.
- **Telefone:** só na seção Leitura, para o site não virar cópia do app. O botão de iniciar funciona, e a ferramenta aberta cobre o anel sem mudar a altura.
- **Fita:** retângulo com corte em V na ponta. Roxa para a pessoa que lê, creme para a outra.
- **Livro da abertura:** opção nativa com a capa como rótulo. As setas do teclado trocam o livro.
- **Captura do app:** na moldura do telefone, cortada pelo fim da seção e com legenda. Pode ser recortada, nunca retocada. Use uma só por seção, para o site não virar cópia do app.
- **Rótulo de seção:** não use etiqueta acima do título. O título já apresenta a seção.

## Movimento

O movimento responde a uma escolha ou à rolagem de quem lê. Escolhas levam até 420 ms, sem mola. Na rolagem, só o coelho sobe e a cauda do pavão abre, em CSS e onde o navegador aceita. Tudo é desligado com `prefers-reduced-motion`. Sem avanço automático.

## Imagens

- As capas são desenhos próprios em SVG, com o título convertido em traço. Fotos e capturas usam WebP; captura de tela, sem perda.
- Tamanhos responsivos e dimensões reservadas.
- A primeira imagem carrega sem atraso; as demais, sob demanda.
- Imagem que repete o texto ao lado leva `alt=""`. As outras descrevem o que mostram, como "Capa do livro Frankenstein".
- Capas de livros reais só com autorização.
