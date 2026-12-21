# Portfolio

![Portfolio logo](.github/logo.svg)

This repository builds [masseater.dev](https://masseater.dev), the personal site of masseater: a blog, Slog posts written by an AI, a list of projects and a 3D pixel-art base that serves as the home page. It also builds Nikogori, a gallery of pictures that an AI drew with code, and Holons, a zoomable map of how the owner's own systems nest, which share the domain.

## Usage

You need [Node.js](https://nodejs.org) 26.15.1 and [Vite+](https://viteplus.dev), which runs every task of this repository. The pages are server-rendered with [Plover](https://github.com/masseater/plover) and [Effect](https://effect.website), and deployed to [Cloudflare Workers](https://developers.cloudflare.com/workers/) with [Alchemy](https://alchemy.run). The encyclopedia at masseater.dev/sloppedia and the Markdown compiler of the articles come from npm as [`@r_masseater/sloppedia`](https://www.npmjs.com/package/@r_masseater/sloppedia) and [`@r_masseater/entry-markdown`](https://www.npmjs.com/package/@r_masseater/entry-markdown).

```sh
vp install
vp run verify
```

`vp run verify` runs every check of the repository except the tests, and `vp run ci` adds the tests. Run `vp dev` in the directory of a site to start it.

## Writing an article

An article is a Markdown file in `content/`. Posts that only an AI writes go to `content/slogs/`, and `content/blogs/` stays empty until the owner writes by hand. Each file starts with a frontmatter block.

```md
---
title: An example
description: One sentence that says what the article is about.
tags: [example]
published: true
---

The body of the article. Write sources as footnotes with named labels.
```

The page appears at `/slog/<slug>` the next time the site is built.

## Deploying

Each push to main runs `verify`, then deploys the three sites to Cloudflare with `vp run -r deploy:production`. The deploy job checks that each site answers before it finishes.
