/* =========================================================
   PageTurn Books – accessibility toolbar ("Display settings")
   Lets users change how the site looks:
   - Text size: Normal, Large, Extra large
   - High contrast colours
   - Easy-read font (wider spacing, helpful for some people
     with dyslexia or low vision)
   - Underline and highlight all links
   Choices are remembered (localStorage) on every page.

   This file is loaded in the <head> of every page, so the
   saved settings are applied BEFORE the page is drawn
   (no flash of the wrong style). The button and panel are
   added to the header once the page has loaded.
   ========================================================= */

(function () {
  'use strict';

  var KEY = 'pageturnDisplay';
  var DEFAULTS = { size: 'normal', contrast: false, readable: false, links: false };
  var root = document.documentElement;

  /* ---------- Load and apply saved settings (runs immediately) ---------- */
  function load() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      if (saved) {
        return {
          size: saved.size || 'normal',
          contrast: !!saved.contrast,
          readable: !!saved.readable,
          links: !!saved.links
        };
      }
    } catch (e) { /* ignore */ }
    return { size: DEFAULTS.size, contrast: false, readable: false, links: false };
  }

  function save(s) {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* storage blocked */ }
  }

  function apply(s) {
    root.classList.remove('text-large', 'text-xlarge');
    if (s.size === 'large') { root.classList.add('text-large'); }
    if (s.size === 'xlarge') { root.classList.add('text-xlarge'); }
    root.classList.toggle('high-contrast', s.contrast);
    root.classList.toggle('readable-font', s.readable);
    root.classList.toggle('highlight-links', s.links);
  }

  var settings = load();
  apply(settings);

  /* ---------- Build the button and panel (after the page loads) ---------- */
  function build() {
    var header = document.querySelector('.header-inner');
    if (!header) { return; }

    var wrap = document.createElement('div');
    wrap.className = 'a11y-tools';

    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'a11y-toggle';
    button.id = 'a11y-toggle';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'a11y-panel');
    button.innerHTML = '<span aria-hidden="true" class="a11y-icon">Aa</span> Display settings';

    var panel = document.createElement('div');
    panel.className = 'a11y-panel';
    panel.id = 'a11y-panel';
    panel.hidden = true;
    panel.setAttribute('role', 'group');
    panel.setAttribute('aria-labelledby', 'a11y-title');
    panel.innerHTML =
      '<h2 id="a11y-title" class="a11y-title">Display settings</h2>' +
      '<p class="a11y-intro">Change how this website looks. Your choices are saved for your next visit.</p>' +

      '<fieldset class="a11y-group">' +
        '<legend>Text size</legend>' +
        radio('size', 'normal', 'Normal') +
        radio('size', 'large', 'Large') +
        radio('size', 'xlarge', 'Extra large') +
      '</fieldset>' +

      '<fieldset class="a11y-group">' +
        '<legend>Colours and reading</legend>' +
        checkbox('contrast', 'High contrast (yellow and white on black)') +
        checkbox('readable', 'Easy-read font with wider spacing') +
        checkbox('links', 'Underline and highlight all links') +
      '</fieldset>' +

      '<div class="a11y-actions">' +
        '<button type="button" class="btn btn-secondary" id="a11y-reset">Reset to default</button>' +
        '<button type="button" class="btn btn-primary" id="a11y-close">Close</button>' +
      '</div>' +
      '<p id="a11y-status" class="visually-hidden" role="status" aria-live="polite"></p>';

    wrap.appendChild(button);
    wrap.appendChild(panel);
    // Place it just before the menu button / navigation
    header.insertBefore(wrap, header.querySelector('.menu-toggle') || header.querySelector('nav'));

    var status = panel.querySelector('#a11y-status');

    // Show the current settings in the form
    function syncForm() {
      panel.querySelector('input[name="size"][value="' + settings.size + '"]').checked = true;
      panel.querySelector('#opt-contrast').checked = settings.contrast;
      panel.querySelector('#opt-readable').checked = settings.readable;
      panel.querySelector('#opt-links').checked = settings.links;
    }
    syncForm();

    // Changes apply straight away. This is a settings panel the user opened on purpose,
    // so changing the page here is expected (WCAG 3.2.2 allows this).
    panel.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'size') {
        settings.size = t.value;
        say('Text size set to ' + t.parentNode.textContent.trim() + '.');
      } else if (t.id === 'opt-contrast') {
        settings.contrast = t.checked;
        say('High contrast ' + (t.checked ? 'on.' : 'off.'));
      } else if (t.id === 'opt-readable') {
        settings.readable = t.checked;
        say('Easy-read font ' + (t.checked ? 'on.' : 'off.'));
      } else if (t.id === 'opt-links') {
        settings.links = t.checked;
        say('Link highlighting ' + (t.checked ? 'on.' : 'off.'));
      }
      apply(settings);
      save(settings);
    });

    panel.querySelector('#a11y-reset').addEventListener('click', function () {
      settings = { size: 'normal', contrast: false, readable: false, links: false };
      apply(settings);
      save(settings);
      syncForm();
      say('Display settings reset to default.');
    });

    function open() {
      panel.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      panel.querySelector('input:checked, input').focus();
    }
    function close(returnFocus) {
      panel.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      if (returnFocus) { button.focus(); }
    }

    button.addEventListener('click', function () {
      if (panel.hidden) { open(); } else { close(false); }
    });
    panel.querySelector('#a11y-close').addEventListener('click', function () { close(true); });

    // Escape closes the panel and returns focus to the button (no keyboard trap)
    panel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.stopPropagation(); close(true); }
    });

    // Clicking outside the panel closes it
    document.addEventListener('click', function (e) {
      if (!panel.hidden && !wrap.contains(e.target)) { close(false); }
    });

    function say(msg) {
      status.textContent = '';
      // Small delay so screen readers notice the new message
      setTimeout(function () { status.textContent = msg; }, 50);
    }
  }

  function radio(name, value, label) {
    var id = 'opt-' + name + '-' + value;
    return '<div class="a11y-option"><input type="radio" name="' + name + '" id="' + id +
      '" value="' + value + '"><label for="' + id + '">' + label + '</label></div>';
  }
  function checkbox(key, label) {
    var id = 'opt-' + key;
    return '<div class="a11y-option"><input type="checkbox" id="' + id + '"><label for="' + id + '">' +
      label + '</label></div>';
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
