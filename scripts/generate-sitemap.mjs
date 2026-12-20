// Generates public/sitemap.xml from the route table in src/App.tsx so the
// sitemap can never drift from the app's actual public routes.
import { readFileSync, writeFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const paths = [...new Set([...source.matchAll(/path="(\/[^"]*)"/g)].map((m) => m[1]))].sort();
const PRIVATE = new Set(['/login', '/profile', '/api-vault']);
const publicPaths = paths.filter((p) => !PRIVATE.has(p) && !p.startsWith('*'));
const today = new Date().toISOString().slice(0, 10);

const urls = publicPaths
  .map((p) => {
    const priority = p === '/' ? '1.0' : p.startsWith('/tools') ? '0.8' : '0.6';
    const changefreq = p === '/' ? 'weekly' : 'monthly';
    return `  <url><loc>https://onestopdev-hub.vercel.app${p}</loc><lastmod>${today}</lastmod><changefreq>${changefreq}</changefreq><priority>${priority}</priority></url>`;
  })
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), xml);
console.log(`sitemap.xml generated with ${publicPaths.length} URLs`);
