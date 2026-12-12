# stackhacker web

## Setup

Make sure to install the dependencies:

```bash
pnpm install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
pnpm dev
```

## Blog posts

English manuscripts stay in `articles/drafts/en/`. To include a post in the next build, set `published: true` and a `date` in `YYYY-MM-DD` format in its Markdown frontmatter. Without `published: true`, the post stays out of the site.

Use a lowercase slug such as `my-article.md` for the filename and leave the URL, robots, and sitemap settings to the site. Restart the development server after changing a manuscript.
