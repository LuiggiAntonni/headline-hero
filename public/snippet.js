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

  // Apply styles to an element
  function applyStylesToElement(element) {
    element.textContent = variation.headline;
    element.setAttribute('data-hh-variation', variation.id);

    // Apply inline styles
    if (variation.styles) {
      if (variation.styles.fontSize) element.style.fontSize = variation.styles.fontSize;
      if (variation.styles.fontWeight) element.style.fontWeight = variation.styles.fontWeight;
      if (variation.styles.color) element.style.color = variation.styles.color;
      if (variation.styles.fontFamily) element.style.fontFamily = variation.styles.fontFamily;
      if (variation.styles.lineHeight) element.style.lineHeight = variation.styles.lineHeight;
      if (variation.styles.letterSpacing) element.style.letterSpacing = variation.styles.letterSpacing;
      if (variation.styles.textAlign) element.style.textAlign = variation.styles.textAlign;
      if (variation.styles.textTransform) element.style.textTransform = variation.styles.textTransform;
      if (variation.styles.textDecoration) element.style.textDecoration = variation.styles.textDecoration;
      if (variation.styles.fontStyle) element.style.fontStyle = variation.styles.fontStyle;
    }

    // Apply custom CSS via style tag
    if (variation.customCss && variation.customCss.trim() !== '') {
      var styleId = 'hh-custom-' + variation.id;
      if (!document.getElementById(styleId)) {
        var styleTag = document.createElement('style');
        styleTag.id = styleId;
        styleTag.textContent = '[data-hh-variation="' + variation.id + '"] {' + variation.customCss + '}';
        document.head.appendChild(styleTag);
      }
    }

    // Apply animation
    if (variation.animation && variation.animation.type && variation.animation.type !== 'none') {
      var animId = 'hh-anim-' + variation.animation.type;
      if (!document.getElementById(animId)) {
        var animStyle = document.createElement('style');
        animStyle.id = animId;
        var keyframes = '';

        if (variation.animation.type === 'fadeIn') {
          keyframes = '@keyframes hhFadeIn { from { opacity: 0; } to { opacity: 1; } }';
          element.style.animation = 'hhFadeIn ' + (variation.animation.duration || '0.6s') + ' ' + (variation.animation.easing || 'ease-out');
        } else if (variation.animation.type === 'slideUp') {
          keyframes = '@keyframes hhSlideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }';
          element.style.animation = 'hhSlideUp ' + (variation.animation.duration || '0.6s') + ' ' + (variation.animation.easing || 'ease-out');
        } else if (variation.animation.type === 'slideDown') {
          keyframes = '@keyframes hhSlideDown { from { opacity: 0; transform: translateY(-20px); } to { opacity: 1; transform: translateY(0); } }';
          element.style.animation = 'hhSlideDown ' + (variation.animation.duration || '0.6s') + ' ' + (variation.animation.easing || 'ease-out');
        } else if (variation.animation.type === 'scaleIn') {
          keyframes = '@keyframes hhScaleIn { from { opacity: 0; transform: scale(0.9); } to { opacity: 1; transform: scale(1); } }';
          element.style.animation = 'hhScaleIn ' + (variation.animation.duration || '0.6s') + ' ' + (variation.animation.easing || 'ease-out');
        }

        if (keyframes) {
          animStyle.textContent = keyframes;
          document.head.appendChild(animStyle);
        }
      } else {
        // Animation already exists, just apply it
        var animName = variation.animation.type === 'fadeIn' ? 'hhFadeIn' :
                       variation.animation.type === 'slideUp' ? 'hhSlideUp' :
                       variation.animation.type === 'slideDown' ? 'hhSlideDown' :
                       variation.animation.type === 'scaleIn' ? 'hhScaleIn' : '';
        if (animName) {
          element.style.animation = animName + ' ' + (variation.animation.duration || '0.6s') + ' ' + (variation.animation.easing || 'ease-out');
        }
      }
    }
  }

  // Only apply if headline exists and is not empty
  if (!variation.headline || variation.headline.trim() === '') {
    return; // Do nothing if headline is empty - prevents showing placeholder text
  }

  // Apply immediately if elements exist
  var elements = document.querySelectorAll(selector);
  if (elements.length > 0) {
    for (var i = 0; i < elements.length; i++) {
      applyStylesToElement(elements[i]);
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
          applyStylesToElement(els[i]);
        }
        track('impression', variation.id);
        applied = true;
        observer.disconnect();
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
