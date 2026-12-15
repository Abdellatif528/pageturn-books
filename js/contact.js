/* =========================================================
   PageTurn Books – Contact form
   Same accessible error pattern as the checkout:
   error summary with links + message next to each field.
   Also a live character counter for the message box.
   ========================================================= */

(function () {
  'use strict';

  var form = document.getElementById('contact-form');
  if (!form) { return; }
  var summary = document.getElementById('error-summary');
  var list = document.getElementById('error-list');
  var sent = document.getElementById('sent-message');
  var message = document.getElementById('c-message');
  var counter = document.getElementById('c-message-count');
  var MAX = 1000;

  var rules = [
    { id: 'c-name', check: function (v) { return v ? '' : 'Enter your name'; } },
    { id: 'c-email', check: function (v) {
        if (!v) { return 'Enter your email address'; }
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Enter an email address in the correct format, like name@example.com';
      } },
    { id: 'c-topic', check: function (v) { return v ? '' : 'Choose what your message is about'; } },
    { id: 'c-message', check: function (v) {
        if (!v) { return 'Enter your message'; }
        if (v.length > MAX) { return 'Your message must be 1,000 characters or fewer'; }
        return '';
      } }
  ];

  // Character counter. The visible counter updates on every key press,
  // but screen readers are only told at a few points (100, 50, 0 left,
  // and when over the limit), so they are not interrupted all the time.
  var announcer = document.getElementById('c-message-announce');
  var lastSaid = null;
  function updateCount() {
    var left = MAX - message.value.length;
    var text = left >= 0
      ? 'You have ' + left.toLocaleString('en-GB') + ' characters left'
      : 'You have ' + Math.abs(left).toLocaleString('en-GB') + ' characters too many';
    counter.textContent = text;
    counter.classList.toggle('over-limit', left < 0);
    var point = left < 0 ? 'over' : left === 0 ? 0 : left <= 50 ? 50 : left <= 100 ? 100 : null;
    if (point !== null && point !== lastSaid) { announcer.textContent = text; }
    lastSaid = point;
  }
  message.addEventListener('input', updateCount);

  function showError(id, msg) {
    var input = document.getElementById(id);
    var err = document.getElementById(id + '-error');
    var field = input.closest('.field');
    var described = [];
    if (document.getElementById(id + '-hint')) { described.push(id + '-hint'); }
    if (id === 'c-message') { described.push('c-message-count'); }
    if (msg) {
      err.innerHTML = '<span class="visually-hidden">Error:</span> ';
      err.appendChild(document.createTextNode(msg));
      err.hidden = false;
      input.setAttribute('aria-invalid', 'true');
      described.unshift(id + '-error');
      field.classList.add('field-error');
    } else {
      err.hidden = true;
      input.removeAttribute('aria-invalid');
      field.classList.remove('field-error');
    }
    if (described.length) { input.setAttribute('aria-describedby', described.join(' ')); }
    else { input.removeAttribute('aria-describedby'); }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var errors = [];
    rules.forEach(function (r) {
      var msg = r.check(document.getElementById(r.id).value.trim());
      showError(r.id, msg);
      if (msg) { errors.push({ id: r.id, msg: msg }); }
    });

    if (errors.length) {
      list.innerHTML = '';
      errors.forEach(function (err) {
        var li = document.createElement('li');
        var a = document.createElement('a');
        a.href = '#' + err.id;
        a.textContent = err.msg;
        a.addEventListener('click', function (ev) {
          ev.preventDefault();
          document.getElementById(err.id).focus();
        });
        li.appendChild(a);
        list.appendChild(li);
      });
      sent.hidden = true;
      summary.hidden = false;
      document.title = 'Error: Contact us – PageTurn Books';
      summary.focus();
      return;
    }

    // Success: nothing is sent in the prototype
    summary.hidden = true;
    document.title = 'Message sent – PageTurn Books';
    form.reset();
    updateCount();
    sent.hidden = false;
    sent.focus();
  });
})();
