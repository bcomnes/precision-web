import type { AsyncGlobalDataFunction } from '@domstack/static/types.js'

type SourceVars = { blogPost?: unknown, title?: unknown, publishDate?: unknown, description?: unknown }
export interface BlogPost {
  path: string
  title: string
  publishDate: string
  description: string
  contentHtml: string
}

export interface BlogIndex {
  year: number
  posts: BlogPost[]
}

export interface GlobalData {
  blogPosts: BlogPost[]
  blogIndexes: BlogIndex[]
}

export type BlogPageData = Pick<GlobalData, 'blogIndexes' | 'blogPosts'>
export type FeedData = Pick<GlobalData, 'blogPosts'>
export type BlogIndexesPagesData = Pick<GlobalData, 'blogIndexes'>

const globalData: AsyncGlobalDataFunction<GlobalData, SourceVars, unknown> = async ({ pages }) => {
  const blogPages = pages.filter(page => page.vars.blogPost === true)
    .filter(page => {
      const date = page.vars.publishDate
      return (typeof date === 'string' || date instanceof Date) && !Number.isNaN(new Date(date).valueOf())
    })
    .sort((a, b) => new Date(String(b.vars.publishDate)).valueOf() - new Date(String(a.vars.publishDate)).valueOf())

  const blogPosts = await Promise.all(blogPages.map(async page => ({
    path: page.pageInfo.path,
    title: String(page.vars.title ?? 'Untitled'),
    publishDate: new Date(String(page.vars.publishDate)).toISOString(),
    description: String(page.vars.description ?? ''),
    contentHtml: String(await page.renderInnerPage()),
  })))

  const postsByYear = new Map<number, BlogPost[]>()
  for (const post of blogPosts) {
    const year = new Date(post.publishDate).getUTCFullYear()
    const posts = postsByYear.get(year) ?? []
    posts.push(post)
    postsByYear.set(year, posts)
  }
  const blogIndexes = [...postsByYear].map(([year, posts]) => ({ year, posts }))
    .sort((a, b) => b.year - a.year)

  return { blogPosts, blogIndexes }
}

export default globalData
