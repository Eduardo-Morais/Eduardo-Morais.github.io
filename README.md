# eduardo-morais.github.io

Blog pessoal minimalista construído com [Astro](https://astro.build) e publicado no GitHub Pages em `https://eduardo-morais.github.io`.

## Desenvolvimento local

```bash
npm install
npm run dev
```

O servidor local ficará disponível em `http://localhost:4321`.

Outros comandos úteis:

- `npm run check` — verifica tipos TypeScript e arquivos `.astro`
- `npm run build` — gera o build estático em `dist/`
- `npm run preview` — pré-visualiza localmente o build gerado em `dist/`

## Escrevendo novos posts

Para criar um novo post com o template padrão:

```bash
npm run new-post -- "Título do meu post"
```

Isso criará um arquivo em `src/content/blog/<slug>.md`. Você também pode criar arquivos `.md` ou `.mdx` manualmente nessa pasta.

### Rascunhos

Para trabalhar em um post sem publicá-lo no build de produção (`npm run build` / GitHub Pages), defina `draft: true` no frontmatter:

```yaml
---
title: "Meu rascunho"
description: "Ainda em andamento."
pubDate: 2026-12-16
tags: ["rascunho"]
draft: true
---
```

Em `npm run dev`, os rascunhos continuam visíveis para pré-visualização.

## Personalização

- Informações gerais e links: [src/consts.ts](src/consts.ts)
- Página Sobre: [src/pages/sobre.astro](src/pages/sobre.astro)
- Tema e estilos: [src/styles/global.css](src/styles/global.css)

