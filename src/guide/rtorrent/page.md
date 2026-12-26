---
layout: guide
eyebrow: Server Guide
title: Setting up rTorrent
description: Minimal rTorrent 0.16.0+ JSON-RPC configuration and nginx HTTP-to-SCGI gateway example for Precision, plus Tailscale remote access.
lead: Configure rTorrent 0.16.0 or newer with native JSON-RPC behind a lightweight HTTP-to-SCGI gateway so Precision can connect cleanly.
nextHref: /guide/tailscale/
nextLabel: Remote access with Tailscale
---

## Before you start

Precision supports **native JSON-RPC** on **rTorrent 0.16.0 or newer** (validated against `0.16.25`).
You will need:

- `network.rpc.use_jsonrpc.set = 1` enabled in `~/.rtorrent.rc`.
- An HTTP/HTTPS-to-SCGI gateway (such as `nginx`) that forwards `Content-Type: application/json` and JSON batch requests to rTorrent’s SCGI endpoint.

Direct SCGI sockets and XML-RPC encoding are not supported by Precision.
Your final Precision endpoint looks like:

```text
http://server-address:8080/RPC2
```

## Minimal ~/.rtorrent.rc configuration

Create your download and session directories first:

```bash
mkdir -p ~/rtorrent/downloads ~/rtorrent/session
```

Then place a minimal configuration like this in `~/.rtorrent.rc`:

```ini
# Paths
directory.default.set = /home/USERNAME/rtorrent/downloads
session.path.set = /home/USERNAME/rtorrent/session

# Incoming peer port
network.listen.port.range.set = 50000-50000
network.listen.port.random.set = no

# Enable native JSON-RPC for Precision (rTorrent 0.16.0+)
network.rpc.use_jsonrpc.set = 1

# Expose SCGI on loopback only (nginx forwards HTTP /RPC2 here)
network.scgi.open_port = 127.0.0.1:5000

# Alternative: UNIX socket instead of TCP loopback
# network.scgi.open_local = /home/USERNAME/rtorrent/session/rpc.sock
# execute.nothrow = chmod,770,/home/USERNAME/rtorrent/session/rpc.sock

# Optional: disable DHT/PEX if you only use private trackers
dht.mode.set = disable
protocol.pex.set = no

# Optional: run headless without an interactive terminal UI
# system.daemon.set = true
```

Replace `USERNAME` with your server account name, and keep `network.scgi.open_port` bound strictly to `127.0.0.1:5000` so the unauthenticated SCGI port is never exposed to your network.

Start rTorrent (in a terminal, inside `tmux`/`screen`, or with `system.daemon.set = true` under `systemd`) and verify it loads `~/.rtorrent.rc` without errors.

## HTTP-to-SCGI gateway (nginx example)

Because Precision speaks JSON-RPC over HTTP(S) rather than raw SCGI, put a small `nginx` site in front of `127.0.0.1:5000` with HTTP Basic authentication.

First, create a password file for the gateway (using `htpasswd` from `apache2-utils`):

```bash
sudo htpasswd -c /etc/nginx/rtorrent.htpasswd precision
```

Next, add a minimal `nginx` server block (for example in `/etc/nginx/sites-enabled/rtorrent.conf`):

```nginx
server {
    # Keep bound to 127.0.0.1 when using tailscale serve,
    # or use "listen 8080;" for LAN / direct Tailnet access.
    listen 127.0.0.1:8080;
    server_name _;

    location = /RPC2 {
        auth_basic "rTorrent RPC";
        auth_basic_user_file /etc/nginx/rtorrent.htpasswd;

        include scgi_params;
        scgi_pass 127.0.0.1:5000;
    }
}
```

The standard `scgi_params` file forwards `CONTENT_TYPE` (including `application/json`) and request bodies required for JSON-RPC batch calls.
If you switched rTorrent to `network.scgi.open_local`, change `scgi_pass` to `unix:/home/USERNAME/rtorrent/session/rpc.sock;`.

Validate and reload `nginx`:

```bash
sudo nginx -t && sudo systemctl reload nginx
```

## Connect in Precision

1. Open **Configure Server** (or **Settings → Servers**) in Precision.
2. Choose **rTorrent**.
3. Enter your gateway URL (for example `http://192.168.1.20:8080/RPC2`, or your Tailscale URL).
4. Enter the **Username** and **Password** from `rtorrent.htpasswd`.
5. Save to connect.

## Provider semantics & edge cases

- **Supported operations:** transfer list, start/stop, hash verification, tracker announce, record removal, file selection with Normal/High priorities, **Off / Low / Normal / High** transfer priority (mapped explicitly to native `0`/`1`/`2`/`3`), per-transfer peer caps, default download directory editing, inspectors, piece maps, and global `KiB/s` limits (`0` means unlimited).
- **JSON-RPC imports:** new v1 imports load once via `load.normal` with base64 data URIs for metainfo, then configure and verify while stopped before an optional start. Ambiguous and v2-only imports are rejected.
- **Erase hooks & data removal:** **Remove Torrent and Data** is intentionally disabled for rTorrent. Native `d.erase` closes the download, removes session files, invokes any configured `event.download.erased` hooks, and removes the record—so Precision warns about server hooks rather than promising ordinary removal keeps files untouched. Precision never installs hooks, calls `execute.*`, or issues filesystem deletion commands.
- **Unavailable & estimated fields:** original addition time, elapsed downloading/seeding times, exact selected-file byte counts, verified/unchecked/corrupt bytes, tracker backup roles, persisted lifetime counters, labels, per-transfer peer-limit imports, queue bypass, file/folder rename, and incoming-port testing are unavailable. File completion derived from chunk counts is labeled estimated, and **Resume All** leaves complete stopped transfers stopped.

## Remote access with Tailscale

To keep `nginx` bound to `127.0.0.1:8080` and reach rTorrent securely over trusted HTTPS from Mac, iPhone, and iPad without opening router ports, continue to [Remote access with Tailscale](/guide/tailscale/).
