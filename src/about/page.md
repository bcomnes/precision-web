---
layout: doc
eyebrow: About
title: Built to feel like it belongs
description: The design philosophy, maker, and colophon behind Precision.
lead: Managing a remote torrent server should feel as calm, crisp, and immediate as the best native Mac and iOS utilities.
---

## Why Precision exists

Many remote torrent clients feel either cramped on desktop or like web wrappers dropped onto a phone.
Precision takes inspiration from classic Mac craftsmanship—the kind of software where progress bars communicate real state, keyboard shortcuts do what your fingers expect, and nothing runs in the background pretending to be something it isn’t.

Instead of hiding differences behind leaky abstractions, Precision honors each server’s actual semantics across Transmission, qBittorrent, and rTorrent.
If a measurement isn’t supplied by a server API, Precision labels it clearly rather than guessing.
If an action like removing data has server-side nuance, it says so before you confirm.

## Maker

Precision is a [{{ vars.maker }}]({{ vars.makerUrl }}) product—high-fidelity internet products designed and built by [{{ vars.author }}]({{ vars.authorUrl }}).
Source code, issue tracking, and contribution guidelines live on [GitHub]({{ vars.githubUrl }}).

## Colophon

- **Framework:** <a class="domstack-wordmark" href="{{ vars.domstackUrl }}">domstack</a> static site generator.
- **Base CSS:** [mine.css]({{ vars.mineCssUrl }}), extended with an adaptive Light and Dark Precision palette driven purely by `prefers-color-scheme`.
- **Typography:** system UI and monospace stacks tailored for Apple platforms.
- **Screenshots:** unretouched captures from macOS, iPad, and iPhone connected to loopback Go demo servers using synthetic transfer data.
