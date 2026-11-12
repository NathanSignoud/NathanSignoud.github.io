import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://nathansignoud.github.io',
  devToolbar: { enabled: false },
  i18n: {
    defaultLocale: 'fr',
    locales: ['fr', 'en'],
    routing: { prefixDefaultLocale: false },
  },
});
