// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkDirective from 'remark-directive';
import remarkBlocks from './src/lib/remark-blocks.mjs';
import remarkTopicLinks, { activeTopicLinks } from './src/lib/remark-topic-links.mjs';

// https://astro.build/config
export default defineConfig({
  // آدرس رسمی سایت روی سرور
  site: 'https://dentotalk.ir',
  integrations: [sitemap()],
  markdown: {
    remarkPlugins: [remarkDirective, remarkBlocks, [remarkTopicLinks, activeTopicLinks()]],
  },
  vite: {
    server: {
      proxy: {
        '/api': 'http://127.0.0.1:3030',
      },
      fs: {
        allow: [path.resolve('.'), fs.realpathSync('.')],
      },
    },
  },
});
