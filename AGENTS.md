# AGENTS.md

Guia para agentes de IA e pessoas que trabalham no **site do Letrum**, a página pública do app de acompanhamento de leitura.

**Estado:** prévia construída, sem loja e com `noindex`. Todo merge na `main` atualiza o GitHub Pages, por isso depende do aval do dono do produto.

Este arquivo traz o essencial. Abra os outros documentos só quando a tarefa pedir.

| Documento | Quando ler |
|---|---|
| [`docs/conteudo.md`](docs/conteudo.md) | Escrever ou mudar textos, seções e exemplos |
| [`docs/design.md`](docs/design.md) | Mexer em cor, fonte, layout, componente ou movimento |
| [`docs/qualidade.md`](docs/qualidade.md) | Testar, revisar ou preparar a publicação |
| [`docs/skills.md`](docs/skills.md) | Instalar ou usar uma skill de design ou acessibilidade |
| [`docs/eventos.md`](docs/eventos.md) | Mexer nos eventos da demonstração |
| [`docs/decisoes.md`](docs/decisoes.md) | Saber o que já foi decidido e o que está em aberto |

```mermaid
flowchart LR
  A[AGENTS.md] --> C[conteudo.md]
  A --> D[design.md]
  A --> Q[qualidade.md]
  A --> S[skills.md]
  A --> E[eventos.md]
  A --> DE[decisoes.md]
  C & D --> P[Página]
  P --> Q
```

## Regras de ouro

1. **O app manda.** Rótulos, modos e telas citados no site existem no app com o mesmo nome. Se o recurso não existe, a menção sai.
2. **O repositório é público.** Nunca comite segredos, dados pessoais, dados de leitores, conteúdo interno do repositório do app ou pendências jurídicas.
3. **Nada inventado:** sem depoimento, avaliação, ranking, número de leitores, preço ou data de lançamento sem confirmação do dono.
4. **Composição não é captura.** Sem captura atual do app, use uma composição e nunca a apresente como captura. Não escreva "Exemplo de…" na página.
5. **Acessibilidade é requisito:** WCAG 2.2 AA, teclado, leitor de tela, zoom de 200% e movimento reduzido.
6. **Funciona sem JavaScript.** Todo o conteúdo e todos os links continuam disponíveis.
7. **Privacidade:** sem analytics, cookies, fontes ou scripts de terceiros sem decisão registrada em [`docs/decisoes.md`](docs/decisoes.md).
8. **Sem texto redundante.** Antes de incluir uma frase, pergunte o que a pessoa deixaria de entender sem ela.

## Tecnologia

HTML semântico e CSS responsivo, com JavaScript só na interação que precisar dele. Não adicione framework nem dependência de produção sem uma necessidade concreta.

| Caminho | O que é |
|---|---|
| `src/` | Página, estilos, script, fontes, imagens e sons |
| `site.config.json` | Links externos, endereço do site e indexação |
| `build.mjs` | Junta os dois e grava `dist/` |
| `tests/` | Testes no navegador |

`npm start` abre a prévia em `http://localhost:4173`. `npm test` roda os testes.

- **Código** (arquivos, classes, funções): inglês.
- **Textos da página e documentação:** português do Brasil.
- **Links externos** (loja, suporte e páginas legais) ficam em `site.config.json`. Link ausente é omitido, nunca vira `#`.

## Git

- Trabalhe em um branch e abra um pull request para a `main`. O merge espera a aprovação do dono.
- Um commit por mudança, em [Conventional Commits](https://www.conventionalcommits.org/) e em português: `feat(abertura): mostrar o livro na página 84`.
- Nunca use `--no-verify` nem `git push --force`, e não apague branches.

## Antes de concluir

- [ ] Os textos seguem [`docs/conteudo.md`](docs/conteudo.md) e foram relidos em busca de repetição.
- [ ] As cores e fontes vêm de [`docs/design.md`](docs/design.md).
- [ ] As verificações de [`docs/qualidade.md`](docs/qualidade.md) que a mudança afeta foram feitas, e o que falhou foi relatado.
- [ ] Decisão nova entrou em [`docs/decisoes.md`](docs/decisoes.md).
- [ ] Documentação nova ou alterada usa Mermaid quando um desenho explica melhor que o texto.
