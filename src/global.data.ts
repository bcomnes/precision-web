import type { AsyncGlobalDataFunction } from '@domstack/static/types.js'

type SourceVars = { blogPost?: unknown, title?: unknown, publishDate?: unknown, description?: unknown }
export interface BlogPost {
  path: string
  title: string
  publishDate: string
  description: string
  contentHtml: string
}

export interface GlobalData {
  blogPosts: BlogPost[]
}

export type BlogPageData = Pick<GlobalData, 'blogPosts'>
export type FeedData = Pick<GlobalData, 'blogPosts'>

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

  return { blogPosts }
}

export default globalData
