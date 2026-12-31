/* New Year announcement (Dec. 31, 2026). Shown on the root chooser and both tier home screens
   through Jan. 31, 2027. Closing it is remembered on that device (localStorage). The version
   drop-down can reopen it later, including after Jan. 31; closing it again leaves it dismissed.
   Fireworks play around the heading unless the visitor asked for reduced motion. */
(function () {
  var KEY = 'mfp-nye-2027-off';
  var END = new Date(2027, 1, 1); // Feb 1, 2027 local: stop auto-showing after Jan. 31
  var showing = false;

  function dismissed() {
    try { return !!localStorage.getItem(KEY); } catch (e) { return false; }
  }
  function expired() { return new Date() >= END; }

  function host() {
    var home = document.getElementById('v-home');
    if (home && !home.hidden) {
      var homeHero = home.querySelector('header.hero');
      if (homeHero && homeHero.parentNode) return {parent: homeHero.parentNode, after: homeHero};
    }
    var hero = document.querySelector('main header.hero');
    if (hero && hero.parentNode && !(hero.closest && hero.closest('[hidden]'))) {
      return {parent: hero.parentNode, after: hero};
    }
    var main = document.querySelector('main');
    if (!main) return null;
    var top = main.querySelector('.hometop, .top, .topbar, .top404');
    return {parent: main, after: top};
  }

  function fireworks(card) {
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    if (reduce) return function () {};

    var canvas = document.createElement('canvas');
    canvas.className = 'nyefw';
    canvas.setAttribute('aria-hidden', 'true');
    card.appendChild(canvas);

    var ctx = canvas.getContext('2d');
    if (!ctx) { canvas.remove(); return function () {}; }

    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var parts = [];
    var start = 0;
    var raf = 0;
    var fired = [false, false, false];
    var cs = getComputedStyle(document.documentElement);
    var colors = [
      (cs.getPropertyValue('--accent') || '#b3261e').trim(),
      (cs.getPropertyValue('--gold') || '#a8730f').trim(),
      (cs.getPropertyValue('--steel') || '#2f5d8a').trim(),
      (cs.getPropertyValue('--green') || '#2e7d4f').trim(),
      '#e8c36a'
    ];

    function size() {
      var w = card.clientWidth, h = Math.min(card.clientHeight, 160);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    size();

    function burst(x, y) {
      var n = 28;
      for (var i = 0; i < n; i++) {
        var a = (Math.PI * 2 * i) / n + Math.random() * 0.25;
        var sp = 1.6 + Math.random() * 2.4;
        parts.push({
          x: x, y: y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 0.6,
          life: 1,
          decay: 0.014 + Math.random() * 0.012,
          c: colors[i % colors.length],
          r: 2.1 + Math.random() * 1.8
        });
      }
    }

    function frame(t) {
      if (!start) start = t;
      var elapsed = t - start;
      var w = card.clientWidth, h = Math.min(card.clientHeight, 160);
      ctx.clearRect(0, 0, w, h);
      if (!fired[0] && elapsed >= 40) { fired[0] = true; burst(w * 0.22, 36); }
      if (!fired[1] && elapsed >= 320) { fired[1] = true; burst(w * 0.72, 28); }
      if (!fired[2] && elapsed >= 640) { fired[2] = true; burst(w * 0.48, 44); }
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.035;
        p.life -= p.decay;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (elapsed < 2200 || parts.length) raf = requestAnimationFrame(frame);
      else if (canvas.parentNode) canvas.remove();
    }
    raf = requestAnimationFrame(frame);
    return function () { cancelAnimationFrame(raf); };
  }

  function onHomeScreen() {
    var home = document.getElementById('v-home');
    if (home) return !home.hidden;
    var path = location.pathname.replace(/index\.html$/, '');
    return path === '/' || path === '';
  }

  function show(scroll) {
    var existing = document.getElementById('nye');
    if (existing) {
      if (scroll) existing.scrollIntoView({block: 'nearest'});
      return;
    }
    var place = host();
    if (!place) return;

    var card = document.createElement('section');
    card.className = 'nye';
    card.id = 'nye';
    card.setAttribute('aria-labelledby', 'nyeTitle');
    card.innerHTML =
      '<div class="nyehead">' +
        '<h2 id="nyeTitle">Happy New Year!</h2>' +
        '<button type="button" class="nyex" aria-label="Close New Year announcement">&times;</button>' +
      '</div>' +
      '<p>A few quick things for 2027:</p>' +
      '<div class="nyeblock"><p class="nyelbl">Bills in Albany</p>' +
        '<p>The 2025–26 legislative session is ending. Any pension bill that didn\'t pass, including full Tier 3 escalation at 20 years and ending the Social Security offset, has to be introduced again when the new session opens Jan. 6. Laws that already passed don\'t change.</p></div>' +
      '<div class="nyeblock"><p class="nyelbl">Deferred comp</p>' +
        '<p>The 457 and 401(k) limits each go up to $25,500 for 2027. Catch-ups are $8,500 at 50+ and $11,750 at ages 60–63. It\'s a good time to check your deferral percentage with NYC Deferred Comp. If you\'re 50 or older and made over $155,000 in 2026, catch-up money has to go in as Roth.</p></div>' +
      '<div class="nyeblock"><p class="nyelbl">Your 2026 year-end summary</p>' +
        '<p>Your full 2026 Tax Summary should show up in NYCAPS ESS shortly. Once it does, import it under Your personal numbers to update your calculator. W-2s are due by Feb. 1.</p></div>' +
      '<p class="nyesign">Stay safe and have a great 2027.<br>— Emmet</p>' +
      '<button type="button" class="nyegot">Got it</button>';

    if (place.after && place.after.parentNode === place.parent) {
      place.parent.insertBefore(card, place.after.nextSibling);
    } else {
      place.parent.insertBefore(card, place.parent.firstChild);
    }

    var stopFw = fireworks(card);
    function dismiss() {
      stopFw();
      card.remove();
      showing = false;
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
    }
    card.querySelector('.nyex').onclick = dismiss;
    card.querySelector('.nyegot').onclick = dismiss;
    showing = true;
    if (scroll) card.scrollIntoView({block: 'nearest'});
  }

  function reopen(e) {
    if (e) e.preventDefault();
    document.querySelectorAll('details.news[open]').forEach(function (d) { d.open = false; });
    show(true);
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('[data-nye-reopen]');
    if (btn) reopen(e);
  });

  if (!expired() && !dismissed() && onHomeScreen()) show(false);
})();
