---
layout: guide
eyebrow: Server Guide
title: Setting up Transmission
description: Configure Transmission’s desktop app or headless transmission-daemon for Precision, then connect securely with Tailscale.
lead: Enable Transmission’s RPC server in the desktop app or via settings.json so Precision can manage transfers over your LAN or Tailscale.
nextHref: /guide/tailscale/
nextLabel: Remote access with Tailscale
---

## Before you start

Precision requires **Transmission 4.1 or newer** (JSON-RPC 2.0).
Transmission exposes its RPC server on port `9091` by default, at the path `/transmission/rpc`.
Your final Precision endpoint looks like:

```text
http://server-address:9091/transmission/rpc
```

Remote access is turned off by default in desktop builds.
If you plan to connect from outside your home network, keep Transmission bound to loopback or your local network and follow the [Tailscale remote access guide](/guide/tailscale/) rather than forwarding port `9091` on your router.

## Option 1: Desktop app (GUI)

Use these steps if you already run Transmission on macOS or a Linux desktop.

1. Open **Transmission → Settings → Remote** on macOS, or **Preferences → Remote** on Transmission GTK/Qt.
2. Check **Allow remote access**.
3. Leave **Listening port** set to `9091` (or pick a custom port you will use in your Precision endpoint).
4. Check **Require authentication**, then enter a **Username** and strong **Password**.
5. Check **Only allow these IP addresses** and add your trusted client addresses (for example `127.0.0.1` and `192.168.*.*`).

If you plan to proxy Transmission privately through `tailscale serve`, you can keep the IP allowlist limited to `127.0.0.1`.
If you plan to connect directly over your Tailnet without `tailscale serve`, add `100.*.*.*` to the allowlist.

## Option 2: Headless server (transmission-daemon)

On Linux servers, install `transmission-daemon` using your package manager (for example `sudo apt install transmission-daemon` on Debian or Ubuntu).

Always stop the daemon before editing `settings.json`, because Transmission overwrites the file on shutdown with its in-memory settings:

```bash
sudo systemctl stop transmission-daemon
```

Common `settings.json` locations:

- **Debian / Ubuntu system service:** `/etc/transmission-daemon/settings.json`
- **Per-user daemon:** `~/.config/transmission-daemon/settings.json`

Update (or add) the RPC keys below in `settings.json` while keeping your other existing settings:

```json
{
  "download-dir": "/srv/downloads",
  "rpc-enabled": true,
  "rpc-bind-address": "127.0.0.1",
  "rpc-port": 9091,
  "rpc-authentication-required": true,
  "rpc-username": "precision",
  "rpc-password": "replace-with-a-strong-password",
  "rpc-whitelist-enabled": true,
  "rpc-whitelist": "127.0.0.1",
  "rpc-host-whitelist-enabled": true,
  "rpc-host-whitelist": "*.ts.net"
}
```

A few quick notes on these fields:

- **LAN or direct Tailnet access:** change `"rpc-bind-address"` to `"0.0.0.0"` and add your subnet to `"rpc-whitelist"` (for example `"127.0.0.1,192.168.*.*"` or `"127.0.0.1,100.*.*.*"`).
- **Password hashing:** enter a plaintext password that does not begin with `{`; Transmission automatically hashes and re-saves it when the daemon starts.
- **Transmission 4.1+ key format:** Transmission 4.1 and newer also support `snake_case` equivalents (such as `rpc_enabled` and `rpc_port`) alongside the traditional `kebab-case` keys shown above.

Save the file and start the daemon again:

```bash
sudo systemctl start transmission-daemon
```

If you edit the configuration later and want to reload supported settings without a full restart, send `SIGHUP` with `sudo pkill -HUP transmission-daemon`.

## Connect in Precision

1. Open **Configure Server** (or **Settings → Servers**) in Precision.
2. Choose **Transmission**.
3. Enter your full RPC URL (for example `http://192.168.1.20:9091/transmission/rpc`, or your Tailscale URL).
4. Enter the **Username** and **Password** you configured.
5. Save to connect and start automatic foreground polling.

Once connected, check the incoming-port indicator in Precision’s status bar to verify IPv4 and IPv6 peer reachability.

## Provider semantics & capabilities

- **Incoming port diagnostics:** Precision runs separate IPv4 and IPv6 `port_test` checks against the remote server (never your local device) and displays a combined indicator in the status bar.
- **Bandwidth & server settings:** supports global and per-transfer limits in `kB/s`, alternative speed limits (**Turtle Mode**), bandwidth priority, peer limits, seeding ratio/idle limits, and `session_set` edits sent only for fields you change.
- **Files, stats, & renaming:** supports nested file selection and priority changes, file and root-folder renaming, piece/availability maps, and cumulative **Total** / **Session** transfer counters.
- **Offline `.torrent` preview:** inspects local metainfo with a bounded Swift bencode reader before uploading, and offers **Append Missing Trackers** for duplicate transfers.
- **Desktop-only omissions:** features that require local torrent data or client-side files (Create Torrent, Quick Look, and Transmission.app’s local “remove when seeding completes” preference) are intentionally omitted.

## Remote access with Tailscale

To reach Transmission securely from your Mac, iPhone, or iPad when you are away from home—without opening router ports or exposing port `9091` to the internet—continue to [Remote access with Tailscale](/guide/tailscale/).
