# Qualidade

> **Resumo:** o que verificar antes de pedir revisão e antes de publicar. Relate o que foi testado, o que falhou e o que não foi testado.

```mermaid
sequenceDiagram
  participant A as Quem desenvolve
  participant T as Testes automáticos
  participant M as Teste manual
  actor D as Dono
  A->>T: axe, Lighthouse e detector de design
  T-->>A: Problemas encontrados
  A->>M: Teclado, leitor de tela, zoom e larguras
  M-->>A: Problemas encontrados
  A->>D: Prévia com capturas e pendências
  D-->>A: Aprova ou pede ajuste
```

## Testes automáticos

```bash
npm install
npm test
```

Cobrem os dois estados de loja nas seis larguras com o axe, além de menu, exemplos interativos, teclado, JavaScript desligado, imagens ausentes, zoom, movimento reduzido e configuração. O leitor de tela continua sendo teste manual.

## Metas

| Medida | Meta |
|---|---|
| Acessibilidade | WCAG 2.2 AA, sem violação no axe |
| LCP | até 2,5 s |
| INP | até 200 ms |
| CLS | até 0,1 |
| Contraste | 4,5:1 no texto comum e 3:1 em componentes essenciais |

LCP, INP e CLS reais dependem de visitas. Antes da publicação, o Lighthouse dá só uma estimativa.

## O que testar

- [ ] Larguras de 320, 360, 390, 768, 1024 e 1440 px, sem rolagem lateral
- [ ] Zoom de 200%
- [ ] Só com o teclado, inclusive "Pular para o conteúdo", menu, opções e dúvidas
- [ ] Leitor de tela
- [ ] Movimento reduzido
- [ ] JavaScript desligado
- [ ] Imagens ausentes
- [ ] Todas as âncoras e todos os links
- [ ] Os dois estados de loja: prévia e publicado

## Metadados

- **Título:** Letrum | Acompanhe suas leituras e anote ideias
- **Descrição:** Marque onde parou em cada livro, escolha como acompanhar a leitura e guarde suas anotações no Letrum.
- `lang="pt-BR"`, um H1 e títulos em ordem.
- A prévia usa `noindex`. A produção usa URL canônica e imagem de compartilhamento aprovadas.
- Dados estruturados não trazem preço nem avaliação sem confirmação.

## Hospedagem

O site fica no GitHub Pages, em `https://gaahreis.github.io/SiteLetrum/`. O arquivo `.github/workflows/site.yml` testa cada pull request e, na `main`, coloca a página no ar se os testes passarem.

```mermaid
sequenceDiagram
  actor D as Dono
  participant M as main
  participant A as GitHub Actions
  participant P as GitHub Pages
  D->>M: Aprova o merge do pull request
  M->>A: Testa e monta dist
  A->>P: Envia a página
```

Em Settings, Pages, a opção Source precisa ser "GitHub Actions".

## Antes de divulgar

- [ ] O dono aprovou a prévia
- [ ] A URL da loja abre a ficha pública correta
- [ ] As páginas de privacidade e termos são as versões finais
- [ ] O canal de suporte foi confirmado
- [ ] O `noindex` saiu
