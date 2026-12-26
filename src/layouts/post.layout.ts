import { html, raw, render } from 'fragtml'
import type { HtmlResult } from 'fragtml/types.js'
import type { LayoutFunction } from '@domstack/static/types.js'
import type { RootLayoutVars } from './root.layout.ts'

export const parentLayout = 'root'

type PostLayoutVars = RootLayoutVars & {
  publishDate: string
  updatedDate?: string
  tags?: string[]
}

const postLayout: LayoutFunction<PostLayoutVars, string | HtmlResult, string> = ({ vars, children }) => {
  const publishDate = new Date(vars.publishDate)
  const updatedDate = vars.updatedDate ? new Date(vars.updatedDate) : null

  return render(html`
    <article class="doc-page blog-post h-entry" itemscope itemtype="https://schema.org/BlogPosting">
      <header class="doc-header blog-post-header">
        <div class="doc-header-inner">
          <p class="doc-eyebrow"><a href="/blog/">Precision blog</a></p>
          <h1 class="doc-title p-name" itemprop="headline">${vars.title}</h1>
          <p class="doc-lead" itemprop="description">${vars.description}</p>
          <div class="blog-post-meta">
            <address class="p-author h-card" itemprop="author" itemscope itemtype="https://schema.org/Person">
              <a class="u-url p-name" href="${vars.authorUrl}" rel="author" itemprop="url"><span itemprop="name">${vars.author}</span></a>
            </address>
            <time class="dt-published" datetime="${publishDate.toISOString()}" itemprop="datePublished">
              ${publishDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </time>
            ${updatedDate && updatedDate.valueOf() !== publishDate.valueOf()
              ? html`<time class="dt-updated" datetime="${updatedDate.toISOString()}" itemprop="dateModified">Updated ${updatedDate.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time>`
              : null}
            ${vars.tags?.length
              ? html`<ul class="blog-post-tags">${vars.tags.map(tag => html`<li><span class="p-category" itemprop="keywords">${tag}</span></li>`)}</ul>`
              : null}
          </div>
        </div>
      </header>
      <div class="doc-body">
        <div class="prose e-content" itemprop="articleBody">
          ${typeof children === 'string' ? raw(children) : children}
        </div>
      </div>
    </article>
  `)
}

export default postLayout
