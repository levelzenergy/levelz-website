/* Levelz cookie consent (UK GDPR / PECR).
   - Nothing non-essential runs until the visitor chooses.
   - Separate Analytics (GA4) and Marketing (Meta Pixel, UpPromote) choices.
   - Site analytics (our own, js/track.js: never shared, never used for ads)
     runs unless switched off here ("s": false) or the browser sends Global
     Privacy Control. Switching it off deletes its IDs (lz-vid, lz-sess).
   - "Reject all" is as easy as "Accept all".
   - The choice is stored with a timestamp and policy version, and asked
     again after 12 months or when CONSENT_VERSION changes.
   - Withdrawing consent deletes the tracking cookies already set.
   SETUP: paste the IDs below. Leave blank to switch a tool off. */
(function () {
  var GTM_ID = '';            // e.g. 'GTM-XXXXXXX'. Loads only after analytics OR marketing consent.
                              // Using GTM? Set GA4 / Meta up inside GTM and leave GA4_ID and PIXEL_ID blank,
                              // or they'll load twice. Events come from js/track.js (window.dataLayer).
                              // The site's CSP blocks inline scripts, so use GTM's built-in tag templates,
                              // not "Custom HTML" tags.
  var GA4_ID = '';            // e.g. 'G-XXXXXXXXXX'
  var PIXEL_ID = '';          // e.g. '1234567890'
  var UPPROMOTE_SRC = 'https://pixel.uppromote.com/collect/v1/collect?shop=cmr4st-qf.myshopify.com';     // UpPromote third-party tracking script URL
  var CONSENT_VERSION = 3;    // bump when the privacy policy's cookie section changes
  var KEY = 'lz-consent-v2';
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000;

  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var set = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var del = function (k) { try { localStorage.removeItem(k); } catch (e) {} };

  /* Tidy up storage from the old age gate and the old single-choice banner. */
  del('lz-age-ok');
  var legacy = get('lz-consent');
  if (legacy) {
    del('lz-consent');
    if (!get(KEY)) set(KEY, JSON.stringify({ v: CONSENT_VERSION, a: legacy === 'all', m: legacy === 'all', t: Date.now(), from: 'legacy' }));
  }

  function read() {
    try {
      var c = JSON.parse(get(KEY) || 'null');
      if (!c || c.v !== CONSENT_VERSION || Date.now() - c.t > MAX_AGE) return null;
      return c;
    } catch (e) { return null; }
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', wait_for_update: 500 });

  function loadScript(src) { var s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }

  function apply(c) {
    gtag('consent', 'update', {
      analytics_storage: c.a ? 'granted' : 'denied',
      ad_storage: c.m ? 'granted' : 'denied',
      ad_user_data: c.m ? 'granted' : 'denied',
      ad_personalization: c.m ? 'granted' : 'denied'
    });
    dataLayer.push({ event: 'lz_consent', analytics_consent: !!c.a, marketing_consent: !!c.m });
    if ((c.a || c.m) && GTM_ID && !window.__lzGtm) {
      window.__lzGtm = 1;
      dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      loadScript('https://www.googletagmanager.com/gtm.js?id=' + GTM_ID);
    }
    if (c.a && GA4_ID && !window.__lzGa) {
      window.__lzGa = 1;
      loadScript('https://www.googletagmanager.com/gtag/js?id=' + GA4_ID);
      gtag('js', new Date());
      gtag('config', GA4_ID);
    }
    if (c.m && PIXEL_ID && !window.fbq) {
      var n = window.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!window._fbq) window._fbq = n;
      n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
      loadScript('https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', PIXEL_ID);
      fbq('track', 'PageView');
    }
    if (c.m && UPPROMOTE_SRC && !window.__lzUp) { window.__lzUp = 1; loadScript(UPPROMOTE_SRC); }
  }

  /* Remove cookies set by tools the visitor has now switched off. */
  function purge(c) {
    var names = [];
    if (!c.a) names.push(/^_ga/, /^_gid$/, /^_gat/);
    if (!c.m) names.push(/^_fbp$/, /^_fbc$/, /^sca_/, /^scaaf_/, /^_up_/, /^up_uppromote/, /^uppromote/i);
    /* UpPromote keeps copies in browser storage too. */
    if (!c.m) { try { Object.keys(localStorage).forEach(function (k) { if (/^(scaaf_|_up_|__up_|up_uppromote)/.test(k)) del(k); }); } catch (e) {} }
    if (!names.length) return;
    var host = location.hostname.split('.');
    var domains = [''];
    for (var i = 0; i < host.length - 1; i++) domains.push('; domain=.' + host.slice(i).join('.'));
    document.cookie.split(';').forEach(function (pair) {
      var name = pair.split('=')[0].trim();
      if (!names.some(function (re) { return re.test(name); })) return;
      domains.forEach(function (d) { document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + d; });
    });
  }

  function save(a, m, s) {
    var before = read();
    var c = { v: CONSENT_VERSION, a: !!a, m: !!m, s: s !== false, t: Date.now() };
    if (!c.s) { del('lz-vid'); del('lz-sess'); window.dispatchEvent(new Event('lz:analytics-off')); }
    set(KEY, JSON.stringify(c));
    purge(c);
    /* A tool that was running can only be fully stopped by reloading. */
    if (before && ((before.a && !c.a) || (before.m && !c.m))) { location.reload(); return; }
    apply(c);
  }

  var box = null;
  function close() { if (box) { box.remove(); box = null; } }

  function open(withSettings) {
    close();
    var c = read() || { a: false, m: false, s: true };
    box = document.createElement('section');
    /* First visit: a slim bar. "Settings" opens the full panel with the choices. */
    box.className = 'lzc lzc-ck' + (withSettings ? '' : ' lzc-ck--bar');
    box.setAttribute('aria-labelledby', 'lzc-title');
    box.innerHTML =
      '<h2 id="lzc-title"' + (withSettings ? '' : ' class="sr-only"') + '>Cookies</h2>' +
      (withSettings
        ? '<p>We use essential storage so the basket and game work, and our own site analytics to see which pages and buttons help (switch it off below). With your OK we also use Google Analytics, and marketing cookies to measure ads and affiliate links. If you came here through a creator’s link, our affiliate partner UpPromote has already noted it so the creator gets credit. <a href="/privacy#cookies">Cookie details</a></p>'
        : '<p>We measure how our site is used ourselves: private, never shared or used for ads. Can we also use optional cookies for analytics and ads? If you came through a creator’s link, UpPromote has noted it so they get credit. <a href="/privacy#cookies">Cookie details</a></p>') +
      '<div class="lzc-opts"' + (withSettings ? '' : ' hidden') + '>' +
      '<label><input type="checkbox" checked disabled> Essential <span>Always on: basket, cookie choice, game scores</span></label>' +
      '<label><input type="checkbox" data-c="s"' + (c.s !== false ? ' checked' : '') + '> Site analytics <span>Our own, on this site only: which pages and buttons are used, so we can improve the site. Never shared or used for ads.</span></label>' +
      '<label><input type="checkbox" data-c="a"' + (c.a ? ' checked' : '') + '> Analytics <span>Google Analytics 4</span></label>' +
      '<label><input type="checkbox" data-c="m"' + (c.m ? ' checked' : '') + '> Marketing <span>Meta Pixel, UpPromote affiliate tracking</span></label>' +
      '</div>' +
      '<div class="r">' +
      '<button type="button" class="p" data-v="all">Accept all</button>' +
      '<button type="button" class="p" data-v="none">Reject all</button>' +
      '<button type="button" data-v="' + (withSettings ? 'save' : 'settings') + '">' + (withSettings ? 'Save choices' : 'Settings') + '</button>' +
      '</div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-v');
      if (!v) return;
      if (v === 'settings') { open(true); var first = box.querySelector('[data-c="a"]'); if (first) first.focus(); return; }
      var keep = (read() || {}).s !== false;
      if (v === 'all') save(true, true, true);
      else if (v === 'none') save(false, false, keep);
      else if (v === 'save') save(box.querySelector('[data-c="a"]').checked, box.querySelector('[data-c="m"]').checked, box.querySelector('[data-c="s"]').checked);
      close();
    });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape' && read()) close(); });
  }

  window.lzConsent = { open: function () { open(true); var f = box && box.querySelector('[data-c="a"]'); if (f) f.focus(); }, read: read };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (b) { e.preventDefault(); window.lzConsent.open(); }
  });

  var bot = /bot|crawl|spider|slurp|lighthouse|pagespeed|headless/i.test(navigator.userAgent);
  function start() {
    var c = read();
    if (c) apply(c);
    else if (!bot) open(false);
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
