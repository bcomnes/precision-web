import { html } from 'fragtml'

export function feedLinks () {
  return html`
    <nav class="blog-feed-links" aria-label="Subscribe to the blog">
      <span>Subscribe:</span>
      <a href="/feed.json"><img src="/blog/jsonfeed.svg" width="20" height="20" alt="" />JSON Feed</a>
      <a href="/feed.rss"><img src="/blog/rss.svg" width="20" height="20" alt="" />RSS</a>
      <a href="/feed.atom">Atom</a>
    </nav>
  `
}
