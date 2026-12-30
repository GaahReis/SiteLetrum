# AGENTS.md

Guia para agentes de IA e pessoas que trabalham no **site do Letrum**, a página pública do app de acompanhamento de leitura.

**Estado:** no ar e indexável, ainda sem link de loja. Todo merge na `main` atualiza o GitHub Pages, por isso depende do aval do dono do produto.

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

<!-- roteamento-modelos:inicio -->
## Roteamento de modelos por complexidade

Antes de começar uma tarefa, classifique a complexidade e prefira o modelo indicado se ele estiver disponível.
A sessão mantém o modelo ativo. Só delegue uma subtarefa a outro modelo ou CLI quando houver autorização para delegar, suporte da ferramenta e permissão para usar o provedor com os dados envolvidos. Se a troca não for possível, continue com o modelo disponível e informe a limitação. Evite delegação quando o custo de passar o contexto superar a economia prevista. Não envie arquivos privados a outros provedores sem autorização.

### 1. Classifique a tarefa

| Nível | Quando usar | Exemplos no projeto |
|---|---|---|
| **Leve** | Mudança pequena, local, com resposta óbvia. Até ~1 arquivo, sem decisão de arquitetura. | Renomear variável, ajustar texto de tela, corrigir lint, formatar, gerar dados de teste simples. |
| **Médio** | Trabalho normal de desenvolvimento. Alguns arquivos, lógica clara, testes conhecidos. | Nova tela, novo endpoint no Supabase, corrigir bug com causa já encontrada, escrever testes. |
| **Pesado** | Ambíguo, arriscado ou que cruza o projeto todo. | Arquitetura, migração de banco, bug sem causa conhecida, segurança/RLS, refatoração grande, plano de feature nova. |

Regras de desempate:
- Na dúvida entre dois níveis, escolha o maior.
- Se tocar em dados do usuário, autenticação, pagamentos ou migração de banco, é **Pesado**.
- Se uma tarefa Leve ou Média falhar duas vezes, suba um nível.
- Tarefas grandes: planeje no nível Pesado e execute as partes no nível que cada uma pedir.

### 2. Modelo por nível

| Nível | Claude (Claude Code) | GPT (Codex) | Gemini (Antigravity CLI) |
|---|---|---|---|
| Leve | `haiku` | `gpt-6.1-terra`, esforço `low` | Gemini Helium, esforço `low` |
| Médio | `sonnet` | `gpt-6.2-sol`, esforço `medium` | Gemini Neon, esforço `medium` |
| Pesado | `opus` | `gpt-6.3-astra`, esforço `high` | Gemini Neon, esforço `xhigh` |

Use os apelidos (`haiku`, `sonnet`, `opus`) no Claude para sempre pegar a versão mais nova.
No Codex, os modelos ficam nos perfis `~/.codex/leve.config.toml`, `medio.config.toml` e `pesado.config.toml` (um arquivo por perfil), para trocar num lugar só quando a OpenAI lançar versões novas.
Para tarefas repetitivas em grande volume (ex.: gerar muitos dados de teste), o `gpt-6-luna` é o mais econômico.
Se o `gpt-6.3-astra` não aparecer no seu `/model`, use `gpt-6.2-sol` com esforço `high` no nível Pesado.
No Gemini, rode `agy models` para ver os IDs exatos do seu plano. O Neon exige plano pago; sem ele, use o Helium em todos os níveis, mudando só o esforço (`low`, `medium`, `xhigh`).

### 3. Como trocar

**Claude Code**
- Subagente com modelo próprio (preferido): ao delegar, passe `model: "haiku" | "sonnet" | "opus"`
  na ferramenta Agent/Task, ou use os agentes de `.claude/agents/` que já têm `model:` no cabeçalho.
- Pelo terminal: `claude -p --model sonnet "descrição da subtarefa"`
- Manual (pela pessoa): `/model opus`

**Codex (GPT)**
- Pelo terminal: `codex exec --profile leve "descrição da subtarefa"`
  (perfis `leve`, `medio`, `pesado`)
- Manual (pela pessoa): `/model` dentro do Codex

**Gemini (Antigravity CLI, comando `agy`)**
- Pelo terminal: `agy -p "descrição da subtarefa" --model gemini-helium --effort low`
  (o esforço também pode ir no fim do ID, como `gemini-4-neon-xhigh`)
- Tarefas grandes: `agy --model gemini-pro-orchestrator` planeja com o Neon e executa com o Helium sozinho.
- Manual (pela pessoa): `/model` e `/effort` dentro do Antigravity

### 4. Registre a escolha

No começo da resposta, indique o nível e o motivo em uma linha. Registre o modelo efetivamente usado quando ele for conhecido. Não apresente uma recomendação como se a troca tivesse ocorrido.

### 5. Perfis do Codex neste projeto

Os três arquivos de perfil estão em [codex-perfis](codex-perfis/). Para usá-los no terminal, copie apenas os arquivos ausentes para `$CODEX_HOME` (por padrão, `~/.codex`). Se já existir um perfil com o mesmo nome, compare antes de substituir. Os perfis são locais. O merge no GitHub não muda as configurações pessoais nem seleciona o modelo de uma sessão aberta.
<!-- roteamento-modelos:fim -->
