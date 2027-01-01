/**
 * ScriptFolio — Built-in Reusable Code Viewer
 * Instant, self-hosted, mobile-safe source code viewer with:
 *   - Auto-fetch from local demo files:  data-code-src="solutions/example.html"
 *   - Auto-read from sibling iframe:     data-code-src="srcdoc"
 *   - Inline code blocks:                <div class="code-viewer"><pre><code>...</code></pre></div>
 *   - Built-in lightweight syntax highlighting (HTML, CSS, JS, AngularJS)
 *   - Line numbers, Copy Code, Word Wrap toggle, Expand/Collapse Full Height
 */

window.addEventListener('DOMContentLoaded', () => {
  initCodeViewers();
});

function initCodeViewers() {
  document.querySelectorAll('.code-viewer').forEach(viewer => {
    const src = (viewer.dataset.codeSrc || '').trim();
    const lang = (viewer.dataset.codeLang || inferCodeLang(src, viewer)).toLowerCase();

    // 1. Embedded <textarea class="sf-source"> — works instantly on file://, localhost, and Vercel!
    const embedded = viewer.querySelector('textarea.sf-source');
    if (embedded) {
      const label = src || viewer.dataset.codeTitle || 'source.html';
      renderCodeViewer(viewer, embedded.value || '', lang, label);
      return;
    }

    // 2. Sibling iframe srcdoc
    if (src === 'srcdoc') {
      const card = viewer.closest('.demo-card');
      const frame = card && card.querySelector('iframe.preview-frame');
      const code = frame ? (frame.getAttribute('srcdoc') || '') : '';
      renderCodeViewer(viewer, code, lang, 'inline-demo.html');
      return;
    }

    // 3. Inline <pre><code>...</code></pre>
    const existingCode = viewer.querySelector('pre code');
    if (existingCode) {
      renderCodeViewer(viewer, existingCode.textContent || '', lang, viewer.dataset.codeTitle || 'snippet');
      return;
    }

    // 4. Fallback fetch (for future HTTP/HTTPS-only pages)
    if (src) {
      renderLoadingState(viewer, src);
      fetch(src)
        .then(res => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.text();
        })
        .then(code => renderCodeViewer(viewer, code, lang, src))
        .catch(() => renderFallbackState(viewer, src));
    }
  });
}

function inferCodeLang(src, viewer) {
  const card = viewer.closest('[data-lang]');
  if (card && card.dataset.lang) return card.dataset.lang;
  if (src.endsWith('.css')) return 'css';
  if (src.endsWith('.js')) return 'js';
  if (src.endsWith('.py')) return 'python';
  return 'html';
}

function renderLoadingState(viewer, src) {
  viewer.innerHTML = `
    <div class="cv-bar">
      <div class="cv-bar-left">
        <span class="cv-file"><i class="fa-regular fa-file-code"></i> ${escapeCvHtml(src)}</span>
      </div>
    </div>
    <div class="cv-loading">Loading source code...</div>
  `;
}

function renderFallbackState(viewer, src) {
  viewer.innerHTML = `
    <div class="cv-bar">
      <div class="cv-bar-left">
        <span class="cv-file"><i class="fa-regular fa-file-code"></i> ${escapeCvHtml(src)}</span>
      </div>
    </div>
    <div class="cv-fallback">
      <p>Source code loads automatically over HTTP/HTTPS (Live Server, GitHub Pages, or Vercel).</p>
      <a href="${escapeCvHtml(src)}" target="_blank" rel="noopener noreferrer" class="cv-btn cv-btn--link">
        <i class="fa-solid fa-arrow-up-right-from-square"></i>
        <span>Open File</span>
      </a>
    </div>
  `;
}

