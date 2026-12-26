import { html, render } from 'fragtml'
import type { LayoutFunction } from '@domstack/static/types.js'
import type { HtmlResult } from 'fragtml/types.js'
import type { RootLayoutVars } from './root.layout.ts'
import type { BlogPost } from '../global.data.ts'
import { feedLinks } from '../components/feed-links.ts'

export const parentLayout = 'root'

type YearIndexVars = RootLayoutVars & { posts: BlogPost[] }

const yearIndexLayout: LayoutFunction<YearIndexVars, string | HtmlResult, string> = ({ vars }) => render(html`
  <div class="blog-index blog-year-index">
    <p class="blog-index-eyebrow"><a href="/blog/">Blog archives</a></p>
    <h1>${vars.title}</h1>
    ${feedLinks()}
    <ol class="blog-post-list">
      ${vars.posts.map(post => html`
        <li>
          <h2><a href="/${post.path}/">${post.title}</a></h2>
          <p><time datetime="${post.publishDate}">${new Date(post.publishDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time></p>
          <p>${post.description}</p>
        </li>
      `)}
    </ol>
  </div>
`)

export default yearIndexLayout
