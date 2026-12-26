import type { DataDeps, TemplateAsyncIterator } from '@domstack/static/types.js'
import type { GlobalVars } from './globals/global.vars.ts'
import type { FeedData } from './global.data.ts'

function xml (value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;')
}

function cdata (value: string): string {
  return `<![CDATA[${value.replaceAll(']]>', ']]]]><![CDATA[>')}]]>`
}

export const dataDeps = ['blogPosts'] satisfies DataDeps<FeedData>

const feedsTemplate: TemplateAsyncIterator<GlobalVars, FeedData> = async function * ({ vars, data }) {
  const items = data.blogPosts.map(post => {
    const url = new URL(`/${post.path}/`, vars.siteUrl).href
    return { ...post, url }
  })
  const feedUrl = new URL('/feed.json', vars.siteUrl).href
  const jsonFeed = {
    version: 'https://jsonfeed.org/version/1.1',
    title: vars.siteName,
    home_page_url: vars.siteUrl,
    feed_url: feedUrl,
    description: vars.description,
    authors: [{ name: vars.author, url: vars.authorUrl }],
    items: items.map(post => ({
      id: post.url,
      url: post.url,
      title: post.title,
      date_published: post.publishDate,
      summary: post.description,
      content_html: post.contentHtml,
    })),
  }

  yield { content: JSON.stringify(jsonFeed, null, 2), outputName: 'feed.json' }

  const rss = `<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0"><channel><title>${xml(vars.siteName)}</title><link>${xml(vars.siteUrl)}</link><description>${xml(vars.description)}</description><atom:link xmlns:atom="http://www.w3.org/2005/Atom" href="${xml(new URL('/feed.rss', vars.siteUrl).href)}" rel="self" type="application/rss+xml" />
${items.map(post => `<item><title>${xml(post.title)}</title><link>${xml(post.url)}</link><guid isPermaLink="true">${xml(post.url)}</guid><pubDate>${new Date(post.publishDate).toUTCString()}</pubDate><description>${xml(post.description)}</description><content:encoded xmlns:content="http://purl.org/rss/1.0/modules/content/">${cdata(post.contentHtml)}</content:encoded></item>`).join('\n')}
</channel></rss>`
  yield { content: rss, outputName: 'feed.rss' }

  const atom = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom"><title>${xml(vars.siteName)}</title><subtitle>${xml(vars.description)}</subtitle><link href="${xml(new URL('/feed.atom', vars.siteUrl).href)}" rel="self" type="application/atom+xml"/><link href="${xml(vars.siteUrl)}"/><id>${xml(vars.siteUrl)}</id><updated>${items[0]?.publishDate ?? new Date().toISOString()}</updated><author><name>${xml(vars.author)}</name><uri>${xml(vars.authorUrl)}</uri></author>
${items.map(post => `<entry><id>${xml(post.url)}</id><title>${xml(post.title)}</title><link href="${xml(post.url)}"/><published>${post.publishDate}</published><updated>${post.publishDate}</updated><summary type="html">${cdata(post.description)}</summary><content type="html">${cdata(post.contentHtml)}</content></entry>`).join('\n')}
</feed>`
  yield { content: atom, outputName: 'feed.atom' }
}

export default feedsTemplate
