import { html } from 'fragtml'
import type { HtmlResult } from 'fragtml/types.js'
import type { PageFunction } from '@domstack/static/types.js'
import type { GlobalVars } from './globals/global.vars.ts'
import { adaptivePicture, appStoreBadge, brandIcon, renderIcon } from './components/icons.ts'
import type { IconName } from './components/icons.ts'

interface ServerSpec {
  id: string
  name: string
  badge: string
  callout: string
  logoLight: string
  logoDark: string
  logoAlt: string
  summary: string
  endpoint: string
  guideHref: string
  screenshotLight: string
  screenshotDark: string
  width: number
  height: number
  alt: string
  caption: string
  highlights: string[]
}

const servers: ServerSpec[] = [
  {
    id: 'transmission',
    name: 'Transmission',
    badge: 'Transmission 4.1+ JSON-RPC',
    callout: 'Transmission RPC',
    logoLight: '/img/client-transmission-light.webp',
    logoDark: '/img/client-transmission-dark.webp',
    logoAlt: 'Transmission icon',
    summary: 'Fidelity down to the last progress bar, filter pill, and keyboard shortcut—plus live IPv4 and IPv6 incoming-port testing and Turtle Mode.',
    endpoint: 'http://server-address:9091/transmission/rpc',
    guideHref: '/guide/transmission/',
    screenshotLight: '/img/macos-transfers-light.webp',
    screenshotDark: '/img/macos-transfers-dark.webp',
    width: 1800,
    height: 1150,
    alt: 'Precision on macOS connected to Transmission with tracker and folder sidebars, piece bars, and live transfer rates',
    caption: 'macOS · Transmission — piece and availability bars, sidebars, and live transfer rates',
    highlights: [
      'IPv4 & IPv6 incoming port diagnostics in the status bar',
      'Alternative speed limits (Turtle Mode) and global server settings',
      'File & folder renaming, bandwidth priority, and seeding limits',
      'Session & total transfer counters with live ratio menu',
    ],
  },
  {
    id: 'qbittorrent',
    name: 'qBittorrent',
    badge: 'qBittorrent 5.2+ Web UI',
    callout: 'Web API',
    logoLight: '/img/client-qbittorrent-light.webp',
    logoDark: '/img/client-qbittorrent-dark.webp',
    logoAlt: 'qBittorrent icon',
    summary: 'Connect directly to qBittorrent’s Web UI API with isolated per-profile sessions, Force Start controls, tags, and exact byte-per-second limits.',
    endpoint: 'http://server-address:8080',
    guideHref: '/guide/qbittorrent/',
    screenshotLight: '/img/macos-qbittorrent-light.webp',
    screenshotDark: '/img/macos-qbittorrent-dark.webp',
    width: 2880,
    height: 1840,
    alt: 'Precision on macOS connected to qBittorrent showing downloading, seeding, queued, verifying, and stalled transfers',
    caption: 'macOS · qBittorrent — native transfer list, stalled state, and piece bars',
    highlights: [
      'Persistent Force Start and normal queue controls per transfer',
      'Tags mapped cleanly alongside download-folder and tracker filters',
      'Exact B/s speed limits with readback verification after edits',
      'Coalesced sync/maindata snapshots and safe single-login retry',
    ],
  },
  {
    id: 'rtorrent',
    name: 'rTorrent',
    badge: 'rTorrent 0.16.0+ JSON-RPC',
    callout: 'JSON-RPC gateway',
    logoLight: '/img/client-rtorrent-light.webp',
    logoDark: '/img/client-rtorrent-dark.webp',
    logoAlt: 'rTorrent terminal icon',
    summary: 'Built for native JSON-RPC over an HTTP-to-SCGI gateway, bringing rTorrent into a calm, native multi-device interface with honest semantics.',
    endpoint: 'http://server-address:8080/RPC2',
    guideHref: '/guide/rtorrent/',
    screenshotLight: '/img/macos-rtorrent-light.webp',
    screenshotDark: '/img/macos-rtorrent-dark.webp',
    width: 1800,
    height: 1150,
    alt: 'Precision on macOS connected to rTorrent showing downloading, seeding, paused, and verifying transfers',
    caption: 'macOS · rTorrent — native JSON-RPC transfer management and piece bars',
    highlights: [
      'Start, stop, hash check, reannounce, and record removal',
      'Off / Low / Normal / High transfer priorities and peer caps',
      'Global KiB/s limits and default download directory editing',
      'Honest erase-hook warnings with unavailable fields clearly marked',
    ],
  },
]

