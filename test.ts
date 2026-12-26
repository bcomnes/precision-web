import test from 'node:test'
import assert from 'node:assert/strict'
import { access } from 'node:fs/promises'
import { resolve, sep } from 'node:path'
import { testBuild } from '@domstack/static'

const expectedPages = [
  'index.html',
  'guide/index.html',
  'guide/transmission/index.html',
  'guide/qbittorrent/index.html',
  'guide/rtorrent/index.html',
  'guide/self-hosting/index.html',
  'guide/tailscale/index.html',
  'support/index.html',
  'releases/index.html',
  'privacy/index.html',
  'license/index.html',
  'about/index.html',
  'blog/index.html',
  'blog/2026/precision-blog/index.html',
  'not_found.html',
] as const

async function fileExists (filePath: string): Promise<boolean> {
  try {
    await access(filePath)
    return true
  } catch {
    return false
  }
}

async function resolveBuiltAsset (destDir: string, urlPath: string): Promise<boolean> {
  const clean = urlPath.split('#')[0]?.split('?')[0] ?? ''
  if (!clean || clean === '/') return fileExists(resolve(destDir, 'index.html'))
  const relative = clean.replace(/^\/+/, '')
  const direct = resolve(destDir, relative)
  if (!direct.startsWith(destDir + sep)) return false
  if (await fileExists(direct)) return true
  if (await fileExists(resolve(direct, 'index.html'))) return true
  return false
}

