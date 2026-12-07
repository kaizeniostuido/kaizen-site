/* PostHog analytics, cookieless (no cookies, no local storage, so no cookie banner needed).
   Paste your PostHog project key below (Project settings → Project API key, starts with phc_).
   Cookieless tracking is switched on in the PostHog project settings (needed, or cookieless events are dropped). */
(function () {
  var POSTHOG_KEY = 'phc_unnfjkkPPLtXXqiHndWfmrupDpGRozq3nrarbbqiAooE'; // public project key (Kaizen project)
  var POSTHOG_HOST = 'https://eu.i.posthog.com'; // EU data region
  var queue = [];
  window.kaizenTrack = function (event, props) {
    if (!POSTHOG_KEY) return;
    if (window.posthog && window.posthog.__loaded) window.posthog.capture(event, props || {});
    else queue.push([event, props || {}]);
  };
  if (!POSTHOG_KEY) return;
  !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="init capture register register_once register_for_session unregister unregister_for_session getFeatureFlag getFeatureFlagPayload isFeatureEnabled reloadFeatureFlags onFeatureFlags onSessionId identify setPersonProperties group resetGroups reset get_distinct_id getGroups get_session_id alias set_config startSessionRecording stopSessionRecording captureException get_property getSessionProperty opt_in_capturing opt_out_capturing has_opted_in_capturing has_opted_out_capturing debug".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
  window.posthog.init(POSTHOG_KEY, {
    api_host: POSTHOG_HOST,
    cookieless_mode: 'always',
    person_profiles: 'never',
    disable_session_recording: true,
    capture_pageview: true,
    loaded: function (ph) { queue.forEach(function (q) { ph.capture(q[0], q[1]); }); queue = []; }
  });
  // Count clicks on every "book a call" link, wherever it is on the site.
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="calendly.com"], a[href*="leadconnectorhq.com/widget/bookings"]');
    if (a) window.kaizenTrack('book_call_clicked', { page: location.pathname, label: (a.textContent || '').trim().slice(0, 60) });
  }, true);
})();
