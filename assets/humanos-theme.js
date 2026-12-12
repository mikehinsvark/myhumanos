/* HumanOS viewing preference. Independent of the compiled application. */
(function () {
  'use strict';
  var key = 'myhumanos:theme';
  var root = document.documentElement;
  var current = 'dark';
  function storedTheme() {
    try {
      var value = window.localStorage.getItem(key);
      return value === 'light' || value === 'dark' ? value : 'dark';
    } catch (error) { return current; }
  }
  function syncControl(announce) {
    var button = document.getElementById('humanosThemeToggle');
    if (!button) return;
    var next = current === 'dark' ? 'light' : 'dark';
    button.setAttribute('aria-label', 'Switch to ' + next + ' viewing mode');
    button.setAttribute('title', 'Switch to ' + next + ' viewing mode');
    button.querySelector('[data-theme-label]').textContent = next === 'light' ? 'Light' : 'Dark';
    button.querySelector('[data-theme-sun]').toggleAttribute('hidden', next !== 'light');
    button.querySelector('[data-theme-moon]').toggleAttribute('hidden', next !== 'dark');
    if (announce) document.getElementById('humanosThemeStatus').textContent =
      (current === 'light' ? 'Light' : 'Dark') + ' viewing mode enabled.';
  }
  function apply(theme, persist, announce) {
    current = theme === 'light' ? 'light' : 'dark';
    if (root.dataset.theme !== current) root.dataset.theme = current;
    root.classList.toggle('dark', current === 'dark');
    if (persist) {
      try { window.localStorage.setItem(key, current); } catch (error) { /* Keep the in-memory preference. */ }
    }
    syncControl(announce);
  }
  apply(storedTheme(), false, false);
  /* The legacy app sets its default dark class once on mount. Keep our explicit
     preference authoritative without touching its context or business logic. */
  new MutationObserver(function () {
    if (root.classList.contains('dark') !== (current === 'dark')) apply(current, false, false);
  }).observe(root, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('DOMContentLoaded', function () {
    syncControl(false);
    /* Add a separate light-mode eyebrow lane after the application renders.
       Original hero copy and the film remain intact; dark mode hides the lane. */
    function syncHeroBand() {
      var hero = document.getElementById('hero');
      if (!hero || hero.querySelector('.humanos-hero-band')) return;
      var eyebrow = hero.querySelector('[data-loc="client/src/components/HeroSection.tsx:65"]');
      if (!eyebrow) return;
      var band = document.createElement('div');
      band.className = 'humanos-hero-band';
      var inner = document.createElement('div');
      inner.className = 'humanos-hero-band__inner';
      inner.textContent = eyebrow.textContent.trim();
      band.appendChild(inner);
      hero.insertBefore(band, hero.firstChild);
    }
    syncHeroBand();
    var app = document.getElementById('root');
    if (app) new MutationObserver(syncHeroBand).observe(app, { childList: true, subtree: true });
    var button = document.getElementById('humanosThemeToggle');
    if (button) button.addEventListener('click', function () {
      apply(current === 'dark' ? 'light' : 'dark', true, true);
    });
  });
  window.addEventListener('storage', function (event) {
    if (event.key === key || event.key === null) apply(storedTheme(), false, true);
  });
  window.addEventListener('pageshow', function () { apply(storedTheme(), false, false); });
})();
