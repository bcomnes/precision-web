import { html } from 'fragtml'

export function feedLinks () {
  return html`
    <nav class="blog-feed-links" aria-label="Subscribe to the blog">
      <span>Subscribe:</span>
      <a href="/feed.json">JSON Feed</a>
      <a href="/feed.atom">Atom</a>
    </nav>
  `
}
