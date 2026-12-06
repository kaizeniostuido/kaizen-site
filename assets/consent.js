/* Kaizen cookie consent: Google tags stay off until the visitor accepts. */
(function () {
  var KEY = 'kaizen-consent-v1';
  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function gtag() { window.dataLayer = window.dataLayer || []; window.dataLayer.push(arguments); }

  function apply(choice) {
    var g = choice === 'granted' ? 'granted' : 'denied';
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
      '<p class="consent-text"><strong>Can we use cookies?</strong> We’d like to use Google cookies to measure which of our ads bring people to this site. ' +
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
    el.textContent = c === 'granted' ? 'You have accepted Google advertising cookies.'
      : c === 'denied' ? 'You have rejected Google advertising cookies.'
      : 'You have not made a choice yet, so Google advertising cookies are off.';
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-consent-set]');
    if (b) choose(b.getAttribute('data-consent-set'));
  });

  window.kaizenConsent = { open: open, choose: choose };
  function init() { if (!read()) open(); updateStatus(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
