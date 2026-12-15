/* =========================================================
   PageTurn Books – search and filter (Catalogue page)
   - Search by title or author (also from the Home page search box)
   - Filter by genre and maximum price
   - Tells screen reader users how many books are shown
   Works by showing/hiding the book cards already in the page,
   so the full list is still there if JavaScript fails.
   ========================================================= */

(function () {
  'use strict';

  var form = document.getElementById('filter-form');
  var list = document.getElementById('book-list');
  var countMsg = document.getElementById('result-count');
  var noResults = document.getElementById('no-results');
  var searchInput = document.getElementById('filter-search');
  var priceSelect = document.getElementById('max-price');
  var clearBtn = document.getElementById('clear-filters');
  if (!form || !list) { return; }

  var cards = list.querySelectorAll('.book-card');

  // If the user searched from the Home page (catalogue.html?q=dickens), fill in the box
  var params = new URLSearchParams(window.location.search);
  if (params.get('q')) {
    searchInput.value = params.get('q');
  }

  function applyFilters() {
    var text = searchInput.value.trim().toLowerCase();
    var maxPrice = parseFloat(priceSelect.value);           // NaN means "any price"
    var genreBoxes = form.querySelectorAll('input[name="genre"]:checked');
    var genres = [];
    for (var g = 0; g < genreBoxes.length; g++) { genres.push(genreBoxes[g].value); }

    var shown = 0;
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      var title = card.querySelector('h3').textContent.toLowerCase();
      var author = card.querySelector('.author').textContent.toLowerCase();
      var price = parseFloat(card.getAttribute('data-price'));
      var genre = card.getAttribute('data-genre');

      var matchText = text === '' || title.indexOf(text) !== -1 || author.indexOf(text) !== -1;
      var matchPrice = isNaN(maxPrice) || price <= maxPrice;
      var matchGenre = genres.length === 0 || genres.indexOf(genre) !== -1;

      var visible = matchText && matchPrice && matchGenre;
      card.hidden = !visible;           // hidden also hides it from screen readers
      if (visible) { shown++; }
    }

    // Status message (aria-live in the HTML) – WCAG 4.1.3
    if (shown === 0) {
      countMsg.textContent = 'No books match your search.';
      noResults.hidden = false;
    } else {
      countMsg.textContent = 'Showing ' + shown + (shown === 1 ? ' book' : ' books') +
        (text ? ' for "' + searchInput.value.trim() + '"' : '');
      noResults.hidden = true;
    }
  }

  // Filters apply when the form is submitted (button or Enter key),
  // so results do not jump around while the user is still choosing (WCAG 3.2.2 On Input)
  form.addEventListener('submit', function (event) {
    event.preventDefault();
    applyFilters();
  });

  clearBtn.addEventListener('click', function () {
    form.reset();
    searchInput.value = '';
    applyFilters();
    searchInput.focus();
  });

  applyFilters();
})();
