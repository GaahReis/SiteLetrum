# Eventos

> **Resumo:** a página avisa o que aconteceu na demonstração com `CustomEvent`. **Nada é enviado nem guardado:** não há serviço de medição ligado, e ligar um depende de decisão em [`decisoes.md`](decisoes.md).

```mermaid
sequenceDiagram
  actor P as Pessoa
  participant S as site.js
  participant D as document
  participant M as Medição futura
  P->>S: Escolhe um livro
  S->>D: letrum:demo com name book_select
  Note over D,M: Hoje ninguém escuta
```

| Evento | Quando | Dados |
|---|---|---|
| `demo_start` | Primeira cena vista até o fim | nenhum |
| `book_select` | Escolhe um livro | `book` |
| `time_select` | Escolhe os minutos | `minutes` |
| `mode_select` | Escolhe um modo | `mode` |
| `session_start` | Inicia o cronômetro | `mode`, `minutes` |
| `sound` | Ouve, pausa ou troca o som | `sound`, `playing` |
| `note_create` | Escreve um comentário | nenhum |
| `session_complete` | Chega ao fim da sessão | nenhum |
| `coreading_view` | O comentário da Thata abre | nenhum |
| `experience_complete` | Chega à imagem para compartilhar | nenhum |
| `share_preview` | Muda a imagem para compartilhar | conteúdo ou fundo |
| `book_status` | Salva o status de um livro da Biblioteca | `status` |
| `store_click` | Abre uma loja | `store` |
| `store_interest` | Toca em um botão "Em breve" | `store` |

O texto que a pessoa escreve e a frase que ela marca nunca entram em um evento.
