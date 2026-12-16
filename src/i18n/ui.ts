export const LOCALES = ['en', 'pt-br'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export interface LocaleMeta {
  htmlLang: string;
  ogLocale: string;
  intlLocale: string;
  rssLanguage: string;
  label: string;
}

export const localeMeta: Record<Locale, LocaleMeta> = {
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    intlLocale: 'en-US',
    rssLanguage: 'en-us',
    label: 'EN',
  },
  'pt-br': {
    htmlLang: 'pt-BR',
    ogLocale: 'pt_BR',
    intlLocale: 'pt-BR',
    rssLanguage: 'pt-br',
    label: 'PT',
  },
};

export interface UiDictionary {
  siteDescription: string;
  nav: {
    label: string;
    blog: string;
    tags: string;
    about: string;
    rss: string;
  };
  home: {
    greeting: string;
    lead: string;
    recentPosts: string;
    viewAll: (count: number) => string;
  };
  blog: {
    title: string;
    description: string;
    postCount: (count: number) => string;
    empty: string;
  };
  tags: {
    title: string;
    description: string;
    lead: string;
    empty: string;
    foundCount: (count: number) => string;
    tagDescription: (tag: string) => string;
    backToTags: string;
  };
  post: {
    updatedOn: string;
    readingTime: (minutes: number) => string;
    draft: string;
    backToPosts: string;
    autoTranslatedPrefix: string;
    readOriginalLabel: string;
  };
  about: {
    title: string;
    description: string;
    heading: string;
    lead: string;
  };
  notFound: {
    title: string;
    heading: string;
    description: string;
    backHomeEn: string;
    backHomePt: string;
  };
  themeToggle: {
    ariaLabel: string;
    title: string;
  };
  langSwitcher: {
    ariaLabel: string;
    switchToEn: string;
    switchToPt: string;
  };
}

