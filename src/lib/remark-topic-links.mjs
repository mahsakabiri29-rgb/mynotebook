import { readFileSync } from 'node:fs';
import path from 'node:path';
import { parseFrontmatter } from '@astrojs/markdown-remark';

// Each rule connects a precise term to a public page that explains it.
const topics = [
  {
    file: 'everyone/cracked-tooth-chewing-pain.md',
    href: '/everyone/cracked-tooth-chewing-pain/',
    terms: String.raw`ترک[‌\s]+دندان|ترک[‌\s-]*خوردگی[‌\s]+دندان|دندان[‌\s]+ترک[‌\s-]*خورده|cracked[ -]+teeth|cracked[ -]+tooth`,
  },
  {
    file: 'everyone/rubber-dam.md',
    href: '/everyone/rubber-dam/',
    terms: String.raw`رابر[‌\s-]?د(?:م|ام)|rubber[ -]?dam|dental[ -]?dam`,
  },
  {
    file: 'everyone/missing-tooth.md',
    href: '/everyone/missing-tooth/',
    terms: String.raw`دندان[‌\s]+از[‌\s]*دست[‌\s]*رفته|جای[‌\s]+خالی[‌\s]+(?:یک[‌\s]+)?دندان`,
  },
];

const contentRoot = path.resolve('src/content');
const ignored = new Set(['link', 'linkReference', 'definition', 'heading', 'image', 'imageReference', 'html', 'code', 'inlineCode']);
const linkKey = (href) => href.split(/[?#]/)[0].replace(/\/$/, '');

function isPublic(file) {
  try {
    return parseFrontmatter(readFileSync(file, 'utf8')).frontmatter.draft !== true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
}

export function activeTopicLinks() {
  return topics.filter(rule => isPublic(path.join(contentRoot, rule.file)));
}

export default function remarkTopicLinks(rules = activeTopicLinks()) {
  return (tree, file) => {
    if (!file.path) return;
    const source = path.relative(contentRoot, file.path).split(path.sep).join('/');
    if (!/^(?:everyone|services|alphabet|notebook|professionals|failsafe|abrz)\/.+\.mdx?$/.test(source)) return;
    const available = rules.filter(rule => rule.file !== source);
    if (!available.length) return;

    const linked = new Set();
    const references = new Set();
    const definitions = new Map();
    const inspect = (node) => {
      if (node.type === 'link' && node.url.startsWith('/')) linked.add(linkKey(node.url));
      if (node.type === 'linkReference') references.add(node.identifier);
      if (node.type === 'definition' && node.url.startsWith('/')) definitions.set(node.identifier, linkKey(node.url));
      for (const child of node.children ?? []) inspect(child);
    };
    inspect(tree);
    for (const id of references) if (definitions.has(id)) linked.add(definitions.get(id));

    function linkText(node) {
      const matches = [];
      for (const rule of available) {
        const key = linkKey(rule.href);
        if (linked.has(key)) continue;
        const re = new RegExp(String.raw`(?<![\p{L}\p{N}\p{M}])(?:${rule.terms})(?![\p{L}\p{N}\p{M}])`, 'iu');
        const match = re.exec(node.value);
        if (match) matches.push({ match, key, href: rule.href });
      }
      if (!matches.length) return [node];
      matches.sort((a, b) => a.match.index - b.match.index);
      const pieces = [];
      let end = 0;
      for (const { match, key, href } of matches) {
        if (match.index < end) continue;
        if (match.index > end) pieces.push({ type: 'text', value: node.value.slice(end, match.index) });
        pieces.push({ type: 'link', url: href, children: [{ type: 'text', value: match[0] }] });
        end = match.index + match[0].length;
        linked.add(key);
      }
      if (end < node.value.length) pieces.push({ type: 'text', value: node.value.slice(end) });
      return pieces;
    }

    function walk(node) {
      if (ignored.has(node.type)) return [node];
      if (node.type === 'text') return linkText(node);
      if (node.children) node.children = node.children.flatMap(walk);
      return [node];
    }
    walk(tree);
  };
}
