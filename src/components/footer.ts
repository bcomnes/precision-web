import { html } from 'fragtml'
import type { HtmlResult } from 'fragtml/types.js'
import type { FooterColumn } from '../globals/global.vars.ts'
import { brandIcon } from './icons.ts'

export interface SiteFooterProps {
  siteName: string
  footerColumns: FooterColumn[]
  maker: string
  makerUrl: string
  domstackUrl: string
  licenseName: string
  year: number
}

export function siteFooter ({
  siteName,
  footerColumns,
  maker,
  makerUrl,
  domstackUrl,
  licenseName,
  year,
}: SiteFooterProps): HtmlResult {
  return html`
    <footer class="site-footer">
      <div class="site-footer-inner">
        <div class="footer-grid">
          <div class="footer-brand-col">
            <a class="footer-brand" href="/">
              ${brandIcon('footer-brand-icon', 36, '', 'small')}
              <span class="footer-brand-name">${siteName}</span>
            </a>
            <p class="footer-tagline">
              A native torrent remote app for Transmission, qBittorrent, and rTorrent on macOS, iPhone, and iPad.
            </p>
            <a class="footer-maker" href="${makerUrl}" rel="noopener noreferrer" aria-label="A ${maker} product">
              <picture class="footer-maker-logo">
                <source srcset="/img/hifiwifi-dark.webp" media="(prefers-color-scheme: dark)" />
                <img src="/img/hifiwifi-light.webp" width="64" height="64" alt="${maker} logo" decoding="async" />
              </picture>
              <span class="footer-maker-copy">
                <span class="footer-maker-eyebrow">A product by</span>
                <span class="footer-maker-name">${maker}</span>
              </span>
            </a>
          </div>

          ${footerColumns.map(column => html`
            <div class="footer-link-col">
              <h2 class="footer-col-heading">${column.heading}</h2>
              <ul class="footer-link-list">
                ${column.links.map(link => html`
                  <li>
                    <a
                      href="${link.href}"
                      ${link.external ? html`rel="noopener noreferrer"` : null}
                    >${link.label}</a>
                  </li>
                `)}
              </ul>
            </div>
          `)}
        </div>

        <div class="footer-bottom">
          <p class="footer-copyright">
            © ${year} <a href="${makerUrl}" rel="noopener noreferrer">${maker}</a> · Source-available under the <a href="/license/">${licenseName}</a>
          </p>
          <p class="footer-colophon">
            Built with <a class="domstack-wordmark" href="${domstackUrl}" rel="noopener noreferrer">domstack</a>
          </p>
        </div>
      </div>
    </footer>
  `
}
