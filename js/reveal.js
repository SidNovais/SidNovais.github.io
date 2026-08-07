/* Fan-in scroll reveal.
 *
 * The elements listed in REVEAL start hidden and tilted — see the
 * ".js-reveal" rules in css/styles.css. This script watches for each one
 * crossing into the viewport and adds .is-visible, which lets the CSS
 * transition run. Elements are revealed once and then unobserved, so
 * scrolling back up does not replay them.
 *
 * Keep REVEAL in sync with the matching selector list in css/styles.css.
 */
(function () {
  'use strict';

  var REVEAL = '.eyebrow, .section-title, .timeline, .project-title,' +
               '.tech-tag, .contact-links a';

  var root = document.documentElement;

  /* index.html sets this inline, before first paint, and skips it when the
     OS asks for reduced motion. No class means nothing was ever hidden. */
  if (!root.classList.contains('js-reveal')) return;

  /* Browser too old for the observer: drop the flag so the CSS stops
     hiding anything, rather than leaving the page blank. */
  if (!('IntersectionObserver' in window)) {
    root.classList.remove('js-reveal');
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, {
    /* Hold the fan back until the element is a little way onto the screen,
       but stay well clear of the bottom edge: anything that never trips
       the observer would stay invisible for good. */
    rootMargin: '0px 0px -8% 0px',
    threshold: 0.1
  });

  Array.prototype.forEach.call(
    document.querySelectorAll(REVEAL),
    function (el) { observer.observe(el); }
  );
}());
