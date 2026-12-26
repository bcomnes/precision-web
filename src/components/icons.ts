import { html } from 'fragtml'
import type { HtmlResult } from 'fragtml/types.js'

export type IconName =
  | 'server'
  | 'key'
  | 'grid'
  | 'sliders'
  | 'terminal'
  | 'arrow-up-right'
  | 'menu'
  | 'close'
  | 'chevron-left'
  | 'chevron-right'
  | 'folder'
  | 'signal'
  | 'download'
  | 'lock'
  | 'contrast'
  | 'github'
  | 'laptop'
  | 'tablet'
  | 'phone'
  | 'filter'
  | 'code'
  | 'cloud'
  | 'check'
  | 'shield'
  | 'tailscale'

const iconPaths: Record<IconName, HtmlResult> = {
  server: html`<rect x="3" y="3" width="18" height="7" rx="2" /><rect x="3" y="14" width="18" height="7" rx="2" /><circle cx="7.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" /><circle cx="7.5" cy="17.5" r="0.9" fill="currentColor" stroke="none" /><line x1="11.5" y1="6.5" x2="17" y2="6.5" /><line x1="11.5" y1="17.5" x2="17" y2="17.5" />`,
  key: html`<circle cx="8" cy="12" r="4" /><path d="M12 12h9" /><path d="M17.5 12v3" /><path d="M20.5 12v2.2" />`,
  grid: html`<rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" />`,
  sliders: html`<line x1="4" y1="7" x2="20" y2="7" /><circle cx="9" cy="7" r="2.2" fill="var(--surface-card, var(--background))" /><line x1="4" y1="12" x2="20" y2="12" /><circle cx="15.5" cy="12" r="2.2" fill="var(--surface-card, var(--background))" /><line x1="4" y1="17" x2="20" y2="17" /><circle cx="10.5" cy="17" r="2.2" fill="var(--surface-card, var(--background))" />`,
  terminal: html`<rect x="3" y="4" width="18" height="16" rx="2.5" /><polyline points="7.5 9.5 10.5 12 7.5 14.5" /><line x1="12.5" y1="14.5" x2="16.5" y2="14.5" />`,
  'arrow-up-right': html`<line x1="7" y1="17" x2="17" y2="7" /><polyline points="9 7 17 7 17 15" />`,
  menu: html`<line x1="4" y1="7.5" x2="20" y2="7.5" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="16.5" x2="20" y2="16.5" />`,
  close: html`<line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" />`,
  'chevron-left': html`<polyline points="15 6 9 12 15 18" />`,
  'chevron-right': html`<polyline points="9 6 15 12 9 18" />`,
  folder: html`<path d="M3 7a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />`,
  signal: html`<circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" /><path d="M8.5 15.5a5 5 0 0 1 0-7" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M5.6 18.4a9 9 0 0 1 0-12.8" /><path d="M18.4 5.6a9 9 0 0 1 0 12.8" />`,
  download: html`<path d="M12 3.5v11" /><polyline points="7.5 10.5 12 15 16.5 10.5" /><path d="M4.5 19h15" />`,
  lock: html`<rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none" />`,
  contrast: html`<circle cx="12" cy="12" r="9" /><path d="M12 3a9 9 0 0 1 0 18Z" fill="currentColor" stroke="none" />`,
  github: html`<path fill="currentColor" stroke="none" d="M12 2.2A9.8 9.8 0 0 0 8.9 21.3c.5.1.7-.2.7-.5v-1.8c-2.7.6-3.3-1.2-3.3-1.2-.4-1.1-1.1-1.4-1.1-1.4-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 3 .8.1-.7.3-1.1.6-1.3-2.2-.2-4.5-1.1-4.5-4.9 0-1.1.4-2 1-2.7-.1-.2-.4-1.2.1-2.6 0 0 .8-.3 2.7 1a9.4 9.4 0 0 1 4.9 0c1.9-1.3 2.7-1 2.7-1 .5 1.4.2 2.4.1 2.6.6.7 1 1.6 1 2.7 0 3.8-2.3 4.6-4.5 4.9.4.3.7.9.7 1.9v2.8c0 .3.2.6.7.5A9.8 9.8 0 0 0 12 2.2Z" />`,
  laptop: html`<rect x="4" y="5" width="16" height="11" rx="1.8" /><path d="M2 18.5h20" />`,
  tablet: html`<rect x="4.5" y="3" width="15" height="18" rx="2.4" /><line x1="10.5" y1="18" x2="13.5" y2="18" />`,
  phone: html`<rect x="7" y="2.8" width="10" height="18.4" rx="2.2" /><line x1="10.5" y1="18.2" x2="13.5" y2="18.2" />`,
  filter: html`<line x1="4" y1="6.5" x2="20" y2="6.5" /><line x1="7" y1="12" x2="17" y2="12" /><line x1="10" y1="17.5" x2="14" y2="17.5" />`,
  code: html`<polyline points="8 7.5 3.5 12 8 16.5" /><polyline points="16 7.5 20.5 12 16 16.5" /><line x1="13.5" y1="5.5" x2="10.5" y2="18.5" />`,
  cloud: html`<path d="M7.5 18h9.8a4.2 4.2 0 0 0 .6-8.35A5.5 5.5 0 0 0 7.2 8.2 4.9 4.9 0 0 0 7.5 18Z" />`,
  check: html`<polyline points="5 12.5 10 17.5 19.5 7.5" />`,
  shield: html`<path d="M12 3 4.5 6.2v5.4c0 4.6 3.2 8.2 7.5 9.6 4.3-1.4 7.5-5 7.5-9.6V6.2L12 3Z" /><polyline points="8.8 12.2 11.1 14.5 15.5 9.8" />`,
  tailscale: html`<circle cx="5.5" cy="5.5" r="2.2" fill="currentColor" stroke="none" opacity="0.28" /><circle cx="12" cy="5.5" r="2.2" fill="currentColor" stroke="none" opacity="0.28" /><circle cx="18.5" cy="5.5" r="2.2" fill="currentColor" stroke="none" opacity="0.28" /><circle cx="5.5" cy="12" r="2.2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" /><circle cx="18.5" cy="12" r="2.2" fill="currentColor" stroke="none" /><circle cx="5.5" cy="18.5" r="2.2" fill="currentColor" stroke="none" opacity="0.28" /><circle cx="12" cy="18.5" r="2.2" fill="currentColor" stroke="none" /><circle cx="18.5" cy="18.5" r="2.2" fill="currentColor" stroke="none" opacity="0.28" />`,
}

