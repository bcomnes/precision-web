# Blog post metadata template

Copy this frontmatter for new posts and replace the values.

```yaml
---
layout: post
blogPost: true
title: "A clear, specific post title"
description: "A concise summary for search results, feeds, and social cards."
publishDate: "2026-12-26T12:00:00.000Z"
updatedDate: "2026-12-26T12:00:00.000Z"
author: "Bret Comnes"
authorUrl: "https://bret.io/"
tags:
  - Precision
  - development
ogType: article
ogImage: "/img/macos-transfers-dark.webp"
ogImageAlt: "Precision on macOS connected to a torrent server"
ogImageWidth: 1800
ogImageHeight: 1150
---
```

Use an ISO 8601 timestamp for each date, and omit `updatedDate` until a post changes after publication.
Set `ogImage` to an absolute URL or a path from the site root to an image with descriptive `ogImageAlt` text.
The shared root layout generates the canonical URL, Open Graph article fields, and a large-image Twitter card from this metadata.
