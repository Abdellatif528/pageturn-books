/* =========================================================
   PageTurn Books – Book details page
   Reads the book id from the address (book.html?id=3),
   shows the book, and lets the user add it to the basket.
   The basket is stored in the browser (localStorage).
   ========================================================= */

(function () {
  'use strict';

  var area = document.getElementById('book-detail');
  var message = document.getElementById('basket-message');

  // 1. Get the id from the address bar
  var params = new URLSearchParams(window.location.search);
  var id = parseInt(params.get('id'), 10);
  var book = findBook(id);

  // 2. If the book does not exist, show a helpful message (WCAG 3.3.1)
  if (!book) {
    area.innerHTML =
      '<h1>Book not found</h1>' +
      '<p>Sorry, we could not find that book. It may have been removed.</p>' +
      '<p><a class="btn btn-primary" href="catalogue.html">Browse all books</a></p>';
    document.title = 'Book not found – PageTurn Books';
    return;
  }

  // 3. Update the page title and breadcrumb so users know where they are
  document.title = book.title + ' by ' + book.author + ' – PageTurn Books';
  document.getElementById('crumb-title').textContent = book.title;

  var stock = stockInfo(book.stock);
  var soldOut = book.stock === 0;

  // 4. Build the page. textContent is used for book data to avoid unsafe HTML.
  area.innerHTML =
    '<div class="book-detail">' +
      '<img class="detail-cover" width="200" height="300">' +
      '<div class="detail-info">' +
        '<h1 id="book-title"></h1>' +
        '<p class="detail-author">by <span id="book-author"></span></p>' +
        '<p class="detail-price" id="book-price"></p>' +
        '<p class="stock ' + stock.cls + '" id="book-stock"></p>' +
        '<form id="add-form" class="add-form" novalidate>' +
          '<label for="qty">Quantity</label>' +
          '<input type="number" id="qty" name="qty" min="1" max="10" value="1" inputmode="numeric">' +
          '<button type="submit" class="btn btn-primary" id="add-btn">Add to basket</button>' +
        '</form>' +
        '<h2>About this book</h2>' +
        '<p id="book-description"></p>' +
        '<h2>Details</h2>' +
        '<dl class="detail-list">' +
          '<dt>Genre</dt><dd id="book-genre"></dd>' +
          '<dt>First published</dt><dd id="book-year"></dd>' +
          '<dt>Pages</dt><dd id="book-pages"></dd>' +
        '</dl>' +
      '</div>' +
    '</div>';

  var img = area.querySelector('.detail-cover');
  img.src = book.image;
  img.alt = 'Cover of ' + book.title + ' by ' + book.author;

  document.getElementById('book-title').textContent = book.title;
  document.getElementById('book-author').textContent = book.author;
  document.getElementById('book-price').textContent = formatPrice(book.price);
  document.getElementById('book-stock').textContent = stock.text;
  document.getElementById('book-description').textContent = book.description;
  document.getElementById('book-genre').textContent = book.genreLabel;
  document.getElementById('book-year').textContent = book.year;
  document.getElementById('book-pages').textContent = book.pages;

  var form = document.getElementById('add-form');
  var qtyInput = document.getElementById('qty');
  var addBtn = document.getElementById('add-btn');

  // A sold-out book: explain in words and disable the button
  if (soldOut) {
    qtyInput.disabled = true;
    addBtn.disabled = true;
    addBtn.textContent = 'Out of stock';
  } else {
    qtyInput.max = Math.min(10, book.stock);
  }

  // 5. Add to basket
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var qty = parseInt(qtyInput.value, 10);
    var max = parseInt(qtyInput.max, 10);

    // Clear, specific error message (WCAG 3.3.1 and 3.3.3)
    if (isNaN(qty) || qty < 1 || qty > max) {
      qtyInput.setAttribute('aria-invalid', 'true');
      message.className = 'status-message error';
      message.textContent = 'Please choose a quantity between 1 and ' + max + '.';
      qtyInput.focus();
      return;
    }
    qtyInput.removeAttribute('aria-invalid');

    var basket = getBasket();
    var found = false;
    for (var i = 0; i < basket.length; i++) {
      if (basket[i].id === book.id) {
        basket[i].qty = Math.min(max, basket[i].qty + qty);
        found = true;
      }
    }
    if (!found) { basket.push({ id: book.id, qty: qty }); }
    saveBasket(basket);

    // Screen readers announce this message without moving focus
    message.className = 'status-message success';
    message.innerHTML = '';
    message.appendChild(document.createTextNode(
      qty + ' × ' + book.title + ' added to your basket. '));
    var link = document.createElement('a');
    link.href = 'basket.html';
    link.textContent = 'View basket';
    message.appendChild(link);
  });

  /* Basket helpers (shared idea with js/basket.js) */
  function getBasket() {
    try {
      return JSON.parse(localStorage.getItem('pageturnBasket')) || [];
    } catch (e) {
      return [];
    }
  }

  function saveBasket(basket) {
    try {
      localStorage.setItem('pageturnBasket', JSON.stringify(basket));
    } catch (e) {
      // Storage can be blocked (e.g. private browsing). The page still works.
    }
    if (window.updateBasketCount) { window.updateBasketCount(); }
  }
})();