export function renderIcon (name: IconName, className = ''): HtmlResult {
  const cls = className ? `icon ${className}` : 'icon'
  return html`<svg class="${cls}" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${iconPaths[name]}</svg>`
}

export interface AdaptivePictureOptions {
  light: string
  dark: string
  width: number
  height: number
  alt: string
  className?: string
  imgClassName?: string
  loading?: 'eager' | 'lazy'
  fetchpriority?: 'high' | 'low' | 'auto'
  decorative?: boolean
}

export function adaptivePicture ({
  light,
  dark,
  width,
  height,
  alt,
  className = '',
  imgClassName = '',
  loading,
  fetchpriority,
  decorative = false,
}: AdaptivePictureOptions): HtmlResult {
  const cls = className ? `adaptive-picture ${className}` : 'adaptive-picture'
  return html`<picture class="${cls}" ${decorative ? html`aria-hidden="true"` : null}><source srcset="${dark}" media="(prefers-color-scheme: dark)" /><img ${imgClassName ? html`class="${imgClassName}" ` : null}src="${light}" width="${width}" height="${height}" alt="${alt}" ${loading ? html`loading="${loading}" ` : null}${fetchpriority ? html`fetchpriority="${fetchpriority}" ` : null}decoding="async" /></picture>`
}

export function brandIcon (
  className: string,
  size: number,
  alt = '',
  variant: 'detailed' | 'small' = 'detailed'
): HtmlResult {
  const lightSrc = variant === 'small' ? '/img/icon-small-light.webp' : '/img/icon-light.webp'
  const darkSrc = variant === 'small' ? '/img/icon-small-dark.webp' : '/img/icon-dark.webp'
  const variantClass = variant === 'small' ? 'brand-icon-small' : 'brand-icon-detailed'
  return adaptivePicture({
    light: lightSrc,
    dark: darkSrc,
    width: size,
    height: size,
    alt,
    className: `brand-icon-wrap ${variantClass} ${className}`,
    imgClassName: 'brand-icon-img',
    decorative: !alt,
  })
}

export function appStoreBadge (appStoreUrl: string): HtmlResult {
  const picture = adaptivePicture({
    light: '/img/app-store-badge-light.webp',
    dark: '/img/app-store-badge-dark.webp',
    width: 132,
    height: 44,
    alt: 'Download on the App Store',
    className: 'app-store-badge-picture',
    imgClassName: 'app-store-badge-img',
  })

  if (appStoreUrl) {
    return html`<a
      class="app-store-badge"
      href="${appStoreUrl}"
      rel="noopener noreferrer"
      aria-label="Download Precision on the App Store"
    >${picture}</a>`
  }

  return html`<a
    class="app-store-badge is-placeholder"
    aria-disabled="true"
    aria-label="Download Precision on the App Store (coming soon)"
    title="Coming soon to the App Store"
  >${picture}</a>`
}
