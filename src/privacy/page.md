---
layout: doc
eyebrow: Privacy Policy
title: Your servers. Your data.
description: Precision collects no analytics, telemetry, or personal data and operates no backend servers.
lead: Precision is designed as a direct client between your Apple devices and the servers you own.
updated: Last updated December 2026
---

## Summary

Precision does not collect, track, sell, or transmit your personal information, usage telemetry, or transfer metadata to the developer or any third party.

## No developer servers or analytics

- Precision includes **no analytics SDKs**, **no advertising identifiers**, **no crash-reporting services**, and **no telemetry**.
- There are **no developer-operated accounts or backend servers** sitting between your device and your torrent daemon.

## Network connections

Precision connects only to the server endpoints you explicitly configure.
When you add a Transmission, qBittorrent, or rTorrent profile, requests go directly from your device to that server URL.
On macOS, Precision requests sandboxed outbound networking and read access only to files you choose to open.

When you use the optional **Open in remote app** action on Mac, Precision hands the formatted URL (for example `sftp://{host}/{directory}`) to the app registered on your system for that scheme.

## Credentials and Keychain storage

- Server usernames and passwords are stored exclusively in **Apple Keychain**, bound to the configured endpoint.
- In sync-enabled builds, complete server profiles can sync through your own **iCloud Keychain**, governed by Apple’s iCloud encryption and privacy policies.
- App preferences (such as refresh interval, sorting choice, and compact view) remain device-local.
- Tracker announce URL passkeys are never shown in sidebar filters or host groupings.

## This website

This static marketing website collects no cookies, runs no analytics scripts, and sets no tracking identifiers.
It respects your browser’s and operating system’s Light and Dark appearance setting directly with CSS.

## Questions

If you have questions about privacy or security in Precision, please [open an issue on GitHub]({{ vars.newIssueUrl }}).
