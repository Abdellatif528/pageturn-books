/* =========================================================
   PageTurn Books – mobile navigation menu
   Author: Person 1
   The menu button tells screen readers whether the menu is
   open or closed (aria-expanded), and Escape closes it.
   ========================================================= */

(function () {
  'use strict';

  // Mark that JavaScript is running, so the CSS can hide the menu on small screens.
  // If JavaScript fails, the menu simply stays visible.
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');

  var toggle = document.querySelector('.menu-toggle');
  var nav = document.getElementById('main-nav');
  if (!toggle || !nav) { return; }

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.setAttribute('data-open', String(open));
  }

  // Menu starts closed
  setMenu(false);

  toggle.addEventListener('click', function () {
    var isOpen = toggle.getAttribute('aria-expanded') === 'true';
    setMenu(!isOpen);
    if (!isOpen) {
      // Move focus to the first link so keyboard users can carry on
      var firstLink = nav.querySelector('a');
      if (firstLink) { firstLink.focus(); }
    }
  });

  // Escape closes the menu and returns focus to the button (WCAG 2.1.2 No Keyboard Trap)
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setMenu(false);
      toggle.focus();
    }
  });
})();
