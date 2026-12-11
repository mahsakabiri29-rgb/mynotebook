// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import remarkDirective from 'remark-directive';
import remarkBlocks from './src/lib/remark-blocks.mjs';

// https://astro.build/config
export default defineConfig({
  // آدرس رسمی سایت روی سرور
  site: 'https://dentotalk.ir',
  integrations: [sitemap()],
  markdown: {
    remarkPlugins: [remarkDirective, remarkBlocks],
  },
  vite: {
    server: {
      fs: {
        allow: [path.resolve('.'), fs.realpathSync('.')],
      },
    },
  },
});
