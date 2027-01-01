# ScriptFolio — Programming Practice & Interactive Code Notebook

> Learn to code by solving real problems and inspecting live outputs with syntax-highlighted source code directly below — all inside a fast, zero-build, warm-themed static website.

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

## Current Content

| Language | Folder | Layout | Topic Pages | Cards / Solutions |
|----------|--------|--------|------------:|--------------:|
| **Python** | `topics/python/` | Q&A + Screenshot | 17 | 209 |
| **HTML** | `topics/html/` | Live Preview + Source Code | 9 | 29 |
| **CSS** | `topics/css/` | Live Preview + Source Code | 7 | 10 |
| **JavaScript** | `topics/javascript/` | Live Preview + Source Code | 6 | 38 |
| **AngularJS** | `topics/angular-js/` | Live Preview + Source Code | 4 | 25 |
| **Total** | **5 languages** | **2 reusable layouts** | **43** | **311** |

### JavaScript Topics (`topics/javascript/`)
- **DOM Basics** (`dom-basics.html`) — 2 interactive inline starter demos
- **Events** (`events.html`) — 19 pure inline HTML event examples using `alert()` (centered, zero extra CSS/JS)
- **Methods** (`methods.html`) — 11 pure inline HTML method examples (`alert`, `confirm`, `prompt`, `open`, `close`, `print`, `document.write`, `console.log`, `eval`, `start`, `stop`)
- **Loops & Dynamic HTML** (`loops.html`) — 20-row student table & day/month/year dropdowns
- **Calculators** (`calculators.html`) — Simple Interest & 6-subject Mark-Sheet calculators
- **Form Validation** (`validation.html`) — Mobile number & full registration form validation

### AngularJS Topics (`topics/angular-js/`)
- **Basics & Expressions** (`basics.html`) — 7 programs (including Fahrenheit ↔ Celsius & Dollar → INR converters)
- **Arithmetic & Marksheet** (`arithmetic.html`) — 2 programs
- **Colors & Styling** (`colors-styling.html`) — 6 programs (including Input Background Changer & Circle Size Range Bar)
- **Controllers & Logic** (`controllers.html`) — 10 programs (including Multiplication Table & 1–10 loop)

---

## Clean Separation: Core Files vs. Assignments

Core website code is separated **category-wise** under `css/` and `js/`. Every assignment lives **self-contained** inside `topics/<language>/`, so adding, editing, or deleting a topic never affects core files.

```text
scriptfolio/
├── index.html                        # Core site shell
├── README.md
├── robots.txt
├── sitemap.xml
│
├── css/                              # CORE styles (category-wise)
│   ├── core/
│   │   ├── landing-page.css          # Theme tokens, navbar, hero, footer, mobile drawer
│   │   └── workspace.css             # Practice sidebar, breadcrumb bar, iframe layout
│   ├── qa/
│   │   └── qa-pages.css              # Q&A screenshot layout (used by Python)
│   └── preview/
│       ├── lang-themes.css           # Per-language accent themes ([data-lang="..."])
│       ├── preview-pages.css         # Cards, full-height preview frame, modal, responsive
│       └── code-viewer.css           # Built-in <code> source viewer & syntax colors
│
├── js/                               # CORE scripts (category-wise)
│   ├── core/
│   │   └── app.js                    # TOPICS_CONFIG, routing, sidebar, persistence
│   ├── qa/
│   │   └── qa-pages.js               # Question counter, copy prompt, lightbox
│   └── preview/
│       ├── preview-pages.js          # Auto-height postMessage sync, reload, modal, copy
│       └── code-viewer.js            # Built-in syntax highlighter, line numbers, wrap/expand/copy
│
├── images/
│   └── icon/logo.png                 # Brand icon & favicon
│
└── topics/                           # SELF-CONTAINED assignments (by language)
    ├── _templates/                   # Optional starter template
    │   ├── preview-page-template.html
    │   └── README.md
    ├── python/                       # 17 Q&A pages
    ├── html/                         # 9 topic pages + own image/ & solutions/ (37 files)
    ├── css/                          # 7 topic pages + own solutions/ (10 files)
    ├── javascript/                   # 6 topic pages + own solutions/ (36 files: events, methods, loops, calculators, validation)
    └── angular-js/                   # 4 topic pages + own angular.min.js & solutions/ (25 files)
```

---

## Features

- **Zero external embed latency** — built-in `<code>` viewer with syntax highlighting, aligned line numbers, **Wrap**, **Expand/Shrink**, **Copy**, and **Open File** link.
- **Beginner-friendly source view** — automatically hides ScriptFolio boilerplate (`<meta charset>`, `<meta name="viewport">`, and favicon `<link rel="icon">`) from displayed code while keeping those tags intact in the original solution files.
- **Works everywhere** — runs identically on `file://`, VS Code Live Server, GitHub Pages, and Vercel.
- **Full-height auto-sizing live preview** — expands automatically via loop-proof `postMessage` height sync (no cramped vertical scroll box), with smooth left/right touch scroll for wide tables on tablet and phone.
- **Persistent Practice view** — defaults to **Computer Notes**, stays on the active topic + sidebar scroll position on refresh, and generates shareable `?page=...#practice` URLs.
- **Warm earthy palette** — no pure `#fff` or `#000` in the site chrome, with per-language accents via `data-lang`.
- **Safe mobile layout** — uses `100dvh`, `visualViewport` syncing, and `safe-area-inset-bottom` so the Practice bar and bottom edges never clip on phones.
- **Google Analytics 4 (`gtag.js`)** — installed once across `index.html`, all 43 topic pages, and the template (zero duplicates; omitted from preview solution iframes to avoid double-counting).

---

## Adding or Removing a Language

### Add a language or topic
1. Copy `topics/_templates/preview-page-template.html` to `topics/<language>/<topic>.html`.
2. Keep all preview demos and images inside `topics/<language>/`.
3. Set `data-lang="<language>"` on `<body>` (add a custom color preset in `css/preview/lang-themes.css` if needed).
4. Add an entry to `TOPICS_CONFIG` in `js/core/app.js`.

### Remove a language safely
1. Delete `topics/<language>/`.
2. Remove its entry from `TOPICS_CONFIG` in `js/core/app.js`.

No core CSS or JS files need to be edited.

---

## Deployment

Fully static — no build tools required:
- **Vercel / Netlify:** Leave build command empty, output directory `.` (root).
- **GitHub Pages:** Settings → Pages → `main` branch → `/ (root)`.

---

## Author

**Brijesh Singh**
- GitHub: [@brijeshsingh16](https://github.com/brijeshsingh16)
- LinkedIn: [bsingh16](https://www.linkedin.com/in/bsingh16)
