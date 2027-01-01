# Reusable Preview + Source Code Layout

All **core website files** live under `css/` and `js/` (organized by category), completely separate from your **assignment files** inside `topics/<language>/`.

You can add, edit, or delete any folder inside `topics/` without affecting the core site.

---

## Core Files (DO NOT mix assignment files here)

| Category | CSS | JS | Purpose |
|----------|-----|----|---------|
| **Core Shell** | `css/core/landing-page.css`, `css/core/workspace.css` | `js/core/app.js` | Navbar, landing page, sidebar, routing |
| **Q&A Screenshots** | `css/qa/qa-pages.css` | `js/qa/qa-pages.js` | Python question + screenshot lightbox pages |
| **Live Preview + Code** | `css/preview/lang-themes.css`, `css/preview/preview-pages.css`, `css/preview/code-viewer.css` | `js/preview/preview-pages.js`, `js/preview/code-viewer.js` | Auto-height live preview + built-in `<code>` source viewer |

---

## Add a New Language or Topic

1. Copy `preview-page-template.html` into `topics/<language>/<topic>.html`.
2. Keep all assignment files & images **inside** that language folder (e.g. `topics/<language>/solutions/`, `topics/<language>/images/`).
3. Change `data-lang="<language>"` on `<body>`.
4. Register the page in `TOPICS_CONFIG` inside `js/core/app.js`.

---

## Using the Built-In Source Code Viewer

```html
<!-- Works over file://, Live Server, GitHub Pages, and Vercel -->
<div class="code-viewer" data-code-src="solutions/my-demo.html" data-code-lang="html">
  <textarea class="sf-source" hidden><!-- escaped source code --></textarea>
</div>

<!-- Or read directly from the sibling iframe's srcdoc -->
<div class="code-viewer" data-code-src="srcdoc" data-code-lang="js"></div>

<!-- Or paste inline code directly -->
<div class="code-viewer" data-code-lang="js" data-code-title="example.js">
  <pre><code>console.log("Hello!");</code></pre>
</div>
```

---

## Remove a Language Safely

1. Delete `topics/<language>/`.
2. Remove its entry from `TOPICS_CONFIG` in `js/core/app.js`.

No core CSS or JS files are touched.
