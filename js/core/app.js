/**
 * ScriptFolio — Single-shell controller
 * One navbar. Two views:
 *   #practice -> sidebar (left) + iframe page (right)
 *   anything else (#top, #features, ...) -> landing page sections
 */

const TOPICS_CONFIG = [
  {
    id: 'python',
    title: 'Python',
    icon: 'fa-brands fa-python',
    subtopics: [
      { name: 'Operators', file: 'topics/python/operator.html' },
      { name: 'ASCII', file: 'topics/python/ascii.html' },
      { name: 'Strings', file: 'topics/python/string.html' },
      { name: 'If Statement', file: 'topics/python/if.html' },
      { name: 'If-Else', file: 'topics/python/if-else.html' },
      { name: 'If-Elif-Else', file: 'topics/python/if-elif-else.html' },
      { name: 'Nested If-Else', file: 'topics/python/nested-if-else.html' },
      { name: 'For Loop', file: 'topics/python/for-loop.html' },
      { name: 'While Loop', file: 'topics/python/while-loop.html' },
      { name: 'Nested For Loop', file: 'topics/python/nested-for-loop.html' },
      { name: 'Continue Statement', file: 'topics/python/continue-statement.html' },
      { name: 'Pass Statement', file: 'topics/python/pass-statement.html' },
      { name: 'Lists', file: 'topics/python/list.html' },
      { name: 'Tuples', file: 'topics/python/tuple.html' },
      { name: 'Sets', file: 'topics/python/set.html' },
      { name: 'Dictionaries', file: 'topics/python/dictionary.html' },
      { name: 'Functions', file: 'topics/python/function.html' }
    ]
  },
  {
	  id: 'html',
	  title: 'HTML',
	  icon: 'fa-brands fa-html5',
	  subtopics: [
		{ name: 'Text Formatting', file: 'topics/html/text-formatting.html' },
		{ name: 'Images', file: 'topics/html/images.html' },
		{ name: 'Links', file: 'topics/html/links.html' },
		{ name: 'Lists', file: 'topics/html/lists.html' },
		{ name: 'Tables', file: 'topics/html/tables.html' },
		{ name: 'Forms', file: 'topics/html/forms.html' },
		{ name: 'Frameset', file: 'topics/html/frameset.html' },
		{ name: 'Iframes', file: 'topics/html/iframes.html' },
		{ name: 'Final Project', file: 'topics/html/final-project.html' }
	  ]
	},
	{
	  id: 'css',
	  title: 'CSS',
	  icon: 'fa-brands fa-css3-alt',
	  subtopics: [
		{ name: 'Bootstrap Assignment 1', file: 'topics/css/bootstrap-1.html' },
		{ name: 'Bootstrap Assignment 2', file: 'topics/css/bootstrap-2.html' },
		{ name: 'w3-css Assignment 1', file: 'topics/css/w3css-1.html' },
		{ name: 'w3-css Assignment 2', file: 'topics/css/w3css-2.html' },
    { name: 'w3-css Assignment 3', file: 'topics/css/w3css-3.html' },
    { name: 'Styled Forms', file: 'topics/css/forms.html' },
    { name: 'Keyframes', file: 'topics/css/keyframes.html' }
	  ]
	},
  {
    id: 'javascript',
    title: 'JavaScript',
    icon: 'fa-brands fa-js',
    subtopics: [
      { name: 'DOM Basics', file: 'topics/javascript/dom-basics.html' },
      { name: 'Events', file: 'topics/javascript/events.html' },
      { name: 'Methods', file: 'topics/javascript/methods.html' },
      { name: 'Loops & Dynamic HTML', file: 'topics/javascript/loops.html' },
      { name: 'Calculators', file: 'topics/javascript/calculators.html' },
      { name: 'Form Validation', file: 'topics/javascript/validation.html' }
    ]
  },
  {
    id: 'angularjs',
    title: 'AngularJS',
    icon: 'fa-brands fa-angular',
    subtopics: [
      { name: 'Basics & Expressions', file: 'topics/angular-js/basics.html' },
      { name: 'Arithmetic & Marksheet', file: 'topics/angular-js/arithmetic.html' },
      { name: 'Colors & Styling', file: 'topics/angular-js/colors-styling.html' },
      { name: 'Controllers & Logic', file: 'topics/angular-js/controllers.html' }
    ]
  }
  /*
   * To add another language in the future:
   * 1. Copy topics/_templates/preview-page-template.html to topics/<lang>/<topic>.html
   * 2. Add an entry here (sidebar, language count & topic count update automatically):
   * {
   *   id: 'react',
   *   title: 'React',
   *   icon: 'fa-brands fa-react',
   *   subtopics: [
   *     { name: 'Hooks', file: 'topics/react/hooks.html' }
   *   ]
   * }
   */
];

