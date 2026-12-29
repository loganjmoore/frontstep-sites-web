/* Marketing-only hooks. Account, card and billing outcomes belong to the portal. */
(function () {
  'use strict';
  // The shared loader handles /signup and /register; Front Step uses /get-started.
  document.addEventListener('click', function (event) {
    try {
      var link = event.target && event.target.closest && event.target.closest('a[href]');
      if (!link) return;
      var url = new URL(link.href, location.href);
      if (url.origin === 'https://app.frontstepsites.com' && /^\/get-started\/?$/.test(url.pathname)) {
        window.mooreAnalytics && window.mooreAnalytics.track('signup_started', { source: 'cta' });
      }
    } catch (e) { /* Analytics must never block navigation. */ }
  }, true);

  var headline = document.getElementById('hero-title');
  var pricing = document.querySelector('#pricing .pricing-panel');
  if (headline) {
    var control = headline.innerHTML;
    try {
      window.mooreAnalytics && window.mooreAnalytics.onVariant('frontstep_hero_headline', function (variant) {
        headline.innerHTML = variant === 'test'
          ? 'Your Website, Handled.<br>Focus on Your Business.<br>Just <span class="price-accent">$99/Year</span>'
          : control;
      });
    } catch (e) { /* The authored headline remains the control. */ }
  }
  if (pricing) {
    try {
      window.mooreAnalytics && window.mooreAnalytics.onVariant('frontstep_pricing_layout', function (variant) {
        pricing.setAttribute('data-pricing-layout', variant === 'test' ? 'test' : 'control');
      });
    } catch (e) { /* The authored layout remains the control. */ }
  }
})();
