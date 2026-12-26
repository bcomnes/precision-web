import type { LayoutFunction } from '@domstack/static/types.js'
import type { HtmlResult } from 'fragtml/types.js'
import { html, raw } from 'fragtml'
import type { GlobalVars } from '../globals/global.vars.ts'
import { adaptivePicture, renderIcon } from '../components/icons.ts'

export const parentLayout = 'root'

export const vars = {
  backHref: '/',
  backLabel: 'Back to Precision',
  showGuideNav: false,
}

export type DocLayoutVars = GlobalVars & {
  title: string
  eyebrow?: string
  lead?: string
  updated?: string
  showGuideNav: boolean
  backHref: string
  backLabel: string
  nextHref?: string
  nextLabel?: string
}

function normalizeRoutePath (pagePath: string | undefined): string {
  if (!pagePath) return '/'
  const cleaned = pagePath
    .replace(/^\/+/, '')
    .replace(/(?:^|\/)index\.html$/, '')
    .replace(/\.html$/, '')
    .replace(/\/+$/, '')
  return cleaned ? `/${cleaned}/` : '/'
}

const docLayout: LayoutFunction<DocLayoutVars, string | HtmlResult, HtmlResult> = ({
  vars: {
    title,
    eyebrow,
    lead,
    updated,
    showGuideNav,
    guideLinks,
    backHref,
    backLabel,
    nextHref,
    nextLabel,
  },
  children,
  page,
}) => {
  const currentPath = normalizeRoutePath(page?.path)

  return html`
    <article class="doc-page">
      <header class="doc-header">
        <div class="doc-header-inner">
          ${eyebrow ? html`<p class="doc-eyebrow">${eyebrow}</p>` : null}
          <h1 class="doc-title">${title}</h1>
          ${lead ? html`<p class="doc-lead">${lead}</p>` : null}
          ${updated ? html`<p class="doc-meta">${updated}</p>` : null}
          ${showGuideNav
            ? html`
              <nav class="doc-subnav" aria-label="Guide sections">
                ${guideLinks.map(link => {
                  const isCurrent = currentPath === link.href
                  return html`<a
                    class="doc-subnav-link"
                    href="${link.href}"
                    ${isCurrent ? html`aria-current="page"` : null}
                  >
                    ${link.logoLight && link.logoDark
                      ? adaptivePicture({
                        light: link.logoLight,
                        dark: link.logoDark,
                        width: 18,
                        height: 18,
                        alt: '',
                        className: 'doc-subnav-logo-wrap',
                        imgClassName: link.rounded ? 'doc-subnav-logo doc-subnav-logo-rounded' : 'doc-subnav-logo',
                        decorative: true,
                      })
                      : link.icon
                        ? renderIcon(link.icon, 'doc-subnav-icon')
                        : null}
                    <span>${link.label}</span>
                  </a>`
                })}
              </nav>
            `
            : null}
        </div>
      </header>
      <div class="doc-body">
        <div class="prose">
          ${typeof children === 'string' ? raw(children) : children}
        </div>
        <div class="doc-footer-nav">
          <a class="doc-back-link" href="${backHref}">
            ${renderIcon('chevron-left')}
            <span>${backLabel}</span>
          </a>
          ${nextHref && nextLabel
            ? html`
              <a class="doc-next-link" href="${nextHref}">
                <span>${nextLabel}</span>
                ${renderIcon('chevron-right')}
              </a>
            `
            : null}
        </div>
      </div>
    </article>
  `
}

export default docLayout
