# portfolio

The server-rendered site at [masseater.dev](https://masseater.dev), with the blog, Slog, Sloppedia and the list of projects.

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
