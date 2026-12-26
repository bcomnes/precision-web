import { html, render } from 'fragtml'
import type { DataDeps, PageFunction } from '@domstack/static/types.js'
import type { GlobalVars } from '../globals/global.vars.ts'
import type { BlogPageData } from '../global.data.ts'
import { feedLinks } from '../components/feed-links.ts'

const blogIndex: PageFunction<GlobalVars, string, BlogPageData> = ({ data }) => {
  if (data.blogPosts.length === 0) return '<p>No posts yet.</p>'

  return render(html`
    <div class="blog-index">
      <h1>Blog</h1>
      <p>Notes and updates about Precision and its development.</p>
      ${feedLinks()}
      <nav class="blog-archives" aria-label="Blog archives">
        <h2>Archives</h2>
        <ul>
          ${data.blogIndexes.map(index => html`<li><a href="/blog/${index.year}/">${index.year}</a><span>${index.posts.length} ${index.posts.length === 1 ? 'post' : 'posts'}</span></li>`)}
        </ul>
      </nav>
      <ol class="blog-post-list">
        ${data.blogPosts.map(post => html`
          <li>
            <h2><a href="/${post.path}/">${post.title}</a></h2>
            <p><time datetime="${post.publishDate}">${new Date(post.publishDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</time></p>
            <p>${post.description}</p>
          </li>
        `)}
      </ol>
    </div>
  `)
}

export const vars = {
  title: 'Blog',
  layout: 'root',
  dataDeps: ['blogIndexes', 'blogPosts'] satisfies DataDeps<BlogPageData>,
}

export default blogIndex
