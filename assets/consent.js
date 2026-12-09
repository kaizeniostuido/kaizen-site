/* Kaizen cookie consent: Google and Meta advertising tags stay off until the visitor accepts. */
(function () {
  var KEY = 'kaizen-consent-v1';
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function gtag() { window.dataLayer = window.dataLayer || []; window.dataLayer.push(arguments); }

  // Google Ads tag (AW-18618563579). Runs under Google Consent Mode: no ad cookies unless the visitor accepts.
  var ADS_ID = 'AW-18618563579', ADS_LEAD = ADS_ID + '/EDT_CMqu0cYdEPv3gq5F';
  var isThanks = /\/thanks(\.html)?$/.test(location.pathname);
  (function loadGoogleAds() {
    var t = document.createElement('script');
    t.async = true;
    t.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS_ID;
    document.head.appendChild(t);
    gtag('config', ADS_ID);
    if (isThanks) gtag('event', 'conversion', { send_to: ADS_LEAD });
  })();

  // Meta Pixel (dataset "Kaizen IO Website"). Only loaded after the visitor accepts cookies.
  var META_PIXEL_ID = '1706796467629012';
  var metaLoaded = false;
  function loadMeta() {
    if (!metaLoaded) {
      metaLoaded = true;
      !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
      n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
      document,'script','https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', META_PIXEL_ID);
      window.fbq('track', 'PageView');
      if (isThanks) window.fbq('track', 'Lead');
    } else {
      window.fbq('consent', 'grant');
    }
  }
  function stopMeta() { if (metaLoaded && window.fbq) window.fbq('consent', 'revoke'); }

  function apply(choice) {
    var g = choice === 'granted' ? 'granted' : 'denied';
    if (g === 'granted') loadMeta(); else stopMeta();
    gtag('consent', 'update', { ad_storage: g, ad_user_data: g, ad_personalization: g, analytics_storage: g });
    window.dataLayer.push({ event: 'kaizen_consent_update', kaizen_consent: g });
  }

  var banner;
  function close() { if (banner) { banner.remove(); banner = null; } }
  function choose(choice) { save(choice); apply(choice); close(); updateStatus(); }

  function open() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'consent-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Cookie choice');
    banner.innerHTML =
      '<p class="consent-text"><strong>Can we use cookies?</strong> We’d like to use Google and Meta (Facebook and Instagram) cookies to measure which of our ads bring people to this site. ' +
      'They only switch on if you accept. <a href="cookies.html">Cookie details</a></p>' +
      '<div class="consent-actions">' +
      '<button type="button" class="button outlined" data-consent="denied">Reject</button>' +
      '<button type="button" class="button" data-consent="granted">Accept</button></div>';
    banner.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]');
      if (b) choose(b.getAttribute('data-consent'));
    });
    document.body.appendChild(banner);
  }

  function updateStatus() {
    var el = document.querySelector('[data-consent-status]');
    if (!el) return;
    var c = read();
    el.textContent = c === 'granted' ? 'You have accepted Google and Meta advertising cookies.'
      : c === 'denied' ? 'You have rejected Google and Meta advertising cookies.'
      : 'You have not made a choice yet, so Google and Meta advertising cookies are off.';
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-consent-set]');
    if (b) choose(b.getAttribute('data-consent-set'));
  });

  window.kaizenConsent = { open: open, choose: choose };
  // Lead conversion for pages that capture a lead without going to thanks.html (e.g. the growth assessment).
  // Google runs under Consent Mode; Meta only fires if the visitor accepted and the pixel is loaded.
  window.kaizenConversion = function () {
    gtag('event', 'conversion', { send_to: ADS_LEAD });
    if (metaLoaded && window.fbq) window.fbq('track', 'Lead');
  };
  function init() { var c = read(); if (c === 'granted') loadMeta(); if (!c) open(); updateStatus(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
