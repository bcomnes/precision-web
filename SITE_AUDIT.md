# Precision website source and visual audit

Generated from the current src/ tree and a Playwright build at desktop viewport 1440×1100.
Source items are checked after review; screenshots are stored outside the repo in /private/tmp/precision-web-audit-shots/.

## Source files

Each source path below was reviewed for actionable issues.
- [x] `src/about/page.md` — Reviewed; no actionable issue found.
- [x] `src/app-store/page.md` — Added the doc layout after the first render showed an unstyled default page and repeated title; the rebuilt page now has one title and the site styling.
- [x] `src/blog-indexes.pages.ts` — Reviewed; no actionable issue found.
- [x] `src/blog/2026/precision-blog/README.md` — Reviewed; no actionable issue found.
- [x] `src/blog/jsonfeed.svg` — Reviewed; no actionable issue found.
- [x] `src/blog/page.ts` — Reviewed; no actionable issue found.
- [x] `src/blog/rss.svg` — Reviewed; no actionable issue found.
- [x] `src/blog/style.css` — Reviewed; no actionable issue found.
- [x] `src/client.ts` — Server and inspector tabs use opacity and position crossfades to avoid size-scaling zoom, inspector screenshots preload near the gallery, and WebKit uses a sampled `linear()` easing to avoid Safari 27.3’s scroll-time animation freeze.
- [x] `src/components/feed-links.ts` — Reviewed; no actionable issue found.
- [x] `src/components/footer.ts` — Footer description now says “native torrent remote app” and names macOS, iPhone, and iPad.
- [x] `src/components/header.ts` — Header desktop and mobile CTA now point to the internal App Store placeholder route.
- [x] `src/components/icons.ts` — Reviewed; no actionable issue found.
- [x] `src/feeds.template.ts` — Reviewed; no actionable issue found.
- [x] `src/fonts/ds-weiss-gotisch/1001fonts-ds-weiss-gotisch-eula.txt` — Reviewed; no actionable issue found.
- [x] `src/fonts/ds-weiss-gotisch/DSWeiss-Gotisch.ttf` — Reviewed; no actionable issue found.
- [x] `src/global.data.ts` — Reviewed; no actionable issue found.
- [x] `src/guide/self-hosting/page.md` — Added a self-hosting guide for Raspberry Pi and Beelink-style mini PCs, with an imgbuild cross-link for custom OS images.
- [x] `src/globals/global.css` — Reviewed; no actionable issue found.
- [x] `src/globals/global.vars.ts` — The global App Store URL is now the internal /app-store/ placeholder, and the hero platform line names Mac, iPhone, and iPad without OS versions.
- [x] `src/globals/precision.theme.css` — Reviewed; no actionable issue found.
- [x] `src/guide/page.md` — Reviewed; no actionable issue found.
- [x] `src/guide/qbittorrent/page.md` — Reviewed; no actionable issue found.
- [x] `src/guide/rtorrent/page.md` — Reviewed; no actionable issue found.
- [x] `src/guide/tailscale/page.md` — Reviewed; no actionable issue found.
- [x] `src/guide/transmission/page.md` — Reviewed; no actionable issue found.
- [x] `src/img/app-store-badge-dark.webp` — Source image: 528×176 pixels; no actionable issue found.
- [x] `src/img/app-store-badge-light.webp` — Source image: 528×176 pixels; no actionable issue found.
- [x] `src/img/apple-touch-icon.png` — Confirmed transparent outside the rounded mark at 180×180 pixels.
- [x] `src/img/client-qbittorrent-dark.webp` — Source image: 256×256 pixels; no actionable issue found.
- [x] `src/img/client-qbittorrent-light.webp` — Source image: 256×256 pixels; no actionable issue found.
- [x] `src/img/client-rtorrent-dark.webp` — Source image: 256×256 pixels; no actionable issue found.
- [x] `src/img/client-rtorrent-light.webp` — Source image: 256×256 pixels; no actionable issue found.
- [x] `src/img/client-transmission-dark.webp` — Source image: 256×256 pixels; no actionable issue found.
- [x] `src/img/client-transmission-light.webp` — Source image: 256×256 pixels; no actionable issue found.
- [x] `src/img/favicon-32.png` — Rebuilt from the alpha-enabled rounded brand icon at 32×32 pixels.
- [x] `src/img/favicon-64.png` — Rebuilt from the alpha-enabled rounded brand icon at 64×64 pixels.
- [x] `src/img/hifiwifi-dark.webp` — Source image: 1254×1254 pixels; no actionable issue found.
- [x] `src/img/hifiwifi-light.webp` — Source image: 1254×1254 pixels; no actionable issue found.
- [x] `src/img/icon-192.png` — Confirmed transparent outside the rounded mark at 192×192 pixels.
- [x] `src/img/icon-512.png` — Confirmed transparent outside the rounded mark at 512×512 pixels.
- [x] `src/img/icon-dark.webp` — Source image: 512×512 pixels; no actionable issue found.
- [x] `src/img/icon-light.webp` — Source image: 512×512 pixels; no actionable issue found.
- [x] `src/img/icon-small-dark.webp` — Source image: 256×256 pixels; no actionable issue found.
- [x] `src/img/icon-small-light.webp` — Source image: 256×256 pixels; no actionable issue found.
- [x] `src/img/inspector/activity-desktop.png` — Dark desktop capture is 774×1026 pixels and displays at 387 CSS pixels wide (2×).
- [x] `src/img/inspector/activity-desktop-light.jpg` — Light desktop capture is 840×1026 pixels and displays at 387 CSS pixels wide (2.17×).
- [x] `src/img/inspector/activity-ios-dark.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/activity-ios.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/files-desktop.png` — Dark desktop capture is 774×1008 pixels and displays at 387 CSS pixels wide (2×).
- [x] `src/img/inspector/files-desktop-light.jpg` — Light desktop capture is 840×1008 pixels and displays at 387 CSS pixels wide (2× or greater).
- [x] `src/img/inspector/files-ios-dark.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/files-ios.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/general-desktop.png` — Dark desktop capture is 774×778 pixels and displays at 387 CSS pixels wide (2×).
- [x] `src/img/inspector/general-desktop-light.jpg` — Light desktop capture is 840×750 pixels and displays at 387 CSS pixels wide (2× or greater).
- [x] `src/img/inspector/general-ios-dark.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/general-ios.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/options-desktop.png` — Dark desktop capture is 774×764 pixels and displays at 387 CSS pixels wide (2×).
- [x] `src/img/inspector/options-desktop-light.jpg` — Light desktop capture is 840×764 pixels and displays at 387 CSS pixels wide (2× or greater).
- [x] `src/img/inspector/options-ios-dark.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/options-ios.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/peers-desktop.png` — Dark desktop capture is 774×1008 pixels and displays at 387 CSS pixels wide (2×).
- [x] `src/img/inspector/peers-desktop-light.jpg` — Light desktop capture is 840×1008 pixels and displays at 387 CSS pixels wide (2× or greater).
- [x] `src/img/inspector/peers-ios-dark.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/peers-ios.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/trackers-desktop.png` — Dark desktop capture is 840×1008 pixels and displays at 387 CSS pixels wide (2.17×).
- [x] `src/img/inspector/trackers-desktop-light.jpg` — Light desktop capture is 840×1008 pixels and displays at 387 CSS pixels wide (2× or greater).
- [x] `src/img/inspector/trackers-ios-dark.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/inspector/trackers-ios.png` — Source image: 1206×2622 pixels; no actionable issue found.
- [x] `src/img/ipad-compact-dark.webp` — Source image: 900×1200 pixels; no actionable issue found.
- [x] `src/img/ipad-compact-light.webp` — Source image: 900×1200 pixels; no actionable issue found.
- [x] `src/img/ipad-transfers-dark.webp` — Source image: 900×1200 pixels; no actionable issue found.
- [x] `src/img/ipad-transfers-light.webp` — Source image: 900×1200 pixels; no actionable issue found.
- [x] `src/img/iphone-compact-dark.webp` — Source image: 414×900 pixels; no actionable issue found.
- [x] `src/img/iphone-compact-light.webp` — Source image: 414×900 pixels; no actionable issue found.
- [x] `src/img/iphone-transfers-dark.webp` — Source image: 414×900 pixels; no actionable issue found.
- [x] `src/img/iphone-transfers-light.webp` — Source image: 414×900 pixels; no actionable issue found.
- [x] `src/img/macos-compact-dark.webp` — Source image: 1600×800 pixels; no actionable issue found.
- [x] `src/img/macos-compact-light.webp` — Source image: 1600×800 pixels; no actionable issue found.
- [x] `src/img/macos-qbittorrent-dark.webp` — Source image: 1800×1150 pixels; no actionable issue found.
- [x] `src/img/macos-qbittorrent-light.webp` — Source image: 1800×1150 pixels; no actionable issue found.
- [x] `src/img/macos-rtorrent-dark.webp` — Source image: 1800×1150 pixels; Replaced with a fresh dark rTorrent capture showing eight synthetic transfers, five populated download folders, one selected row, and the inspector hidden.
- [x] `src/img/macos-rtorrent-light.webp` — Source image: 1800×1150 pixels; no actionable issue found.
- [x] `src/img/macos-transfers-dark.webp` — Source image: 1800×1150 pixels; no actionable issue found.
- [x] `src/img/macos-transfers-light.webp` — Source image: 1800×1150 pixels; no actionable issue found.
- [x] `src/img/precision-social-card.webp` — Rebuilt as a branded 1734×907 card with the Precision logo and exact “A native torrent remote app” tagline; `precision-social-card.svg` is the editable source.
- [x] `src/layouts/doc.layout.css` — Reviewed; no actionable issue found.
- [x] `src/layouts/doc.layout.ts` — Reviewed; no actionable issue found.
- [x] `src/layouts/guide.layout.css` — Reviewed; no actionable issue found.
- [x] `src/layouts/guide.layout.ts` — Reviewed; no actionable issue found.
- [x] `src/layouts/post.layout.css` — Reviewed; no actionable issue found.
- [x] `src/layouts/post.layout.ts` — Reviewed; no actionable issue found.
- [x] `src/layouts/root.layout.client.ts` — Reviewed; no actionable issue found.
- [x] `src/layouts/root.layout.css` — Reviewed; no actionable issue found.
- [x] `src/layouts/root.layout.ts` — Reviewed; no actionable issue found.
- [x] `src/layouts/year-index.layout.css` — Reviewed; no actionable issue found.
- [x] `src/layouts/year-index.layout.ts` — Reviewed; no actionable issue found.
- [x] `src/license/page.md` — Reviewed; no actionable issue found.
- [x] `src/lightbox.ts` — Reviewed; no actionable issue found.
- [x] `src/not_found.md` — Reviewed; no actionable issue found.
- [x] `src/page.ts` — Inspector desktop and iPhone galleries now select light/dark assets from the system appearance, screenshots use their intended 2× display widths, and operating system version numbers live in the FAQ.
- [x] `src/layouts/root.layout.client.ts` — Header section highlight tracks scrolling with IntersectionObserver, avoiding repeated full-section layout reads.
- [x] `src/pieces-demo.ts` — Reviewed; no actionable issue found.
- [x] `src/privacy/page.md` — Reviewed; no actionable issue found.
- [x] `src/releases/page.md` — Reviewed; no actionable issue found.
- [x] `src/site.webmanifest` — Updated the rounded transparent 512px icon to use the `any` purpose so browsers preserve its alpha corners.
- [x] `src/style.css` — Tab panels use explicit crossfades with reduced-motion support, overflowing tab bars hide their scrollbars while remaining scrollable, inspector images are constrained to their 2× CSS widths, and scroll reveals use a longer eased transition with less travel; global WebKit transitions use a Safari scroll-safe easing workaround.
- [x] `src/support/page.md` — Added the supported Apple OS and torrent server version requirements to the FAQ.
- [x] `src/support/style.css` — Reviewed; no actionable issue found.
- [x] `test.ts` — Build checks require intrinsic width and height on every image across the generated pages.
- [x] `playwright/site.spec.js` — Browser checks verify overflowing tab bars remain scrollable without visible scrollbars and inspector screenshots preload before tabs are switched without zooming.

