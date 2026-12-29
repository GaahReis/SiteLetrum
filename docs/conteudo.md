# Conteúdo

> **Resumo:** a página convida quem parou um livro no meio a voltar para ele. A leitura de "A casa de agosto" atravessa a página: começa na 84, ganha uma anotação, é comentada em dupla, vira resenha e termina na estante.

```mermaid
flowchart LR
  A["Abertura<br/>página 84"] --> B["Modos<br/>até a página 96"] --> C["Anotação<br/>página 81"] --> D["Sequência<br/>14 dias"]
  D --> E["Ler junto<br/>capítulo 8"] --> F["Stories<br/>resenha"] --> G["Biblioteca<br/>em Lidos"] --> H["Recursos e dúvidas"] --> I["Fechamento"]
```

O livro de exemplo é a obra fictícia **"A casa de agosto"**, com capa própria. Nenhuma frase é atribuída a autor, livro ou leitor real.

## Seções

| Seção | Âncora | Título | Texto |
|---|---|---|---|
| Abertura | `#inicio` | Volte para o livro que ficou pela metade. | O Letrum é um app que guarda sua página, conta seu tempo de leitura e mostra quantos dias seguidos você leu. |
| Modos | `#como-funciona` | Hoje dá tempo de ler quanto? | Leia por alguns minutos, por um número de páginas ou até a hora que você escolher. Também dá para começar sem marcar nada. |
| Anotações | `#anotacoes` | Eu já desconfiava dele na página 81. | Anote uma teoria enquanto lê. Quando chegar ao fim do livro, volte às suas anotações para ver se acertou. |
| Sequência | `#sequencia` | Ficou um dia sem ler? A sequência continua. | Você pode pausar por até 3 dias seguidos. Quando volta a ler, recupera as pausas. |
| Ler junto | `#ler-junto` | Leia em dupla, sem levar spoiler. | Convide uma pessoa para ler o mesmo livro. O comentário dela só aparece quando você termina o capítulo. |
| Stories | `#stories` | Terminou o livro? Conte nos stories. | O Letrum transforma sua resenha em uma imagem pronta para compartilhar. |
| Biblioteca | `#biblioteca` | Depois, ele ganha um lugar na estante. | O livro entra em Lidos e na meta do ano. Os outros continuam na página em que você parou. |
| Outros recursos | sem âncora | Antes, durante e depois da leitura | Goodreads, código de barras, dicionário, tradutor, sons e retrospectiva |
| Dúvidas | `#duvidas` | Dúvidas sobre o Letrum | Perguntas abaixo |
| Fechamento | sem âncora | Qual livro você vai terminar primeiro? | Muda com o estado de publicação |

O menu leva a Como funciona, Sequência, Ler junto, Biblioteca e Dúvidas.

### Modos de leitura

Grupo de opções nativas com a legenda "Experimente os modos de leitura". Começa em Tempo e não avança sozinho. Sem JavaScript, os cinco exemplos aparecem em sequência.

- **Tempo:** Você tem 10 minutos antes de sair. Escolha esse tempo no app.
- **Pomodoro:** No modo Tempo, ligue o Pomodoro para ler 25 minutos e pausar 5.
- **Páginas:** Da página 84 até a 96, faltam 12 páginas.
- **Livre:** Comece a ler e marque onde parou quando terminar.
- **Despertador:** Escolha a hora de parar e o despertador avisa.

### Reações

Junto de Stories, depois do fim do livro. Título "E a leitura, como foi?" e texto "Na ficha do livro, escolha as reações que combinam com ela.". Exemplos com os nomes do app: Chorei, Surtei, Me apaixonei e Obra-prima. As reações de exemplo dizem como foi a leitura inteira.

### Exemplos