const NOTES_URL = 'https://notes-computer.vercel.app/';

let workspaceReady = false;   // iframe is loaded lazily the first time Practice opens

/* ------------------------------------------------------------------ */
/* Startup                                                             */
/* ------------------------------------------------------------------ */
const LAST_PAGE_KEY = 'sf_last_page';
const SIDEBAR_SCROLL_KEY = 'sf_sidebar_scroll';

// Disable browser scroll restoration while in #practice so refreshing stays aligned
if (location.hash === '#practice' && 'scrollRestoration' in history) {
  try { history.scrollRestoration = 'manual'; } catch (_) {}
}

window.addEventListener('DOMContentLoaded', () => {
  syncViewportAndNavbar();

  // Keep --nav-h accurate if fonts load late or navbar wraps on resize
  const nav = document.querySelector('.landing-nav');
  if (nav && 'ResizeObserver' in window) {
    new ResizeObserver(measureNavbar).observe(nav);
  }

  // Persist left sidebar scroll position so refresh keeps you on the same spot
  const sidebarContent = document.getElementById('sidebarContent');
  if (sidebarContent) {
    let scrollTimer = null;
    sidebarContent.addEventListener('scroll', () => {
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(saveSidebarScroll, 100);
    }, { passive: true });
  }

  // Dynamic counts
  const totalBadge = document.getElementById('totalLanguagesBadge');
  if (totalBadge) totalBadge.innerText = `${TOPICS_CONFIG.length} ${TOPICS_CONFIG.length === 1 ? 'Language' : 'Languages'}`;

  const statTopics = document.getElementById('statTopics');
  if (statTopics) {
    statTopics.innerText = TOPICS_CONFIG.reduce((sum, t) => sum + t.subtopics.length, 0);
  }

  renderSidebar();

  // Old deep links (?page=..., ?topic=...&subtopic=..., ?portal=notes) still work
  // and open the Practice view automatically.
  const p = new URLSearchParams(window.location.search);
  const hasDeepLink = p.get('page') || p.get('file') || (p.get('topic') && p.get('subtopic')) || p.get('portal');
  if (hasDeepLink && !location.hash) {
    history.replaceState(null, '', location.pathname + location.search + '#practice');
  }

  route();
});

window.addEventListener('hashchange', route);
window.addEventListener('resize', syncViewportAndNavbar);
window.addEventListener('orientationchange', () => setTimeout(syncViewportAndNavbar, 120));
window.addEventListener('load', syncViewportAndNavbar);
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', syncViewportAndNavbar);
}

/** Keeps --nav-h and --app-h matched to the real visible mobile viewport. */
function measureNavbar() {
  const nav = document.querySelector('.landing-nav');
  if (nav) {
    const h = Math.round(nav.getBoundingClientRect().height);
    if (h > 0) document.documentElement.style.setProperty('--nav-h', h + 'px');
  }
}

function syncViewportAndNavbar() {
  const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  if (vh > 0) {
    document.documentElement.style.setProperty('--app-h', Math.round(vh) + 'px');
  }
  measureNavbar();
}

/* ------------------------------------------------------------------ */
/* View routing                                                        */
/* ------------------------------------------------------------------ */
function route() {
  const hash = location.hash || '#top';

  if (hash === '#practice') {
    showView('practice');
    return;
  }

  showView('home');
  const id = hash.slice(1);
  requestAnimationFrame(() => {
    if (id === 'top') {
      window.scrollTo({ top: 0 });
    } else {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView();
    }
  });
}

