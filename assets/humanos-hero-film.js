/* Cinematic Human OS enhancement, independent of the legacy React bundle. */
(() => {
  'use strict';
  const FEATURE_DESKTOP_SRC = '/manus-storage/humanos-bigger-picture-film.mp4';
  const FEATURE_MOBILE_SRC = '/manus-storage/humanos-bigger-picture-film-mobile.mp4';
  const FEATURE_POSTER_SRC = '/assets/hero/humanos-cinematic-city.webp';
  const ORIGINAL_DESKTOP_SRC = '/manus-storage/humanos-original-perspective-lift.mp4';
  const ORIGINAL_MOBILE_SRC = '/manus-storage/humanos-original-perspective-lift-mobile.mp4';
  const ORIGINAL_POSTER_SRC = '/manus-storage/humanos-original-perspective-lift-poster.webp';
  const MOBILE_MEDIA = window.matchMedia('(max-width: 820px), (pointer: coarse)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const preferredSource = (desktop, mobile) => MOBILE_MEDIA.matches ? mobile : desktop;
  const icon = (paths) => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  let mountedHero = null;
  let stopCurrentFilm = null;

  function buildTakeawaySection(hero, playFeaturedFilm) {
    if (!hero || document.getElementById("film-takeaways")) return;

    const section = document.createElement("section");
    section.id = "film-takeaways";
    section.className = "hios-film-takeaways";
    section.setAttribute("aria-labelledby", "film-takeaways-title");
    section.innerHTML = `
      <div class="hios-takeaways-shell">
        <div class="hios-takeaways-intro">
          <div class="hios-takeaways-copy">
            <span class="hios-takeaways-kicker"><i></i> The 94-Second Brief</span>
            <h2 id="film-takeaways-title">See higher.<br><em>Build smarter.</em></h2>
            <p>Five ideas from the film that turn a wider perspective into recurring value, better decisions, and intelligent action.</p>
          </div>
          <button class="hios-replay-film" type="button" aria-label="Replay the featured 94-second film">
            <span class="hios-replay-icon">▶</span>
            <span><strong>Replay the film</strong><small>94 seconds · Mobile ready</small></span>
          </button>
        </div>

        <div class="hios-takeaways-grid">
          <article class="hios-takeaway-card hios-tone-coral">
            <div class="hios-takeaway-top"><span>01</span><b>↑</b></div>
            <h3>Lift the perspective</h3>
            <p>At ground level, obstacles dominate. Rise higher and the pattern starts to appear.</p>
          </article>
          <article class="hios-takeaway-card hios-tone-cyan">
            <div class="hios-takeaway-top"><span>02</span><b>◇</b></div>
            <h3>Create a new model</h3>
            <p>Stop wrestling with yesterday’s system. Design a clearer one around the outcome you want.</p>
          </article>
          <article class="hios-takeaway-card hios-tone-gold">
            <div class="hios-takeaway-top"><span>03</span><b>∞</b></div>
            <h3>Build lifetime value</h3>
            <p>One trusted relationship can serve many lives and create recurring value that compounds.</p>
          </article>
          <article class="hios-takeaway-card hios-tone-violet">
            <div class="hios-takeaway-top"><span>04</span><b>AI</b></div>
            <h3>Multiply capability</h3>
            <p>Use AI to think clearly, execute faster, learn continuously—and remain fully in control.</p>
          </article>
          <article class="hios-takeaway-card hios-tone-white">
            <div class="hios-takeaway-top"><span>05</span><b>?</b></div>
            <h3>Ask the breakthrough question</h3>
            <p>“What am I not seeing?” is the doorway to better choices, better leverage, and what comes next.</p>
          </article>
        </div>

        <div class="hios-perspective-rail" aria-label="Perspective progression">
          <span>React</span><i>→</i><span>Understand</span><i>→</i><span>Anticipate</span><i>→</i><strong>Design</strong>
          <b>Perspective Intelligence</b>
        </div>
      </div>`;

    hero.insertAdjacentElement("afterend", section);
    section.querySelector(".hios-replay-film").addEventListener("click", () => {
      playFeaturedFilm(true);
    });
  }



  function enhanceHeader() {
    const header = document.querySelector('#root header');
    if (!header) return;
    header.classList.add('hios-cinematic-header');
    const inner = header.firstElementChild;
    const toggle = document.getElementById('humanosThemeToggle');
    const menu = inner.querySelector('button[aria-label="Menu"]');
    if (toggle && toggle.parentElement !== inner) inner.insertBefore(toggle, menu || null);
    const status = document.getElementById('humanosThemeStatus');
    if (status && status.parentElement !== header) header.appendChild(status);
    header.querySelectorAll('img[src*="hios-logo_"]').forEach(image => {
      image.src = '/assets/hero/humanos-brain-192.png';
      image.alt = '';
    });
  }

  function buildHeroFilm() {
    const hero = document.getElementById('hero');
    if (!hero || hero.querySelector('.hios-cinema')) return;
    mountedHero = hero;
    hero.classList.add('hios-cinematic-hero');
    const filmSrc = preferredSource(FEATURE_DESKTOP_SRC, FEATURE_MOBILE_SRC);
    const cinema = document.createElement('div');
    cinema.className = 'hios-cinema';
    cinema.innerHTML = `
      <div class="hios-cinema-stage" id="hios-feature-film">
        <img class="hios-cinema-poster" src="${FEATURE_POSTER_SRC}" alt="" width="1920" height="1080" fetchpriority="high">
        <video class="hios-cinema-preview" muted loop playsinline webkit-playsinline preload="none" aria-hidden="true" tabindex="-1"></video>
        <div class="hios-cinema-shade"></div>
        <div class="hios-cinema-content">
          <div class="hios-cinema-kicker">A field guide for the AI age</div>
          <h1>The Human<br>Intelligence <span>Operating System</span></h1>
          <p>What if your next breakthrough starts with a better view?</p>
          <div class="hios-cinema-cta">
            <button class="hios-watch-film" type="button" aria-label="Watch the 94-second film with sound">${icon('<path d="M6 3l16 9-16 9z"/>')}Watch the film</button>
            <span class="hios-cinema-duration" aria-label="1 minute 34 seconds">01:34</span>
          </div>
          <div class="hios-cinema-error" role="status" hidden>Playback couldn’t start. Press play again or <a href="${filmSrc}" target="_blank" rel="noopener">open the film directly</a>.</div>
        </div>
        <div class="hios-cinema-bottom">
          <span class="hios-cinema-caption">Perspective changes everything</span>
          <button class="hios-preview-toggle" type="button" aria-label="Pause the muted background preview" aria-pressed="false" hidden>Pause motion</button>
        </div>
        <video id="hiosHeroFilm" class="hios-film-player" controls playsinline webkit-playsinline x-webkit-airplay="allow" preload="none" poster="/manus-storage/humanos-bigger-picture-poster.webp" aria-label="A Bigger Picture. A Brighter Future. 94-second Dreams Business Resources film" tabindex="-1"></video>
        <button class="hios-film-exit" type="button" hidden aria-label="Close the film and return to the overview">× &nbsp; Back to overview</button>
      </div>
      <div class="hios-cinema-resources" aria-label="Explore the Human Intelligence OS">
        <a class="hios-resource" href="#big-idea">${icon('<path d="M12 6v15M12 6C8 3 4 3 2 4v15c3-1 7-1 10 2 3-3 7-3 10-2V4c-3-1-7-1-10 2z"/>')}<span>Read the guide</span><span aria-hidden="true">↗</span></a>
        <a class="hios-resource" href="/manus-storage/Human_Intelligence_OS_Field_Guide_c2f623f6.pdf" download>${icon('<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>')}<span>Download the handout</span><span aria-hidden="true">↗</span></a>
        <button class="hios-resource hios-original-action" type="button">${icon('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m-4 8h4m10-8h4m-4 8h4"/>')}<span>Original 60-second film</span><span aria-hidden="true">↗</span></button>
      </div>`;
    hero.appendChild(cinema);
    const video = cinema.querySelector('#hiosHeroFilm');
    const preview = cinema.querySelector('.hios-cinema-preview');
    const previewToggle = cinema.querySelector('.hios-preview-toggle');
    const watch = cinema.querySelector('.hios-watch-film');
    const exit = cinema.querySelector('.hios-film-exit');
    const error = cinema.querySelector('.hios-cinema-error');
    const copy = cinema.querySelector('.hios-cinema-content');
    let manualPause = false;
    let heroVisible = true;
    let returnFocus = watch;
    const canPreview = () => !reducedMotion.matches && !navigator.connection?.saveData;

    function syncPreview() {
      const shouldPlay = cinema.isConnected && (document.getElementById('hiosExplainerModal')?.hidden !== false) && canPreview() && heroVisible && !document.hidden && !manualPause && !cinema.classList.contains('is-playing');
      if (!shouldPlay) { preview.pause(); return; }
      if (!preview.getAttribute('src')) preview.src = '/assets/hero/humanos-preview-from-10.mp4';
      preview.muted = true;
      const result = preview.play();
      if (result?.catch) result.catch(() => { previewToggle.hidden = true; });
    }
    preview.addEventListener('playing', () => { previewToggle.hidden = false; });
    preview.addEventListener('error', () => { previewToggle.hidden = true; });
    previewToggle.addEventListener('click', () => {
      manualPause = !manualPause;
      previewToggle.textContent = manualPause ? 'Resume motion' : 'Pause motion';
      previewToggle.setAttribute('aria-label', manualPause ? 'Resume the muted background preview' : 'Pause the muted background preview');
      previewToggle.setAttribute('aria-pressed', String(manualPause));
      syncPreview();
    });

    function showFilm() {
      cinema.classList.add('is-playing');
      copy.inert = true;
      exit.hidden = false;
      video.tabIndex = 0;
      document.body.classList.add('hios-video-active');
      preview.pause();
    }
    function closeFilm(restoreFocus = true) {
      video.pause();
      cinema.classList.remove('is-playing');
      copy.inert = false;
      exit.hidden = true;
      video.tabIndex = -1;
      document.body.classList.remove('hios-video-active');
      syncPreview();
      if (restoreFocus && returnFocus?.isConnected) returnFocus.focus({preventScroll: true});
    }
    stopCurrentFilm = () => closeFilm(false);
    function playFilm(shouldScroll = false) {
      returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : watch;
      error.hidden = true;
      if (!video.getAttribute('src')) video.src = filmSrc;
      if (video.ended) video.currentTime = 0;
      video.muted = false;
      video.volume = 1;
      showFilm();
      // Keep play() synchronous within the click event for iOS user activation.
      const playback = video.play();
      if (playback?.catch) playback.catch(() => { closeFilm(false); error.hidden = false; });
      if (shouldScroll) hero.scrollIntoView({behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start'});
      exit.focus({preventScroll: true});
    }
    watch.addEventListener('click', () => playFilm(false));
    exit.addEventListener('click', () => closeFilm());
    video.addEventListener('play', showFilm);
    video.addEventListener('error', () => { closeFilm(false); error.hidden = false; });
    video.addEventListener('ended', () => {
      closeFilm(false);
      const takeaways = document.getElementById('film-takeaways');
      const title = document.getElementById('film-takeaways-title');
      if (title) { title.tabIndex = -1; title.focus({preventScroll: true}); }
      takeaways?.scrollIntoView({behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start'});
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && cinema.classList.contains('is-playing')) closeFilm();
    });
    document.addEventListener('visibilitychange', syncPreview);
    reducedMotion.addEventListener('change', () => {
      if (reducedMotion.matches) previewToggle.hidden = true;
      syncPreview();
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        heroVisible = entries[0].isIntersecting;
        document.body.classList.toggle('hios-at-hero', heroVisible);
        syncPreview();
        if (!heroVisible && !video.paused) video.pause();
      }, {threshold: 0.1});
      observer.observe(cinema);
    }
    cinema.querySelector('.hios-original-action').addEventListener('click', () => {
      closeFilm(false);
      preview.pause();
      window.hiosOpenOriginalExplainer?.();
    });
    const modalVideo = document.getElementById('hiosExplainerVideo');
    if (modalVideo) {
      const originalSrc = preferredSource(ORIGINAL_DESKTOP_SRC, ORIGINAL_MOBILE_SRC);
      modalVideo.setAttribute('playsinline', '');
      modalVideo.src = originalSrc;
      modalVideo.poster = ORIGINAL_POSTER_SRC;
      modalVideo.addEventListener('pause', syncPreview);
    }
    buildTakeawaySection(hero, playFilm);
    syncPreview();
  }

  function mount() {
    enhanceHeader();
    if (mountedHero && !mountedHero.isConnected) { stopCurrentFilm?.(); mountedHero = null; }
    buildHeroFilm();
    const hero = document.getElementById('hero');
    const takeaways = document.getElementById('film-takeaways');
    if (hero && takeaways && hero.nextElementSibling !== takeaways) hero.insertAdjacentElement('afterend', takeaways);
    document.querySelectorAll('footer img[src*="hios-logo_"]').forEach(image => {
      image.src = '/assets/hero/humanos-brain-192.png';
    });
  }
  function start() {
    mount();
    let scheduled = false;
    const root = document.getElementById('root');
    if (root) new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(() => { scheduled = false; mount(); });
    }).observe(root, {childList: true, subtree: true});
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, {once: true});
  else start();
})();
