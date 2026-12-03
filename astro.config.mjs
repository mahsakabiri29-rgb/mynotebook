// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'astro/config';
import remarkDirective from 'remark-directive';
import remarkBlocks from './src/lib/remark-blocks.mjs';

// https://astro.build/config
export default defineConfig({
  // آدرس سایت؛ فعلاً فقط لوکال است. اگر بعداً سایت را منتشر کردید، این را به آدرس واقعی تغییر دهید.
  site: 'http://localhost:4321',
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
