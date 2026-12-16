import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rawArgs = process.argv.slice(2);
const isEnglish = rawArgs.includes('--en');
const title = rawArgs.filter((arg) => arg !== '--en').join(' ').trim();

if (!title) {
  console.error('Uso: npm run new-post -- [--en] "Título do Post"');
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

const localeDir = isEnglish ? 'en' : 'pt-br';
const __dirname = dirname(fileURLToPath(import.meta.url));
const blogDir = join(__dirname, '..', 'src', 'content', 'blog', localeDir);
const targetPath = join(blogDir, `${slug}.md`);

if (existsSync(targetPath)) {
  console.error(`Já existe um post em: ${targetPath}`);
  process.exit(1);
}

mkdirSync(blogDir, { recursive: true });

const today = new Date().toISOString().slice(0, 10);
const escapedTitle = title.replace(/\\/g, '\\\\').replace(/"/g, '\\"');

const descriptionPlaceholder = isEnglish
  ? 'Write a short summary of the post here.'
  : 'Escreva aqui um resumo curto do post.';
const bodyPlaceholder = isEnglish
  ? 'Write your Markdown content here.'
  : 'Escreva seu conteúdo em Markdown aqui.';

const content = `---
title: "${escapedTitle}"
description: "${descriptionPlaceholder}"
pubDate: ${today}
tags: []
draft: false
---

${bodyPlaceholder}
`;

writeFileSync(targetPath, content, 'utf8');
console.log(`Post criado: src/content/blog/${localeDir}/${slug}.md`);
