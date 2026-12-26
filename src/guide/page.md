---
layout: guide
eyebrow: Setup Guide
title: Connecting your servers
description: Requirements, endpoint formats, keyboard shortcuts, remote folder handoff, and iCloud Keychain sync for Precision.
lead: Precision connects directly to your existing Transmission, qBittorrent, or rTorrent server without installing a local engine.
backHref: /
backLabel: Back to Precision
---

## Requirements

- **Apple device:** macOS 14 or later, or iOS/iPadOS 17 or later.
- **Torrent server:** a separately running daemon reachable over your LAN, VPN, or HTTPS reverse proxy.

Use an address reachable from each device running Precision.
On iPhone, iPad, or a remote Mac, `localhost` refers to that device rather than your server.
Use HTTPS whenever credentials cross an untrusted network; normal platform certificate validation is always enforced.

## Supported servers

| Server | Example endpoint | Notes |
| --- | --- | --- |
| [Transmission](/guide/transmission/) | `http://server-address:9091/transmission/rpc` | Transmission 4.1 or newer. Full RPC URL with remote RPC access enabled. |
| [qBittorrent](/guide/qbittorrent/) | `http://server-address:8080` | qBittorrent 5.2 or newer. Include any reverse-proxy prefix, omit `/api/v2`. |
| [rTorrent](/guide/rtorrent/) | `http://server-address:8080/RPC2` | rTorrent 0.16.0 or newer with `network.rpc.use_jsonrpc.set = 1` behind an HTTP-to-SCGI gateway. |

Redirects are intentionally rejected—enter the final endpoint URL directly.
For rTorrent, the gateway must forward `Content-Type: application/json` and JSON batch requests to SCGI; direct SCGI sockets and XML-RPC encoding are not supported.

## Server setup guides

Step-by-step configuration examples for each supported server and private remote access:

- [Self-hosting a torrent server](/guide/self-hosting/) — Raspberry Pi and x86-64 mini PC planning, image customization with imgbuild, and private access.
- [Setting up Transmission](/guide/transmission/) — desktop app (GUI) and headless `transmission-daemon` `settings.json`.
- [Setting up qBittorrent](/guide/qbittorrent/) — desktop app (GUI) and headless `qbittorrent-nox` `qBittorrent.conf`.
- [Setting up rTorrent](/guide/rtorrent/) — minimal `~/.rtorrent.rc` and `nginx` HTTP-to-SCGI gateway example.
- [Remote access with Tailscale](/guide/tailscale/) — MagicDNS and `tailscale serve` HTTPS URLs for all three servers.

## Adding a server profile

1. Open **Configure Server** (or **Settings → Servers**).
2. Choose **Transmission**, **qBittorrent**, or **rTorrent**.
3. Enter the server endpoint and any required credentials.
4. Save to connect and begin automatic foreground polling.

Credentials stay bound to their endpoint and are stored in Apple Keychain rather than plain configuration files.

## Remote access with Tailscale

[Tailscale]({{ vars.tailscaleUrl }}) is the simplest way to reach your torrent server securely from outside your home network—without opening router ports or exposing a torrent RPC endpoint to the public internet.
Use private MagicDNS hostnames across your devices, or proxy loopback endpoints over automatic HTTPS with `tailscale serve`.

Follow the full [Tailscale remote access guide](/guide/tailscale/) for copy-paste commands, example URLs for Transmission, qBittorrent, and rTorrent, and host-header/whitelist checklists.

## macOS keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `⌘O` | Open local `.torrent` file |
| `⌘U` | Add magnet link |
| `⌘⇧R` | Start selected transfers |
| `⌘.` | Pause selected transfers |
| `⌘Delete` | Remove selected transfers (with confirmation) |
| `⌘T` | Toggle Compact View |
| `⌘F` | Show or hide the filter bar |
| `⌘B` | Show or hide the status bar |
| `⌘⌥I` | Show or hide the inspector |
| `Control-⌘S` | Show or hide the sidebar |
| `⌘,` | Open Settings |

## Open remote folders in Transmit or SFTP

On macOS, each server profile includes an optional remote file-handler URL template so you can open a transfer’s remote directory directly in an app like Transmit.

The default template is:

```text
sftp://{host}/{directory}
```

Supported placeholders are `{host}`, `{directory}`, and `{path}`.
Because `{directory}` includes its leading slash, the default template produces two slashes after the host to preserve absolute directory navigation in Transmit.
You can customize the prefix for server path mapping or disable the action per profile.

## iCloud Keychain server sync

Server profiles and credentials can sync across your devices through your own iCloud Keychain:

1. Sign into the same Apple Account on each Mac, iPhone, and iPad.
2. Enable **Passwords & Keychain** under iCloud settings on each device.
3. Open **Settings → Servers → Server Sync** and choose **Move Local Servers to iCloud Keychain** to migrate existing local profiles.

Deleting a synced profile removes it from your other synced devices as well.
Server addresses must remain reachable from every device that connects.

## Provider guides & troubleshooting

- [Self-hosting a torrent server](/guide/self-hosting/) — Raspberry Pi, Beelink-style mini PC, OS image building, and security basics.
- [Setting up Transmission](/guide/transmission/) — desktop and daemon config, port diagnostics, and RPC capabilities.
- [Setting up qBittorrent](/guide/qbittorrent/) — Web UI and `qbittorrent-nox` config, Force Start, cookies, and API semantics.
- [Setting up rTorrent](/guide/rtorrent/) — `.rtorrent.rc`, `nginx` SCGI gateway, JSON-RPC behavior, and erase-hook notes.
- [Remote access with Tailscale](/guide/tailscale/) — private MagicDNS and `tailscale serve` HTTPS setup.
- [Support & FAQ](/support/) — common questions, credential storage, and issue reporting.
