---
layout: guide
eyebrow: Server Guide
title: Self-hosting a torrent server
description: Plan a small home torrent server on a Raspberry Pi or x86 mini PC, then connect to it privately with Precision.
lead: Run a supported torrent daemon on hardware you control, keep its data on dependable storage, and reach it from Precision over your home network or Tailnet.
nextHref: /guide/transmission/
nextLabel: Set up a torrent server
---

## Choose hardware for the workload

Precision is a remote client, so the torrent server runs continuously on a separate computer.
Use hardware with enough memory and storage for your transfer queue, reliable networking, and a Linux distribution supported by your chosen torrent daemon.

- **Raspberry Pi:** A [Raspberry Pi 4](https://www.raspberrypi.com/products/raspberry-pi-4-model-b/) or [Raspberry Pi 5](https://www.raspberrypi.com/products/raspberry-pi-5/) can run a lightweight headless Linux server for modest queues and home use.
  Choose an arm64 image supported by your Pi model, and prefer wired Ethernet and an external SSD for active torrent data.
- **Mini PC:** Small x86-64 systems such as [Beelink mini PCs](https://www.bee-link.com/collections/all/mini-pc) are a good fit for larger queues, more storage, or other always-on home services.
  Check that the Linux distribution supports the system’s network and storage hardware before installing it.
- **Existing server or NAS:** If it already runs a supported daemon and stays online, you can connect to it without adding another machine.

Size storage for both the operating system and the files you intend to keep.
Keep torrent data on a reliable SSD or NAS mount when possible, and make sure the server account running the daemon can read and write the selected directories.

## Install Linux and prepare the host

Install a current, supported Linux release and apply its security updates.
For a headless server, enable SSH during setup or use the distribution’s documented remote administration method.

Give the server a stable address on your home network, either with a DHCP reservation on your router or a static address configured on the host.
Use wired Ethernet when practical, especially for a server that handles sustained transfers.

If you are preparing a Raspberry Pi SD card or a mini PC boot drive from a custom image, see [imgbuild](https://github.com/bcomnes/imgbuild) for building and customizing flashable OS images.
imgbuild supports arm64, armv7, and x86-64 image targets, can run file and shell provisioners before first boot, and can package output with compression and checksums.
It customizes the operating system image; you still choose and configure the torrent daemon for your server.

## Install one supported torrent daemon

Choose the daemon that best fits your server and follow its setup guide:

- [Transmission](/guide/transmission/) — install `transmission-daemon` and enable authenticated RPC access.
- [qBittorrent](/guide/qbittorrent/) — install `qbittorrent-nox` and enable its authenticated Web UI.
- [rTorrent](/guide/rtorrent/) — configure native JSON-RPC and an authenticated HTTP-to-SCGI gateway.

Keep downloads and session data in directories owned by the daemon’s service account.
Confirm the daemon starts after a reboot and that its RPC endpoint is reachable from another device on your LAN.

## Keep RPC access private

Do not forward a torrent daemon’s RPC or Web UI port directly to the public internet.
For access away from home, use [Tailscale](/guide/tailscale/) so the daemon can remain private and Precision can connect over your Tailnet.

Use a strong, unique server password and keep the host and daemon updated.
Back up the daemon configuration and any session state you would need to restore your queue.

## Connect Precision

With the server and daemon running, add a profile in Precision using an address reachable from your Apple device.
Use the daemon’s full endpoint from its setup guide and enter the credentials configured on the server.

When connecting through Tailscale, use the server’s private MagicDNS name or the HTTPS address configured with `tailscale serve`.
See the [setup guide overview](/guide/) for the supported endpoints and [Support & FAQ](/support/) for device and server version requirements.
