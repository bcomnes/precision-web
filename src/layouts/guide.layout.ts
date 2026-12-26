import type { LayoutFunction } from '@domstack/static/types.js'
import type { HtmlResult } from 'fragtml/types.js'
import { html, raw } from 'fragtml'

export const parentLayout = 'doc'

export const vars = {
  showGuideNav: true,
  backHref: '/guide/',
  backLabel: 'Back to Setup Guide',
}

const guideLayout: LayoutFunction<Record<string, unknown>, string | HtmlResult, HtmlResult> = ({
  children,
}) => html`${typeof children === 'string' ? raw(children) : children}`

export default guideLayout