function showView(name) {
  const isPractice = name === 'practice';

  // Ensure scrolled Home position never shifts Practice view or hides the navbar/sidebar top
  if (isPractice) {
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    } catch (_) {
      window.scrollTo(0, 0);
    }
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    const pv = document.getElementById('practiceView');
    if (pv) pv.scrollTop = 0;
  }

  document.getElementById('homeView').classList.toggle('active', !isPractice);
  document.getElementById('practiceView').classList.toggle('active', isPractice);
  document.documentElement.classList.toggle('practice-mode', isPractice);
  document.body.classList.toggle('practice-mode', isPractice);

  // Highlight "Practice" (or "Home") in the shared navbar
  document.querySelectorAll('.nav-link[data-nav]').forEach(link => {
    const active = link.dataset.nav === 'practice'
      ? isPractice
      : (!isPractice && (location.hash || '#top') === '#top');
    link.classList.toggle('active', active);
  });

  if (isPractice) {
    syncViewportAndNavbar();
    requestAnimationFrame(syncViewportAndNavbar);
    if (!workspaceReady) {
      workspaceReady = true;
      openInitialPage();
    }
  } else {
    toggleSidebar(false);
    syncViewportAndNavbar();
  }
}

/** Decides which page to show first inside the iframe (supports deep links & reload persistence). */
function openInitialPage() {
  const p = new URLSearchParams(window.location.search);
  const paramPage = p.get('page') || p.get('file');
  const paramTopic = p.get('topic');
  const paramSub = p.get('subtopic');

  // 1. Explicit URL parameter (?portal=notes, ?page=..., ?topic=...&subtopic=...)
  if (p.get('portal') === 'notes') {
    loadExternalPortal('Computer Notes', 'notes-computer.vercel.app', NOTES_URL, false);
    return;
  }

  if (paramPage) {
    const match = findSubtopicByFile(paramPage);
    if (match) {
      loadPage(match.topic, match.subtopic, match.file, false);
      return;
    }
  } else if (paramTopic && paramSub) {
    const ft = TOPICS_CONFIG.find(x => x.title.toLowerCase() === paramTopic.toLowerCase());
    const fs = ft && ft.subtopics.find(x => x.name.toLowerCase() === paramSub.toLowerCase());
    if (ft && fs) {
      loadPage(ft.title, fs.name, fs.file, false);
      return;
    }
  }

  // 2. Last visited topic saved in localStorage (survives refresh)
  let saved = null;
  try {
    saved = localStorage.getItem(LAST_PAGE_KEY);
  } catch (_) {}

  if (saved && saved !== 'portal:notes') {
    const match = findSubtopicByFile(saved);
    if (match) {
      loadPage(match.topic, match.subtopic, match.file, false);
      return;
    }
  }

  // 3. Default: Computer Notes portal
  loadExternalPortal('Computer Notes', 'notes-computer.vercel.app', NOTES_URL, false);
}

function findSubtopicByFile(filePath) {
  for (const topic of TOPICS_CONFIG) {
    const sub = topic.subtopics.find(x => x.file.toLowerCase() === filePath.toLowerCase());
    if (sub) return { topic: topic.title, subtopic: sub.name, file: sub.file };
  }
  return null;
}

function persistActiveView(queryString, storageValue) {
  try {
    localStorage.setItem(LAST_PAGE_KEY, storageValue);
  } catch (_) {}
  try {
    const nextUrl = `${location.pathname}?${queryString}#practice`;
    if (location.search + location.hash !== `?${queryString}#practice`) {
      history.replaceState(null, '', nextUrl);
    }
  } catch (_) {}
}

/* ------------------------------------------------------------------ */
/* Practice sidebar                                                    */
/* ------------------------------------------------------------------ */
function renderSidebar() {
  const container = document.getElementById('practiceContainer');
  if (!container) return;
  container.innerHTML = '';

  TOPICS_CONFIG.forEach((topic) => {
    const group = document.createElement('div');
    group.className = 'topic-group';

    const header = document.createElement('div');
    header.className = 'topic-title';
    header.setAttribute('title', 'Click to collapse/expand');
    header.innerHTML = `
      <div class="topic-title-left">
        <i class="${topic.icon} topic-icon"></i>
        <span>${escapeHtml(topic.title)}</span>
      </div>
      <div class="topic-title-right">
        <span class="subtopic-count-tag">${topic.subtopics.length}</span>
        <i class="fa-solid fa-chevron-down topic-toggle-icon"></i>
      </div>
    `;
    header.onclick = () => group.classList.toggle('collapsed');
    group.appendChild(header);

    const list = document.createElement('ul');
    list.className = 'subtopic-nav';

    topic.subtopics.forEach((sub) => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = sub.file;
      link.className = 'subtopic-link';
      link.dataset.file = sub.file;
      link.innerHTML = `<span><i class="fa-solid fa-angle-right" style="margin-right: 6px; font-size: 10px;"></i>${escapeHtml(sub.name)}</span>`;

      link.onclick = (e) => {
        e.preventDefault();
        loadPage(topic.title, sub.name, sub.file);
        toggleSidebar(false);
      };

      li.appendChild(link);
      list.appendChild(li);
    });

    group.appendChild(list);
    container.appendChild(group);
  });
}

