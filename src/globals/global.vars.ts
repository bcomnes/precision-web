import type { IconName } from '../components/icons.ts'

export interface NavLink {
  label: string
  href: string
  external?: boolean
}

export interface GuideLink extends NavLink {
  logoLight?: string
  logoDark?: string
  rounded?: boolean
  icon?: IconName
}

export interface FooterColumn {
  heading: string
  links: NavLink[]
}

export interface GlobalVars {
  siteName: string
  siteUrl: string
  description: string
  ogImage: string
  ogImageAlt: string
  ogImageWidth: number
  ogImageHeight: number
  appStoreUrl: string
  githubUrl: string
  issuesUrl: string
  newIssueUrl: string
  contributingUrl: string
  licenseUrl: string
  author: string
  authorUrl: string
  maker: string
  makerUrl: string
  domstackUrl: string
  mineCssUrl: string
  tailscaleUrl: string
  licenseName: string
  year: number
  platforms: string
  basePath: string
  defaultStyle: boolean
  navLinks: NavLink[]
  guideLinks: GuideLink[]
  footerColumns: FooterColumn[]
}

const githubUrl = 'https://github.com/bcomnes/precision'
const issuesUrl = `${githubUrl}/issues`
const latestReleaseUrl = `${githubUrl}/releases/latest`

const globalVars: GlobalVars = {
  siteName: 'Precision',
  siteUrl: 'https://precisionbt.org',
  description: 'A native torrent remote app for Transmission, qBittorrent, and rTorrent on macOS, iPhone, and iPad.',
  ogImage: '/img/precision-social-card.webp',
  ogImageAlt: 'Precision logo beside the Precision name and “A native torrent remote app” tagline on a dark background',
  ogImageWidth: 1734,
  ogImageHeight: 907,
  appStoreUrl: '/app-store/',
  githubUrl,
  issuesUrl,
  newIssueUrl: `${issuesUrl}/new`,
  contributingUrl: `${githubUrl}/blob/main/CONTRIBUTING.md`,
  licenseUrl: `${githubUrl}/blob/main/LICENSE.md`,
  author: 'Bret Comnes',
  authorUrl: 'https://bret.io',
  maker: 'HifiWi.fi',
  makerUrl: 'https://hifiwi.fi',
  domstackUrl: 'https://domstack.net',
  mineCssUrl: 'https://mine-css.neocities.org',
  tailscaleUrl: 'https://tailscale.com/',
  licenseName: 'Prosperity Public License 3.0.0',
  year: 2026,
  platforms: 'Mac · iPhone · iPad',
  basePath: '',
  defaultStyle: false,
  navLinks: [
    { label: 'Overview', href: '/' },
    { label: 'Servers', href: '/#servers' },
    { label: 'Inspector', href: '/#inspector' },
    { label: 'Features', href: '/#features' },
    { label: 'Guide', href: '/guide/' },
    { label: 'Support', href: '/support/' },
    { label: 'Blog', href: '/blog/' },
  ],
  guideLinks: [
    {
      label: 'Overview',
      href: '/guide/',
      logoLight: '/img/icon-small-light.webp',
      logoDark: '/img/icon-small-dark.webp',
      rounded: true,
    },
    {
      label: 'Transmission',
      href: '/guide/transmission/',
      logoLight: '/img/client-transmission-light.webp',
      logoDark: '/img/client-transmission-dark.webp',
    },
    {
      label: 'qBittorrent',
      href: '/guide/qbittorrent/',
      logoLight: '/img/client-qbittorrent-light.webp',
      logoDark: '/img/client-qbittorrent-dark.webp',
    },
    {
      label: 'rTorrent',
      href: '/guide/rtorrent/',
      logoLight: '/img/client-rtorrent-light.webp',
      logoDark: '/img/client-rtorrent-dark.webp',
    },
    {
      label: 'Self-hosting',
      href: '/guide/self-hosting/',
      icon: 'server',
    },
    {
      label: 'Tailscale',
      href: '/guide/tailscale/',
      icon: 'tailscale',
    },
  ],
  footerColumns: [
    {
      heading: 'Product',
      links: [
        { label: 'Overview', href: '/' },
        { label: 'Servers', href: '/#servers' },
        { label: 'Features', href: '/#features' },
        { label: 'Release Notes', href: '/releases/' },
        { label: 'Blog', href: '/blog/' },
      ],
    },
    {
      heading: 'Resources',
      links: [
        { label: 'Setup Guide', href: '/guide/' },
        { label: 'Support & FAQ', href: '/support/' },
        { label: 'Latest Release', href: latestReleaseUrl, external: true },
        { label: 'GitHub', href: githubUrl, external: true },
        { label: 'Report an Issue', href: issuesUrl, external: true },
      ],
    },
    {
      heading: 'Legal & Info',
      links: [
        { label: 'Privacy Policy', href: '/privacy/' },
        { label: 'License & Credits', href: '/license/' },
        { label: 'About', href: '/about/' },
      ],
    },
  ],
}

export default globalVars
