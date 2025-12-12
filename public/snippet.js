/**
 * Headline Hero - A/B Testing Snippet
 * Optimized for performance and minimal page impact
 */
(function() {
  'use strict';

  // Configuration
  var config = window.HeadlineHero || {};
  var API_URL = config.apiUrl || 'http://localhost:3000/api';
  var TOKEN = config.token;
  var EXPERIMENT_ID = config.experimentId;

  if (!TOKEN || !EXPERIMENT_ID) {
    console.warn('[Headline Hero] Missing token or experimentId');
    return;
  }

  // Get or create session ID
  function getSessionId() {
    var sessionId = sessionStorage.getItem('hh_session');
    if (!sessionId) {
      sessionId = 'sess_' + Math.random().toString(36).substr(2, 9) + Date.now();
      sessionStorage.setItem('hh_session', sessionId);
    }
    return sessionId;
  }

  // Select variation (weighted random or stored)
  function selectVariation(variations) {
    var storedVariation = sessionStorage.getItem('hh_var_' + EXPERIMENT_ID);
    if (storedVariation) {
      return storedVariation;
    }

    // Weighted random selection
    var totalWeight = variations.reduce(function(sum, v) { return sum + v.weight; }, 0);
    var random = Math.random() * totalWeight;
    var accumulated = 0;

    for (var i = 0; i < variations.length; i++) {
      accumulated += variations[i].weight;
      if (random <= accumulated) {
        sessionStorage.setItem('hh_var_' + EXPERIMENT_ID, variations[i].id);
        return variations[i].id;
      }
    }

    return variations[0].id;
  }

  // Track event
  function track(type, variationId, metadata) {
    var data = {
      token: TOKEN,
      experimentId: EXPERIMENT_ID,
      variationId: variationId,
      type: type,
      sessionId: getSessionId(),
      metadata: metadata || {}
    };

    // Use sendBeacon if available (better for page unload)
    if (navigator.sendBeacon) {
      var blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
      navigator.sendBeacon(API_URL + '/track', blob);
    } else {
      // Fallback to fetch
      fetch(API_URL + '/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        keepalive: true
      }).catch(function(err) {
        console.error('[Headline Hero]', err);
      });
    }
  }

  // Apply headline to element
  function applyHeadline(variation) {
    var elements = document.querySelectorAll(config.selector || '[data-headline-hero]');
    elements.forEach(function(el) {
      el.textContent = variation.headline;
      el.setAttribute('data-hh-variation', variation.id);
    });

    // Track impression
    track('impression', variation.id);
  }

  // Track conversion
  function trackConversion(metadata) {
    var variationId = sessionStorage.getItem('hh_var_' + EXPERIMENT_ID);
    if (variationId) {
      track('conversion', variationId, metadata);
    }
  }

  // Expose conversion tracking globally
  window.HeadlineHero = window.HeadlineHero || {};
  window.HeadlineHero.convert = trackConversion;

  // Initialize
  if (config.variations && config.variations.length > 0) {
    var selectedVariationId = selectVariation(config.variations);
    var selectedVariation = config.variations.find(function(v) { return v.id === selectedVariationId; });

    if (selectedVariation) {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
          applyHeadline(selectedVariation);
        });
      } else {
        applyHeadline(selectedVariation);
      }
    }
  }
})();
