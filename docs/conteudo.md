# Conteúdo

> **Resumo:** a pessoa escolhe um livro na estante, e ele atravessa a página: tempo do dia, sessão, anotação, Ler junto, avaliação e Biblioteca. Na abertura, Thata avisa que deixou um comentário no capítulo 8. Ele só abre quando a história chega lá.

```mermaid
flowchart LR
  A["Estante<br/>escolher o livro"] --> B["Tempo<br/>minutos do dia"] --> C["Sessão<br/>meta a anotação"]
  C --> D["Ler junto<br/>capítulo 8"] --> E["Memória<br/>avaliar e compartilhar"] --> I["Conquistas"] --> F["Biblioteca"] --> G["Recursos e dúvidas"] --> H["Recomeçar"]
  A -. "comentário da Thata" .-> D
```

Começa com **"Frankenstein"**, de Mary Shelley, 20 minutos e modo Tempo. Os livros são famosos no mundo todo e estão em domínio público no Brasil: o prazo é de 70 anos a partir de 1º de janeiro do ano seguinte à morte do autor ([Lei 9.610, art. 41](https://legis.senado.leg.br/norma/551486/publicacao/15716667)).

| Livro | Autor | Morte |
|---|---|---|
| Frankenstein | Mary Shelley | 1851 |
| Drácula | Bram Stoker | 1912 |
| Alice no País das Maravilhas | Lewis Carroll | 1898 |
| Orgulho e preconceito | Jane Austen | 1817 |
| Dom Quixote | Miguel de Cervantes | 1616 |
| Moby Dick | Herman Melville | 1891 |

- **Capas:** ilustrações próprias, enviadas pelo dono, com "Letrum" como editora. A capa de uma edição atual e a imagem dos filmes podem ter direitos.
- **Citações:** a tradução é nossa, feita do original em inglês, porque uma tradução publicada pode ter direitos. "We're all mad here. I'm mad. You're mad." é do [capítulo 6 de Alice](https://etc.usf.edu/lit2go/1/alices-adventures-in-wonderland/16/chapter-vi-pig-and-pepper). "Beware, for I am fearless and therefore powerful." é do [capítulo 20 de Frankenstein](https://etc.usf.edu/lit2go/128/frankenstein-or-the-modern-prometheus/2310/chapter-20).
- **Páginas:** de edições de exemplo, definidas em `src/js/site.js`.
- **Leitores:** Thata, os comentários, a resenha e os números são fictícios.

## Seções

A ordem é a da leitura: ler junto vem antes de terminar e avaliar o livro.

| Seção | Âncora | Título |
|---|---|---|
| Abertura | `#inicio`, `#estante` | Toda história começa com uma página. |
| Tempo | `#tempo` | Quanto tempo você tem hoje? |
| Meta | `#rotina` | Use esse tempo como meta de leitura do dia. |
| Sequência | sem âncora | Todo leitor merece um descanso. |
| Modos | sem âncora | Leia do jeito que couber no seu dia. |
| Cronômetro e sons | `#sessao` | Abra o livro. O cronômetro marca a leitura. |
| Dicionário e tradutor | sem âncora | Apareceu uma palavra estranha? Procure ali mesmo. |
| Anotação | sem âncora | Guarde a frase que fez você parar. |
| Fim da sessão | sem âncora | 20 minutos depois, veja quanto você avançou. |
| Ler junto | `#ler-junto` | Leitura conjunta, cada um no seu ritmo. · Já quis comentar uma cena sem dar spoiler? · Capítulo 8. Agora você pode ler. |
| Avaliação | `#memoria` | Um dia, chega a última página. E aí, o que achou? |
| Compartilhar | sem âncora | Quem ia gostar desse livro? |
| Conquistas | `#conquistas` | Suas leituras viram conquistas. |
| Biblioteca | `#biblioteca` | Organize o que você já leu e o que ainda quer ler. |
| Outros recursos | sem âncora | O que mais o Letrum faz |
| Dúvidas | `#duvidas` | Dúvidas frequentes |
| Fechamento | `#baixar` | Com quem você leria este livro? |

### Página Ler junto

`ler-junto.html` responde a quem busca "leitura conjunta" e explica o recurso sem depender da demonstração. Usa as peças da página principal, paradas: a estante com os capítulos embaixo, três cenas com os dois telefones (convite, comentário e revelação), por que os comentários seguem o capítulo, como combinar uma leitura a dois, quatro dúvidas e o fechamento com a turma. Os números de página são da composição, não de uma edição real. Não escreva "o único app sem spoiler": outros apps têm algo parecido.

### Modos de leitura

- **Tempo:** Escolha quantos minutos quer ler e acompanhe quanto falta.
- **Pomodoro:** Leia por 25 minutos e descanse por 5. É só ligar o Pomodoro no modo Tempo.
- **Páginas:** Escolha quantas páginas quer ler e veja em qual vai parar.
- **Livre:** Leia sem meta e marque a página quando terminar.
- **Despertador:** Escolha a hora de parar e leia sem olhar o relógio.

### Reações

Junto da avaliação, com a pergunta do app: "Como foi a leitura?". Doze opções para marcar, com os nomes do app: Chorei, Surtei, Me apaixonei, Obra-prima, Suei frio, Me destruiu, Refleti, Ri demais, Genial, Que raiva, Fui trouxa e Que tédio. Dizem como foi a leitura inteira.

### Demonstração

- **Um estado só:** livro, minutos, modo, meta do ano, som, frase anotada, comentário, marcador, nota, reações e fundo do story valem na página inteira, inclusive ao voltar. "Experimentar novamente" recomeça.
- **Ano de leitura:** um calendário com todos os dias marcados. Ao escolher os minutos, as páginas viram de janeiro a dezembro e as horas se somam. Isso também acontece sozinho, uma vez, quando o calendário chega à tela. O total é minutos por dia vezes 365, arredondado em horas ("cerca de 122 horas" com 20 minutos). O texto diz "pode chegar a".
- **Sons:** os seis do app. Só tocam depois do toque em "Ouvir", e a página carrega o arquivo nesse momento.
- **Ler junto:** a pessoa lê até o capítulo 8, Thata já passou dele. O comentário fica fechado até "Terminei o capítulo 8".
- **Anotações pessoais** nunca aparecem no telefone da Thata nem na imagem de compartilhar.
- **Trechos dos livros:** traduções próprias, feitas do texto original em domínio público. "[…]" marca o corte.
- **O que a pessoa escreve** não sai da página nem fica guardado.

Sem JavaScript, as cenas aparecem completas, em sequência, e os controles somem.

### Dúvidas

- **O Letrum é um leitor de e-books?** Não. Os livros não vêm no app: você lê os seus, no papel, no leitor digital ou em áudio, e usa o Letrum para acompanhar a leitura.
- **Funciona com livro de papel, e-book e audiolivro?** Sim. Marque onde parou pela página, pela porcentagem ou pelo minuto.
- **Preciso usar o cronômetro?** Não. Você pode só atualizar a página em que parou.
- **Posso ler mais de um livro ao mesmo tempo?** Sim. O Letrum guarda onde você parou em cada um.

- **O que é o Letrum?** O Letrum é um app de diário de leitura em português, para Android e iPhone. Você organiza sua estante, cronometra a leitura, define metas, guarda citações e lê junto com um amigo, sem spoiler.
- **Como criar o hábito de leitura?** Comece com pouco tempo e um livro que você queira abrir. Cinco minutos já contam, e o Letrum guarda onde você parou para o dia seguinte.
- **Como ler o mesmo livro com um amigo, sem spoiler?** Com o Ler junto, cada pessoa marca o capítulo que terminou. Um comentário só abre para quem já chegou àquele capítulo.
- **Dá para trazer meus livros do Goodreads?** Sim. Exporte sua biblioteca no Goodreads e abra o arquivo no Letrum. O status, as datas, as estrelas e as resenhas vêm junto.
- **Funciona sem internet?** Sim. Sessões, anotações e progresso ficam guardados no celular. Para buscar livros novos e ler junto, você precisa de conexão.
- **O Letrum é grátis?** Sim. O Letrum é totalmente grátis para baixar e usar, sem recursos pagos.
- **Já posso baixar o Letrum?** Ainda não. O aplicativo chega em breve para Android e iPhone. Sai sozinha quando houver link de loja ou do beta.

"Quem pode ver minhas anotações?" só entra com o texto confirmado pelo dono.

## Fidelidade ao app

| Assunto | Como o app faz | No site |
|---|---|---|
| Sequência | Aceita até 3 dias seguidos sem leitura. O dia de descanso não aumenta a contagem | Dizer "dias de descanso", nunca "pausa". Não chamar de "ofensiva" |
| Stories | Gera imagem da sessão, da avaliação e da resenha | Não prometer cartão de citação, que não existe |
| Ler junto | Só duas pessoas, com convite e conta | Não falar em grupo nem clube |
| Filtros da Biblioteca | Quero ler, Lendo, Lidos, Pausados, Abandonados e Favoritos. No painel do livro, o status é Quero ler, Lendo, Pausado, Lido ou Abandonado | Nunca "Concluídos" no filtro |
| Anotação | Texto com página opcional | Mostrar "E se o Gato for o único que fala a verdade?" com "Página 81", como na tela do app |
| Reações | Pertencem à leitura e ficam na ficha do livro | Apresentar separadas da anotação |
| Pomodoro | É um interruptor dentro de Tempo, com 25 minutos de leitura e 5 de pausa | Dizer que ele se liga no modo Tempo |
| Avaliação | De 1 a 5 estrelas, com meia estrela no segundo toque. A resenha é opcional | Chamar de "resenha", não de "análise" |
| Releitura | Cada leitura guarda as próprias sessões e a própria avaliação | Dizer que nada se perde ao ler de novo |
| Empréstimo | Livro físico, emprestado ou pego, com nome e devolução opcional | Não prometer aviso ao outro leitor |
| Formatos | Livro de papel, e-book e audiolivro, com posição em página, porcentagem ou minuto | Citar os três |
| Cronômetro | É opcional. Dá para atualizar só o progresso | Não dizer que o modo Livre dispensa o cronômetro |
| Dicionário | Abre no topo da sessão. Busca uma palavra em português e precisa de internet | Dizer que usa internet |
| Tradutor | Abre no topo da sessão. Traduz no aparelho e pode baixar os idiomas no primeiro uso | Não prometer que funciona em todo aparelho |
| Som ambiente | Seis opções: Lareira, Chuva, Natureza, Lo-fi, Jazz e Piano. Pausa e volta com o cronômetro | Usar esses nomes |
| Despertador | Toca no horário escolhido e a sessão continua até a pessoa concluir | Não dizer que a leitura termina sozinha |
| Metas | A diária conta páginas ou minutos e vale junto com a anual. Dá para mudar ou ler sem meta | Não cobrar nem sugerir atraso |
| Meta anual | Conta os livros concluídos no ano | A contagem combina com a estante de exemplo |

## Ações por estado de publicação

| Papel | Texto |
|---|---|
| Abertura | Só os botões das lojas e, junto da estante, Começar a ler |
| Final | Experimentar novamente |
| Disponibilidade | Em breve no Google Play e Em breve na App Store. Ao tocar: O Letrum ainda não está no Google Play. Chega em breve. |

Quando `site.config.json` recebe `betaUrl`, `storeUrl` ou `appStoreUrl`, os botões "Em breve" viram "Participar do beta", "Baixar no Google Play" ou "Baixar na App Store". A URL da loja só vale se abrir a ficha pública. Sem lista de espera, formulário, contagem regressiva nem data.

## Voz

Quem lê decide baixar o app porque entendeu a utilidade dele, não por pressão.

- Corte a frase que serviria igual para um app de finanças ou academia.
- Evite elogio ao próprio produto, urgência, falsa intimidade e promessa de disciplina.
- Não use "desbloqueie", "mergulhe", "revolucione", "sua jornada" nem "tudo em um só lugar".
- Títulos em português levam maiúscula só no início e nos nomes próprios.
- O título diz o que a pessoa consegue fazer, em ordem natural e sem trocadilho. O texto abaixo explica como, sem repetir o título.
- Prefira verbo de ação e a palavra que se usa na conversa. Leia em voz alta: se soar estranho, reescreva.
- Repita "Biblioteca" quando for a Biblioteca. Não troque por sinônimo.

## Conquistas

A seção mostra uma conquista de cada raridade, com nome, raridade e critério iguais aos do app: Primeira anotação (Comum), Primeira semana (Incomum), 1.000 páginas (Rara), 25 livros concluídos (Épica), Um ano de leituras (Lendária) e Primeira Travessia (Cósmica). As imagens são as do app, sem a margem transparente. Conquista ligada ao beta fica fora.
