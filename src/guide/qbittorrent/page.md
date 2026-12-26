---
layout: guide
eyebrow: Server Guide
title: Setting up qBittorrent
description: Configure qBittorrent 5.2+ desktop or headless qbittorrent-nox for Precision, then connect securely with Tailscale.
lead: Enable the Web UI in qBittorrent 5.2 or newer—either in the desktop app or headlessly with qbittorrent-nox—and connect Precision directly.
nextHref: /guide/tailscale/
nextLabel: Remote access with Tailscale
---

## Before you start

Precision requires **qBittorrent 5.2 or newer** and connects directly to its Web UI root URL.
Include any reverse-proxy path prefix, but omit `/api/v2`:

```text
http://server-address:8080
```

Precision rejects HTTP redirects, so always enter the final Web UI URL directly.
For access outside your home network, keep qBittorrent private and follow the [Tailscale remote access guide](/guide/tailscale/).

## Option 1: Desktop app (GUI)

1. Open **Preferences** (or **Settings**) and select **Web UI**.
2. Check **Web User Interface (Remote control)**.
3. Set **IP address** to `127.0.0.1` if you will proxy through `tailscale serve`, or `*` for LAN / direct Tailnet access.
4. Keep **Port** set to `8080` (or pick a custom port).
5. Under **Authentication**, set a **Username** and strong **Password**.
6. Under **Security**, if **Enable Host header validation** is checked, set **Server domains** to `*` or list the exact hostnames you will connect to (such as your Tailscale MagicDNS name).
7. Click **Apply** and **OK**.

## Option 2: Headless server (qbittorrent-nox)

On Linux servers, install `qbittorrent-nox` using your package manager (for example `sudo apt install qbittorrent-nox` on Debian or Ubuntu).

Start it once to accept the legal notice and generate a temporary password:

```bash
qbittorrent-nox --webui-port=8080
```

On first launch, qBittorrent prints a temporary random password for the `admin` user in the terminal.
Open `http://server-address:8080` in a browser, sign in with that temporary password, and open **Settings → Web UI** to set a permanent password right away.
(qBittorrent stores your password as a PBKDF2 hash under `Password_PBKDF2`.)

If you prefer editing the config file directly, stop `qbittorrent-nox` first so it does not overwrite your edits on exit, then open `~/.config/qBittorrent/qBittorrent.conf` and add or update the `[WebUI]` section:

```ini
[WebUI]
Enabled=true
# Use 127.0.0.1 for tailscale serve, or * for LAN / direct Tailnet access
Address=127.0.0.1
Port=8080
Username=admin
# Set a permanent password in the Web UI once so qBittorrent
# writes Password_PBKDF2 automatically
HostHeaderValidation=true
ServerDomains=*
```

To run `qbittorrent-nox` automatically in the background, create a `systemd` service with `ExecStart`:

```ini
[Service]
ExecStart=/usr/bin/qbittorrent-nox --webui-port=8080
Restart=on-failure
```

Start or restart the service once your edits are saved.

## Connect in Precision

1. Open **Configure Server** (or **Settings → Servers**) in Precision.
2. Choose **qBittorrent**.
3. Enter your Web UI root URL (for example `http://192.168.1.20:8080`, or your Tailscale URL) without `/api/v2`.
4. Enter your Web UI **Username** and **Password**.
5. Save to connect and start polling `sync/maindata` snapshots.

## Provider semantics & edge cases

- **Isolated cookie sessions:** each server profile keeps its own Web UI session cookie in memory (including port-qualified `QBT_SID_` cookies) and never shares cookies across profiles or follows redirects. Explicit auth rejections allow one login retry; transport failures never replay mutations.
- **Force Start & Resume All:** persistent **Force Start** and **Use Normal Queue** controls map directly to qBittorrent’s queue bypass. **Resume All** leaves complete stopped transfers stopped because the API cannot distinguish manual stops from seeding-limit stops.
- **Tags, priorities, & limits:** labels map to qBittorrent tags, file choices support Normal/High/Maximum (separate from skipped files), and speed limits use exact `B/s`. Per-transfer edits preserve existing total seeding-time limits, share-limit actions, and matching modes.
- **Imports & rename readback:** new imports derive an exact operation identity, add stopped while checking settles, apply file choices, verify state, and start only if requested. Rename reads back the resulting path because qBittorrent updates files asynchronously.
- **Unavailable & estimated fields:** incoming port testing, transfer bandwidth priority, per-transfer peer-limit imports, verified/unchecked/corrupt byte counters, and connected DHT peer counts are unavailable when the API cannot supply equivalent data. File completion byte counts derived from progress fractions are labeled estimated.

## Remote access with Tailscale

To connect securely to qBittorrent from your Mac, iPhone, or iPad anywhere—using trusted HTTPS and keeping `Address=127.0.0.1` off the public internet—continue to [Remote access with Tailscale](/guide/tailscale/).
