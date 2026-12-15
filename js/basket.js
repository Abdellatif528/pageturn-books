/* =========================================================
   PageTurn Books – Basket page
   - Lists the books saved in the basket (localStorage)
   - Change quantity (− / + buttons or typing), remove items
   - Shows subtotal, delivery and total before checkout,
     so there are no hidden costs (fair and honest design)
   ========================================================= */

(function () {
  'use strict';

  var STORAGE_KEY = 'pageturnBasket';
  var FREE_DELIVERY_FROM = 20.00;
  var DELIVERY_COST = 2.99;

  var area = document.getElementById('basket-area');
  var status = document.getElementById('basket-status');
  var heading = document.getElementById('basket-title');

  /* ---------- Storage helpers ---------- */
  function getBasket() {
    try {
      var items = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      // Keep only books that still exist
      return items.filter(function (item) { return findBook(item.id); });
    } catch (e) {
      return [];
    }
  }

  function saveBasket(items) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); } catch (e) { /* storage blocked */ }
    if (window.updateBasketCount) { window.updateBasketCount(); }
  }

  function announce(text, type) {
    status.className = 'status-message ' + (type || 'success');
    status.textContent = text;
  }

  /* ---------- Totals ---------- */
  function totals(items) {
    var subtotal = 0, count = 0;
    items.forEach(function (item) {
      subtotal += findBook(item.id).price * item.qty;
      count += item.qty;
    });
    var delivery = subtotal >= FREE_DELIVERY_FROM || subtotal === 0 ? 0 : DELIVERY_COST;
    return { subtotal: subtotal, delivery: delivery, total: subtotal + delivery, count: count };
  }

  /* ---------- Build the page ---------- */
  function render() {
    var items = getBasket();
    area.innerHTML = '';

    // Empty basket
    if (items.length === 0) {
      var empty = document.createElement('div');
      empty.className = 'empty-basket';
      empty.innerHTML =
        '<h2>Your basket is empty</h2>' +
        '<p>Browse our books and press "Add to basket" on any book you would like.</p>' +
        '<p><a class="btn btn-primary" href="catalogue.html">Browse books</a></p>';
      area.appendChild(empty);
      return;
    }

    // A real data table with a caption and column headers,
    // so screen readers can tell which number is which (WCAG 1.3.1)
    var table = document.createElement('table');
    table.className = 'basket-table';
    table.innerHTML =
      '<caption class="visually-hidden">Books in your basket, with price, quantity and line total</caption>' +
      '<thead><tr>' +
        '<th scope="col">Book</th>' +
        '<th scope="col" class="num">Price</th>' +
        '<th scope="col">Quantity</th>' +
        '<th scope="col" class="num">Total</th>' +
        '<th scope="col"><span class="visually-hidden">Remove</span></th>' +
      '</tr></thead><tbody></tbody>';
    var tbody = table.querySelector('tbody');

    items.forEach(function (item) {
      var book = findBook(item.id);
      var max = Math.min(10, book.stock);
      var row = document.createElement('tr');

      // Book cell (cover + title link + author)
      var bookCell = document.createElement('th');
      bookCell.scope = 'row';
      bookCell.className = 'book-cell';
      var img = document.createElement('img');
      img.src = book.image;
      img.alt = '';                       // decorative here: the title is written next to it
      img.width = 60; img.height = 90;
      var info = document.createElement('div');
      var link = document.createElement('a');
      link.href = 'book.html?id=' + book.id;
      link.textContent = book.title;
      var author = document.createElement('span');
      author.className = 'author';
      author.textContent = book.author;
      info.appendChild(link);
      info.appendChild(author);
      var cellWrap = document.createElement('div');
      cellWrap.className = 'book-cell-inner';
      cellWrap.appendChild(img);
      cellWrap.appendChild(info);
      bookCell.appendChild(cellWrap);
      row.appendChild(bookCell);

      // Price
      var priceCell = document.createElement('td');
      priceCell.className = 'num';
      priceCell.setAttribute('data-label', 'Price');
      priceCell.textContent = formatPrice(book.price);
      row.appendChild(priceCell);

      // Quantity: − button, number box, + button.
      // Each button names the book so screen reader users know which one it changes.
      var qtyCell = document.createElement('td');
      qtyCell.setAttribute('data-label', 'Quantity');
      var qtyWrap = document.createElement('div');
      qtyWrap.className = 'qty-control';

      var minus = makeButton('−', 'Decrease quantity of ' + book.title);
      minus.disabled = item.qty <= 1;
      var input = document.createElement('input');
      input.type = 'number';
      input.min = 1; input.max = max;
      input.value = item.qty;
      input.id = 'qty-' + book.id;
      input.setAttribute('inputmode', 'numeric');
      input.setAttribute('aria-label', 'Quantity of ' + book.title);
      var plus = makeButton('+', 'Increase quantity of ' + book.title);
      plus.disabled = item.qty >= max;

      minus.addEventListener('click', function () { setQty(book.id, item.qty - 1, input.id); });
      plus.addEventListener('click', function () { setQty(book.id, item.qty + 1, input.id); });
      // Typing a number: only update when the user leaves the box or presses Enter (WCAG 3.2.2)
      input.addEventListener('change', function () {
        var n = parseInt(input.value, 10);
        if (isNaN(n) || n < 1 || n > max) {
          input.value = item.qty;
          announce('Please choose a quantity between 1 and ' + max + ' for ' + book.title + '.', 'error');
          return;
        }
        setQty(book.id, n, input.id);
      });

      qtyWrap.appendChild(minus);
      qtyWrap.appendChild(input);
      qtyWrap.appendChild(plus);
      qtyCell.appendChild(qtyWrap);
      if (book.stock <= 3) {
        var note = document.createElement('span');
        note.className = 'stock-note';
        note.textContent = 'Only ' + book.stock + ' in stock';
        qtyCell.appendChild(note);
      }
      row.appendChild(qtyCell);

      // Line total
      var lineCell = document.createElement('td');
      lineCell.className = 'num line-total';
      lineCell.setAttribute('data-label', 'Total');
      lineCell.textContent = formatPrice(book.price * item.qty);
      row.appendChild(lineCell);

      // Remove
      var removeCell = document.createElement('td');
      var remove = makeButton('Remove', 'Remove ' + book.title + ' from basket');
      remove.className = 'btn-link';
      remove.addEventListener('click', function () { removeItem(book.id); });
      removeCell.appendChild(remove);
      row.appendChild(removeCell);

      tbody.appendChild(row);
    });

    area.appendChild(table);

    // Summary box – every cost is shown before the user commits to buying
    var t = totals(items);
    var summary = document.createElement('section');
    summary.className = 'basket-summary';
    summary.setAttribute('aria-labelledby', 'summary-title');
    var deliveryText = t.delivery === 0 ? 'Free' : formatPrice(t.delivery);
    var hint = t.delivery === 0
      ? '<p class="delivery-hint">✓ You qualify for free UK delivery.</p>'
      : '<p class="delivery-hint">Spend ' + formatPrice(FREE_DELIVERY_FROM - t.subtotal) +
        ' more for free UK delivery.</p>';
    summary.innerHTML =
      '<h2 id="summary-title">Order summary</h2>' +
      '<dl class="summary-list">' +
        '<dt>Items</dt><dd>' + t.count + '</dd>' +
        '<dt>Subtotal</dt><dd>' + formatPrice(t.subtotal) + '</dd>' +
        '<dt>Delivery</dt><dd>' + deliveryText + '</dd>' +
        '<dt class="grand">Total to pay</dt><dd class="grand">' + formatPrice(t.total) + '</dd>' +
      '</dl>' + hint +
      '<p class="vat-note">All prices include VAT where it applies. You can check everything again before you pay.</p>' +
      '<div class="summary-actions">' +
        '<a class="btn btn-primary" href="checkout.html">Go to checkout</a>' +
        '<a class="btn btn-secondary" href="catalogue.html">Continue shopping</a>' +
      '</div>';
    area.appendChild(summary);
  }

  function makeButton(text, label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'qty-btn';
    b.textContent = text;
    b.setAttribute('aria-label', label);
    return b;
  }

  /* ---------- Actions ---------- */
  function setQty(id, qty, focusId) {
    var items = getBasket();
    var book = findBook(id);
    items.forEach(function (item) { if (item.id === id) { item.qty = qty; } });
    saveBasket(items);
    render();
    var t = totals(getBasket());
    announce('Quantity of ' + book.title + ' changed to ' + qty + '. New total ' + formatPrice(t.total) + '.');
    // Keep keyboard focus in the same place after the table is rebuilt (WCAG 2.4.3 Focus Order)
    var el = document.getElementById(focusId);
    if (el) { el.focus(); }
  }

  function removeItem(id) {
    var book = findBook(id);
    var items = getBasket().filter(function (item) { return item.id !== id; });
    saveBasket(items);
    render();
    announce(book.title + ' was removed from your basket.');
    // The button the user pressed has gone, so move focus to the page heading
    heading.focus();
  }

  render();
})();