const inspectorSections = [
  { id: 'general', label: 'General Info', icon: 'ⓘ', desktopHeight: 778 },
  { id: 'activity', label: 'Statistics', icon: '▥', desktopHeight: 1026 },
  { id: 'trackers', label: 'Trackers', icon: '⌁', desktopHeight: 1008 },
  { id: 'peers', label: 'Peers', icon: '♙', desktopHeight: 1008 },
  { id: 'files', label: 'Files', icon: '▤', desktopHeight: 1008 },
  { id: 'options', label: 'Options', icon: '⚙', desktopHeight: 764 },
]

interface FeatureItem {
  icon: IconName
  title: string
  body: string
}

const features: FeatureItem[] = [
  {
    icon: 'download',
    title: 'Bulk Torrent Add',
    body: 'Add several torrent files or magnet links in one pass, review their details, and send them to the server together.',
  },
  {
    icon: 'folder',
    title: 'Quick Download Organization',
    body: 'Choose a destination as you add transfers, with remembered top-level folders ready for the next download.',
  },
  {
    icon: 'filter',
    title: 'Tracker-Aware Destinations',
    body: 'Precision remembers the last download location used for each tracker, so repeat additions are already pointed to the right folder.',
  },
  {
    icon: 'cloud',
    title: 'Keychain & iCloud Sync',
    body: 'Credentials live in Apple Keychain and stay bound to their endpoint. Sync server profiles privately across your Apple devices via iCloud Keychain.',
  },
  {
    icon: 'download',
    title: 'Local .torrent Preview',
    body: 'A bounded Swift bencode reader inspects file trees offline before upload, with selective downloads, priorities, and duplicate tracker merging.',
  },
  {
    icon: 'signal',
    title: 'Port & DHT Diagnostics',
    body: 'Check incoming IPv4 and IPv6 peer ports with one combined status indicator, detailed popovers, and automatic foreground retesting.',
  },
  {
    icon: 'folder',
    title: 'Open in Transmit or SFTP',
    body: 'Jump straight to a torrent’s remote folder via customizable URL templates like sftp://{host}/{directory}—no local mount required.',
  },
  {
    icon: 'filter',
    title: 'Composable Filters',
    body: 'Combine status tabs, text search, tracker-host filters, and download-directory groups without ever exposing announce URL passkeys.',
  },
  {
    icon: 'shield',
    title: 'Fail-Closed Magnet Privacy',
    body: 'Copy and Share never synthesize magnet links from hashes. Private, unknown-privacy, and incomplete transfers stay strictly protected.',
  },
  {
    icon: 'contrast',
    title: 'Light & Dark, Naturally',
    body: 'Designed from the ground up with native SwiftUI materials that adapt automatically to your system appearance on every screen.',
  },
  {
    icon: 'server',
    title: 'Zero Local Engine',
    body: 'Precision never creates a local download directory or runs a daemon. Close the window or lock your phone—your server keeps working.',
  },
  {
    icon: 'code',
    title: 'Source-Available Swift',
    body: 'Inspect the code, verify how credentials are stored, or build it yourself. Source-available under the Prosperity Public License 3.0.0.',
  },
]

const shortcuts: Array<{ keys: string, label: string }> = [
  { keys: '⌘O', label: 'Open torrent file' },
  { keys: '⌘U', label: 'Add magnet link' },
  { keys: '⌘T', label: 'Compact view' },
  { keys: '⌘F', label: 'Filter bar' },
  { keys: '⌘⌥I', label: 'Inspector' },
  { keys: '⌘⇧R', label: 'Start selected' },
]

