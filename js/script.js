const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

menuButton.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'إغلاق القائمة' : 'فتح القائمة');
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'فتح القائمة');
  });
});

document.querySelectorAll('.filter').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelector('.filter.active')?.classList.remove('active');
    button.classList.add('active');
    const category = button.dataset.filter;
    document.querySelectorAll('.project-card').forEach((card) => {
      card.classList.toggle('is-hidden', category !== 'all' && card.dataset.category !== category);
    });
  });
});

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

const settingsDefaults = { theme: 'light', palette: 'lime', font: 'Cairo', fontScale: 100, reduceMotion: false };
const paletteValues = {
  lime: { color: '#d2f36b', text: '#92aa34' },
  violet: { color: '#c4a7ff', text: '#8761cc' },
  blue: { color: '#8eddf2', text: '#398da4' },
  orange: { color: '#ffc18b', text: '#bd7135' },
  rose: { color: '#ffa6ba', text: '#c45672' }
};
const fontNames = { Cairo: 'Cairo', Tajawal: 'Tajawal', Alexandria: 'Alexandria' };
const root = document.documentElement;
let settings = { ...settingsDefaults };
try {
  const saved = JSON.parse(localStorage.getItem('saifullahSettings') || '{}');
  settings = { ...settings, ...saved };
} catch { /* Ignore damaged local settings and use defaults. */ }

const settingsTrigger = document.querySelector('#settings-trigger');
const settingsPanel = document.querySelector('#settings-panel');
const settingsOverlay = document.querySelector('#settings-overlay');
const settingsClose = document.querySelector('.settings-close');
let closeTimer;

function applySettings() {
  const palette = paletteValues[settings.palette] || paletteValues.lime;
  root.dataset.theme = settings.theme === 'dark' ? 'dark' : 'light';
  root.style.setProperty('--accent', palette.color);
  root.style.setProperty('--accent-text', palette.text);
  root.style.fontSize = `${settings.fontScale}%`;
  document.body.style.fontFamily = `"${fontNames[settings.font] || fontNames.Cairo}", Tahoma, sans-serif`;
  if (settings.reduceMotion) root.dataset.reduceMotion = 'true';
  else delete root.dataset.reduceMotion;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.theme === 'dark' ? '#101713' : '#f4f2eb');

  document.querySelectorAll('[data-mode]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.mode === settings.theme)));
  document.querySelectorAll('[data-palette]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.palette === settings.palette)));
  document.querySelectorAll('[data-font]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.font === settings.font)));
  const range = document.querySelector('#font-size-range');
  range.value = settings.fontScale;
  document.querySelector('#font-size-label').textContent = `${settings.fontScale}%`;
  document.querySelector('#reduce-motion').checked = settings.reduceMotion;
}

function saveSettings() {
  try { localStorage.setItem('saifullahSettings', JSON.stringify(settings)); } catch { /* Preferences still apply for this visit. */ }
  applySettings();
}

function openSettings() {
  clearTimeout(closeTimer);
  settingsPanel.hidden = false;
  settingsOverlay.hidden = false;
  document.body.classList.add('settings-open');
  settingsTrigger.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(() => {
    settingsPanel.classList.add('open');
    settingsOverlay.classList.add('visible');
  });
  settingsClose.focus();
}

function closeSettings() {
  settingsPanel.classList.remove('open');
  settingsOverlay.classList.remove('visible');
  document.body.classList.remove('settings-open');
  settingsTrigger.setAttribute('aria-expanded', 'false');
  closeTimer = setTimeout(() => {
    settingsPanel.hidden = true;
    settingsOverlay.hidden = true;
  }, 260);
  settingsTrigger.focus();
}

settingsTrigger.addEventListener('click', openSettings);
settingsClose.addEventListener('click', closeSettings);
settingsOverlay.addEventListener('click', closeSettings);
document.addEventListener('keydown', (event) => {
  if (settingsPanel.hidden) return;
  if (event.key === 'Escape') closeSettings();
  if (event.key === 'Tab') {
    const focusable = [...settingsPanel.querySelectorAll('button:not(:disabled),input:not(:disabled)')];
    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }
});

document.querySelectorAll('[data-mode]').forEach((button) => button.addEventListener('click', () => {
  settings.theme = button.dataset.mode;
  saveSettings();
}));
document.querySelectorAll('[data-palette]').forEach((button) => button.addEventListener('click', () => {
  settings.palette = button.dataset.palette;
  saveSettings();
}));
document.querySelectorAll('[data-font]').forEach((button) => button.addEventListener('click', () => {
  settings.font = button.dataset.font;
  saveSettings();
}));

const sizeRange = document.querySelector('#font-size-range');
function setFontScale(value) {
  settings.fontScale = Math.min(120, Math.max(90, Number(value)));
  saveSettings();
}
sizeRange.addEventListener('input', () => setFontScale(sizeRange.value));
document.querySelector('#font-decrease').addEventListener('click', () => setFontScale(settings.fontScale - 5));
document.querySelector('#font-increase').addEventListener('click', () => setFontScale(settings.fontScale + 5));
document.querySelector('#reduce-motion').addEventListener('change', (event) => {
  settings.reduceMotion = event.target.checked;
  saveSettings();
});
document.querySelector('#settings-reset').addEventListener('click', () => {
  settings = { ...settingsDefaults };
  saveSettings();
});
applySettings();

const backToTop = document.querySelector('.back-top');
const progressBar = document.querySelector('#scroll-progress-bar');
const navAnchors = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const sections = [...document.querySelectorAll('main section[id]')];
function updateOnScroll() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${percent}%`;
  backToTop.classList.toggle('visible', window.scrollY > 500);
  let current = sections[0]?.id;
  sections.forEach((section) => { if (window.scrollY >= section.offsetTop - 150) current = section.id; });
  navAnchors.forEach((link) => link.classList.toggle('is-active', link.hash === `#${current}`));
}
window.addEventListener('scroll', updateOnScroll, { passive: true });
window.addEventListener('resize', updateOnScroll);
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
document.querySelector('#year').textContent = new Date().getFullYear();
updateOnScroll();