/** Loads a local topic page into the right-side iframe. */
function loadPage(topicName, subtopicName, fileName, updateUrl = true) {
  const pinned = document.getElementById('pinnedPortalCard');
  if (pinned) pinned.classList.remove('active');

  setText('activeLanguageText', topicName);
  setText('activeSubtopicText', subtopicName);
  setText('mobileCurrentText', `${topicName} › ${subtopicName}`);

  const openAnchor = document.getElementById('openExternalAnchor');
  if (openAnchor) openAnchor.href = fileName;

  document.querySelectorAll('#practiceView .subtopic-link').forEach(link => {
    if (link.dataset.file === fileName) {
      link.classList.add('active');
      const group = link.closest('.topic-group');
      if (group) group.classList.remove('collapsed');
    } else {
      link.classList.remove('active');
    }
  });

  const frame = document.getElementById('externalPageFrame');
  if (frame) frame.src = fileName;

  if (updateUrl) {
    persistActiveView(`page=${encodeURIComponent(fileName)}`, fileName);
    saveSidebarScroll();
  } else {
    restoreSidebarScroll();
  }
}

/** Saves & restores the left sidebar's scroll position across page refreshes. */
function saveSidebarScroll() {
  const sc = document.getElementById('sidebarContent');
  if (!sc) return;
  try {
    localStorage.setItem(SIDEBAR_SCROLL_KEY, String(Math.round(sc.scrollTop)));
  } catch (_) {}
}

function restoreSidebarScroll() {
  const sc = document.getElementById('sidebarContent');
  if (!sc) return;

  requestAnimationFrame(() => {
    let savedTop = null;
    try {
      const raw = localStorage.getItem(SIDEBAR_SCROLL_KEY);
      if (raw !== null) savedTop = parseInt(raw, 10);
    } catch (_) {}

    if (savedTop !== null && !Number.isNaN(savedTop) && savedTop > 0) {
      sc.scrollTop = savedTop;
      return;
    }

    // Fallback: bring active subtopic into view inside the sidebar container ONLY
    const activeLink = sc.querySelector('.subtopic-link.active');
    if (activeLink) {
      const linkTop = activeLink.offsetTop;
      const target = linkTop - sc.clientHeight / 2 + activeLink.offsetHeight / 2;
      sc.scrollTop = Math.max(0, target);
    }
  });
}

/** Loads the Computer Notes site inside the iframe. */
function loadExternalPortal(title, displayHost, url, updateUrl = true) {
  const pinned = document.getElementById('pinnedPortalCard');
  if (pinned) pinned.classList.add('active');
  document.querySelectorAll('#practiceView .subtopic-link').forEach(l => l.classList.remove('active'));

  setText('activeLanguageText', 'External Resource');
  setText('activeSubtopicText', title);
  setText('mobileCurrentText', title);

  const openAnchor = document.getElementById('openExternalAnchor');
  if (openAnchor) openAnchor.href = url;

  const frame = document.getElementById('externalPageFrame');
  if (frame) frame.src = url;

  if (updateUrl) {
    persistActiveView('portal=notes', 'portal:notes');
  }

  toggleSidebar(false);
}

/** Practice drawer on mobile. */
function toggleSidebar(open) {
  const sidebar = document.getElementById('appSidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (!sidebar || !overlay) return;
  sidebar.classList.toggle('open', !!open);
  overlay.classList.toggle('active', !!open);
}

/* ------------------------------------------------------------------ */
/* Navbar mobile drawer (from landing-page.js)                         */
/* ------------------------------------------------------------------ */
function toggleMobileMenu() {
  const drawer = document.getElementById('mobileNavDrawer');
  const overlay = document.getElementById('mobileNavOverlay');
  if (!drawer || !overlay) return;

  if (drawer.classList.contains('open')) {
    closeMobileMenu();
  } else {
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeMobileMenu() {
  const drawer = document.getElementById('mobileNavDrawer');
  const overlay = document.getElementById('mobileNavOverlay');
  if (!drawer || !overlay) return;
  drawer.classList.remove('open');
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeMobileMenu();
    toggleSidebar(false);
  }
});

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
function setText(id, text) {
  const el = document.getElementById(id);
  if (el) el.innerText = text;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
