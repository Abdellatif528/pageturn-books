/* =========================================================
   PageTurn Books – Order confirmation
   Shows the order saved by checkout.js (sessionStorage).
   ========================================================= */

(function () {
  'use strict';

  var area = document.getElementById('confirmation-area');
  var order = null;
  try { order = JSON.parse(sessionStorage.getItem('pageturnLastOrder')); } catch (e) { order = null; }

  if (!order) {
    area.innerHTML =
      '<h1>No recent order</h1>' +
      '<p>We could not find a recent order in this browser window.</p>' +
      '<p><a class="btn btn-primary" href="catalogue.html">Browse books</a></p>';
    return;
  }

  // Build the page with createElement/textContent so that names typed
  // by the user are never treated as HTML (safe output).
  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text !== undefined) { e.textContent = text; }
    if (cls) { e.className = cls; }
    return e;
  }

  area.innerHTML = '';

  // Confirmation panel: the most important information first
  var panel = el('div', undefined, 'confirm-panel');
  var h1 = el('h1', 'Order confirmed');
  h1.id = 'confirm-title';
  h1.tabIndex = -1;
  panel.appendChild(h1);
  var num = el('p', 'Your order number is ', 'order-number');
  num.appendChild(el('strong', order.number));
  panel.appendChild(num);
  area.appendChild(panel);

  var first = order.name.split(' ')[0];
  area.appendChild(el('p', 'Thank you, ' + first + '. We have sent a confirmation email to ' + order.email +
    ' (in this prototype no email is really sent).'));

  area.appendChild(el('h2', 'What happens next'));
  var next = el('ol');
  next.appendChild(el('li', 'We pack your books within 1 working day.'));
  next.appendChild(el('li', 'Royal Mail delivers them in 2 to 4 working days.'));
  next.appendChild(el('li', 'You can return any book within 30 days for a full refund.'));
  area.appendChild(next);

  // Order details table
  area.appendChild(el('h2', 'Your order'));
  var table = el('table', undefined, 'basket-table confirm-table');
  var cap = el('caption', 'Books ordered, quantity and price', 'visually-hidden');
  table.appendChild(cap);
  var thead = el('thead');
  var hr = el('tr');
  ['Book', 'Quantity', 'Price'].forEach(function (h, i) {
    var th = el('th', h);
    th.scope = 'col';
    if (i > 0) { th.className = 'num'; }
    hr.appendChild(th);
  });
  thead.appendChild(hr);
  table.appendChild(thead);
  var tbody = el('tbody');
  order.items.forEach(function (item) {
    var b = findBook(item.id);
    if (!b) { return; }
    var tr = el('tr');
    var th = el('th', b.title + ' by ' + b.author);
    th.scope = 'row';
    tr.appendChild(th);
    var q = el('td', String(item.qty), 'num'); q.setAttribute('data-label', 'Quantity'); tr.appendChild(q);
    var p = el('td', formatPrice(b.price * item.qty), 'num'); p.setAttribute('data-label', 'Price'); tr.appendChild(p);
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  area.appendChild(table);

  var dl = el('dl', undefined, 'summary-list confirm-totals');
  dl.appendChild(el('dt', 'Subtotal'));
  dl.appendChild(el('dd', formatPrice(order.totals.subtotal)));
  dl.appendChild(el('dt', 'Delivery'));
  dl.appendChild(el('dd', order.totals.delivery === 0 ? 'Free' : formatPrice(order.totals.delivery)));
  dl.appendChild(el('dt', 'Total paid', 'grand'));
  dl.appendChild(el('dd', formatPrice(order.totals.total), 'grand'));
  area.appendChild(dl);

  area.appendChild(el('h2', 'Delivery address'));
  var addr = el('address');
  order.address.forEach(function (line, i) {
    if (i > 0) { addr.appendChild(document.createElement('br')); }
    addr.appendChild(document.createTextNode(line));
  });
  area.appendChild(addr);

  var choice = el('p', order.marketing
    ? 'You chose to receive emails about new books. You can unsubscribe at any time.'
    : 'You will not receive marketing emails from us.', 'small-note');
  area.appendChild(choice);

  var actions = el('p');
  var more = el('a', 'Continue shopping', 'btn btn-primary');
  more.href = 'catalogue.html';
  actions.appendChild(more);
  area.appendChild(actions);

  document.title = 'Order ' + order.number + ' confirmed – PageTurn Books';
  // Move focus to the main message so screen reader users hear it first
  h1.focus();
})();
