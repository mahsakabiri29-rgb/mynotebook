// ─────────────────────────────────────────────────────────────
//  پلاگین کوچک remark: بلوک‌های «صداقت» را به div کلاس‌دار تبدیل می‌کند.
//  در مارک‌داون این‌طوری نوشته می‌شود:
//
//  :::evidence
//  یافتهٔ مستند از مقالهٔ منتشرشده.
//  :::
//
//  :::interpretation → برداشت و تفسیر شخصی من
//  :::experience     → تجربهٔ بالینی خودم
//  :::hypothesis     → فرضیهٔ بررسی‌نشده
//  :::highlight      → هایلایت مقاله: جملهٔ کلیدی عیناً از خود مقاله + توضیح فارسی یک‌خطی
//  :::details{title="…"} → بخش جمع‌شوندهٔ «مطالعهٔ کامل» (بسته به‌صورت پیش‌فرض)
// ─────────────────────────────────────────────────────────────

import { visit } from 'unist-util-visit';

const BLOCKS = new Set(['evidence', 'interpretation', 'experience', 'hypothesis', 'notes', 'highlight']);
const DETAILS = new Set(['details']);

export default function remarkBlocks() {
  return (tree) => {
    visit(tree, 'containerDirective', (node) => {
      node.data ??= {};

      if (DETAILS.has(node.name)) {
        // بخش جمع‌شونده: <details><summary>title</summary>…محتوای مارک‌داون…</details>
        node.data.hName = 'details';
        node.data.hProperties = { class: 'md-block md-block-details' };
        const title = node.attributes?.title || 'مطالعهٔ کامل';
        const summary = {
          type: 'paragraph',
          children: [{ type: 'text', value: title }],
          data: { hName: 'summary', hProperties: {} },
        };
        node.children.unshift(summary);
        return;
      }

      if (!BLOCKS.has(node.name)) return;
      node.data.hName = 'div';
      node.data.hProperties = { class: `md-block md-block-${node.name}` };
    });
  };
}
