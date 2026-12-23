/* Runs after `vite build`. WhatsApp, Facebook and similar apps do not run
   JavaScript, so each page needs its own title and description in plain HTML.
   Titles and descriptions are read from the <Seo> tag on each page, so there
   is only one place to edit them. Plain Node, nothing to install. */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIST = join(ROOT, 'dist')

const PAGES = {
  '/': 'Home',
  '/about': 'About',
  '/daily': 'Daily',
  '/messages': 'Messages',
  '/platforms': 'Platforms',
  '/books': 'Books',
  '/events': 'Events',
  '/partner': 'Partner',
  '/give': 'Give',
  '/contact': 'Contact',
}

const data = await readFile(join(ROOT, 'src/data.ts'), 'utf8')
const constant = (name) => {
  const match = data.match(new RegExp(`export const ${name} =\\s*'([^']+)'`))
  if (!match) throw new Error(`prerender: ${name} not found in src/data.ts`)
  return match[1]
}
const SITE_URL = constant('SITE_URL')
const SITE_NAME = constant('SITE_NAME')
const SITE_DESCRIPTION = constant('SITE_DESCRIPTION')
const escape = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const template = await readFile(join(DIST, 'index.html'), 'utf8')

for (const [path, file] of Object.entries(PAGES)) {
  const source = await readFile(join(ROOT, `src/pages/${file}.tsx`), 'utf8')
  const seo = source.match(/<Seo[\s\S]*?\/>/)?.[0] ?? ''
  const title = seo.match(/title="([^"]+)"/)?.[1]
  const description = seo.match(/description="([^"]+)"/)?.[1] ?? SITE_DESCRIPTION
  if (!title) throw new Error(`prerender: no <Seo title="..."> in ${file}.tsx`)

  const fullTitle = escape(`${title} | ${SITE_NAME}`)
  const text = escape(description)
  const url = path === '/' ? SITE_URL : `${SITE_URL}${path}`
  const image = `${SITE_URL}/images/share.jpg`
  const tags = [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${escape(SITE_NAME)}" />`,
    `<meta property="og:title" content="${fullTitle}" />`,
    `<meta property="og:description" content="${text}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${fullTitle}" />`,
    `<meta name="twitter:description" content="${text}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ].join('\n    ')

  const html = template
    .replace(/<title>[^<]*<\/title>/, () => `<title>${fullTitle}</title>`)
    .replace(/<meta\s+name="description"[\s\S]*?\/>/, () => `<meta name="description" content="${text}" />`)
    .replace('</head>', () => `  ${tags}\n  </head>`)

  const target = path === '/' ? join(DIST, 'index.html') : join(DIST, path.slice(1), 'index.html')
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, html, 'utf8')
}

console.log(`prerender: ${Object.keys(PAGES).length} pages written with their own share details`)
