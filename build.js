'use strict';

// Renders the whole public site to dist/ as plain static HTML.
// Run directly (`node build.js`) or call build() — the CMS calls it after a save.

const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const DIST = path.join(ROOT, 'dist');
const PUBLIC = path.join(ROOT, 'public');
const DATA = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, 'data');
const CONTENT = path.join(DATA, 'content.json');

// route -> page module
const PAGES = {
  '/': 'home',
  '/about': 'about',
  '/race-information': 'raceinfo',
  '/categories': 'categories',
  '/course': 'course',
  '/schedule': 'schedule',
  '/rules': 'rules',
  '/training': 'training',
  '/village': 'village',
  '/sponsors': 'sponsors',
  '/news': 'news',
  '/gallery': 'gallery',
  '/contact': 'contact',
  '/faq': 'faq',
  '/register': 'register',
  '/shop': 'shop',
  '/privacy': 'privacy',
};

const SITE_URL = process.env.SITE_URL || 'https://pointzero.run';

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dst = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(src, dst);
    else fs.copyFileSync(src, dst);
  }
}

function build() {
  const content = JSON.parse(fs.readFileSync(CONTENT, 'utf8'));

  fs.rmSync(DIST, { recursive: true, force: true });
  fs.mkdirSync(DIST, { recursive: true });

  for (const [route, mod] of Object.entries(PAGES)) {
    // Page modules read content at call time; drop the require cache so the
    // CMS's rebuild picks up edits without restarting the process.
    const file = path.join(ROOT, 'pages', mod + '.js');
    delete require.cache[require.resolve(file)];
    delete require.cache[require.resolve(path.join(ROOT, 'lib', 'shell.js'))];
    const html = require(file)(content);

    const out = route === '/' ? path.join(DIST, 'index.html') : path.join(DIST, route.slice(1), 'index.html');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
  }

  copyDir(PUBLIC, DIST);

  // Uploads are content, so they live in data/ alongside content.json — one
  // volume keeps everything the CMS writes. Copying them into dist keeps the
  // built site self-contained for a static export.
  const uploads = path.join(DATA, 'uploads');
  if (fs.existsSync(uploads)) copyDir(uploads, path.join(DIST, 'uploads'));

  const routes = Object.keys(PAGES);
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
    + routes.map((r) => `  <url><loc>${SITE_URL}${r}</loc></url>`).join('\n')
    + `\n</urlset>\n`);
  fs.writeFileSync(path.join(DIST, 'robots.txt'),
    `User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ${SITE_URL}/sitemap.xml\n`);

  return routes.length;
}

module.exports = { build, PAGES };

if (require.main === module) {
  const n = build();
  console.log(`built ${n} pages -> ${path.relative(process.cwd(), DIST)}/`);
}
