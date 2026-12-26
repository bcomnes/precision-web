---
layout: guide
eyebrow: Remote Access
title: Remote access with Tailscale
description: Connect Precision on Mac, iPhone, and iPad to Transmission, qBittorrent, or rTorrent privately over Tailscale using MagicDNS and tailscale serve.
lead: Reach your home or seedbox torrent servers from anywhere over an encrypted WireGuard Tailnet—without opening router ports or exposing RPC endpoints to the public internet.
---

## Why Tailscale

Exposing a torrent RPC or Web UI port directly to the public internet invites brute-force traffic and misconfiguration mistakes.
[Tailscale]({{ vars.tailscaleUrl }}) creates a private, encrypted WireGuard network (your **Tailnet**) between your server and your Apple devices:

- **No router port forwarding** for RPC or Web UI access.
- **No public exposure**—your daemons can stay bound to `127.0.0.1`.
- **One stable address**—a private MagicDNS hostname works identically on home Wi-Fi and cellular, which pairs cleanly with Precision’s iCloud Keychain server sync.

## 1. Install Tailscale and enable MagicDNS

1. Install Tailscale on your torrent server and sign in to your Tailnet.
2. Install Tailscale on each Mac, iPhone, and iPad running Precision and sign in to the same Tailnet.
3. In the Tailscale admin console under **DNS**, confirm **MagicDNS** is enabled.
4. If you plan to use `tailscale serve` for HTTPS (recommended below), also enable **HTTPS Certificates** in the same DNS screen.

Your server will get a private hostname like `media-server.tailnet.ts.net`.
Replace `media-server.tailnet.ts.net` in the examples below with your server’s actual MagicDNS name (run `tailscale status` on the server to check it).

## 2. Option A: HTTPS with tailscale serve (recommended)

With `tailscale serve`, your torrent daemon (or rTorrent’s nginx gateway) stays bound strictly to `127.0.0.1`.
Tailscale terminates trusted HTTPS using automatic TLS certificates and keeps the endpoint reachable **only inside your Tailnet**.

Run the matching command on your server:

### Transmission

```bash
tailscale serve --bg http://127.0.0.1:9091
```

Enter this URL in Precision:

```text
https://media-server.tailnet.ts.net/transmission/rpc
```

### qBittorrent

```bash
tailscale serve --bg http://127.0.0.1:8080
```

Enter this URL in Precision:

```text
https://media-server.tailnet.ts.net
```

### rTorrent (nginx SCGI gateway)

Assuming your nginx gateway listens on `127.0.0.1:8080`:

```bash
tailscale serve --bg http://127.0.0.1:8080
```

Enter this URL in Precision:

```text
https://media-server.tailnet.ts.net/RPC2
```

### Running multiple servers on one machine

If you run more than one torrent daemon on the same host, give each its own HTTPS port with `--https`:

```bash
tailscale serve --bg --https=8443 http://127.0.0.1:9091
tailscale serve --bg --https=8444 http://127.0.0.1:8080
tailscale serve --bg --https=8445 http://127.0.0.1:8081
```

Check your active routes any time with `tailscale serve status`.

## 3. Option B: Direct over your Tailnet

If you prefer not to configure HTTPS certificates, you can bind your torrent server to `*` / `0.0.0.0` (or your server’s Tailscale `100.x.y.z` IP) and connect directly over its MagicDNS hostname.
Traffic between your devices and your server still travels inside Tailscale’s encrypted WireGuard tunnel:

- **Transmission:** `http://media-server.tailnet.ts.net:9091/transmission/rpc`
- **qBittorrent:** `http://media-server.tailnet.ts.net:8080`
- **rTorrent:** `http://media-server.tailnet.ts.net:8080/RPC2`

## Server host-header & whitelist checklist

Precision preserves standard TLS validation and rejects HTTP redirects, so verify these settings if a connection is refused or returns `401`/`403`:

- **Transmission:** add `*.ts.net` (or your exact MagicDNS hostname) to `rpc-host-whitelist`. Keep `rpc-whitelist` as `127.0.0.1` when using `tailscale serve`, or add `100.*.*.*` for direct Tailnet connections.
- **qBittorrent:** if **Host header validation** is enabled, confirm `ServerDomains` includes your MagicDNS hostname (or `*`).
- **rTorrent:** keep HTTP Basic authentication enabled on your nginx gateway and make sure the server block does not return HTTP-to-HTTPS redirects.

## Server setup guides

Need to configure the torrent daemon itself first?

- [Setting up Transmission](/guide/transmission/) — desktop app and headless `transmission-daemon`.
- [Setting up qBittorrent](/guide/qbittorrent/) — desktop app and headless `qbittorrent-nox`.
- [Setting up rTorrent](/guide/rtorrent/) — minimal `.rtorrent.rc` and nginx HTTP-to-SCGI gateway.
