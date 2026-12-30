# ScriptFolio — Programming Practice & Interactive Code Notebook

> Learn to code by solving real problems and inspecting live demos. Combines **Python Q&A screenshot solutions**, **isolated live HTML / CSS / JavaScript / AngularJS previews with embedded CodePen source code**, and a linked Computer Notes portal — all inside one clean, warm-themed static workspace.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![AngularJS](https://img.shields.io/badge/AngularJS-DD0031?logo=angularjs&logoColor=white)
![Python](https://img.shields.io/badge/Python-3776AB?logo=python&logoColor=white)
![No Build Step](https://img.shields.io/badge/build-none-446852)
![Static Site](https://img.shields.io/badge/type-static%20site-32503e)

**Live site:** <https://scriptfolio-code.vercel.app/>  
**Computer Notes portal:** <https://notes-computer.vercel.app/>

---

## Table of Contents

1. [Overview](#overview)
2. [Current Content](#current-content)
3. [Features](#features)
4. [Two Reusable Topic Layouts](#two-reusable-topic-layouts)
5. [How the Site Works](#how-the-site-works)
6. [Folder Structure](#folder-structure)
7. [Deep Linking](#deep-linking)
8. [Adding Content](#adding-content)
   - [Add a new Language or Topic](#1-add-a-new-language-or-topic)
   - [Add a Live Preview + CodePen Demo](#2-add-a-live-preview--codepen-demo)
   - [Add a Python Q&A Screenshot Card](#3-add-a-python-qa-screenshot-card)
   - [Add a New Language Color Theme](#4-add-a-new-language-color-theme)
9. [Customization & Theming](#customization--theming)
10. [Deployment](#deployment)
11. [Browser Support](#browser-support)
12. [Troubleshooting](#troubleshooting)
13. [Roadmap](#roadmap)
14. [Author](#author)

---

## Overview

ScriptFolio is a zero-build static web app (plain HTML, CSS, and JavaScript — no frameworks, no bundler) designed as a growing programming notebook. A single shared navbar connects two views:

| View | URL | What you see |
|------|-----|--------------|
| **Home** (landing page) | `index.html` or `#top`, `#notes-portal`, `#methodology`, `#features` | Hero section, live topic counter, Computer Notes banner, learning workflow, features, footer |
| **Practice** (workspace) | `index.html#practice` or **Practice** navbar link | Collapsible language & topic sidebar on the left; selected topic page loaded inside the right-hand iframe |

---

## Current Content

| Language | Folder | Layout | Topic Pages | Cards / Demos | CodePen Embeds Wired |
|----------|--------|--------|------------:|--------------:|---------------------:|
| **Python** | `topics/python/` | Q&A + Screenshot | 17 | 209 | — *(screenshot solutions)* |
| **HTML** | `topics/html/` | Live Preview + CodePen | 9 | 29 | 28 *(only `frameset.html` pending)* |
| **CSS** | `topics/css/` | Live Preview + CodePen | 7 | 10 | 10 |
| **AngularJS** | `topics/angular-js/` | Live Preview + CodePen | 4 | 19 | 19 |
| **JavaScript** | `topics/javascript/` | Live Preview + CodePen | 1 | 2 | 0 *(starter demos ready for pens)* |
| **Total** | **5 languages** | **2 reusable layouts** | **38** | **269** | **57** |

> More JavaScript programs, additional CodePen embeds, and new languages will be added over time using the same reusable template and `TOPICS_CONFIG` setup.

---

## Features

- **Single shared navbar** with active view underline and slide-out mobile drawer.
- **Practice workspace** — collapsible language groups on the left, live topic viewer on the right with `Language › Subtopic` breadcrumb and **Open Page** link.
- **Pinned Computer Notes card** — opens the external Computer Notes portal directly inside the workspace iframe.
- **Live Preview + CodePen Embed layout** (HTML, CSS, JavaScript, AngularJS, and future languages):
  - **Live preview on top** inside an isolated `<iframe>` (so multiple JavaScript globals, CSS stylesheets, and AngularJS `ng-app` instances coexist cleanly on the same page).
  - **Viewport switcher** (`Desktop 100%`, `Tablet 768px`, `Mobile 390px`) on a subtle dotted drafting backdrop.
  - **Resizable heights** — cycle presets (`S` `320px` · `M` `450px` · `L` `580px`) or drag the preview corner vertically.
  - **Reload & Fullscreen preview modal** (`Esc` to close), plus **Open Demo** in a new tab.
  - **CodePen embed directly below** (`520px` height, code-only default tab — no duplicate `,result` tab since the live preview is right above), collapsible per card, with **CodePen ↗** / **Open Pen** links.
  - **Shorthand CodePen auto-embed** via `data-codepen-user` / `data-codepen-id` or raw pasted CodePen `<iframe>` / `v2` snippets.
- **Q&A Screenshot layout** (Python):
  - Question on top with one-click **Copy Question** (iframe-safe clipboard fallback + toast notification).
  - Verified solution screenshot directly below with zoomable fullscreen lightbox (`Esc` to close).
- **Dynamic counters** — Total Languages badge, Home topic count, question counts, and demo counts calculate automatically.
- **Deep linking** — jump directly to any language, topic, or page via URL parameters.
- **Warm earthy design system** — no pure `#fff` or `#000`; sage, terracotta, and harmonious per-language accents with Plus Jakarta Sans & JetBrains Mono.
- **Separated CSS & JS** — Python pages and Preview + Embed pages stay cleanly isolated in dedicated files.

---

## Two Reusable Topic Layouts

Each concern lives in its own file under `css/pages/` and `js/pages/`:

| Purpose | Stylesheet / Script | Used By |
|---------|---------------------|---------|
| Q&A + Screenshot styles | `css/pages/pages.css` | `topics/python/*.html` |
| Q&A counter, copy & lightbox | `js/pages/pages.js` | `topics/python/*.html` |
| Per-language accent themes (`data-lang`) | `css/pages/lang-themes.css` | HTML, CSS, JS, AngularJS & future languages |
| Live Preview + CodePen card layout | `css/pages/embed-pages.css` | HTML, CSS, JS, AngularJS & future languages |
| Preview controls, modal, copy, tabs & counter | `js/pages/embed-pages.js` | HTML, CSS, JS, AngularJS & future languages |
| Shorthand CodePen auto-embed & lazy iframe loader | `js/pages/codepen-embed.js` | HTML, CSS, JS, AngularJS & future languages |

---

## How the Site Works

```
┌───────────────────────────────────────────────────────────────────────────────┐
│  index.html  (single-page shell)                                              │
├───────────────────────────────────────────────────────────────────────────────┤
│  SHARED NAVBAR   Home · Computer Notes · Learn & Solve · Features · Practice  │
├───────────────────────────────────────────────────────────────────────────────┤
│  HOME VIEW (#homeView)        #top, #notes-portal, #methodology, #features    │
├───────────────────────────────────────────────────────────────────────────────┤
│  PRACTICE VIEW (#practiceView)   #practice                                    │
│                                                                               │
│   ┌────────────────────┬───────────────────────────────────────────────────┐  │
│   │ SIDEBAR            │ TOP BAR  Language › Subtopic        [Open Page]   │  │
│   │ • Total Languages  ├───────────────────────────────────────────────────┤  │
│   │ • Computer Notes   │ <iframe id="externalPageFrame" allowfullscreen>   │  │
│   │ • Python (17)      │   • Python: Q&A card + Screenshot lightbox        │  │
│   │ • HTML (9)         │   • HTML / CSS / JS / AngularJS:                  │  │
│   │ • CSS (7)          │       Live Preview (top) + CodePen Embed (below)  │  │
│   │ • JavaScript (1)   │                                                   │  │
│   │ • AngularJS (4)    │                                                   │  │
│   └────────────────────┴───────────────────────────────────────────────────┘  │
└───────────────────────────────────────────────────────────────────────────────┘
```

1. **Single source of truth:** `TOPICS_CONFIG` in `js/index/index.js` defines every language, icon, and subtopic path.
2. **Automatic sidebar & stats:** `renderSidebar()` builds all collapsible groups and updates `#totalLanguagesBadge` and `#statTopics` automatically.
3. **Lazy iframe loading:** `#externalPageFrame` loads only when the Practice view is first opened.
4. **Full-height workspace:** `measureNavbar()` keeps `--nav-h` synced to the real navbar height so the workspace fills `100vh - var(--nav-h)`.
5. **Isolated demos:** HTML, CSS, JavaScript, and AngularJS demos live inside `demos/` (or `srcdoc`) and render inside sandboxed iframes so scripts, styles, and multiple AngularJS `ng-app` instances never collide.

---

## Folder Structure

```text
scriptfolio/
├── index.html                        # Main shell: navbar + Home view + Practice workspace
├── README.md                         # Project documentation
├── robots.txt
├── sitemap.xml
│
├── css/
│   ├── index/
│   │   ├── landing-page.css          # Core tokens, navbar, hero, sections, footer, mobile nav
│   │   └── workspace.css             # Practice view: sidebar, top bar, iframe, view switching
│   └── pages/
│       ├── pages.css                 # Python Q&A screenshot layout
│       ├── lang-themes.css           # Per-language accent themes ([data-lang="..."])
│       └── embed-pages.css           # Live Preview + CodePen embed card layout
│
├── js/
│   ├── index/
│   │   └── index.js                  # TOPICS_CONFIG, hash routing, sidebar, iframe loader
│   └── pages/
│       ├── pages.js                  # Python question counter, copy, lightbox
│       ├── embed-pages.js            # Demo counter, viewport/height/reload/modal, copy, tabs
│       └── codepen-embed.js          # CodePen shorthand auto-embed & lazy iframe loader
│
├── images/
│   ├── icon/logo.png                 # Favicon and brand mark
│   └── code-screenshot/              # Python solution screenshots
│
└── topics/
    ├── _templates/                   # Optional copy-paste starter for future languages
    │   ├── demo-page-template.html
    │   └── README.md
    ├── python/                       # 17 Q&A screenshot topic pages
    ├── html/                         # 9 topic pages (29 split assignment cards)
    │   ├── image/                    # Local images used by HTML assignments
    │   └── demos/                    # Raw preview files + per-topic split assignment folders
    ├── css/                          # 7 topic pages (Bootstrap, W3.CSS, Styled Forms, Keyframes)
    │   └── demos/                    # Standalone HTML/CSS preview files
    ├── javascript/                   # Starter JS topic page (expandable)
    │   └── dom-basics.html
    └── angular-js/                   # 4 topic pages (19 AngularJS programs)
        ├── angular.min.js
        └── demos/                    # Standalone AngularJS demo files
```

> **Note:** Keep `topics/html/demos/`, `topics/css/demos/`, and `topics/angular-js/demos/` — the live preview iframes on top of each page load from them directly. `topics/_templates/` is optional and only used as a starter template.

---

## Deep Linking

| URL | Opens |
|-----|-------|
| `index.html#practice` | Practice view (first topic: Python › Operators) |
| `index.html?page=topics/css/forms.html` | CSS › Styled Forms |
| `index.html?topic=AngularJS&subtopic=Controllers+%26+Logic` | AngularJS › Controllers & Logic |
| `index.html?portal=notes` | Computer Notes portal inside the viewer |

Any deep-link query parameter automatically switches to `#practice` mode.

---

## Adding Content

### 1. Add a New Language or Topic

1. Copy `topics/_templates/demo-page-template.html` to `topics/<language>/<topic>.html`.
2. Set `data-lang="<language>"` on `<body>` (and update `<title>`, icon, and heading).
3. Register it in `TOPICS_CONFIG` inside `js/index/index.js`:

```js
{
  id: 'react',
  title: 'React',
  icon: 'fa-brands fa-react',
  subtopics: [
    { name: 'Hooks', file: 'topics/react/hooks.html' }
  ]
}
```

The sidebar group, language badge, topic count, breadcrumb, and deep links update automatically.

### 2. Add a Live Preview + CodePen Demo

Duplicate an `<article class="demo-card">` block inside any HTML, CSS, JavaScript, or AngularJS topic page:

- **Top (`.preview-section`)**: Point `<iframe class="preview-frame" src="demos/my-demo.html">` to your standalone HTML file (or use inline `srcdoc="..."` for small snippets).
- **Bottom (`.embed-section`)**: Add your CodePen pen using **either** method below *(recommended: omit `,result` from the default tab since the live preview sits directly above)*:

**Option A — Shorthand attributes (handled by `codepen-embed.js`):**
```html
<div
  class="embed-container"
  data-codepen-user="YOUR_USERNAME"
  data-codepen-id="YOUR_PEN_ID"
  data-codepen-tab="html"
  data-codepen-height="520"
  data-codepen-theme="dark"
></div>
```

**Option B — CodePen v2 embed snippet (currently used across HTML, CSS & AngularJS):**
```html
<div class="embed-container">
  <p class="codepen" data-height="520" data-pen-title="my-demo" data-version="2"
     data-default-tab="html" data-slug-hash="PEN_ID" data-user="YOUR_USERNAME"
     style="height: 520px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; margin: 0; padding: 1em;">
    <span>See the Pen <a href="https://codepen.io/YOUR_USERNAME/pen/PEN_ID">my-demo</a>.</span>
  </p>
  <script async src="https://public.codepenassets.com/embed/index.js"></script>
</div>
```

### 3. Add a Python Q&A Screenshot Card

Inside `<main class="questions-container">` on a page in `topics/python/`, add a `.qa-card` with a unique `id` and matching `q#-text` id for the copy button:

```html
<article class="qa-card" id="q5">
  <div class="question-section">
    <div class="question-meta-bar">
      <div class="question-pill-group">
        <span class="question-num">Question 5</span>
        <span class="topic-tag">Topic</span>
      </div>
      <button class="copy-btn" onclick="copyQuestion('q5-text', this)" title="Copy question prompt">
        <i class="fa-regular fa-copy"></i>
        <span>Copy Question</span>
      </button>
    </div>
    <h2 class="question-heading">Your question title</h2>
    <p class="question-desc" id="q5-text">Full question prompt copied to clipboard.</p>
  </div>
  <div class="solution-section">
    <div class="solution-header">
      <span class="solution-title"><i class="fa-solid fa-code"></i> Solution Code Screenshot</span>
      <span class="image-hint"><i class="fa-solid fa-magnifying-glass-plus"></i> Click image to zoom</span>
    </div>
    <div class="image-container" onclick="openLightbox(this)">
      <img src="../../images/code-screenshot/your-image.png" alt="Solution" class="solution-image">
    </div>
  </div>
</article>
```

### 4. Add a New Language Color Theme

Open `css/pages/lang-themes.css` and append one block:

```css
[data-lang="rust"] {
  --lang-accent: #8f4f32;
  --lang-accent-dark: #6d3b24;
  --lang-accent-bg: #f1e3dc;
  --lang-accent-border: #d8b9a9;
}
```

Built-in presets: `python`, `javascript` (`js`), `angularjs` (`angular`), `html`, `css`, `typescript` (`ts`), `react`, `vue`, `node` (`nodejs`), `sql` (`database`), `java`, `c`, `cpp`, `php`.

---

## Customization & Theming

Core design tokens live in `:root` inside `css/index/landing-page.css`, `css/pages/pages.css`, and `css/pages/embed-pages.css`:

| Variable | Default | Purpose |
|----------|---------|---------|
| `--bg-body` | `#f2ece1` | Page background |
| `--bg-card` | `#faf4e8` | Cards & panels |
| `--bg-card-alt` | `#f4ecdf` | Alternate surface |
| `--border-color` | `#dfd3c0` | Borders |
| `--text-primary` | `#332e29` | Headings & main text |
| `--text-secondary` | `#5f574d` | Body text |
| `--sage-accent` | `#446852` | Primary accent |
| `--terracotta` | `#b86242` | Secondary accent |
| `--preview-height` | `450px` | Default live preview height (`S` `320px` / `M` `450px` / `L` `580px`) |
| `--embed-height` | `520px` | Default CodePen embed height |

> **Theme rule:** No pure white (`#fff`) and no pitch black (`#000`) in the ScriptFolio shell and topic chrome.

---

## Deployment

Because ScriptFolio is 100% static with no build step:

- **Vercel / Netlify:** Connect the repo, leave the build command empty, and set the output directory to `.` (project root).
- **GitHub Pages:** Go to **Settings → Pages**, select the `main` branch and `/ (root)` folder, and save.

> **Tip:** File paths are case-sensitive on Linux hosts (GitHub Pages, Vercel, Netlify). Keep filenames and references exact.

---

## Browser Support

Works in modern Chrome, Edge, Firefox, and Safari across desktop, tablet, and mobile. Uses CSS variables, Flexbox, CSS Grid, `IntersectionObserver`, and `backdrop-filter`. External CDNs used: Font Awesome 6.5.1, Google Fonts, CodePen Embeds, and AngularJS CDN (inside AngularJS demos).

---

## Troubleshooting

| Problem | Cause & Fix |
|---------|-------------|
| Topic page shows blank in sidebar viewer | Check the `file` path in `TOPICS_CONFIG` (`js/index/index.js`) for spelling/case mismatches. |
| CodePen embed fails or shows an error locally | Ensure the Pen is **Public** on CodePen and serve the project over `http://localhost` (e.g. VS Code Live Server) or Vercel instead of `file://`. |
| Top live preview is blank on HTML/CSS/AngularJS | Confirm the corresponding file still exists inside `topics/<lang>/demos/` and relative image paths match. |
| Styles missing on a topic page | Verify Python pages link `../../css/pages/pages.css` and embed pages link both `lang-themes.css` and `embed-pages.css`. |
| Copy button doesn't copy on `file://` | Some browsers restrict Clipboard API on `file://`; use Live Server or the deployed site. |

---

## Roadmap

- [ ] Add CodePen embed for **HTML › Frameset** (`topics/html/frameset.html`)
- [ ] Expand **JavaScript** topics & CodePen embeds
- [ ] Add more languages & interactive demos (React, TypeScript, SQL, etc.) using the reusable layout

---

## Author

**Brijesh Singh**

- GitHub: [@brijeshsingh16](https://github.com/brijeshsingh16)
- LinkedIn: [bsingh16](https://www.linkedin.com/in/bsingh16)

---

<p align="center">Made with care for learners building real coding skills. ⭐ Star the repo if it helps you!</p>
