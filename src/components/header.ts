import { html } from 'fragtml'
import type { HtmlResult } from 'fragtml/types.js'
import type { NavLink } from '../globals/global.vars.ts'
import { brandIcon, renderIcon } from './icons.ts'

export interface SiteHeaderProps {
  currentPath: string
  siteName: string
  navLinks: NavLink[]
  githubUrl: string
}

function isCurrentRoute (href: string, currentPath: string): boolean {
  if (href.includes('#')) return false
  if (href === '/') return currentPath === '/'
  if (href.endsWith('/')) return currentPath === href || currentPath.startsWith(href)
  return currentPath === href || currentPath === href.replace(/\/$/, '')
}

export function siteHeader ({
  currentPath,
  siteName,
  navLinks,
  githubUrl,
}: SiteHeaderProps): HtmlResult {
  return html`
    <header class="site-header" data-site-header>
      <div class="site-header-inner">
        <a class="site-brand" href="/" aria-label="${siteName} home">
          ${brandIcon('site-brand-icon', 36, '', 'small')}
          <span class="site-brand-text">${siteName}</span>
        </a>

        <nav class="site-nav" aria-label="Primary">
          ${navLinks.map(link => {
            const current = isCurrentRoute(link.href, currentPath)
            return html`<a
              class="site-nav-link"
              href="${link.href}"
              ${link.href.includes('#') ? html`data-nav-section="${link.href.slice(link.href.indexOf('#') + 1)}"` : null}
              ${current ? html`aria-current="page"` : null}
            >${link.label}</a>`
          })}
        </nav>

        <div class="site-header-actions">
          <a class="header-cta" href="${githubUrl}" rel="noopener noreferrer">
            ${renderIcon('github', 'header-cta-icon')}
            <span>GitHub</span>
          </a>

          <button
            type="button"
            class="icon-button mobile-menu-button"
            data-menu-toggle
            aria-expanded="false"
            aria-controls="mobile-nav"
            aria-label="Open navigation menu"
          >
            <span class="menu-glyph menu-glyph-open">${renderIcon('menu')}</span>
            <span class="menu-glyph menu-glyph-close">${renderIcon('close')}</span>
          </button>
        </div>
      </div>

      <nav id="mobile-nav" class="mobile-nav" aria-label="Mobile" hidden data-mobile-nav>
        <div class="mobile-nav-inner">
          ${navLinks.map(link => {
            const current = isCurrentRoute(link.href, currentPath)
            return html`<a
              class="mobile-nav-link"
              href="${link.href}"
              ${link.href.includes('#') ? html`data-nav-section="${link.href.slice(link.href.indexOf('#') + 1)}"` : null}
              ${current ? html`aria-current="page"` : null}
            >${link.label}</a>`
          })}
          <div class="mobile-nav-divider" role="separator"></div>
          <a class="mobile-nav-link mobile-nav-external" href="${githubUrl}" rel="noopener noreferrer">
            <span>View on GitHub</span>
            ${renderIcon('arrow-up-right')}
          </a>
        </div>
      </nav>
    </header>
  `
}
