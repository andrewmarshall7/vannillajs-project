# YouBored

Small static site experiment (vanilla JS, HTML, CSS) with a light client-side router and a tiny markdown-based blog system.

## What is included

- `pages/` — HTML pages for the site.
- `pages/styling/retro.css` — retro stylesheet used by pages.
- `pages/blogs/` — markdown blog posts and generated `index.json`.
- `pages/blog.html` — blog post template loaded by the router.
- `scripts/router.js` — simple client-side router (handles `.html` pages, input button id routes, and `posts/<slug>` permalinks).
- `scripts/md-renderer.js` — minimal Markdown -> HTML renderer used for posts.
- `scripts/generate_blog_index.py` — utility to scan `pages/blogs/*.md` and write `pages/blogs/index.json`.

## Quick start (local development)

1. Serve the `vanJS_Youbored` folder via a simple HTTP server (required so `fetch` works):

```bash
python3 -m http.server 8000
```

2. Open the site in your browser:

- Home: `http://localhost:8000/pages/index.html`
- Blog list: `http://localhost:8000/pages/blogList.html`
- Blog post (permalink): `http://localhost:8000/pages/posts/<slug>` (e.g. `hello-world`)

## Adding blog posts

1. Create a markdown file under `pages/blogs/` named `your-slug.md`.
2. Put a top-level heading as the title (e.g. `# My Post Title`) — the generator will try to extract the first H1.
3. Run the index generator to update `pages/blogs/index.json`:

```bash
python3 scripts/generate_blog_index.py
```

4. Visit `pages/blogList.html` — it fetches `pages/blogs/index.json` and renders links to `pages/posts/<slug>`.

5. Open a permalink such as `pages/posts/your-slug` — the router will load `pages/blog.html` and fetch `pages/blogs/your-slug.md`, rendering it with `scripts/md-renderer.js`.

## Router behavior

- Links to `.html` files in the same folder are intercepted and loaded via `fetch` (swapping content between `<header>` and `<footer>`).
- Buttons (inputs of type `button`) with ids matching the route map will navigate (see `routeMap` in `scripts/router.js`).
- Blog permalinks use the `posts/<slug>` path and are handled specially by the router.

## Notes & next steps

- The built-in `md-renderer.js` is intentionally minimal; for full CommonMark support consider adding a library like `marked`.
- You can extend `generate_blog_index.py` to parse YAML front-matter (title, date, tags) and include metadata in `index.json`.
- If you want nicer permalinks, server-side rewrites, or a build step, I can add a small Node script or a Makefile to automate tasks.

## License

Unlicensed / personal project.
