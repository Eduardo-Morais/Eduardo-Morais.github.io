import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const title = process.argv.slice(2).join(' ').trim();

if (!title) {
  console.error('Uso: npm run new-post -- "Título do Post"');
  process.exit(1);
}

const slug = title
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '');

if (!slug) {
  console.error('Não foi possível gerar um slug válido a partir do título.');
  process.exit(1);
}

const __dirname = dirname(fileURLToPath(import.meta.url));
const blogDir = join(__dirname, '..', 'src', 'content', 'blog');
const targetPath = join(blogDir, `${slug}.md`);

if (existsSync(targetPath)) {
  console.error(`Já existe um post em: ${targetPath}`);
  process.exit(1);
}

mkdirSync(blogDir, { recursive: true });

const today = new Date().toISOString().slice(0, 10);
const escapedTitle = title.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

const content = `---
title: "${escapedTitle}"
description: "Escreva aqui um resumo curto do post."
pubDate: ${today}
tags: []
draft: false
---

Escreva seu conteúdo em Markdown aqui.
`;

writeFileSync(targetPath, content, 'utf8');
console.log(`Post criado: src/content/blog/${slug}.md`);
