---
layout: doc
eyebrow: Support & FAQ
title: Frequently asked questions
description: Answers to common questions about Precision, server connectivity, provider behavior, and reporting issues.
lead: Everything you need to know about running Precision with your torrent servers, or where to get help if something looks off.
---

<aside class="support-callout" aria-labelledby="intended-use-title">
  <div class="support-callout-emblem" aria-hidden="true">
    <svg class="piracy-ban-svg" viewBox="0 0 64 64" width="68" height="68" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
      <line x1="16" y1="15.5" x2="16" y2="49" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" />
      <path d="M17 16.5c5.5-2.2 11-2.2 16 0s10.5 2 16 0v21c-5.5 2-11 2-16 0s-10.5-2.2-16 0z" fill="currentColor" />
      <path d="M29.2 30.2 41.8 35.4M41.8 30.2 29.2 35.4" stroke="var(--callout-bg)" stroke-width="2.2" stroke-linecap="round" />
      <circle cx="35.5" cy="23.5" r="4.6" fill="var(--callout-bg)" />
      <rect x="32.9" y="26.5" width="5.2" height="3.2" rx="1.1" fill="var(--callout-bg)" />
      <circle cx="33.8" cy="23.4" r="1.35" fill="currentColor" />
      <circle cx="37.2" cy="23.4" r="1.35" fill="currentColor" />
      <line x1="13.5" y1="13.5" x2="50.5" y2="50.5" stroke="var(--callout-bg)" stroke-width="6.4" stroke-linecap="round" />
      <line x1="13.5" y1="13.5" x2="50.5" y2="50.5" stroke="var(--accent)" stroke-width="4.2" stroke-linecap="round" />
      <circle cx="32" cy="32" r="26" stroke="var(--accent)" stroke-width="4.2" />
    </svg>
  </div>
  <div class="support-callout-copy">
    <p class="support-callout-eyebrow" id="intended-use-title">Intended Use</p>
    <p class="support-callout-title">Precision does not condone or support piracy.</p>
    <p class="support-callout-body">Precision is a general-purpose remote management client for lawful, authorized BitTorrent transfers—such as Linux distributions, open-source software, public-domain and Creative Commons media, and personal datasets on servers you own or have permission to administer. Support cannot assist with finding trackers, obtaining copyrighted material, or circumventing copyright law.</p>
  </div>
</aside>

## Does Precision download files to my Mac or iPhone?

No.
Precision is strictly a remote control client with no local torrent engine or download directory.
Your Transmission, qBittorrent, or rTorrent server handles downloading and seeding, so transfers continue uninterrupted when you close the app or lock your device.

## Which devices, operating systems, and torrent server versions are supported?

Precision runs on macOS 14 or later, iOS 17 or later, and iPadOS 17 or later.
It connects to Transmission 4.1 or later, qBittorrent 5.2 or later, and rTorrent 0.16.0 or later.

## Can I connect over the internet?

Yes.
The simplest private option is [Tailscale]({{ vars.tailscaleUrl }})—it connects your Mac, iPhone, and iPad to your server over an encrypted WireGuard Tailnet with no router port forwarding or public exposure.
See [Remote access with Tailscale](/guide/tailscale/) for example MagicDNS and `tailscale serve` HTTPS URLs, or follow the setup guides for [Transmission](/guide/transmission/), [qBittorrent](/guide/qbittorrent/), and [rTorrent](/guide/rtorrent/).

You can also connect over your own WireGuard VPN or a secured HTTPS reverse proxy.
Avoid exposing unencrypted HTTP torrent endpoints directly to the public internet.
Precision preserves standard platform TLS certificate validation and rejects HTTP redirects.

## Why is Remove Torrent and Data disabled for rTorrent?

rTorrent’s native `d.erase` command closes the download, removes session files, runs any configured `event.download.erased` hooks, and removes the record.
Because server administrators can configure those hooks to delete files automatically, Precision cannot guarantee that ordinary removal keeps data untouched—and it intentionally avoids issuing filesystem deletion commands or installing hooks.
The confirmation dialog warns clearly about this behavior.

## Why doesn’t Copy Magnet Link work on private torrents?

Precision enforces a fail-closed policy for magnet links.
It never synthesizes magnet links from torrent info-hashes, and **Copy Magnet Link** / **Share Magnet Links** stay disabled for private torrents, unknown privacy states, or incomplete metadata.

## How do I open magnet links on iPhone and iPad?

iOS does not offer a system default-handler picker for custom URL schemes like `magnet:`.
When multiple apps register the scheme, the target is undefined.
To reliably send a link to Precision, copy the magnet URL and choose **Add → Magnet Link…** inside the app.

For `.torrent` files on iOS/iPadOS 26 and later, you can use **Get Info → Always Open With** in the Files app, or open them directly via Precision’s file picker.

## How are my credentials protected?

Server credentials are stored exclusively in Apple Keychain and stay bound to their configured endpoint.
When you enable iCloud Keychain sync, server profiles and credentials sync privately across your Mac, iPhone, and iPad through your own Apple Account.
Tracker URLs are deduplicated by host in the sidebar and never display announce passkeys.

## Report a bug or request a feature

Precision is developed openly on GitHub.

- [Browse existing issues]({{ vars.issuesUrl }})
- [Open a new issue]({{ vars.newIssueUrl }})
- [Read the contributing guide]({{ vars.contributingUrl }})

When reporting a server issue, include your Precision platform and OS version, torrent server type and version, and the steps to reproduce.
Never paste tracker passkeys or server passwords into public issues.
