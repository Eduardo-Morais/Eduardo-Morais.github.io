---
title: 'Olá, mundo — meu novo blog técnico'
description: 'Primeiro post do blog explicando o propósito deste espaço, como ele foi construído com Astro e como publicar novos textos em Markdown.'
pubDate: 2026-12-16
tags:
  - blog
  - astro
draft: false
---

Este é o primeiro post do meu blog no GitHub Pages. A ideia aqui é simples: ter um lugar leve, rápido e sob meu controle para registrar projetos, experimentos técnicos e anotações de estudo.

## Como funciona na prática

Os artigos ficam salvos como arquivos Markdown em `src/content/blog/`. Cada arquivo começa com um cabeçalho YAML (*frontmatter*) definindo título, descrição, data de publicação e tags.

> Escrever sobre o que você faz consolida o aprendizado e cria uma referência útil para o seu eu do futuro.

## Criando um novo post

Para gerar um novo rascunho já com a data de hoje e o arquivo nomeado corretamente, basta rodar:

```bash
npm run new-post -- "Meu Primeiro Projeto em Linux"
```

Isso cria um arquivo em `src/content/blog/meu-primeiro-projeto-em-linux.md` pronto para editar:

```yaml
---
title: "Meu Primeiro Projeto em Linux"
description: "Resumo curto do post."
pubDate: 2026-12-16
tags: []
draft: false
---
```

## O que vem por aí

Nos próximos textos quero compartilhar:

1. Projetos pessoais e ferramentas que uso no dia a dia.
2. Anotações sobre infraestrutura, redes e automação.
3. Resumos diretos ao ponto de problemas que levei tempo para resolver.

Se quiser acompanhar as atualizações via leitor de feeds, o endereço do [RSS](/rss.xml) já está disponível.
