# Conteúdo

> **Resumo:** a página acompanha uma única leitura. O livro está na página 84, ganha uma anotação na 91 e termina a sessão na 96. No dia seguinte, a pessoa encontra tudo no lugar. Essa continuidade é a ideia central.

```mermaid
flowchart LR
  A["Abertura<br/>página 84"] --> B["Como funciona<br/>Tempo, Pomodoro, Páginas,<br/>Livre, Despertador"]
  B --> C["Anotações<br/>página 91"]
  C --> D["Biblioteca<br/>página 96"]
  D --> E["Metas<br/>livros do ano"]
  E --> F[Dúvidas]
  F -.->|só com loja pública| G[Fechamento]
```

O livro de exemplo é a obra fictícia **"A casa de agosto"**, com capa própria. Nenhuma frase é atribuída a autor, livro ou leitor real.

## Seções

| Seção | Âncora | Título | Texto |
|---|---|---|---|
| Abertura | `#inicio` | Em que página você parou? | O Letrum é um app para acompanhar suas leituras. Marque a página e guarde o que você pensou enquanto lia. |
| Como funciona | `#como-funciona` | Hoje dá tempo de ler quanto? | Leia por alguns minutos, por um número de páginas ou até a hora que você escolher. Também dá para começar sem marcar nada. |
| Anotações | `#anotacoes` | Eu já desconfiava dele na página 91. | Anote uma teoria enquanto lê. Quando chegar ao fim do livro, volte às suas anotações para ver se acertou. |
| Biblioteca | `#biblioteca` | Um marcador para cada livro | Ao terminar, registre a página 96. Quando voltar à Biblioteca, você encontra o livro e pode retomar dali. |
| Metas | sem âncora | O que você leu este ano | Na meta anual, cada livro que você termina aparece com a capa. |
| Dúvidas | `#duvidas` | Dúvidas sobre o Letrum | Perguntas abaixo |

O menu leva a Como funciona, Anotações, Biblioteca e Dúvidas.

### Modos de leitura

Grupo de opções nativas com a legenda "Experimente os modos de leitura". Começa em Tempo e não avança sozinho. Sem JavaScript, os cinco exemplos aparecem em sequência.

- **Tempo:** Você tem 10 minutos antes de sair. Escolha esse tempo no app.
- **Pomodoro:** No modo Tempo, ligue o Pomodoro para ler 25 minutos e pausar 5.
- **Páginas:** Da página 84 até a 96, faltam 12 páginas.
- **Livre:** Comece a ler e marque onde parou quando terminar.
- **Despertador:** Escolha a hora de parar e o despertador avisa.

### Reações

Dentro de Anotações, mas separadas da nota de exemplo. Título "E a leitura, como foi?" e texto "Na ficha do livro, escolha as reações que combinam com ela.". Exemplos com os nomes do app: Chorei, Surtei, Me apaixonei e Obra-prima. As reações de exemplo dizem como foi a leitura inteira.

### Exemplos

- **Abertura e modos:** "A casa de agosto", "Você parou na pág. 84".
- **Biblioteca:** "A casa de agosto" na página 96 de 240 (40%) e "O mapa das marés" na 27 de 180 (15%).
- **Lidos e meta anual:** "O rádio da vizinha", "Nove pedras pequenas" e "Quintal sem muro", com "3 de 12 livros concluídos".

### Dúvidas

- **O Letrum vem com os livros?** Não. Você lê o livro que já tem e usa o Letrum para registrar a leitura.
- **Posso usar com um livro de papel?** Sim. Procure o livro no app e marque a página em que parou.
- **Preciso usar o cronômetro?** Não. Escolha o modo Livre e registre a página quando terminar.
- **Posso acompanhar dois livros ao mesmo tempo?** Sim. Abra o livro que vai ler para atualizar a página dele.

"Quanto custa?" e "Quem pode ver minhas anotações?" só entram com o texto confirmado pelo dono.

## Fidelidade ao app

| Assunto | Como o app faz | No site |
|---|---|---|
| Página atual | "Você parou na pág. 84", no painel que inicia a sessão | Usar esse rótulo e esse contexto |
| Filtros da Biblioteca | Lendo, Lidos, Favoritos | Nunca "Concluídos" |
| Anotação | Texto com página opcional | Mostrar "Se ele nunca entrou na casa, como sabia da gaveta?" com "Pág. 91" |
| Reações | Pertencem à leitura e ficam na ficha do livro | Apresentar separadas da anotação |
| Pomodoro | É um interruptor dentro de Tempo, com 25 minutos de leitura e 5 de pausa | Dizer que ele se liga no modo Tempo |
| Despertador | Toca no horário escolhido e a sessão continua até a pessoa concluir | Não dizer que a leitura termina sozinha |
| Meta anual | O cartão mostra até 3 capas, as mais recentes | Capas e contagem precisam combinar |

## Ações por estado de publicação

| Estado | Abertura | Fim da página |
|---|---|---|
| **Prévia** (atual) | "Ver como funciona" | "Voltar ao início", depois das dúvidas |
| **Android publicado** | "Ver na Google Play" e, como link secundário, "Ver como funciona" | "Qual livro você está lendo agora?" com a ação da loja |

A URL da loja só vale se abrir a ficha pública, sem convite. Na prévia não há lista de espera, formulário, contagem regressiva nem promessa de data.

## Voz

Quem lê decide baixar o app porque entendeu a utilidade dele, não por pressão.

- Corte a frase que serviria igual para um app de finanças ou academia.
- Evite elogio ao próprio produto, urgência, falsa intimidade e promessa de disciplina.
- Não use "desbloqueie", "mergulhe", "revolucione", "sua jornada" nem "tudo em um só lugar".
- Títulos em português levam maiúscula só no início e nos nomes próprios.
- Repita "Biblioteca" quando for a Biblioteca. Não troque por sinônimo.