const page: PageFunction<GlobalVars, HtmlResult> = ({ vars }) => html`
  <section class="hero" id="overview">
    <div class="hero-glow" aria-hidden="true"></div>
    <div class="hero-inner">
      <div class="hero-icon-wrap">
        ${brandIcon('hero-app-icon', 280, 'Precision app icon')}
      </div>
      <p class="hero-eyebrow">${vars.platforms}</p>
      <h1 class="hero-title">Precision</h1>
      <p class="hero-subtitle">
        A native torrent remote app for Transmission, qBittorrent, and rTorrent across Mac, iPhone, and iPad.
      </p>
      <div class="hero-actions">
        ${appStoreBadge(vars.appStoreUrl)}
        <a class="btn btn-secondary" href="${vars.githubUrl}" rel="noopener noreferrer">
          ${renderIcon('github')}
          <span>View on GitHub</span>
        </a>
        <a class="btn btn-secondary" href="/guide/">
          <span>Setup Guide</span>
          ${renderIcon('chevron-right')}
        </a>
      </div>
      <p class="hero-meta">
        ${vars.appStoreUrl ? '' : 'App Store coming soon · '}A HifiWi.fi product · Source-available · Self-hosted, private, and secure
      </p>

      <div class="client-callouts" aria-label="Supported torrent clients">
        <span class="client-callouts-label">Works with</span>
        <div class="client-callouts-grid">
          ${servers.map(server => html`
            <a class="client-callout" href="#servers" data-select-server="${server.id}">
              ${adaptivePicture({
                light: server.logoLight,
                dark: server.logoDark,
                width: 36,
                height: 36,
                alt: server.logoAlt,
                className: 'client-callout-logo-wrap',
                imgClassName: 'client-callout-logo',
              })}
              <span class="client-callout-copy">
                <span class="client-callout-name">${server.name}</span>
                <span class="client-callout-sub">${server.callout}</span>
              </span>
            </a>
          `)}
        </div>
      </div>
    </div>

    <div class="hero-stage" id="showcase">
      <a
        class="device-frame device-mac"
        href="/img/macos-transfers-light.webp"
        data-pswp-dark-src="/img/macos-transfers-dark.webp"
        data-lightbox
        data-pswp-width="1800"
        data-pswp-height="1150"
        data-caption="macOS — Transmission with tracker and folder sidebars, piece bars, and live transfer rates"
      >
        ${adaptivePicture({
          light: '/img/macos-transfers-light.webp',
          dark: '/img/macos-transfers-dark.webp',
          width: 1800,
          height: 1150,
          alt: 'Precision on macOS displaying twelve transfers with piece and availability bars and filter sidebars',
          fetchpriority: 'high',
        })}
      </a>
      <a
        class="device-frame device-iphone"
        href="/img/iphone-transfers-light.webp"
        data-pswp-dark-src="/img/iphone-transfers-dark.webp"
        data-lightbox
        data-pswp-width="414"
        data-pswp-height="900"
        data-caption="iPhone — transfer list with piece bars, live status bar, and floating server controls"
      >
        ${adaptivePicture({
          light: '/img/iphone-transfers-light.webp',
          dark: '/img/iphone-transfers-dark.webp',
          width: 414,
          height: 900,
          alt: 'Precision on iPhone showing the transfer list, piece and availability bars, status totals, and floating server switcher',
        })}
      </a>
    </div>
  </section>

  <section class="section" id="origin">
    <div class="section-inner">
      <div class="section-heading">
        <p class="section-eyebrow">A Mac app, reimagined</p>
        <h2 class="section-title">A familiar foundation, built for more.</h2>
        <p class="section-lead">
          We took the beautifully designed Transmission macOS UI, rebuilt it in SwiftUI, added iOS support, and connected it over RPC to Transmission, qBittorrent, and rTorrent.
        </p>
      </div>
    </div>
  </section>

  <section class="section section-subtle" id="servers">
    <div class="section-inner">
      <div class="section-heading" data-reveal>
        <p class="section-eyebrow">Multi-Server Support</p>
        <h2 class="section-title">Three servers. One native workspace.</h2>
        <p class="section-lead">
          Save multiple connection profiles and switch effortlessly between Transmission, qBittorrent, and rTorrent—while each provider keeps its own honest capabilities.
        </p>
      </div>

      <div class="server-tabs" data-server-tabs data-reveal>
        <div class="server-tablist" role="tablist" aria-label="Supported torrent servers">
          ${servers.map((server, idx) => html`
            <button
              type="button"
              role="tab"
              class="server-tab"
              id="tab-${server.id}"
              aria-controls="panel-${server.id}"
              aria-selected="${idx === 0 ? 'true' : 'false'}"
              tabindex="${idx === 0 ? '0' : '-1'}"
            >
              ${adaptivePicture({
                light: server.logoLight,
                dark: server.logoDark,
                width: 20,
                height: 20,
                alt: '',
                className: 'server-tab-logo-wrap',
                imgClassName: 'server-tab-logo',
                decorative: true,
              })}
              <span>${server.name}</span>
            </button>
          `)}
        </div>

        <div class="server-panels">
          ${servers.map(server => html`
            <article
              class="server-panel"
              role="tabpanel"
              id="panel-${server.id}"
              aria-labelledby="tab-${server.id}"
            >
              <div class="server-panel-media">
                <a
                  class="window-link"
                  href="${server.screenshotLight}"
                  data-pswp-dark-src="${server.screenshotDark}"
                  data-lightbox
                  data-pswp-width="${server.width}"
                  data-pswp-height="${server.height}"
                  data-caption="${server.caption}"
                >
                  ${adaptivePicture({
                    light: server.screenshotLight,
                    dark: server.screenshotDark,
                    width: server.width,
                    height: server.height,
                    alt: server.alt,
                  })}
                </a>
              </div>
              <div class="server-panel-copy">
                <div class="server-header">
                  ${adaptivePicture({
                    light: server.logoLight,
                    dark: server.logoDark,
                    width: 48,
                    height: 48,
                    alt: server.logoAlt,
                    className: 'server-panel-logo-wrap',
                    imgClassName: 'server-panel-logo',
                  })}
                  <div class="server-header-text">
                    <span class="server-badge">${server.badge}</span>
                    <h3 class="server-name">${server.name}</h3>
                  </div>
                </div>
                <p class="server-summary">${server.summary}</p>
                <div class="server-endpoint">
                  <span class="server-endpoint-label">Example endpoint</span>
                  <code>${server.endpoint}</code>
                </div>
                <ul class="server-highlights">
                  ${server.highlights.map(item => html`
                    <li>
                      ${renderIcon('check', 'server-check')}
                      <span>${item}</span>
                    </li>
                  `)}
                </ul>
                <a class="server-guide-link" href="${server.guideHref}">
                  <span>${server.name} setup guide</span>
                  ${renderIcon('chevron-right')}
                </a>
              </div>
            </article>
          `)}
        </div>
      </div>

      <aside class="tailscale-callout" aria-labelledby="tailscale-callout-title" data-reveal>
        <div class="tailscale-icon" aria-hidden="true">
          ${renderIcon('tailscale')}
        </div>
        <div class="tailscale-copy">
          <p class="tailscale-eyebrow">Private Remote Access</p>
          <h3 class="tailscale-title" id="tailscale-callout-title">Connect securely from anywhere with Tailscale.</h3>
          <p class="tailscale-body">
            Reach Transmission, qBittorrent, or rTorrent over your private Tailnet—with no router port forwarding and no RPC endpoints exposed to the public internet. Use MagicDNS or <code>tailscale serve</code> HTTPS across Mac, iPhone, and iPad.
          </p>
        </div>
        <div class="tailscale-actions">
          <a class="tailscale-link-primary" href="/guide/tailscale/">
            <span>Setup guide</span>
            ${renderIcon('chevron-right')}
          </a>
          <a class="tailscale-link-secondary" href="https://tailscale.com/" rel="noopener noreferrer">
            <span>tailscale.com</span>
            ${renderIcon('arrow-up-right')}
          </a>
        </div>
      </aside>
    </div>
  </section>

  <section class="section inspector-showcase" id="inspector">
    <div class="section-inner">
      <div class="section-heading" data-reveal>
        <p class="section-eyebrow">Transfer Inspector</p>
        <h2 class="section-title">The details are one tap away.</h2>
        <p class="section-lead">Switch between transfer details, activity, trackers, peers, files, and options. These captures use synthetic demo data.</p>
      </div>
      <div class="inspector-gallery" data-inspector-gallery>
        <div class="inspector-platform-tabs" role="tablist" aria-label="Inspector device">
          <button type="button" role="tab" id="inspector-platform-desktop" aria-controls="inspector-platform-panel" aria-selected="true" data-inspector-platform="desktop">Desktop</button>
          <button type="button" role="tab" id="inspector-platform-ios" aria-controls="inspector-platform-panel" aria-selected="false" data-inspector-platform="ios" tabindex="-1">iPhone</button>
        </div>
        <div class="inspector-section-tabs" role="tablist" aria-label="Inspector section">
          ${inspectorSections.map((item, idx) => html`
            <button type="button" role="tab" id="inspector-tab-${item.id}" aria-controls="inspector-panel-${item.id}" aria-selected="${idx === 0 ? 'true' : 'false'}" tabindex="${idx === 0 ? '0' : '-1'}" data-inspector-tab="${item.id}">
              <span aria-hidden="true">${item.icon}</span><span>${item.label}</span>
            </button>
          `)}
        </div>
        <div id="inspector-platform-panel" class="inspector-image-panel" role="tabpanel" aria-labelledby="inspector-platform-desktop">
          ${inspectorSections.map((item, idx) => html`
            <figure class="inspector-image-item" id="inspector-panel-${item.id}" role="tabpanel" aria-labelledby="inspector-tab-${item.id}" data-inspector-panel="${item.id}" ${idx === 0 ? null : html`hidden`}>
              <picture>
                <source media="(prefers-color-scheme: light)" srcset="/img/inspector/${item.id}-desktop-light.jpg 2x" type="image/jpeg" />
                <img src="/img/inspector/${item.id}-desktop.png" srcset="/img/inspector/${item.id}-desktop.png 2x" width="387" height="${Math.ceil(item.desktopHeight / 2)}" alt="Precision desktop ${item.label} inspector with synthetic Transmission demo data" loading="lazy" />
              </picture>
              <figcaption>macOS · ${item.label}</figcaption>
            </figure>
          `)}
          ${inspectorSections.map(item => html`
            <figure class="inspector-image-item" id="inspector-mobile-panel-${item.id}" role="tabpanel" aria-labelledby="inspector-tab-${item.id}" data-inspector-mobile-panel="${item.id}" hidden>
              <picture>
                <source media="(prefers-color-scheme: dark)" srcset="/img/inspector/${item.id}-ios-dark.png 2x" type="image/png" />
                <img src="/img/inspector/${item.id}-ios.png" srcset="/img/inspector/${item.id}-ios.png 2x" width="603" height="1311" alt="Precision iPhone ${item.label} inspector with synthetic Transmission demo data" loading="lazy" />
              </picture>
              <figcaption>iPhone · ${item.label}</figcaption>
            </figure>
          `)}
        </div>
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section-inner showcase-stack">
      <div class="showcase-row" data-reveal>
        <div class="showcase-copy">
          <p class="section-eyebrow">Piece & Availability Maps</p>
          <h2 class="showcase-title">Know what’s complete at a glance.</h2>
          <p class="showcase-body">
            Toggle the Progress and Available 324-cell grids right inside the inspector, or split every transfer row with a live piece strip. Unavailable wanted data highlights in red, and newly completed pieces flash orange on refresh.
          </p>
          <div class="pieces-demo" data-pieces-demo aria-label="Interactive piece map and pieces bar simulation">
            <div class="pieces-demo-top">
              <span class="pieces-demo-status" data-pieces-status>Ubuntu 24.04.3 Desktop · Downloading</span>
              <span class="pieces-demo-percent" data-pieces-percent>52.0%</span>
            </div>
            <div class="pieces-demo-bar-wrap">
              <canvas class="pieces-bar-canvas" data-pieces-bar width="420" height="16" aria-hidden="true"></canvas>
            </div>
            <div class="pieces-demo-rate-row">
              <span class="pieces-demo-label">Live simulation</span>
              <span class="pieces-demo-rate" data-pieces-rate>↓ 5.4 MB/s · ↑ 0.8 MB/s</span>
            </div>
            <div class="pieces-demo-body">
              <button
                type="button"
                class="pieces-cube-button"
                data-pieces-cube-btn
                aria-label="Switch between Progress and Available piece map"
                title="Click to switch between Progress and Available modes"
              >
                <canvas class="pieces-cube-canvas" data-pieces-cube width="163" height="163"></canvas>
              </button>
              <div class="pieces-demo-controls">
                <div class="pieces-mode-switch" role="group" aria-label="Piece map mode">
                  <button type="button" class="pieces-mode-btn" data-pieces-mode="progress" aria-pressed="true">Progress</button>
                  <button type="button" class="pieces-mode-btn" data-pieces-mode="availability" aria-pressed="false">Available</button>
                </div>
                <p class="pieces-demo-summary" data-pieces-summary aria-live="polite">
                  1,012 of 1,836 wanted pieces complete (1,944 total)
                </p>
                <div class="pieces-demo-actions">
                  <button type="button" class="pieces-action-btn" data-pieces-reseed>Reseed</button>
                  <button type="button" class="pieces-action-btn" data-pieces-toggle aria-pressed="false">Pause</button>
                </div>
              </div>
            </div>
          </div>
          <ul class="bar-legend" aria-label="Transfer progress colors">
            <li><span class="legend-dot legend-blue" aria-hidden="true"></span>Downloading</li>
            <li><span class="legend-dot legend-green" aria-hidden="true"></span>Seeding</li>
            <li><span class="legend-dot legend-amber" aria-hidden="true"></span>Verifying</li>
            <li><span class="legend-dot legend-red" aria-hidden="true"></span>Unavailable</li>
            <li><span class="legend-dot legend-gray" aria-hidden="true"></span>Paused</li>
          </ul>
        </div>
        <div class="showcase-media showcase-media-portrait">
          <a
            class="window-link device-ipad-portrait"
            href="/img/ipad-transfers-light.webp"
            data-pswp-dark-src="/img/ipad-transfers-dark.webp"
            data-lightbox
            data-pswp-width="900"
            data-pswp-height="1200"
            data-caption="iPad — all twelve transfers with live piece and availability bars in native Light and Dark mode"
          >
            ${adaptivePicture({
              light: '/img/ipad-transfers-light.webp',
              dark: '/img/ipad-transfers-dark.webp',
              width: 900,
              height: 1200,
              alt: 'Precision on iPad showing twelve transfers with live piece bars, availability shading, status totals, and floating server controls',
            })}
          </a>
        </div>
      </div>

      <div class="showcase-row showcase-row-reverse" data-reveal>
        <div class="showcase-copy">
          <p class="section-eyebrow">Compact View & Keyboard Control</p>
          <h2 class="showcase-title">Quietly dense when you need it.</h2>
          <p class="showcase-body">
            Switch to Transmission-style 22-point compact rows on Mac to monitor dozens of transfers in a single window, with progress shading behind every title and sidebars tucked away. Native shortcuts keep your hands on the keyboard.
          </p>
          <div class="shortcut-grid" aria-label="macOS keyboard shortcuts">
            ${shortcuts.map(shortcut => html`
              <div class="shortcut-chip">
                <kbd>${shortcut.keys}</kbd>
                <span>${shortcut.label}</span>
              </div>
            `)}
          </div>
        </div>
        <div class="showcase-media">
          <a
            class="window-link"
            href="/img/macos-compact-light.webp"
            data-pswp-dark-src="/img/macos-compact-dark.webp"
            data-lightbox
            data-pswp-width="1600"
            data-pswp-height="800"
            data-caption="macOS — compact 22-point rows with both sidebars hidden and inline piece strips"
          >
            ${adaptivePicture({
              light: '/img/macos-compact-light.webp',
              dark: '/img/macos-compact-dark.webp',
              width: 1600,
              height: 800,
              alt: 'Precision compact layout on macOS showing twelve transfers in dense rows with progress bars and piece strips behind each title',
            })}
          </a>
        </div>
      </div>

      <div class="showcase-row showcase-row-paired" data-reveal>
        <div class="showcase-copy">
          <p class="section-eyebrow">Compact on Touch Devices</p>
          <h2 class="showcase-title">Dense control on iPad and iPhone.</h2>
          <p class="showcase-body">
            Enable Compact View on iPad and iPhone to scan every transfer at once with inline piece strips, Turtle Mode, and floating server switching. Tap any transfer to dive into Statistics, nested Files, Trackers, and connected IPv4/IPv6 Peers.
          </p>
        </div>
        <div class="showcase-pair showcase-pair-portrait">
          <a
            class="window-link pair-ipad device-ipad-portrait"
            href="/img/ipad-compact-light.webp"
            data-pswp-dark-src="/img/ipad-compact-dark.webp"
            data-lightbox
            data-pswp-width="900"
            data-pswp-height="1200"
            data-caption="iPad — compact transfer rows with inline piece bars and floating server controls"
          >
            ${adaptivePicture({
              light: '/img/ipad-compact-light.webp',
              dark: '/img/ipad-compact-dark.webp',
              width: 900,
              height: 1200,
              alt: 'Precision on iPad in Compact View showing all twelve transfers with piece strips and floating controls',
            })}
          </a>
          <a
            class="window-link pair-iphone"
            href="/img/iphone-compact-light.webp"
            data-pswp-dark-src="/img/iphone-compact-dark.webp"
            data-lightbox
            data-pswp-width="414"
            data-pswp-height="900"
            data-caption="iPhone — compact transfer rows with piece bars, live speeds, and Turtle Mode"
          >
            ${adaptivePicture({
              light: '/img/iphone-compact-light.webp',
              dark: '/img/iphone-compact-dark.webp',
              width: 414,
              height: 900,
              alt: 'Precision on iPhone in Compact View showing twelve transfers with piece bars, transfer rates, and Turtle Mode',
            })}
          </a>
        </div>
      </div>
    </div>
  </section>

  <section class="section section-subtle" id="platforms">
    <div class="section-inner">
      <div class="section-heading" data-reveal>
        <p class="section-eyebrow">Apple Ecosystem</p>
        <h2 class="section-title">Designed for every screen you carry.</h2>
        <p class="section-lead">
          Built with shared SwiftUI architecture and tailored navigation, menus, and toolbars on each platform.
        </p>
      </div>

      <div class="platform-grid" data-reveal>
        <article class="platform-card">
          <div class="card-icon">${renderIcon('laptop')}</div>
          <h3 class="card-title">Mac</h3>
          <p class="card-body">
            Native three-column split view, customizable toolbar, multiple selection, keyboard shortcuts, and remote folder handoff to SFTP apps like Transmit.
          </p>
        </article>
        <article class="platform-card">
          <div class="card-icon">${renderIcon('tablet')}</div>
          <h3 class="card-title">iPad</h3>
          <p class="card-body">
            Spacious landscape three-column workspace, sortable peer tables, quick Turtle Mode toolbar toggle, and compact rows for dense monitoring.
          </p>
        </article>
        <article class="platform-card">
          <div class="card-icon">${renderIcon('phone')}</div>
          <h3 class="card-title">iPhone</h3>
          <p class="card-body">
            Adaptive navigation with pinned filter bars, 44-point file controls, Dynamic Type scaling, and floating server switching built for one-handed checks.
          </p>
        </article>
      </div>
    </div>
  </section>

  <section class="section" id="features">
    <div class="section-inner">
      <div class="section-heading" data-reveal>
        <p class="section-eyebrow">Every Detail Considered</p>
        <h2 class="section-title">And so much more.</h2>
        <p class="section-lead">
          Thoughtful defaults and reliable server semantics for people who run their own infrastructure.
        </p>
      </div>

      <div class="feature-grid" data-reveal>
        ${features.map(feature => html`
          <article class="feature-card">
            <div class="card-icon card-icon-subtle">${renderIcon(feature.icon)}</div>
            <h3 class="card-title">${feature.title}</h3>
            <p class="card-body">${feature.body}</p>
          </article>
        `)}
      </div>
    </div>
  </section>

  <section class="cta-section">
    <div class="cta-card" data-reveal>
      ${brandIcon('cta-app-icon', 160)}
      <h2 class="cta-title">Ready when your server is.</h2>
      <p class="cta-subtitle">
        Connect to a compatible Transmission, qBittorrent, or rTorrent server.
      </p>
      <div class="hero-actions">
        ${appStoreBadge(vars.appStoreUrl)}
        <a class="btn btn-secondary" href="${vars.githubUrl}" rel="noopener noreferrer">
          ${renderIcon('github')}
          <span>View on GitHub</span>
        </a>
        <a class="btn btn-secondary" href="/guide/">
          <span>Read the Setup Guide</span>
        </a>
      </div>
      <p class="cta-note">
        ${vars.appStoreUrl ? '' : 'App Store coming soon · '}A <a href="${vars.makerUrl}" rel="noopener noreferrer">${vars.maker}</a> product · Source-available · <a href="/license/">${vars.licenseName}</a>
      </p>
    </div>
  </section>
`

export default page
