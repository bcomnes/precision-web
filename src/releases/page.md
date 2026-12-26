---
layout: doc
eyebrow: Release Notes
title: What’s in Precision
description: Highlights of Precision’s multi-platform SwiftUI architecture and server provider support.
lead: A summary of the capabilities available in Precision’s current source-available release across macOS, iOS, and iPadOS.
---

## Current highlights

Precision is actively developed in the open on [GitHub]({{ vars.githubUrl }}).
Follow the repository history and tags for exact build revisions and commit logs.

### Multi-provider support

- **Transmission** — full RPC support including live IPv4 and IPv6 incoming-port testing, Turtle Mode alternative speed limits, global and per-transfer settings, file/folder renaming, and session/total transfer statistics.
- **qBittorrent 5.2+** — Web UI API client with isolated per-profile cookie sessions, persistent Force Start and normal queue controls, tags, exact B/s speed limits, file priorities, and coalesced `sync/maindata` snapshots.
- **rTorrent 0.16.0+** — native JSON-RPC over HTTP-to-SCGI gateways, Off/Low/Normal/High transfer priority mapping, per-transfer peer caps, global KiB/s limits, default download directory editing, and explicit erase-hook warnings.

### Native Apple experience

- Adaptive SwiftUI interface for **macOS 14+**, **iPadOS 17+**, and **iOS 17+** with automatic Light and Dark mode.
- Regular and dense **Compact View** rows (`⌘T` on Mac) with inline piece strips and availability shading.
- 324-cell **Progress** and **Available** piece grids inside the Statistics inspector, with changed-piece flashes on refresh.
- Customizable Mac toolbar, keyboard shortcuts, multiple selection, and context menus across desktop and touch devices.
- Optional remote folder handoff on Mac using customizable URL templates such as `sftp://{host}/{directory}`.

### Security & imports

- Bounded offline Swift bencode reader for previewing local `.torrent` files before upload, with folder selection, file priorities, and duplicate tracker merging.
- Optional **Move local .torrent files to Trash after adding** on Mac, executed only after a confirmed new addition.
- Keychain credential storage bound to each endpoint, with optional iCloud Keychain synchronization in provisioned builds.
- Fail-closed magnet link copying and sharing that protects private, unknown-privacy, and incomplete transfers.

---

For full commit history and technical details, visit [github.com/bcomnes/precision]({{ vars.githubUrl }}).
