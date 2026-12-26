import { html, render } from 'fragtml'
import type { DataDeps, PageFunction } from '@domstack/static/types.js'
import type { GlobalVars } from '../globals/global.vars.ts'
import type { BlogPageData } from '../global.data.ts'

const blogIndex: PageFunction<GlobalVars, string, BlogPageData> = ({ data }) => {
  if (data.blogPosts.length === 0) return '<p>No posts yet.</p>'

  return render(html`
    <div class="blog-index">
      <h1>Blog</h1>
      <p>Notes and updates about Precision and its development.</p>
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
  dataDeps: ['blogPosts'] satisfies DataDeps<BlogPageData>,
}

export default blogIndex
