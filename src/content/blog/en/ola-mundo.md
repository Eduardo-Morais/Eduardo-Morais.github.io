---
title: "Hello, world — my new technical blog"
description: "First post explaining the purpose of this space, the bilingual workflow (EN/PT-BR), and how to publish new posts in Markdown."
pubDate: 2026-12-16
tags:
  - "blog"
  - "astro"
draft: false
autoTranslated: true
sourceHash: "f1fee744fdb78ae1"
---

This is the first post on my GitHub Pages blog. The idea is simple: a lightweight, fast place under my control to document projects, technical experiments, and study notes.

## How it works in practice

I write my articles in Portuguese under `src/content/blog/pt-br/`. At build time (locally or via GitHub Actions), posts are automatically translated into English under `src/content/blog/en/`, which is the default language of the homepage.

> Writing about what you build reinforces learning and creates a useful reference for your future self.

## Creating a new post

To generate a new Portuguese draft with today's date and the proper filename, just run:

```bash
npm run new-post -- "Meu Primeiro Projeto em Linux"
```

This creates a file at `src/content/blog/pt-br/meu-primeiro-projeto-em-linux.md` ready to edit:

```yaml
---
title: "Meu Primeiro Projeto em Linux"
description: "Resumo curto do post."
pubDate: 2026-12-16
tags: []
draft: false
---
```

If you want to translate locally before pushing to GitHub, run `npm run translate`. Otherwise, the GitHub Actions workflow translates and publishes both versions automatically.

## What is coming next

In upcoming posts I plan to share:

1. Personal projects and tools I use day to day.
2. Notes on infrastructure, networking, and automation.
3. Straight-to-the-point writeups of problems that took time to solve.

If you want to follow updates via a feed reader, the [English RSS feed](/rss.xml) (or [Portuguese RSS feed](/pt-br/rss.xml)) is already available.