test('builds all expected pages with mine.css theme, system color-scheme, and adaptive WebP images', async (t) => {
  const build = await testBuild('./src')
  t.after(build.cleanup)

  for (const rel of expectedPages) {
    const html = await build.readOutput(rel)
    assert.match(html, /<html[^>]*lang="en"[^>]*data-mine-theme="precision"/, `${rel} missing data-mine-theme="precision"`)
    assert.match(html, /<meta[^>]*name="color-scheme"[^>]*content="light dark"/, `${rel} missing color-scheme meta`)
    assert.match(html, /<source[^>]*srcset="\/img\/icon-small-dark\.webp"[^>]*media="\(prefers-color-scheme: dark\)"/, `${rel} missing adaptive small dark icon <source>`)
    assert.match(html, /src="\/img\/icon-small-light\.webp"/, `${rel} missing small light icon`)
    assert.doesNotMatch(html, /id="screenshot-lightbox"/, `${rel} should not contain the legacy dialog lightbox`)
    assert.doesNotMatch(html, /data-theme-cycle|data-theme-choice|localStorage\.getItem\('precision-theme'\)/, `${rel} should not include manual theme toggle`)
    assert.doesNotMatch(html, /Precision Remote/i, `${rel} should refer to Precision, not Precision Remote`)
    assert.doesNotMatch(html, /native RPC client app/i, `${rel} should use the current product description`)
    assert.doesNotMatch(html, /native\/README\.md/, `${rel} should keep user documentation on-site rather than linking to native/README.md`)
    assert.doesNotMatch(html, /\{\{|\}\}/, `${rel} contains unresolved Handlebars template expression`)

    const refs = [
      ...[...html.matchAll(/\b(?:href|src)="(\/[^"]*)"/g)].map(match => match[1]!),
      ...[...html.matchAll(/\bsrcset="(\/[^"\s]*)/g)].map(match => match[1]!),
    ]
    for (const ref of refs) {
      const ok = await resolveBuiltAsset(build.dest, ref)
      assert.ok(ok, `Broken internal reference "${ref}" in ${rel}`)
    }

    for (const tag of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(tag[0], /\balt="/, `Image missing alt attribute in ${rel}: ${tag[0]}`)
      assert.match(tag[0], /\bwidth="[1-9][0-9]*"/, `Image missing intrinsic width in ${rel}: ${tag[0]}`)
      assert.match(tag[0], /\bheight="[1-9][0-9]*"/, `Image missing intrinsic height in ${rel}: ${tag[0]}`)
    }
  }

  const home = await build.readOutput('index.html')
  assert.match(home, /<title>Precision<\/title>/, 'Homepage title should be Precision')
  assert.match(home, /<h1 class="hero-title">Precision<\/h1>/, 'Hero title should be Precision')
  assert.doesNotMatch(home, /class="hero-brand-name"/, 'Hero should not repeat the app name under the icon')
  assert.match(home, /A native torrent remote app for Transmission, qBittorrent, and rTorrent/, 'Homepage should use the current product description')
  assert.match(home, /A native torrent remote app” tagline/, 'Homepage Open Graph text should describe the social card accurately')
  assert.match(home, /rel="manifest" href="\/site\.webmanifest"/, 'Homepage should link the home screen manifest')
  assert.match(home, /name="apple-mobile-web-app-capable" content="yes"/, 'Homepage should enable iOS home screen mode')
  assert.match(home, /rebuilt it in SwiftUI, added iOS support, and connected it over RPC/, 'Homepage should explain Precision’s origin')
  assert.match(home, /Bulk Torrent Add/, 'Homepage should highlight bulk torrent adding')
  assert.match(home, /remembered top-level folders/, 'Homepage should highlight remembered download folders')
  assert.match(home, /last download location used for each tracker/, 'Homepage should highlight tracker-aware destinations')
  assert.match(home, /<source[^>]*srcset="\/img\/icon-dark\.webp"[^>]*media="\(prefers-color-scheme: dark\)"/, 'homepage missing detailed dark icon <source>')
  const h1Matches = home.match(/<h1\b/g) ?? []
  assert.equal(h1Matches.length, 1, 'Homepage should have exactly one <h1>')

  const blog = await build.readOutput('blog/index.html')
  assert.match(blog, /Precision now has a blog/, 'Blog index should list its post')
  assert.match(blog, /href="\/blog\/2026\/precision-blog\/"/, 'Blog index should link to its post')
  const blogPost = await build.readOutput('blog/2026/precision-blog/index.html')
  assert.match(blogPost, /This is the Precision blog/, 'Blog post should render Markdown content')
  assert.match(blogPost, /class="[^"]*\bdoc-page\b[^"]*"/, 'Blog post should use the existing document layout')

  const manifest = JSON.parse(await build.readOutput('site.webmanifest')) as { icons: Array<{ src: string }> }
  assert.equal(manifest.icons.length, 2, 'Manifest should include standard and maskable home screen icons')
  for (const icon of manifest.icons) assert.ok(await resolveBuiltAsset(build.dest, icon.src), `Manifest icon does not exist: ${icon.src}`)
  for (const feed of ['feed.json', 'feed.atom']) {
    const feedContent = await build.readOutput(feed)
    assert.ok(feedContent.length > 0, `${feed} should be generated`)
  }
  const jsonFeed = JSON.parse(await build.readOutput('feed.json')) as { items: Array<{ title: string }> }
  assert.equal(jsonFeed.items[0]?.title, 'Precision now has a blog', 'JSON Feed should include the blog post')
  assert.match(await build.readOutput('feed.atom'), /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom">/, 'Atom feed should use the Atom namespace')
  assert.equal(await fileExists(resolve(build.dest, 'feed.rss')), false, 'Should not generate a separate RSS feed')

  // Adaptive illustrations use paired light/dark WebP images; inspector captures are standalone PNG screenshots.
  const imgTags = [...home.matchAll(/<img\b[^>]*>/g)].map(match => match[0])
  const inspectorTags = imgTags.filter(tag => tag.includes('src="/img/inspector/'))
  const adaptiveTags = imgTags.filter(tag => !tag.includes('src="/img/inspector/'))
  assert.ok(adaptiveTags.length >= 18, `Expected all adaptive homepage images, got ${adaptiveTags.length}`)
  assert.equal(inspectorTags.length, 12, 'Inspector gallery should include six desktop and six iPhone screenshots')
  for (const tag of inspectorTags) {
    const asset = tag.match(/src="([^"]+)"/)
    assert.ok(asset, `Inspector image must have a source: ${tag}`)
    assert.ok(await resolveBuiltAsset(build.dest, asset[1]!), `Missing inspector screenshot: ${asset[1]}`)
    assert.match(tag, /alt="Precision (desktop|iPhone) .+ inspector with synthetic Transmission demo data"/, `Inspector image needs descriptive synthetic-data alt text: ${tag}`)
  }
  for (const tag of adaptiveTags) {
    assert.match(tag, /\bsrc="\/img\/[^"]+-light\.webp"/, `Homepage image must be a -light.webp: ${tag}`)
  }

  const pictureBlocks = [...home.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>/g)].map(match => match[1]!)
  assert.equal(pictureBlocks.length, imgTags.length, 'Every homepage image must live inside a <picture> element')
  const adaptivePictureBlocks = pictureBlocks.filter(block => !block.includes('src="/img/inspector/'))
  assert.equal(adaptivePictureBlocks.length, adaptiveTags.length, 'Every adaptive homepage image must have an adaptive <picture> element')
  for (const block of adaptivePictureBlocks) {
    const darkMatch = block.match(/<source[^>]*srcset="(\/img\/[^"]+-dark\.webp)"[^>]*media="\(prefers-color-scheme: dark\)"/)
    assert.ok(darkMatch, `Homepage <picture> missing dark WebP <source>: ${block}`)
    assert.ok(await resolveBuiltAsset(build.dest, darkMatch[1]!), `Missing dark WebP asset: ${darkMatch[1]}`)
  }

  // Every PhotoSwipe lightbox link must declare natural dimensions plus light and dark WebP variants.
  const lightboxTags = [...home.matchAll(/<a\b[^>]*\bdata-lightbox\b[^>]*>/g)].map(match => match[0])
  assert.equal(lightboxTags.length, 9, 'Expected 9 PhotoSwipe lightbox links on homepage')
  for (const tag of lightboxTags) {
    const lightHref = tag.match(/\bhref="(\/img\/[^"]+-light\.webp)"/)
    const darkHref = tag.match(/\bdata-pswp-dark-src="(\/img\/[^"]+-dark\.webp)"/)
    assert.ok(lightHref, `Lightbox link missing -light.webp href: ${tag}`)
    assert.ok(darkHref, `Lightbox link missing -dark.webp data-pswp-dark-src: ${tag}`)
    assert.ok(await resolveBuiltAsset(build.dest, lightHref[1]!), `Missing light lightbox asset: ${lightHref[1]}`)
    assert.ok(await resolveBuiltAsset(build.dest, darkHref[1]!), `Missing dark lightbox asset: ${darkHref[1]}`)
    assert.match(tag, /\bdata-pswp-width="\d+"/, `Lightbox link missing data-pswp-width: ${tag}`)
    assert.match(tag, /\bdata-pswp-height="\d+"/, `Lightbox link missing data-pswp-height: ${tag}`)
  }

  for (const serverName of ['Transmission', 'qBittorrent', 'rTorrent']) {
    assert.match(home, new RegExp(`role="tab"[\\s\\S]*?<span>${serverName}</span>\\s*</button>`), `Missing ${serverName} tab`)
  }

  for (const logo of ['/img/client-transmission-light.webp', '/img/client-qbittorrent-light.webp', '/img/client-rtorrent-light.webp']) {
    assert.ok(home.includes(`src="${logo}"`), `Homepage missing client logo ${logo}`)
    assert.ok(await resolveBuiltAsset(build.dest, logo), `Built output missing client logo ${logo}`)
  }

  for (const href of ['/guide/', '/support/', '/releases/', '/privacy/', '/license/', '/about/', 'https://github.com/bcomnes/precision/releases/latest', 'https://hifiwi.fi', 'https://domstack.net']) {
    assert.ok(home.includes(`href="${href}"`), `Footer missing link to ${href}`)
  }

  for (const asset of ['/img/hifiwifi-light.webp', '/img/hifiwifi-dark.webp', '/img/app-store-badge-light.webp', '/img/app-store-badge-dark.webp']) {
    assert.ok(home.includes(asset), `Homepage missing brand asset ${asset}`)
    assert.ok(await resolveBuiltAsset(build.dest, asset), `Built output missing brand asset ${asset}`)
  }

  assert.match(home, /Tailscale/, 'Homepage missing Tailscale callout')
  assert.ok(home.includes('href="/guide/tailscale/"'), 'Homepage missing Tailscale guide link')
  for (const href of ['/guide/transmission/', '/guide/qbittorrent/', '/guide/rtorrent/']) {
    assert.ok(home.includes(`href="${href}"`), `Homepage missing server setup guide link ${href}`)
  }

  const guide = await build.readOutput('guide/index.html')
  assert.match(guide, /Remote access with Tailscale/, 'Guide missing Tailscale section')
  assert.match(guide, /class="doc-subnav"/, 'Guide missing sub-navigation')
  const selfHostingGuide = await build.readOutput('guide/self-hosting/index.html')
  assert.match(selfHostingGuide, /Raspberry Pi/, 'Self-hosting guide missing Raspberry Pi advice')
  assert.match(selfHostingGuide, /Beelink/, 'Self-hosting guide missing mini PC advice')
  assert.match(selfHostingGuide, /github\.com\/bcomnes\/imgbuild/, 'Self-hosting guide missing imgbuild cross-link')

  const serverGuides: Array<[string, RegExp[]]> = [
    ['guide/transmission/index.html', [/Desktop app \(GUI\)/, /transmission-daemon/, /settings\.json/, /Provider semantics/, /href="\/guide\/tailscale\/"/]],
    ['guide/qbittorrent/index.html', [/Desktop app \(GUI\)/, /qbittorrent-nox/, /qBittorrent\.conf/, /Provider semantics/, /href="\/guide\/tailscale\/"/]],
    ['guide/rtorrent/index.html', [/\.rtorrent\.rc/, /use_jsonrpc/, /scgi_pass/, /Provider semantics/, /href="\/guide\/tailscale\/"/]],
  ]
  for (const [rel, patterns] of serverGuides) {
    const content = await build.readOutput(rel)
    assert.match(content, /class="site-nav-link"\s+href="\/guide\/"\s+aria-current="page"/, `${rel} should keep Guide highlighted in header`)
    assert.match(content, /class="doc-subnav"/, `${rel} missing guide sub-navigation`)
    for (const pattern of patterns) {
      assert.match(content, pattern, `${rel} missing expected content matching ${pattern}`)
    }
  }

  for (const [label, doc] of [['guide overview', guide], ['transmission guide', await build.readOutput('guide/transmission/index.html')]] as const) {
    const subnavMatch = doc.match(/<nav class="doc-subnav"[\s\S]*?<\/nav>/)
    assert.ok(subnavMatch, `${label} missing <nav class="doc-subnav">`)
    const subnav = subnavMatch[0]
    for (const client of ['transmission', 'qbittorrent', 'rtorrent']) {
      assert.ok(subnav.includes(`src="/img/client-${client}-light.webp"`), `${label} subnav missing light ${client} icon`)
      assert.ok(subnav.includes(`srcset="/img/client-${client}-dark.webp"`), `${label} subnav missing dark ${client} icon`)
    }
  }

  const tailscaleGuide = await build.readOutput('guide/tailscale/index.html')
  assert.match(tailscaleGuide, /tailscale serve/, 'Tailscale guide missing tailscale serve examples')
  for (const href of ['/guide/transmission/', '/guide/qbittorrent/', '/guide/rtorrent/']) {
    assert.ok(tailscaleGuide.includes(`href="${href}"`), `Tailscale guide missing backlink to ${href}`)
  }

  const stylesheetHrefs = [...home.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(match => match[1]!)
  assert.ok(stylesheetHrefs.length >= 2, 'Expected global and page stylesheets')

  let combinedCss = ''
  for (const href of stylesheetHrefs) {
    combinedCss += '\n' + await build.readOutput(href.replace(/^\/+/, ''))
  }

  assert.match(combinedCss, /@layer\s+mine\b/, 'Expected @layer mine from mine.css')
  assert.match(combinedCss, /data-mine-theme=precision|data-mine-theme=["']precision["']/, 'Expected precision mine.css theme selector')
  assert.match(combinedCss, /--light-background/, 'Expected --light-background variable')
  assert.match(combinedCss, /--dark-background/, 'Expected --dark-background variable')
  assert.match(combinedCss, /@media\s*\(\s*prefers-color-scheme:\s*dark\s*\)/, 'Expected prefers-color-scheme: dark rules')
  assert.doesNotMatch(combinedCss, /\[data-theme=["']?(?:light|dark)["']?\]/, 'Should not include manual data-theme override selectors')

  const scriptSrcs = [...home.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map(match => match[1]!)
  for (const src of scriptSrcs) {
    const js = await build.readOutput(src.replace(/^\/+/, ''))
    assert.doesNotMatch(js, /localStorage|precision-theme|data-theme-choice|data-theme-cycle/, `Client script ${src} should not manage theme toggles`)
  }

  // Verify domstack global/layout/page CSS and client bundle scoping.
  const getStyles = (doc: string): string[] => [...doc.matchAll(/<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"/g)].map(match => match[1]!)
  const getScripts = (doc: string): string[] => [...doc.matchAll(/<script[^>]*type="module"[^>]*src="([^"]+)"/g)].map(match => match[1]!)

  assert.match(home, /data-pieces-demo/, 'Homepage missing synthetic pieces demo')
  assert.match(home, /data-pieces-bar/, 'Homepage missing synthetic pieces bar canvas')
  assert.match(home, /data-pieces-cube/, 'Homepage missing synthetic pieces cube canvas')

  const privacy = await build.readOutput('privacy/index.html')
  const transmissionGuide = await build.readOutput('guide/transmission/index.html')
  assert.doesNotMatch(privacy, /pieces-demo/, 'Doc page should not include pieces demo markup')
  assert.doesNotMatch(transmissionGuide, /pieces-demo/, 'Guide page should not include pieces demo markup')

  const homeStyles = getStyles(home)
  assert.ok(homeStyles.some(href => /^\/globals\/global-[^/]+\.css$/.test(href)), `Homepage missing global CSS: ${homeStyles}`)
  assert.ok(homeStyles.some(href => /^\/layouts\/root\.layout-[^/]+\.css$/.test(href)), `Homepage missing root layout CSS: ${homeStyles}`)
  assert.ok(homeStyles.some(href => /^\.?\/style-[^/]+\.css$/.test(href)), `Homepage missing page style CSS: ${homeStyles}`)
  assert.ok(!homeStyles.some(href => href.includes('doc.layout') || href.includes('guide.layout')), `Homepage should not load doc/guide layout CSS: ${homeStyles}`)

  assert.ok(home.includes('class="domstack-wordmark"'), 'Homepage footer missing domstack-wordmark class')
  const rootLayoutCssHref = homeStyles.find(href => /^\/layouts\/root\.layout-[^/]+\.css$/.test(href))!
  const rootLayoutCss = await build.readOutput(rootLayoutCssHref.replace(/^\/+/, ''))
  assert.match(rootLayoutCss, /DSWeiss-Gotisch/, 'Root layout CSS missing DSWeiss-Gotisch font-face')
  const fontUrlMatch = rootLayoutCss.match(/url\(["']?([^"')]*\.ttf)["']?\)/)
  assert.ok(fontUrlMatch, 'Root layout CSS missing bundled .ttf font URL')
  const resolvedFontUrl = fontUrlMatch[1]!.startsWith('/')
    ? fontUrlMatch[1]!
    : resolve('/layouts', fontUrlMatch[1]!)
  assert.ok(await resolveBuiltAsset(build.dest, resolvedFontUrl), `Missing bundled font asset: ${fontUrlMatch[1]}`)

  const privacyStyles = getStyles(privacy)
  assert.ok(privacyStyles.some(href => /^\/globals\/global-[^/]+\.css$/.test(href)), `Doc page missing global CSS: ${privacyStyles}`)
  assert.ok(privacyStyles.some(href => /^\/layouts\/root\.layout-[^/]+\.css$/.test(href)), `Doc page missing root layout CSS: ${privacyStyles}`)
  assert.ok(privacyStyles.some(href => /^\/layouts\/doc\.layout-[^/]+\.css$/.test(href)), `Doc page missing doc layout CSS: ${privacyStyles}`)
  assert.ok(!privacyStyles.some(href => href.includes('guide.layout') || /^\.?\/style-/.test(href)), `Doc page should not load guide or homepage CSS: ${privacyStyles}`)

  const guideStyles = getStyles(transmissionGuide)
  assert.ok(guideStyles.some(href => /^\/globals\/global-[^/]+\.css$/.test(href)), `Guide page missing global CSS: ${guideStyles}`)
  assert.ok(guideStyles.some(href => /^\/layouts\/root\.layout-[^/]+\.css$/.test(href)), `Guide page missing root layout CSS: ${guideStyles}`)
  assert.ok(guideStyles.some(href => /^\/layouts\/doc\.layout-[^/]+\.css$/.test(href)), `Guide page missing doc layout CSS: ${guideStyles}`)
  assert.ok(guideStyles.some(href => /^\/layouts\/guide\.layout-[^/]+\.css$/.test(href)), `Guide page missing guide layout CSS: ${guideStyles}`)
  assert.ok(!guideStyles.some(href => /^\.?\/style-/.test(href)), `Guide page should not load homepage CSS: ${guideStyles}`)

  let privacyCombinedCss = ''
  for (const href of privacyStyles) privacyCombinedCss += '\n' + await build.readOutput(href.replace(/^\/+/, ''))
  assert.doesNotMatch(privacyCombinedCss, /\.pswp/, 'Doc page CSS should not include PhotoSwipe styles')

  let guideCombinedCss = ''
  for (const href of guideStyles) guideCombinedCss += '\n' + await build.readOutput(href.replace(/^\/+/, ''))
  assert.doesNotMatch(guideCombinedCss, /\.pswp/, 'Guide page CSS should not include PhotoSwipe styles')

  const homeScripts = getScripts(home)
  assert.ok(homeScripts.some(src => /^\/layouts\/root\.layout\.client-[^/]+\.js$/.test(src)), `Homepage missing root layout client: ${homeScripts}`)
  assert.ok(homeScripts.some(src => /^\.?\/client-[^/]+\.js$/.test(src)), `Homepage missing page client: ${homeScripts}`)

  for (const [label, doc] of [['doc page', privacy], ['guide page', transmissionGuide]] as const) {
    const scripts = getScripts(doc)
    assert.equal(scripts.length, 1, `${label} should load only root layout client, got: ${scripts}`)
    assert.match(scripts[0]!, /^\/layouts\/root\.layout\.client-[^/]+\.js$/, `${label} unexpected script: ${scripts[0]}`)
    const js = await build.readOutput(scripts[0]!.replace(/^\/+/, ''))
    assert.doesNotMatch(js, /photoswipe|pswp/i, `${label} client script should not bundle PhotoSwipe`)
  }

  // Verify Handlebars interpolation from src/globals/global.vars.ts in Markdown pages.
  const about = await build.readOutput('about/index.html')
  assert.ok(about.includes('href="https://hifiwi.fi"'), 'About page missing makerUrl from global.vars.ts')
  assert.ok(about.includes('href="https://bret.io"'), 'About page missing authorUrl from global.vars.ts')
  assert.ok(about.includes('href="https://mine-css.neocities.org"'), 'About page missing mineCssUrl from global.vars.ts')

  const support = await build.readOutput('support/index.html')
  assert.match(support, /class="support-callout"/, 'Support page missing support-callout container')
  assert.match(support, /class="piracy-ban-svg"/, 'Support page missing crossed-out pirate flag emblem')
  assert.match(support, /does not condone or support piracy/i, 'Support page missing piracy policy callout')
  assert.ok(getStyles(support).some(href => /^\.?\/style-[^/]+\.css$/.test(href)), 'Support page missing page-scoped style CSS')
  assert.ok(support.includes('href="https://github.com/bcomnes/precision/issues/new"'), 'Support page missing newIssueUrl from global.vars.ts')
  assert.ok(support.includes('href="https://github.com/bcomnes/precision/blob/main/CONTRIBUTING.md"'), 'Support page missing contributingUrl from global.vars.ts')

  const license = await build.readOutput('license/index.html')
  assert.ok(license.includes('Prosperity Public License 3.0.0'), 'License page missing licenseName from global.vars.ts')
  assert.ok(license.includes('href="https://github.com/bcomnes/precision/blob/main/LICENSE.md"'), 'License page missing licenseUrl from global.vars.ts')

  assert.ok(tailscaleGuide.includes('href="https://tailscale.com/"'), 'Tailscale guide missing tailscaleUrl from global.vars.ts')
  assert.ok(guide.includes('href="/') && guide.includes('Back to Precision'), 'Guide overview should override back link to home')
})
