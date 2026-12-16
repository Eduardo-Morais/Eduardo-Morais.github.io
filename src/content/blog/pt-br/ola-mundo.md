---
title: 'Olá, mundo — meu novo blog técnico'
description: 'Primeiro post do blog explicando o propósito deste espaço, o fluxo bilíngue (EN/PT-BR) e como publicar novos textos em Markdown.'
pubDate: 2026-12-16
tags:
  - blog
  - astro
draft: false
---

Este é o primeiro post do meu blog no GitHub Pages. A ideia aqui é simples: ter um lugar leve, rápido e sob meu controle para registrar projetos, experimentos técnicos e anotações de estudo.

## Como funciona na prática

Eu escrevo os artigos em português em `src/content/blog/pt-br/`. No momento do build (localmente ou via GitHub Actions), os posts são traduzidos automaticamente para o inglês em `src/content/blog/en/`, que é o idioma padrão da página inicial.

> Escrever sobre o que você faz consolida o aprendizado e cria uma referência útil para o seu eu do futuro.

## Criando um novo post

Para gerar um novo rascunho em português já com a data de hoje e o arquivo nomeado corretamente, basta rodar:

```bash
npm run new-post -- "Meu Primeiro Projeto em Linux"
```

Isso cria um arquivo em `src/content/blog/pt-br/meu-primeiro-projeto-em-linux.md` pronto para editar:

```yaml
---
title: "Meu Primeiro Projeto em Linux"
description: "Resumo curto do post."
pubDate: 2026-12-16
tags: []
draft: false
---
```

Se quiser traduzir localmente antes de enviar para o GitHub, execute `npm run translate`. Caso contrário, o próprio workflow do GitHub Actions traduz e publica as duas versões automaticamente.

## O que vem por aí

Nos próximos textos quero compartilhar:

1. Projetos pessoais e ferramentas que uso no dia a dia.
2. Anotações sobre infraestrutura, redes e automação.
3. Resumos diretos ao ponto de problemas que levei tempo para resolver.

Se quiser acompanhar as atualizações via leitor de feeds, o endereço do [RSS em português](/pt-br/rss.xml) (ou [em inglês](/rss.xml)) já está disponível.