## Playwright page screenshots

Each page was captured full-page to /private/tmp/precision-web-audit-shots/ and visually reviewed.
- [x] `home.png` — Home: Device screenshots load and remain visible through the lower page; no blank image content was found.
- [x] `self-hosting.png` — Self-hosting guide: layout and navigation render correctly; captured at `/private/tmp/precision-web-audit-shots/self-hosting.png`.
- [x] `about.png` — About: Content and footer are legible and balanced.
- [x] `app-store.png` — App Store placeholder: The rebuilt capture has one title and uses the doc layout styling.
- [x] `blog.png` — Blog index: Archive and post hierarchy are clear; subscription controls render as JSON Feed and RSS labels.
- [x] `blog_2026.png` — 2026 blog archive: Archive and post hierarchy are clear.
- [x] `blog_2026_precision-blog.png` — Blog post: Metadata and article width read clearly.
- [x] `guide.png` — Guide index: Guide tabs and long-form content are readable.
- [x] `guide_transmission.png` — Transmission guide: Content is readable; duplicate clipped sticky header is limited to Playwright full-page stitching.
- [x] `guide_qbittorrent.png` — qBittorrent guide: Content is readable; duplicate clipped sticky header is limited to Playwright full-page stitching.
- [x] `guide_rtorrent.png` — rTorrent guide: Content is readable; duplicate clipped sticky header is limited to Playwright full-page stitching.
- [x] `guide_tailscale.png` — Tailscale guide: Content is readable; duplicate clipped sticky header is limited to Playwright full-page stitching.
- [x] `support.png` — Support: FAQ sections and intended-use callout are readable.
- [x] `releases.png` — Release notes: The capability list is readable and properly grouped.
- [x] `privacy.png` — Privacy: The sections are readable and well spaced.
- [x] `license.png` — License: The legal sections and artwork attributions are readable.
- [x] `not-found.png` — Not found page: The error message and recovery links are clear.