- **Telefone:** sessão de "A casa de agosto", página 84 de 240, com meta de 25 minutos. O cronômetro e o anel andam de verdade. Os ícones do topo abrem Dicionário ("fresta", com definição escrita para o site), Tradutor (uma frase do inglês para o português) e Som ambiente, com Lo-fi marcado. O site não toca som nem consulta serviço.
- **Anotações:** recorte da tela Anotações do app, com três itens de "A casa de agosto". A pergunta da página 81 é a mesma da frase grande.
- **Sequência:** 14 dias. "Registrar leitura de hoje" leva a 15 e pode ser desfeito.
- **Stories:** resenha fictícia de "A casa de agosto", com os fundos Creme, Noite e Areia.
- **Ler junto:** Nina, pessoa fictícia, comentou no capítulo 8. O comentário aparece ao tocar em "Terminei o capítulo 8".
- **Biblioteca:** começa em Lidos, com "A casa de agosto" recém-concluído, "O rádio da vizinha", "Nove pedras pequenas" e "Quintal sem muro", os 4 de 12 livros da meta. Lendo tem "O mapa das marés" (27 de 180, 15%).

Sem JavaScript, os exemplos aparecem completos e os botões somem.

### Dúvidas

- **O Letrum vem com os livros?** Não. Você lê o livro que já tem e usa o Letrum para registrar a leitura.
- **Posso usar com um livro de papel?** Sim. Procure o livro no app e marque a página em que parou.
- **Preciso usar o cronômetro?** Não. Escolha o modo Livre e registre a página quando terminar.
- **Posso acompanhar dois livros ao mesmo tempo?** Sim. Abra o livro que vai ler para atualizar a página dele.

"Quanto custa?" e "Quem pode ver minhas anotações?" só entram com o texto confirmado pelo dono.

## Fidelidade ao app

| Assunto | Como o app faz | No site |
|---|---|---|
| Sequência | Aceita até 3 dias seguidos sem leitura. A pausa não aumenta a contagem | Não chamar de "ofensiva" |
| Stories | Gera imagem da sessão, da avaliação e da resenha | Não prometer cartão de citação, que não existe |
| Ler junto | Só duas pessoas, com convite e conta | Não falar em grupo nem clube |
| Filtros da Biblioteca | Lendo, Lidos, Favoritos | Nunca "Concluídos" |
| Anotação | Texto com página opcional | Mostrar "Se ele nunca entrou na casa, como sabia da gaveta?" com "Página 81", como na tela do app |
| Reações | Pertencem à leitura e ficam na ficha do livro | Apresentar separadas da anotação |
| Pomodoro | É um interruptor dentro de Tempo, com 25 minutos de leitura e 5 de pausa | Dizer que ele se liga no modo Tempo |
| Dicionário | Abre no topo da sessão. Busca uma palavra em português e precisa de internet | Dizer que usa internet |
| Tradutor | Abre no topo da sessão. Traduz no aparelho e pode baixar os idiomas no primeiro uso | Não prometer que funciona em todo aparelho |
| Som ambiente | Seis opções: Lareira, Chuva, Natureza, Lo-fi, Jazz e Piano. Pausa e volta com o cronômetro | Usar esses nomes |
| Despertador | Toca no horário escolhido e a sessão continua até a pessoa concluir | Não dizer que a leitura termina sozinha |
| Meta anual | Conta os livros concluídos no ano | A contagem combina com a estante de exemplo |

## Ações por estado de publicação

| Estado | Abertura | Fim da página |
|---|---|---|
| **Prévia** (atual) | "Ver como funciona" | "O Letrum para Android está em preparação." |
| **Android publicado** | "Ver na Google Play" e, como link secundário, "Ver como funciona" | "Adicione seu livro ao Letrum para Android e marque a página em que parou." com a ação da loja |

A URL da loja só vale se abrir a ficha pública, sem convite. Na prévia não há lista de espera, formulário, contagem regressiva nem promessa de data.

## Voz

Quem lê decide baixar o app porque entendeu a utilidade dele, não por pressão.

- Corte a frase que serviria igual para um app de finanças ou academia.
- Evite elogio ao próprio produto, urgência, falsa intimidade e promessa de disciplina.
- Não use "desbloqueie", "mergulhe", "revolucione", "sua jornada" nem "tudo em um só lugar".
- Títulos em português levam maiúscula só no início e nos nomes próprios.
- Repita "Biblioteca" quando for a Biblioteca. Não troque por sinônimo.
