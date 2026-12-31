// Build-time prerender for SEO. Runs after `vite build` (see package.json).
//
// The React app is a single-page shell, so without this step the HTML
// served at / and /article contains no text for crawlers or link
// previews that do not run JavaScript. This script injects static,
// styled markup into #root for both views and gives /article its own
// head (title, description, canonical, Open Graph, JSON-LD) as
// dist/_article-prerender.txt, which the worker serves at /article
// with an HTML content type. (A dist/article.html file cannot be
// fetched by the worker: Pages pretty-URL handling 308-redirects
// /article.html to /article, which loops.)
//
// React's createRoot replaces the static markup on mount, so the live
// app, transitions, like/comments/read tracking are unchanged. The
// static markup uses the same classes as the app, so the pre-JS paint
// looks like the page itself rather than a flash of raw text.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(root, 'dist');
const SITE = 'https://creativekiri.pages.dev';

const esc = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Article data is the single source of truth; its blocks array is JSON.
const dataSource = readFileSync(join(root, 'src/data/article.ts'), 'utf8');
const titleMatch = dataSource.match(/export const articleTitle = '([^']+)'/);
const dateMatch = dataSource.match(/export const articleDate = '([^']+)'/);
const blocksMatch = dataSource.match(/export const blocks[^=]*= (\[[\s\S]*\]);?\s*$/);
if (!titleMatch || !dateMatch || !blocksMatch) {
  throw new Error('prerender: could not parse src/data/article.ts');
}
const articleTitle = titleMatch[1];
const articleDate = dateMatch[1];
const blocks = JSON.parse(blocksMatch[1]);

const shell = readFileSync(join(dist, 'index.html'), 'utf8');
if (!shell.includes('<div id="root"></div>')) {
  throw new Error('prerender: dist/index.html has no empty #root to fill');
}

/* ---------- homepage static markup ---------- */

const intro =
  'I write about education, technology, systems, and the process of turning ideas into things that work. ' +
  'This is where I share what I’m learning, what I’m building, the questions I’m thinking through, and the ' +
  'occasional observation along the way. Just thoughts, experiences and ideas worth putting into words.';
const excerpt =
  'What exactly are we paying for? Let’s start with a simple question: how much money do Nigerian ' +
  'universities generate from their students every year? …';

const homeStatic = `<main class="letter">
<section class="opening"><p class="opening-line"><span class="tone-grey">Thoughts from</span> <span class="tone-ink">Creative Kiri</span></p></section>
<figure class="portrait"><img src="/kiri-mono-16x9.webp" alt="Monochrome paper-cut figure in a kimono" width="1600" height="900" style="width:100%;height:auto;display:block;border-radius:6px"></figure>
<section class="intro"><p>${esc(intro)}</p></section>
<section class="index-list" aria-label="Thoughts">
<a class="entry published" href="/article" style="color:inherit;text-decoration:none">
<span class="entry-title">${esc(articleTitle)}</span>
<span class="entry-desc">${esc(excerpt)}</span>
<span class="entry-footer"><span class="entry-meta">${esc(articleDate)}</span><span class="entry-read">Read</span></span>
</a>
</section>
</main>`;

const homeHtml = shell.replace('<div id="root"></div>', `<div id="root">${homeStatic}</div>`);
writeFileSync(join(dist, 'index.html'), homeHtml);

/* ---------- article static markup + head ---------- */

const description =
  'When education stops translating into something tangible. What exactly are Nigerian ' +
  'university students paying for, and where does the money go?';
const pageTitle = `${articleTitle} — Creative Kiri`;

const bodyStatic = blocks
  .map((block, i) =>
    block.type === 'h2'
      ? `<h2>${esc(block.text)}</h2>`
      : `<p${i === 0 ? ' class="lead"' : ''}>${esc(block.text)}</p>`,
  )
  .join('\n');

const articleStatic = `<main class="letter article">
<p class="meta">${esc(articleDate)}</p>
<h1>${esc(articleTitle)}.</h1>
<div class="body">
${bodyStatic}
</div>
</main>`;

const articleJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: articleTitle,
  description,
  datePublished: '2026-12-30',
  author: { '@type': 'Person', name: 'Creative Kiri', url: `${SITE}/` },
  publisher: { '@type': 'Organization', name: 'Creative Kiri', url: `${SITE}/` },
  mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE}/article` },
  image: `${SITE}/og-image.png`,
  url: `${SITE}/article`,
};

let articleHtml = shell;
const swap = (pattern, replacement, label) => {
  if (!pattern.test(articleHtml)) throw new Error(`prerender: article head swap failed for ${label}`);
  articleHtml = articleHtml.replace(pattern, replacement);
};

swap(/<title>[^<]*<\/title>/, `<title>${esc(pageTitle)}</title>`, 'title');
swap(
  /<meta name="description" content="[^"]*">/,
  `<meta name="description" content="${esc(description)}">`,
  'description',
);
swap(
  /<link rel="canonical" href="[^"]*">/,
  `<link rel="canonical" href="${SITE}/article">`,
  'canonical',
);
swap(/<meta property="og:type" content="[^"]*">/, '<meta property="og:type" content="article">', 'og:type');
swap(
  /<meta property="og:title" content="[^"]*">/,
  `<meta property="og:title" content="${esc(pageTitle)}">`,
  'og:title',
);
swap(
  /<meta property="og:description" content="[^"]*">/,
  `<meta property="og:description" content="${esc(description)}">`,
  'og:description',
);
swap(
  /<meta property="og:url" content="[^"]*">/,
  `<meta property="og:url" content="${SITE}/article">`,
  'og:url',
);
swap(
  /<meta name="twitter:title" content="[^"]*">/,
  `<meta name="twitter:title" content="${esc(pageTitle)}">`,
  'twitter:title',
);
swap(
  /<meta name="twitter:description" content="[^"]*">/,
  `<meta name="twitter:description" content="${esc(description)}">`,
  'twitter:description',
);
// Article extras + JSON-LD: replace the homepage WebSite block.
swap(
  /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
  `<meta property="article:published_time" content="2026-12-30">\n` +
    `<meta property="article:author" content="Creative Kiri">\n` +
    `<script type="application/ld+json">${JSON.stringify(articleJsonLd)}</script>`,
  'json-ld',
);

articleHtml = articleHtml.replace(
  '<div id="root"></div>',
  `<div id="root">${articleStatic}</div>`,
);
writeFileSync(join(dist, '_article-prerender.txt'), articleHtml);

console.log(
  `prerender: homepage + article (${blocks.length} blocks) written to dist/`,
);
