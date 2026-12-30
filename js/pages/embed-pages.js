/**
 * ScriptFolio — Interactive Preview & Embed Page Controller
 * Handles: demo counter, preview viewport/height/reload/fullscreen,
 * embed collapse/expand, optional card tabs, and copy-prompt button.
 * Pair with: js/pages/codepen-embed.js
 */

window.addEventListener('DOMContentLoaded', () => {
  updateTotalDemosCount();
});

/** Counts all .demo-card elements and updates #totalDemosCount. */
function updateTotalDemosCount() {
  const countBadge = document.getElementById('totalDemosCount');
  if (!countBadge) return;
  const total = document.querySelectorAll('.demo-card').length;
  countBadge.innerText = `${total} ${total === 1 ? 'Demo' : 'Demos'}`;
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

/** Cycles preview height: compact (420px) -> normal (620px) -> tall (780px). */
function cyclePreviewHeight(btn) {
  const section = btn.closest('.preview-section');
  if (!section) return;
  const wrap = section.querySelector('.preview-frame-wrap');
  if (!wrap) return;

  const sizes = ['compact', 'normal', 'tall'];
  const labels = { compact: 'S', normal: 'M', tall: 'L' };
  const current = wrap.dataset.size || 'normal';
  const next = sizes[(sizes.indexOf(current) + 1) % sizes.length];

  wrap.dataset.size = next;
  wrap.style.height = '';
  sizes.forEach(s => wrap.classList.remove(`preview-frame-wrap--${s}`));
  wrap.classList.add(`preview-frame-wrap--${next}`);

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
