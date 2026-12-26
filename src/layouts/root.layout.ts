import type { LayoutFunctionParams } from '@domstack/static/types.js'
import type { HtmlResult } from 'fragtml/types.js'
import { html, raw, render } from 'fragtml'
import type { GlobalVars } from '../globals/global.vars.ts'
import { siteHeader } from '../components/header.ts'
import { siteFooter } from '../components/footer.ts'

export type RootLayoutVars = GlobalVars & {
  title?: string
  noindex?: boolean
}

function normalizeRoutePath (pagePath: string | undefined): string {
  if (!pagePath) return '/'
  const cleaned = pagePath
    .replace(/^\/+/, '')
    .replace(/(?:^|\/)index\.html$/, '')
    .replace(/\.html$/, '')
    .replace(/\/+$/, '')
  return cleaned ? `/${cleaned}/` : '/'
}

function prefixAsset (assetPath: string, basePath: string): string {
  return assetPath.startsWith('/') ? `${basePath}${assetPath}` : assetPath
}

export default function rootLayout ({
  vars: {
    title,
    description,
    siteName,
    ogImage,
    githubUrl,
    maker,
    makerUrl,
    domstackUrl,
    licenseName,
    year,
    navLinks,
    footerColumns,
    basePath = '',
    noindex = false,
  },
  scripts,
  styles,
  children,
  page,
}: LayoutFunctionParams<RootLayoutVars, string | HtmlResult>): string {
  const currentPath = normalizeRoutePath(page?.path)
  const fullTitle = title && title !== siteName ? `${title} — ${siteName}` : siteName
  const isHome = currentPath === '/'
  const resolvedOgImage = prefixAsset(ogImage, basePath)

  return render(html`
    <!doctype html>
    <html lang="en" data-mine-theme="precision">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="color-scheme" content="light dark" />
        <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)" />
        <meta name="theme-color" content="#0e0f12" media="(prefers-color-scheme: dark)" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="${siteName}" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="description" content="${description}" />
        ${noindex ? html`<meta name="robots" content="noindex" />` : null}
        <title>${fullTitle}</title>

        <link rel="icon" type="image/png" sizes="32x32" href="${prefixAsset('/img/favicon-32.png', basePath)}" />
        <link rel="icon" type="image/png" sizes="64x64" href="${prefixAsset('/img/favicon-64.png', basePath)}" />
        <link rel="apple-touch-icon" sizes="180x180" href="${prefixAsset('/img/apple-touch-icon.png', basePath)}" />
        <link rel="manifest" href="${prefixAsset('/site.webmanifest', basePath)}" />
        <link rel="alternate" type="application/feed+json" title="${siteName} JSON Feed" href="${prefixAsset('/feed.json', basePath)}" />
        <link rel="alternate" type="application/rss+xml" title="${siteName} RSS Feed" href="${prefixAsset('/feed.rss', basePath)}" />
        <link rel="alternate" type="application/atom+xml" title="${siteName} Atom Feed" href="${prefixAsset('/feed.atom', basePath)}" />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="${siteName}" />
        <meta property="og:title" content="${fullTitle}" />
        <meta property="og:description" content="${description}" />
        <meta property="og:image" content="${resolvedOgImage}" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="${fullTitle}" />
        <meta name="twitter:description" content="${description}" />
        <meta name="twitter:image" content="${resolvedOgImage}" />

        ${styles
          ? styles.map(style => html`<link rel="stylesheet" href="${prefixAsset(style, basePath)}" />`)
          : null}
        ${scripts
          ? scripts.map(script => html`<script type="module" src="${prefixAsset(script, basePath)}"></script>`)
          : null}
      </head>
      <body class="${isHome ? 'page-home' : 'page-inner'}">
        <a class="skip-link" href="#main">Skip to content</a>
        ${siteHeader({ currentPath, siteName, navLinks, githubUrl })}
        <main id="main" class="site-main" tabindex="-1">
          ${typeof children === 'string' ? raw(children) : children}
        </main>
        ${siteFooter({ siteName, footerColumns, maker, makerUrl, domstackUrl, licenseName, year })}
      </body>
    </html>
  `)
}
