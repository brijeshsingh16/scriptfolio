/**
 * ScriptFolio — Interactive Preview & Embed Page Controller
 * Handles: demo counter, preview viewport/height/reload/fullscreen,
 * embed collapse/expand, optional card tabs, and copy-prompt button.
 * Pair with: js/preview/code-viewer.js
 */

window.addEventListener('DOMContentLoaded', () => {
  updateTotalDemosCount();
  initAutoResizePreviews();
});

// Cross-origin & file:// safe height sync via postMessage from preview iframes
window.addEventListener('message', (event) => {
  const data = event && event.data;
  if (!data || data.type !== 'sf-preview-height') return;
  const h = Number(data.height);
  if (!Number.isFinite(h) || h <= 0) return;

  const frames = document.querySelectorAll('iframe.preview-frame');
  for (const frame of frames) {
    if (frame.contentWindow === event.source) {
      const wrap = frame.closest('.preview-frame-wrap');
      if (wrap && wrap.classList.contains('is-auto')) {
        const next = Math.max(Math.ceil(h), 120);
        const cur = parseFloat(wrap.style.height) || 0;
        if (Math.abs(next - cur) > 2) {
          wrap.style.height = next + 'px';
        }
      }
      break;
    }
  }
});

/** Auto-sizes preview iframes so the entire output displays clearly with NO vertical scrollbar. */
function initAutoResizePreviews() {
  document.querySelectorAll('iframe.preview-frame').forEach(frame => {
    const wrap = frame.closest('.preview-frame-wrap');
    if (!wrap) return;

    const measure = () => autoResizePreview(frame);
    frame.addEventListener('load', () => {
      measure();
      setTimeout(measure, 150);
      setTimeout(measure, 500);
      setTimeout(measure, 1200);
      watchPreviewMutations(frame);
    });

    try {
      if (frame.contentDocument && frame.contentDocument.readyState === 'complete') {
        measure();
        watchPreviewMutations(frame);
      }
    } catch (_) {}
  });
}

function autoResizePreview(frame) {
  const wrap = frame && frame.closest('.preview-frame-wrap');
  if (!wrap || !wrap.classList.contains('is-auto')) return;
  try {
    const doc = frame.contentDocument || (frame.contentWindow && frame.contentWindow.document);
    if (!doc || !doc.body) return;
    if (doc.querySelector('frameset')) {
      wrap.style.height = '520px';
      return;
    }
    const b = doc.body, d = doc.documentElement;
    const prevBM = b.style.minHeight, prevBH = b.style.height, prevDM = d.style.minHeight;
    b.style.setProperty('min-height', '0', 'important');
    b.style.setProperty('height', 'auto', 'important');
    d.style.setProperty('min-height', '0', 'important');
    const cs = doc.defaultView ? doc.defaultView.getComputedStyle(b) : null;
    const margins = cs ? (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0) : 0;
    const rawH = Math.ceil(Math.max(b.getBoundingClientRect().height, b.scrollHeight) + margins);
    b.style.minHeight = prevBM;
    b.style.height = prevBH;
    d.style.minHeight = prevDM;

    const next = Math.max(rawH, 120);
    const cur = parseFloat(wrap.style.height) || 0;
    if (Math.abs(next - cur) > 2) {
      wrap.style.height = next + 'px';
    }
  } catch (_) {
    if (frame.contentWindow) {
      try { frame.contentWindow.postMessage({ type: 'sf-request-height' }, '*'); } catch (__) {}
    }
  }
}

function watchPreviewMutations(frame) {
  if (frame._sfObserved) return;
  frame._sfObserved = true;
  try {
    const doc = frame.contentDocument;
    if (!doc || !doc.body) return;
    const run = () => autoResizePreview(frame);
    if ('MutationObserver' in window) {
      new MutationObserver(run).observe(doc.body, { childList: true, subtree: true, characterData: true });
    }
  } catch (_) {}
}

/** Counts all .demo-card elements and updates #totalDemosCount. */
function updateTotalDemosCount() {
  const countBadge = document.getElementById('totalDemosCount');
  if (!countBadge) return;
  const total = document.querySelectorAll('.demo-card').length;
  countBadge.innerText = `${total} ${total === 1 ? 'Solution' : 'Solutions'}`;
}

/** Switches preview viewport width: 'desktop', 'tablet', or 'mobile'. */
function setPreviewViewport(btn, viewport) {
  const section = btn.closest('.preview-section');
  if (!section) return;
  const stage = section.querySelector('.preview-stage');
  if (!stage) return;

  stage.dataset.viewport = viewport;

  const group = btn.closest('.ctrl-group');
  if (group) {
    group.querySelectorAll('.ctrl-btn').forEach(b => b.classList.toggle('active', b === btn));
  }
}