export const ui: Record<Locale, UiDictionary> = {
  en: {
    siteDescription:
      'Technical notes, projects, and learnings on software development, infrastructure, and technology.',
    nav: {
      label: 'Main navigation',
      blog: 'Blog',
      tags: 'Tags',
      about: 'About',
      rss: 'RSS',
    },
    home: {
      greeting: 'Hi, I am',
      lead: 'Welcome to my corner of the web. Here I document what I build, technical experiments, infrastructure notes, and things I am learning.',
      recentPosts: 'Recent posts',
      viewAll: (count: number) => `View all (${count})`,
    },
    blog: {
      title: 'Blog',
      description: 'Complete archive of articles and technical notes.',
      postCount: (count: number) =>
        count === 1 ? '1 published post.' : `${count} published posts.`,
      empty: 'No published posts yet.',
    },
    tags: {
      title: 'Tags',
      description: 'Posts organized by topic.',
      lead: 'Browse posts by topic.',
      empty: 'No tags yet.',
      foundCount: (count: number) =>
        count === 1 ? '1 post found.' : `${count} posts found.`,
      tagDescription: (tag: string) => `Posts tagged with ${tag}.`,
      backToTags: 'View all tags',
    },
    post: {
      updatedOn: 'Updated on',
      readingTime: (minutes: number) => `${minutes} min read`,
      draft: 'draft',
      backToPosts: 'Back to all posts',
      autoTranslatedPrefix: 'Automatically translated from Portuguese.',
      readOriginalLabel: 'Read the original in PT-BR',
    },
    about: {
      title: 'About',
      description: 'About Eduardo Morais and this technical blog.',
      heading: 'About me',
      lead: 'A bit about who writes here and what this space is for.',
    },
    notFound: {
      title: 'Page not found',
      heading: '404 — Page not found',
      description: 'The page you requested does not exist or has been moved.',
      backHomeEn: 'Back to home (EN)',
      backHomePt: 'Ir para o início (PT-BR)',
    },
    themeToggle: {
      ariaLabel: 'Toggle color theme',
      title: 'Toggle light/dark theme',
    },
    langSwitcher: {
      ariaLabel: 'Language selector',
      switchToEn: 'Switch language to English',
      switchToPt: 'Mudar idioma para Português (Brasil)',
    },
  },
  'pt-br': {
    siteDescription:
      'Anotações técnicas, projetos e aprendizados sobre desenvolvimento, infraestrutura e tecnologia.',
    nav: {
      label: 'Navegação principal',
      blog: 'Blog',
      tags: 'Tags',
      about: 'Sobre',
      rss: 'RSS',
    },
    home: {
      greeting: 'Olá, eu sou',
      lead: 'Bem-vindo ao meu espaço na web. Aqui eu documento o que construo, experimentos técnicos, infraestrutura e anotações de estudo.',
      recentPosts: 'Posts recentes',
      viewAll: (count: number) => `Ver todos (${count})`,
    },
    blog: {
      title: 'Blog',
      description: 'Arquivo completo de artigos e anotações técnicas.',
      postCount: (count: number) =>
        count === 1 ? '1 post publicado.' : `${count} posts publicados.`,
      empty: 'Nenhum post publicado ainda.',
    },
    tags: {
      title: 'Tags',
      description: 'Posts organizados por assunto.',
      lead: 'Navegue pelos textos por assunto.',
      empty: 'Nenhuma tag cadastrada ainda.',
      foundCount: (count: number) =>
        count === 1 ? '1 post encontrado.' : `${count} posts encontrados.`,
      tagDescription: (tag: string) => `Posts marcados com a tag ${tag}.`,
      backToTags: 'Ver todas as tags',
    },
    post: {
      updatedOn: 'Atualizado em',
      readingTime: (minutes: number) => `${minutes} min de leitura`,
      draft: 'rascunho',
      backToPosts: 'Voltar para todos os posts',
      autoTranslatedPrefix: 'Traduzido automaticamente do português.',
      readOriginalLabel: 'Ler o original em PT-BR',
    },
    about: {
      title: 'Sobre',
      description: 'Sobre Eduardo Morais e este blog técnico.',
      heading: 'Sobre mim',
      lead: 'Um pouco sobre quem escreve por aqui e o propósito deste espaço.',
    },
    notFound: {
      title: 'Página não encontrada',
      heading: '404 — Página não encontrada',
      description: 'O endereço que você acessou não existe ou foi movido.',
      backHomeEn: 'Back to home (EN)',
      backHomePt: 'Voltar para a página inicial',
    },
    themeToggle: {
      ariaLabel: 'Alternar tema',
      title: 'Alternar tema claro/escuro',
    },
    langSwitcher: {
      ariaLabel: 'Seletor de idioma',
      switchToEn: 'Mudar idioma para Inglês',
      switchToPt: 'Mudar idioma para Português (Brasil)',
    },
  },
};

export type RouteName = 'home' | 'blog' | 'tags' | 'about' | 'rss';

export function getLocalizedPath(locale: Locale, route: RouteName): string {
  if (locale === 'pt-br') {
    switch (route) {
      case 'home':
        return '/pt-br/';
      case 'blog':
        return '/pt-br/blog/';
      case 'tags':
        return '/pt-br/tags/';
      case 'about':
        return '/pt-br/sobre/';
      case 'rss':
        return '/pt-br/rss.xml';
    }
  }

  switch (route) {
    case 'home':
      return '/';
    case 'blog':
      return '/blog/';
    case 'tags':
      return '/tags/';
    case 'about':
      return '/about/';
    case 'rss':
      return '/rss.xml';
  }
}

export function getAlternatePath(pathname: string, targetLocale: Locale): string {
  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`;

  if (targetLocale === 'pt-br') {
    if (normalized === '/pt-br/' || normalized.startsWith('/pt-br/')) {
      return pathname;
    }
    if (normalized === '/') return '/pt-br/';
    if (normalized === '/about/') return '/pt-br/sobre/';
    if (pathname === '/rss.xml') return '/pt-br/rss.xml';
    return `/pt-br${pathname.startsWith('/') ? pathname : `/${pathname}`}`;
  }

  // Target is 'en'
  if (!normalized.startsWith('/pt-br/')) {
    return pathname;
  }
  const stripped = pathname.replace(/^\/pt-br/, '') || '/';
  const strippedNorm = stripped.endsWith('/') ? stripped : `${stripped}/`;
  if (strippedNorm === '/sobre/') return '/about/';
  return stripped;
}
