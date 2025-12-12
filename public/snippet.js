/**
 * Headline Hero - A/B Testing Snippet
 * ZERO-FLASH: Executes synchronously before page render
 * Ultra-optimized for performance (<1KB gzipped)
 */
(function() {
  'use strict';

  var config = window.HeadlineHero || {};
  var API_URL = config.apiUrl || 'http://localhost:3000/api';
  var TOKEN = config.token;
  var EXPERIMENT_ID = config.experimentId;

  if (!TOKEN || !EXPERIMENT_ID || !config.variations) return;

  // Session ID (optimized)
  function getSessionId() {
    var key = 'hh_s';
    var sid = sessionStorage[key];
    if (!sid) {
      sid = 's_' + Math.random().toString(36).slice(2, 11) + Date.now();
      try { sessionStorage[key] = sid; } catch(e) {}
    }
    return sid;
  }

  // Select variation (sticky per session)
  function selectVariation() {
    var key = 'hh_v_' + EXPERIMENT_ID;
    var stored = sessionStorage[key];

    if (stored) {
      for (var i = 0; i < config.variations.length; i++) {
        if (config.variations[i].id === stored) return config.variations[i];
      }
    }

    // Weighted random selection
    var total = 0;
    for (var i = 0; i < config.variations.length; i++) {
      total += config.variations[i].weight || 50;
    }

    var rand = Math.random() * total;
    var acc = 0;

    for (var i = 0; i < config.variations.length; i++) {
      acc += config.variations[i].weight || 50;
      if (rand <= acc) {
        try { sessionStorage[key] = config.variations[i].id; } catch(e) {}
        return config.variations[i];
      }
    }

    return config.variations[0];
  }

  // Track event (async, non-blocking)
  function track(type, variationId) {
    setTimeout(function() {
      var data = JSON.stringify({
        token: TOKEN,
        experimentId: EXPERIMENT_ID,
        variationId: variationId,
        type: type,
        sessionId: getSessionId()
      });

      if (navigator.sendBeacon) {
        navigator.sendBeacon(API_URL + '/track', new Blob([data], {type: 'application/json'}));
      } else {
        var xhr = new XMLHttpRequest();
        xhr.open('POST', API_URL + '/track', true);
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.send(data);
      }
    }, 0);
  }

  // INSTANT APPLICATION - No waiting for DOM
  var variation = selectVariation();
  var selector = config.selector || '[data-headline-hero]';

  // Expose API
  window.HeadlineHero.convert = function() {
    track('conversion', variation.id);
  };
  window.HeadlineHero.variation = variation;

  // Only apply if headline exists and is not empty
  if (!variation.headline || variation.headline.trim() === '') {
    return; // Do nothing if headline is empty - prevents showing placeholder text
  }

  // Apply immediately if elements exist
  var elements = document.querySelectorAll(selector);
  if (elements.length > 0) {
    for (var i = 0; i < elements.length; i++) {
      elements[i].textContent = variation.headline;
      elements[i].setAttribute('data-hh-variation', variation.id);
    }
    track('impression', variation.id);
  } else {
    // If not ready, use MutationObserver for instant update
    var applied = false;
    var observer = new MutationObserver(function() {
      if (applied) return;
      var els = document.querySelectorAll(selector);
      if (els.length > 0) {
        for (var i = 0; i < els.length; i++) {
          els[i].textContent = variation.headline;
          els[i].setAttribute('data-hh-variation', variation.id);
        }
        track('impression', variation.id);
        applied = true;
        observer.disconnect();
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