/** Cycles preview height: auto (full output) -> compact (320px) -> normal (450px) -> tall (580px). */
function cyclePreviewHeight(btn) {
  const section = btn.closest('.preview-section');
  if (!section) return;
  const wrap = section.querySelector('.preview-frame-wrap');
  const frame = section.querySelector('iframe.preview-frame');
  if (!wrap) return;

  const sizes = ['auto', 'compact', 'normal', 'tall'];
  const labels = { auto: 'Auto', compact: 'S', normal: 'M', tall: 'L' };
  const current = wrap.dataset.size || (wrap.classList.contains('is-auto') ? 'auto' : 'normal');
  const next = sizes[(sizes.indexOf(current) + 1) % sizes.length];

  wrap.dataset.size = next;
  wrap.classList.remove('is-auto', 'preview-frame-wrap--compact', 'preview-frame-wrap--normal', 'preview-frame-wrap--tall');
  if (next === 'auto') {
    wrap.classList.add('is-auto');
    if (frame) {
      frame.setAttribute('scrolling', 'auto');
      autoResizePreview(frame);
    }
  } else {
    wrap.style.height = '';
    wrap.classList.add(`preview-frame-wrap--${next}`);
    if (frame) frame.setAttribute('scrolling', 'yes');
  }

  const labelEl = btn.querySelector('span');
  if (labelEl) labelEl.innerText = labels[next];
  btn.title = `Preview height: ${next} (click to cycle)`;
}

/** Reloads a preview iframe so interactive JS / AngularJS state resets cleanly. */
function reloadPreview(btn) {
  const section = btn.closest('.preview-section');
  if (!section) return;
  const frame = section.querySelector('iframe.preview-frame');
  if (!frame) return;

  const icon = btn.querySelector('i');
  if (icon) {
    icon.classList.add('fa-spin');
    setTimeout(() => icon.classList.remove('fa-spin'), 450);
  }

  const srcAttr = frame.getAttribute('src');
  const srcdocAttr = frame.getAttribute('srcdoc');

  if (srcAttr && srcAttr !== 'about:blank') {
    frame.setAttribute('src', 'about:blank');
    requestAnimationFrame(() => frame.setAttribute('src', srcAttr));
  } else if (srcdocAttr !== null) {
    frame.setAttribute('srcdoc', '');
    requestAnimationFrame(() => frame.setAttribute('srcdoc', srcdocAttr));
  }
}

/** Opens the live preview inside a fullscreen modal. */
function openPreviewModal(btn) {
  const card = btn.closest('.demo-card');
  const frame = card && card.querySelector('iframe.preview-frame');
  const modal = document.getElementById('previewModal');
  const modalFrame = document.getElementById('previewModalFrame');
  const modalTitle = document.getElementById('previewModalTitle');

  if (!frame || !modal || !modalFrame) return;

  const titleEl = card.querySelector('.demo-title');
  if (modalTitle) {
    modalTitle.innerText = titleEl ? titleEl.innerText.trim() : 'Live Preview';
  }

  const srcAttr = frame.getAttribute('src');
  const srcdocAttr = frame.getAttribute('srcdoc');

  if (srcAttr && srcAttr !== 'about:blank') {
    modalFrame.removeAttribute('srcdoc');
    modalFrame.setAttribute('src', srcAttr);
  } else if (srcdocAttr !== null) {
    modalFrame.setAttribute('src', 'about:blank');
    modalFrame.setAttribute('srcdoc', srcdocAttr);
  }

  modal.classList.add('active');
}

function closePreviewModal() {
  const modal = document.getElementById('previewModal');
  const modalFrame = document.getElementById('previewModalFrame');
  if (modal) modal.classList.remove('active');
  if (modalFrame) {
    modalFrame.removeAttribute('srcdoc');
    modalFrame.setAttribute('src', 'about:blank');
  }
}

/** Collapses or expands an individual card's code embed panel. */
function toggleEmbed(btn) {
  const section = btn.closest('.embed-section');
  if (!section) return;

  const collapsed = section.classList.toggle('is-collapsed');
  btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  const span = btn.querySelector('span');
  if (span) span.innerText = collapsed ? 'Show Code' : 'Hide Code';
}

/** Optional tab switcher inside a card's embed panel (e.g. Embed | Key Concept). */
function switchEmbedTab(btn, panelId) {
  const section = btn.closest('.embed-section');
  if (!section) return;

  section.querySelectorAll('.embed-tab').forEach(t => {
    const active = t === btn;
    t.classList.toggle('active', active);
    t.setAttribute('aria-selected', active ? 'true' : 'false');
  });

  section.querySelectorAll('.embed-tab-panel').forEach(panel => {
    panel.classList.toggle('active', panel.id === panelId);
  });
}

/** Copies prompt text to clipboard with fallback for iframes. */
function copyPrompt(elementId, btnElement) {
  const textEl = document.getElementById(elementId);
  if (!textEl) return;
  const textToCopy = textEl.innerText;

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(textToCopy)
      .then(() => showCopyFeedback(btnElement))
      .catch(() => fallbackCopyText(textToCopy, btnElement));
  } else {
    fallbackCopyText(textToCopy, btnElement);
  }
}

function fallbackCopyText(text, btnElement) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand('copy');
    showCopyFeedback(btnElement);
  } catch (err) {
    console.error('Could not copy text:', err);
  }
  document.body.removeChild(textarea);
}

function showCopyFeedback(btnElement) {
  const originalHTML = btnElement.innerHTML;
  btnElement.classList.add('copied');
  btnElement.innerHTML = '<i class="fa-solid fa-check"></i> <span>Copied!</span>';

  const toast = document.getElementById('toastNotice');
  if (toast) {
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
  }

  setTimeout(() => {
    btnElement.classList.remove('copied');
    btnElement.innerHTML = originalHTML;
  }, 2000);
}

// Close fullscreen preview modal on Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closePreviewModal();
});
