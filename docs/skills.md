# Skills

> **Resumo:** quatro fontes escolhidas em 28/12/2026 para construir e revisar o site. Elas ficam fora do repositório e cada pessoa instala as suas. Quando uma skill contrariar o [conteúdo](conteudo.md) ou o [design](design.md) do Letrum, vale o documento do Letrum.

```mermaid
flowchart LR
  subgraph Criar
    I[Impeccable]
    T[better-typography]
  end
  subgraph Revisar
    W[web-design-guidelines]
    Q[web-quality-skills]
  end
  Criar --> P[Página] --> Revisar
  Revisar -->|problemas| Criar
```

## Escolhidas

| Skill | Para quê | Licença |
|---|---|---|
| [Impeccable](https://github.com/pbakaus/impeccable) | Direção visual, crítica e detector de clichês de design feito por IA | Apache-2.0 |
| [web-quality-skills](https://github.com/addyosmani/web-quality-skills): `accessibility` e `web-quality-audit` | WCAG 2.2, desempenho e SEO | MIT |
| [web-design-guidelines](https://github.com/vercel-labs/agent-skills) | Revisão final do código da interface | MIT |
| [better-typography](https://github.com/jakubkrehel/skills) | Ajuste fino da leitura e dos títulos | MIT |

## Como instalar

```bash
npx skills@1.12.2 add addyosmani/web-quality-skills --skill accessibility --skill web-quality-audit -a claude-code --copy
npx skills@1.12.2 add vercel-labs/agent-skills --skill web-design-guidelines -a claude-code --copy
npx skills@1.12.2 add jakubkrehel/skills --skill better-typography -a claude-code --copy
npx skills@1.12.2 add pbakaus/impeccable --skill impeccable -a claude-code --copy
```

Os arquivos vão para `.claude/skills/`, que o Git ignora. Para rodar só o detector do Impeccable, com a página aberta por `npm start`:

```bash
IMPECCABLE_OFFLINE=1 DO_NOT_TRACK=1 npx impeccable@4.13.21 detect http://localhost:4173
```

## Cuidados ao instalar

- Instale só as skills da tabela e leia os arquivos antes de usar.
- **Impeccable** baixa um programa executável e pode instalar um hook que roda a cada edição, sem pedir permissão. O comando acima instala só a skill, sem o hook.
- **`web-quality-audit`** inclui um script de análise. Leia-o antes de executar.

## Onde o Letrum prevalece

| A skill sugere | No Letrum |
|---|---|
| Impeccable aponta fundo creme e a fonte Inter como clichês | Os dois são da marca |
| Impeccable aponta as linhas da folha de anotação como enfeite | Elas repetem a folha pautada do app |
| Impeccable oferece direções visuais prontas e efeitos fortes (`overdrive`) | A identidade já existe e o movimento é discreto |
| web-design-guidelines pede Title Case nos títulos | Em português, maiúscula só no início |
| better-typography indica linhas de 60 a 75 caracteres | Média de até 60 |

## Avaliadas e deixadas de fora

- **[taste-skill](https://github.com/Leonxlnx/taste-skill):** sorteia paleta e fontes, exige animação de entrada e usa banco de fotos. Isso conflita com a marca e com o movimento discreto. Os exemplos servem de inspiração.
- **[AccessLint](https://github.com/AccessLint/skills):** boa opção, mas repete a auditoria já escolhida e baixa a versão mais recente das ferramentas a cada uso.
- **Outras do catálogo [UI Skills](https://www.ui-skills.com/skills):** repetem as escolhidas ou servem a React, Figma, 3D e animação.
- **Outras de [vercel-labs](https://github.com/vercel-labs/agent-skills):** voltadas a React, React Native e à hospedagem da Vercel.
