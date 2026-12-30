/**
 * ScriptFolio — CodePen Auto-Embed & Lazy Iframe Loader
 * Dedicated script for embedding CodePen pens and lazy-loading heavy iframes.
 *
 * Shorthand usage on any .embed-container:
 *   <div
 *     class="embed-container"
 *     data-codepen-user="YOUR_USERNAME"
 *     data-codepen-id="YOUR_PEN_ID"
 *     data-codepen-tab="js"
 *     data-codepen-height="520"
 *     data-codepen-theme="dark"
 *   ></div>
 *
 * Raw pasted <iframe> or <p class="codepen"> embeds are left untouched.
 */

window.addEventListener('DOMContentLoaded', () => {
  hydrateCodePenEmbeds();
  hydrateLazyEmbeds();
});

function hydrateCodePenEmbeds() {
  document.querySelectorAll('.embed-container[data-codepen-user][data-codepen-id]').forEach(container => {
    const user = (container.dataset.codepenUser || '').trim();
    const penId = (container.dataset.codepenId || '').trim();
    if (!user || !penId) return; // Keep placeholder visible until configured

    const tab = encodeURIComponent(container.dataset.codepenTab || 'js');
    const height = container.dataset.codepenHeight || '520';
    const theme = container.dataset.codepenTheme || 'dark';
    const card = container.closest('.demo-card');
    const titleEl = card && card.querySelector('.demo-title');
    const title = titleEl ? titleEl.innerText.trim() : 'CodePen Embed';

    const embedUrl = `https://codepen.io/${encodeURIComponent(user)}/embed/${encodeURIComponent(penId)}?default-tab=${tab}&theme-id=${encodeURIComponent(theme)}`;
    const penUrl = `https://codepen.io/${encodeURIComponent(user)}/pen/${encodeURIComponent(penId)}`;

    container.innerHTML = '';
    const iframe = document.createElement('iframe');
    iframe.setAttribute('height', height);
    iframe.setAttribute('title', title);
    iframe.setAttribute('loading', 'lazy');
    iframe.setAttribute('allowfullscreen', 'true');
    iframe.setAttribute('allowtransparency', 'true');
    iframe.setAttribute('src', embedUrl);
    container.appendChild(iframe);

    // Sync "Open Pen" and "CodePen ↗" links inside the same card
    if (card) {
      card.querySelectorAll('a.embed-link, a.demo-action-btn[href*="codepen.io"]').forEach(link => {
        link.href = penUrl;
      });
    }
  });
}

/** Lazy-loads any iframe using data-src when it scrolls near the viewport. */
function hydrateLazyEmbeds() {
  const lazyFrames = document.querySelectorAll('iframe[data-src]');
  if (!lazyFrames.length) return;

  if (!('IntersectionObserver' in window)) {
    lazyFrames.forEach(frame => {
      frame.src = frame.dataset.src;
      frame.removeAttribute('data-src');
    });
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const frame = entry.target;
        frame.src = frame.dataset.src;
        frame.removeAttribute('data-src');
        obs.unobserve(frame);
      }
    });
  }, { rootMargin: '250px 0px' });

  lazyFrames.forEach(frame => observer.observe(frame));
}
