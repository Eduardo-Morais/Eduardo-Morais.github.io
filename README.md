# eduardo-morais.github.io

Blog pessoal minimalista e bilíngue construído com [Astro](https://astro.build) e publicado no GitHub Pages em `https://eduardo-morais.github.io`.

- **Idioma padrão (`/`):** Inglês (`en`)
- **Português (`/pt-br/`):** Versão original em português brasileiro

## Desenvolvimento local

```bash
npm install
npm run dev
```

O servidor local ficará disponível em `http://localhost:4321` (e em `http://localhost:4321/pt-br/`).

Outros comandos úteis:

- `npm run translate` — traduz posts de `src/content/blog/pt-br/` para `src/content/blog/en/`
- `npm run check` — verifica tipos TypeScript e arquivos `.astro`
- `npm run build` — gera o build estático em `dist/`
- `npm run build:ci` — executa `npm run translate` e `npm run build`
- `npm run preview` — pré-visualiza localmente o build gerado em `dist/`

## Escrevendo novos posts

Por padrão, você escreve em português e o inglês é gerado automaticamente:

```bash
npm run new-post -- "Título do meu post"
```

Isso cria `src/content/blog/pt-br/<slug>.md`. Se preferir escrever um post diretamente em inglês:

```bash
npm run new-post -- --en "My English Post"
```

### Tradução automática (local e no GitHub Actions)

O script [scripts/translate-posts.mjs](scripts/translate-posts.mjs) compara o hash (`sourceHash`) de cada post em `src/content/blog/pt-br/` e gera/atualiza a versão em `src/content/blog/en/` preservando blocos de código, código inline, URLs e frontmatter:

- **Sem configuração extra (padrão):** usa tradução automática gratuita via Google Translate (`translate.googleapis.com`).
- **Com IA (opcional, melhor qualidade):** se a variável de ambiente `GEMINI_API_KEY` estiver definida (ou configurada em **Settings > Secrets and variables > Actions** no GitHub), o script usa a API do Gemini automaticamente.
- **Edição manual em inglês:** se você editar um arquivo em `src/content/blog/en/` e remover `autoTranslated: true` (ou definir `autoTranslated: false`), o script não sobrescreverá mais suas alterações manuais.
- **Forçar retradução:** `npm run translate -- --force`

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

- Textos de interface e descrições (EN / PT-BR): [src/i18n/ui.ts](src/i18n/ui.ts)
- Metadados gerais e links: [src/consts.ts](src/consts.ts)
- Páginas Sobre / About: [src/pages/about.astro](src/pages/about.astro) e [src/pages/pt-br/sobre.astro](src/pages/pt-br/sobre.astro)
- Tema e estilos: [src/styles/global.css](src/styles/global.css)

## Deploy no GitHub Pages

1. Em **Settings > Pages**, garanta que **Build and deployment > Source** esteja como **GitHub Actions**.
2. *(Opcional)* Para traduções via Gemini, adicione o secret `GEMINI_API_KEY` em **Settings > Secrets and variables > Actions**.
3. A cada `push` na branch `main`, o workflow [.github/workflows/deploy.yml](.github/workflows/deploy.yml) executa a tradução automática dos novos posts em PT-BR, faz o build do Astro e publica em `https://eduardo-morais.github.io`.
