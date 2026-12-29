# Reusable Preview + CodePen Embed Layout

Each concern lives in its own focused file so Python Q&A pages and interactive Preview + Embed pages stay completely separate:

| Purpose | File | Used by |
|---|---|---|
| Python Q&A screenshot layout | `css/pages/pages.css` | `topics/python/*.html` (original, untouched) |
| Python Q&A screenshot script | `js/pages/pages.js` | `topics/python/*.html` (original, untouched) |
| Language accent color presets | `css/pages/lang-themes.css` | JS, AngularJS & future language pages |
| Preview + Embed card layout | `css/pages/embed-pages.css` | JS, AngularJS & future language pages |
| Preview controls, tabs, modal, copy | `js/pages/embed-pages.js` | JS, AngularJS & future language pages |
| CodePen auto-embed & lazy loader | `js/pages/codepen-embed.js` | JS, AngularJS & future language pages |

---

## 1. Create a New Language or Topic Page

1. Copy `demo-page-template.html` into your language folder, e.g.:
   - `topics/javascript/arrays.html`
   - `topics/angularjs/directives.html`
   - `topics/react/hooks.html`
2. Change `data-lang="..."` on `<body>` (and update `<title>`, icon, and heading).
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

The sidebar, breadcrumb, language count, and topic count all update automatically.

---

## 2. Embedding Your CodePen Pen

### Option A — Shorthand attributes (Easiest)
Fill in `data-codepen-user` and `data-codepen-id` on `.embed-container` — `js/pages/codepen-embed.js` automatically builds the responsive `<iframe>` and updates the **Open Pen** / **CodePen ↗** links:

```html
<div
  class="embed-container"
  data-codepen-user="YOUR_USERNAME"
  data-codepen-id="YOUR_PEN_ID"
  data-codepen-tab="js"
  data-codepen-height="720"
  data-codepen-theme="dark"
></div>
```

### Option B — Raw CodePen `<iframe>` embed
```html
<div class="embed-container">
  <iframe
    height="720"
    title="My Pen"
    src="https://codepen.io/USERNAME/embed/PEN_ID?default-tab=js&theme-id=dark"
    loading="lazy"
    allowfullscreen="true"
  ></iframe>
</div>
```

### Option C — Standard CodePen `ei.js` snippet
```html
<div class="embed-container">
  <p class="codepen" data-height="720" data-default-tab="js" data-slug-hash="PEN_ID" data-user="USERNAME">
    <span>See the Pen on <a href="https://codepen.io/USERNAME/pen/PEN_ID">CodePen</a>.</span>
  </p>
</div>
```
Then add once before `</body>`:
```html
<script async src="https://cpwebassets.codepen.io/assets/embed/ei.js"></script>
```

---

## 3. Live Preview on Top

Inside `.preview-stage`, either:
- Point to a standalone HTML file (`src="demos/my-demo.html"` — recommended for larger demos), or
- Use inline `srcdoc="..."` for small self-contained snippets.

Running each preview in an isolated `<iframe>` ensures multiple **AngularJS** `ng-app` demos on the same page never conflict, and JS/CSS stays isolated.

---

## 4. Built-In `data-lang` Theme Presets

Defined in `css/pages/lang-themes.css`:

`python` · `javascript` (`js`) · `angularjs` (`angular`) · `html` · `css` · `typescript` (`ts`) · `react` · `vue` · `node` (`nodejs`) · `sql` (`database`) · `java` · `c` · `cpp` · `php`

To add another language color, append one block to `css/pages/lang-themes.css`:
```css
[data-lang="rust"] {
  --lang-accent: #8f4f32;
  --lang-accent-dark: #6d3b24;
  --lang-accent-bg: #f1e3dc;
  --lang-accent-border: #d8b9a9;
}
```