## Highest-value items

- [x] **P1 — Finish inspector appearance variants.** Added all six light desktop captures and made desktop and iPhone gallery images follow the system light/dark appearance. Files: src/page.ts and src/img/inspector/*.
- [x] **P1 — Replace the stale rTorrent dark screenshot.** Captured the current main transfer window with synthetic rTorrent data, populated folder groups, and the separate inspector hidden. File: src/img/macos-rtorrent-dark.webp.
- [x] **P2 — Inspect the compact device areas on the home page.** Playwright confirmed the macOS, iPad, and iPhone assets load with content and render close to 2× density; the apparent blanks came from the earlier full-page capture. Files: src/page.ts and src/img/*-compact-*.
- [x] **P2 — Style the App Store placeholder page.** Applied the doc layout in src/app-store/page.md and confirmed the rebuilt screenshot.
- [x] **P3 — Classify the clipped guide header.** Confirmed the repeated sticky header appears only in Playwright full-page stitching and is not a site layout defect.

## Image pixel-density audit

Every image asset in `src/img/` was inspected for its encoded pixel dimensions and alpha channel; browser display density is measured as encoded pixels divided by rendered CSS pixels because browsers ignore file PPI metadata.
- Every rendered `<img>` on the generated site pages has numeric `width` and `height` attributes so the browser can reserve its layout space before loading the image.
- Favicon PNGs now use a transparent rounded mark at 32×32 and 64×64 pixels; the 180×180 Apple touch icon and 192×192/512×512 web app icons already have transparent rounded corners.
- App Store badges render at 132×44 CSS pixels from 528×176 sources (4×).
- Provider logos use 256×256 sources at 20, 36, or 48 CSS pixels (5.3× to 12.8×).
- The detailed 512×512 brand icon renders at 280 CSS pixels in the hero and 160 CSS pixels in the CTA (1.83× and 3.2×); the 256px compact mark renders at 36 CSS pixels (7.1×).
- Desktop inspector images now render at 387 CSS pixels: dark captures are 774px or 840px wide, and light captures are 840px wide, all at 2× density or higher.
- iPhone inspector captures are 1206px wide and fit within a 700px maximum height, rendering at roughly 327 CSS pixels wide in the desktop Playwright viewport (about 3.7×); iPhone transfer mockups render at no more than 207 CSS pixels from 414px sources (2× or higher).
- iPad mockups are 900×1200px and render between 394×525 and 424×565 CSS pixels (about 2.12×).
- The macOS window captures are 1800×1150px and render at no more than 900 CSS pixels (2×); provider screenshots are capped at 900 CSS pixels and centered.
- Playwright confirmed the compact device images load, the light and dark inspector assets are selected correctly, server and inspector panels animate with View Transitions disabled, and the active navigation marker follows the current section.

## Capture notes

- Playwright launched Chromium and captured 17 pages; no JavaScript page errors were reported.
- All visible images outside the home-page gallery loaded. Hidden gallery panels were excluded from image-load results because they are intentionally hidden until selected.
- Captures are temporary review artifacts and are not part of the site build.
