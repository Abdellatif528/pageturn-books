/* =========================================================
   PageTurn Books – Checkout
   - Shows the order summary from the basket
   - Checks every field when "Place order" is pressed
   - Shows an error summary at the top (with links to each
     problem) and a message next to each field
   - Saves the order WITHOUT any card details, empties the
     basket and opens the confirmation page
   Accessibility: WCAG 3.3.1 Error Identification,
   3.3.2 Labels or Instructions, 3.3.3 Error Suggestion,
   1.3.5 Identify Input Purpose (autocomplete in the HTML)
   ========================================================= */

(function () {
  'use strict';

  var STORAGE_KEY = 'pageturnBasket';
  var FREE_DELIVERY_FROM = 20.00;
  var DELIVERY_COST = 2.99;

  var form = document.getElementById('checkout-form');
  var summary = document.getElementById('error-summary');
  var errorList = document.getElementById('error-list');
  var summaryContent = document.getElementById('checkout-summary-content');

  /* ---------- Basket and totals ---------- */
  function getBasket() {
    try {
      return (JSON.parse(localStorage.getItem(STORAGE_KEY)) || [])
        .filter(function (item) { return findBook(item.id); });
    } catch (e) { return []; }
  }

  function totals(items) {
    var subtotal = 0, count = 0;
    items.forEach(function (item) {
      subtotal += findBook(item.id).price * item.qty;
      count += item.qty;
    });
    var delivery = subtotal >= FREE_DELIVERY_FROM || subtotal === 0 ? 0 : DELIVERY_COST;
    return { subtotal: subtotal, delivery: delivery, total: subtotal + delivery, count: count };
  }

  var items = getBasket();

  // Nothing to buy: explain and offer a way back
  if (items.length === 0) {
    form.hidden = true;
    summaryContent.innerHTML =
      '<p>Your basket is empty, so there is nothing to pay for.</p>' +
      '<p><a class="btn btn-primary" href="catalogue.html">Browse books</a></p>';
    return;
  }

  // Build the order summary
  var t = totals(items);
  var listHtml = '<ul class="summary-items">';
  items.forEach(function (item) {
    var b = findBook(item.id);
    listHtml += '<li><span>' + escapeHtml(b.title) + ' × ' + item.qty + '</span><span>' +
      formatPrice(b.price * item.qty) + '</span></li>';
  });
  listHtml += '</ul>';
  summaryContent.innerHTML = listHtml +
    '<dl class="summary-list">' +
      '<dt>Subtotal</dt><dd>' + formatPrice(t.subtotal) + '</dd>' +
      '<dt>Delivery</dt><dd>' + (t.delivery === 0 ? 'Free' : formatPrice(t.delivery)) + '</dd>' +
      '<dt class="grand">Total to pay</dt><dd class="grand">' + formatPrice(t.total) + '</dd>' +
    '</dl>' +
    '<p><a href="basket.html">Change your basket</a></p>';
  document.getElementById('place-order').textContent = 'Place order and pay ' + formatPrice(t.total);

  /* ---------- Validation rules ----------
     Each rule returns an error message, or '' if the value is fine.
     Messages say what went wrong AND how to fix it (WCAG 3.3.3). */
  function val(id) { return document.getElementById(id).value.trim(); }

  var rules = [
    { id: 'full-name', check: function (v) {
        if (!v) { return 'Enter your full name'; }
        if (v.length < 2) { return 'Full name must be at least 2 characters'; }
        return '';
      } },
    { id: 'email', check: function (v) {
        if (!v) { return 'Enter your email address'; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { return 'Enter an email address in the correct format, like name@example.com'; }
        return '';
      } },
    { id: 'phone', check: function (v) {
        if (!v) { return ''; }   // optional
        if (!/^[0-9 +()-]{10,15}$/.test(v)) { return 'Enter a phone number, like 07700 900 982, or leave it empty'; }
        return '';
      } },
    { id: 'address1', check: function (v) { return v ? '' : 'Enter the first line of your address'; } },
    { id: 'town', check: function (v) { return v ? '' : 'Enter your town or city'; } },
    { id: 'postcode', check: function (v) {
        if (!v) { return 'Enter your postcode'; }
        if (!/^[A-Z]{1,2}[0-9][A-Z0-9]?\s?[0-9][A-Z]{2}$/i.test(v)) { return 'Enter a real UK postcode, like AL10 9AB'; }
        return '';
      } },
    { id: 'card-name', check: function (v) { return v ? '' : 'Enter the name shown on your card'; } },
    { id: 'card-number', check: function (v) {
        var digits = v.replace(/[\s-]/g, '');
        if (!digits) { return 'Enter your card number'; }
        if (!/^[0-9]{13,19}$/.test(digits)) { return 'Card number must be between 13 and 19 digits'; }
        if (!luhn(digits)) { return 'Check your card number – it does not look right'; }
        return '';
      } },
    { id: 'expiry', check: function (v) {
        if (!v) { return 'Enter the expiry date'; }
        var m = /^(0[1-9]|1[0-2])\s?\/\s?([0-9]{2})$/.exec(v);
        if (!m) { return 'Enter the expiry date as month and year, like 08/28'; }
        var now = new Date();
        var expEnd = new Date(2000 + parseInt(m[2], 10), parseInt(m[1], 10), 1); // first day after expiry month
        if (expEnd <= now) { return 'The expiry date must be in the future'; }
        return '';
      } },
    { id: 'cvc', check: function (v) {
        if (!v) { return 'Enter the security code'; }
        if (!/^[0-9]{3,4}$/.test(v)) { return 'Security code must be 3 or 4 digits'; }
        return '';
      } },
    { id: 'terms', check: function () {
        return document.getElementById('terms').checked ? '' : 'Confirm that you agree to the terms of sale';
      } }
  ];

  /* Luhn check: catches most mistyped card numbers */
  function luhn(num) {
    var sum = 0, dbl = false;
    for (var i = num.length - 1; i >= 0; i--) {
      var d = parseInt(num.charAt(i), 10);
      if (dbl) { d *= 2; if (d > 9) { d -= 9; } }
      sum += d; dbl = !dbl;
    }
    return sum % 10 === 0;
  }

  /* ---------- Show / clear errors ---------- */
  function showFieldError(id, msg) {
    var input = document.getElementById(id);
    var errorEl = document.getElementById(id + '-error');
    var field = input.closest('.field');
    var hintId = input.getAttribute('data-hint') || (document.getElementById(id + '-hint') ? id + '-hint' : '');

    if (msg) {
      errorEl.innerHTML = '<span class="visually-hidden">Error:</span> ' + escapeHtml(msg);
      errorEl.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      // Screen readers read the hint and the error when the field gets focus
      input.setAttribute('aria-describedby', (hintId ? hintId + ' ' : '') + id + '-error');
      if (field) { field.classList.add('field-error'); }
    } else {
      errorEl.hidden = true;
      errorEl.textContent = '';
      input.removeAttribute('aria-invalid');
      if (hintId) { input.setAttribute('aria-describedby', hintId); } else { input.removeAttribute('aria-describedby'); }
      if (field) { field.classList.remove('field-error'); }
    }
  }

  function validateAll() {
    var errors = [];
    rules.forEach(function (rule) {
      var msg = rule.check(val(rule.id));
      showFieldError(rule.id, msg);
      if (msg) { errors.push({ id: rule.id, msg: msg }); }
    });
    return errors;
  }

  // Re-check a field when the user leaves it, but only if it already showed an error.
  // This avoids shouting errors at people before they have finished typing.
  rules.forEach(function (rule) {
    var input = document.getElementById(rule.id);
    var evt = input.type === 'checkbox' ? 'change' : 'blur';
    input.addEventListener(evt, function () {
      if (input.getAttribute('aria-invalid') === 'true') {
        showFieldError(rule.id, rule.check(val(rule.id)));
      }
    });
  });

  /* ---------- Submit ---------- */
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var errors = validateAll();

    if (errors.length > 0) {
      errorList.innerHTML = '';
      errors.forEach(function (err) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + err.id;
        a.textContent = err.msg;
        // Clicking a link in the summary moves focus straight to the field
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var target = document.getElementById(err.id);
          target.focus();
          target.scrollIntoView({ block: 'center' });
        });
        li.appendChild(a);
        errorList.appendChild(li);
      });
      summary.hidden = false;
      document.title = 'Error: Checkout – PageTurn Books';   // the page title also warns of errors
      summary.focus();                                       // screen readers read the summary first
      return;
    }

    summary.hidden = true;
    document.title = 'Checkout – PageTurn Books';

    // Save only what the confirmation page needs.
    // Card details are NEVER stored (data minimisation – UK GDPR Article 5).
    var order = {
      number: 'PT-' + Date.now().toString().slice(-8),
      date: new Date().toISOString(),
      name: val('full-name'),
      email: val('email'),
      address: [val('address1'), val('address2'), val('town'), val('postcode').toUpperCase()]
        .filter(function (x) { return x; }),
      items: items,
      totals: totals(items),
      marketing: document.getElementById('marketing').checked
    };
    try {
      sessionStorage.setItem('pageturnLastOrder', JSON.stringify(order));
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) { /* storage blocked – the confirmation page will explain */ }

    window.location.href = 'confirmation.html';
  });

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
})();