function stripViewerBoilerplate(code) {
  return code
    .split('\n')
    .filter(line => {
      const t = line.trim();
      if (/^<meta\s+charset=["']UTF-8["']\s*\/?>$/i.test(t)) return false;
      if (/^<meta\s+name=["']viewport["']\s+content=["']width=device-width,\s*initial-scale=1\.0["']\s*\/?>$/i.test(t)) return false;
      if (/^<link\s+rel=["']icon["'][^>]*images\/icon\/logo\.png[^>]*>$/i.test(t)) return false;
      return true;
    })
    .join('\n');
}

function renderCodeViewer(viewer, rawCode, lang, label) {
  const normalized = rawCode.replace(/\r\n/g, '\n');
  const clean = stripViewerBoilerplate(normalized).replace(/\n+$/, '');
  const lines = clean.split('\n');
  const lineCount = lines.length;
  const displayLang = formatLangBadge(lang);

  // Build highlighted HTML (safe escaping first, then lightweight token pass)
  const highlighted = highlightSource(clean, lang);
  const numbersHtml = lines.map((_, i) => `<span>${i + 1}</span>`).join('');

  viewer._rawCode = clean;

  viewer.innerHTML = `
    <div class="cv-bar">
      <div class="cv-bar-left">
        <span class="cv-lang">${escapeCvHtml(displayLang)}</span>
        <span class="cv-file" title="${escapeCvHtml(label)}">${escapeCvHtml(label)}</span>
        <span class="cv-meta">${lineCount} ${lineCount === 1 ? 'line' : 'lines'}</span>
      </div>
      <div class="cv-bar-right">
        <button type="button" class="cv-btn" onclick="toggleCodeWrap(this)" title="Toggle line wrapping" aria-pressed="false">
          <i class="fa-solid fa-text-width"></i>
          <span>Wrap</span>
        </button>
        <button type="button" class="cv-btn" onclick="toggleCodeExpand(this)" title="Expand full code height" aria-pressed="false">
          <i class="fa-solid fa-up-right-and-down-left-from-center"></i>
          <span>Expand</span>
        </button>
        <button type="button" class="cv-btn cv-btn--copy" onclick="copyViewerCode(this)" title="Copy source code">
          <i class="fa-regular fa-copy"></i>
          <span>Copy</span>
        </button>
      </div>
    </div>
    <div class="cv-body">
      <div class="cv-lines" aria-hidden="true">${numbersHtml}</div>
      <pre class="cv-pre"><code>${highlighted}</code></pre>
    </div>
  `;
}

function formatLangBadge(lang) {
  const map = {
    html: 'HTML',
    css: 'CSS',
    js: 'JS',
    javascript: 'JS',
    angularjs: 'AngularJS',
    angular: 'AngularJS',
    python: 'Python',
    ts: 'TS',
    typescript: 'TS',
    react: 'React',
    vue: 'Vue'
  };
  return map[lang] || (lang ? lang.toUpperCase() : 'CODE');
}

/** Toggle soft line wrapping inside the code viewer (handy on phones). */
function toggleCodeWrap(btn) {
  const viewer = btn.closest('.code-viewer');
  if (!viewer) return;
  const wrapped = viewer.classList.toggle('is-wrapped');
  btn.classList.toggle('active', wrapped);
  btn.setAttribute('aria-pressed', wrapped ? 'true' : 'false');
}

/** Expand or collapse the scrollable code viewer height to show the whole file. */
function toggleCodeExpand(btn) {
  const viewer = btn.closest('.code-viewer');
  if (!viewer) return;
  const expanded = viewer.classList.toggle('is-expanded');
  btn.classList.toggle('active', expanded);
  btn.setAttribute('aria-pressed', expanded ? 'true' : 'false');
  const label = btn.querySelector('span');
  if (label) label.innerText = expanded ? 'Shrink' : 'Expand';
}

/** Copy the full raw source code with fallback for restricted iframes. */
function copyViewerCode(btn) {
  const viewer = btn.closest('.code-viewer');
  const code = viewer && typeof viewer._rawCode === 'string'
    ? viewer._rawCode
    : (viewer && viewer.querySelector('code') ? viewer.querySelector('code').textContent : '');

  if (!code) return;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(code)
      .then(() => showCodeCopied(btn))
      .catch(() => fallbackCopyViewerCode(code, btn));
  } else {
    fallbackCopyViewerCode(code, btn);
  }
}

function fallbackCopyViewerCode(text, btn) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showCodeCopied(btn);
  } catch (err) {
    console.error('Could not copy code:', err);
  }
  document.body.removeChild(ta);
}

function showCodeCopied(btn) {
  const original = btn.innerHTML;
  btn.classList.add('copied');
  btn.innerHTML = '<i class="fa-solid fa-check"></i><span>Copied!</span>';

  const toast = document.getElementById('toastNotice');
  if (toast) {
    const tSpan = toast.querySelector('span');
    const prev = tSpan ? tSpan.innerText : '';
    if (tSpan) tSpan.innerText = 'Source code copied!';
    toast.classList.add('show');
    setTimeout(() => {
      toast.classList.remove('show');
      if (tSpan && prev) tSpan.innerText = prev;
    }, 2200);
  }

  setTimeout(() => {
    btn.classList.remove('copied');
    btn.innerHTML = original;
  }, 1800);
}

/**
 * Lightweight, zero-dependency syntax highlighter using single-pass regexes
 * on already HTML-escaped text so tokens never corrupt each other.
 */
function highlightSource(raw, lang) {
  const escaped = escapeCvHtml(raw);

  if (lang === 'css') {
    return highlightCss(escaped);
  }
  if (lang === 'js' || lang === 'javascript') {
    return highlightJs(escaped);
  }
  // HTML / AngularJS / mixed documents
  return highlightHtml(escaped);
}

function highlightHtml(escaped) {
  // Single pass matching HTML comments, tags, <style>...</style>, and <script>...</script>
  return escaped.replace(
    /(&lt;!--[\s\S]*?--&gt;)|(&lt;style\b[^&]*&gt;)([\s\S]*?)(&lt;\/style&gt;)|(&lt;script\b[^&]*&gt;)([\s\S]*?)(&lt;\/script&gt;)|(&lt;\/?[a-zA-Z0-9-]+)([\s\S]*?)(\/?&gt;)/gi,
    (match, comment, styleOpen, styleBody, styleClose, scriptOpen, scriptBody, scriptClose, tagStart, tagAttrs, tagEnd) => {
      if (comment) return `<span class="tok-com">${comment}</span>`;
      if (styleOpen) {
        return `<span class="tok-tag">${styleOpen}</span>${highlightCss(styleBody)}<span class="tok-tag">${styleClose}</span>`;
      }
      if (scriptOpen) {
        return `<span class="tok-tag">${scriptOpen}</span>${highlightJs(scriptBody)}<span class="tok-tag">${scriptClose}</span>`;
      }
      const attrs = (tagAttrs || '').replace(
        /(\s+[a-zA-Z0-9_:@-]+)(=)(&quot;[\s\S]*?&quot;|&#039;[\s\S]*?&#039;|[^\s&]+)/g,
        '<span class="tok-attr">$1</span><span class="tok-punct">$2</span><span class="tok-str">$3</span>'
      );
      return `<span class="tok-tag">${tagStart}</span>${attrs}<span class="tok-tag">${tagEnd}</span>`;
    }
  );
}

function highlightCss(escaped) {
  return escaped.replace(
    /(\/\*[\s\S]*?\*\/)|(@[a-zA-Z-]+)|([a-zA-Z-]+)(\s*:)|(&quot;[\s\S]*?&quot;|&#039;[\s\S]*?&#039;)|(#[0-9a-fA-F]{3,8}\b)|(\b\d+(?:\.\d+)?(?:px|rem|em|vh|dvh|vw|%|s|ms|deg)?\b)/g,
    (m, com, at, prop, colon, str, hex, num) => {
      if (com) return `<span class="tok-com">${com}</span>`;
      if (at) return `<span class="tok-kw">${at}</span>`;
      if (prop) return `<span class="tok-attr">${prop}</span>${colon}`;
      if (str) return `<span class="tok-str">${str}</span>`;
      if (hex) return `<span class="tok-num">${hex}</span>`;
      if (num) return `<span class="tok-num">${num}</span>`;
      return m;
    }
  );
}

function highlightJs(escaped) {
  return escaped.replace(
    /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(&quot;(?:\\.|[^&]|&(?!quot;))*?&quot;|&#039;(?:\\.|[^&]|&(?!#039;))*?&#039;|`[\s\S]*?`)|\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|try|catch|finally|throw|true|false|null|undefined|this|class|extends|async|await|of|in)\b|(\b\d+(?:\.\d+)?\b)/g,
    (m, com, str, kw, num) => {
      if (com) return `<span class="tok-com">${com}</span>`;
      if (str) return `<span class="tok-str">${str}</span>`;
      if (kw) return `<span class="tok-kw">${kw}</span>`;
      if (num) return `<span class="tok-num">${num}</span>`;
      return m;
    }
  );
}

function escapeCvHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
