/* =========================================================
   PageTurn Books – book data
   One shared list of books, used by the Book details page
   (and later by the basket and checkout).
   In a real shop this would come from a database.
   ========================================================= */

var BOOKS = [
  {
    id: 1,
    title: 'Pride and Prejudice',
    author: 'Jane Austen',
    genre: 'classic',
    genreLabel: 'Classic fiction',
    price: 7.99,
    stock: 12,
    pages: 432,
    year: 1813,
    image: 'images/pride-and-prejudice.svg',
    description: 'Elizabeth Bennet is clever, quick to judge and in no hurry to marry. When she meets the proud Mr Darcy, first impressions lead both of them astray. A witty story about love, family and changing your mind.'
  },
  {
    id: 2,
    title: 'Frankenstein',
    author: 'Mary Shelley',
    genre: 'gothic',
    genreLabel: 'Gothic',
    price: 6.49,
    stock: 8,
    pages: 280,
    year: 1818,
    image: 'images/frankenstein.svg',
    description: 'A young scientist, Victor Frankenstein, brings a creature to life and then abandons it. Often called the first science fiction novel, it asks what we owe to the things we create.'
  },
  {
    id: 3,
    title: 'Jane Eyre',
    author: 'Charlotte Brontë',
    genre: 'classic',
    genreLabel: 'Classic fiction',
    price: 8.50,
    stock: 2,
    pages: 532,
    year: 1847,
    image: 'images/jane-eyre.svg',
    description: 'An orphan grows into an independent young woman and becomes a governess at Thornfield Hall, where a dark secret waits. A powerful story of courage and self-respect.'
  },
  {
    id: 4,
    title: 'Great Expectations',
    author: 'Charles Dickens',
    genre: 'classic',
    genreLabel: 'Classic fiction',
    price: 5.99,
    stock: 15,
    pages: 544,
    year: 1861,
    image: 'images/great-expectations.svg',
    description: 'Pip, a poor village boy, suddenly receives a fortune from an unknown helper. As he tries to become a gentleman in London, he learns what really matters in life.'
  },
  {
    id: 5,
    title: 'The Time Machine',
    author: 'H. G. Wells',
    genre: 'scifi',
    genreLabel: 'Science fiction',
    price: 4.99,
    stock: 0,
    pages: 128,
    year: 1895,
    image: 'images/the-time-machine.svg',
    description: 'A Victorian inventor travels hundreds of thousands of years into the future and finds a world divided between two strange peoples. A short, gripping classic of science fiction.'
  },
  {
    id: 6,
    title: 'Little Women',
    author: 'Louisa May Alcott',
    genre: 'classic',
    genreLabel: 'Classic fiction',
    price: 6.99,
    stock: 9,
    pages: 512,
    year: 1868,
    image: 'images/little-women.svg',
    description: 'Meg, Jo, Beth and Amy March grow up together during the American Civil War. A warm story of sisters, ambition and family life.'
  }
];

/* Find a book by its id number. Returns undefined if not found. */
function findBook(id) {
  for (var i = 0; i < BOOKS.length; i++) {
    if (BOOKS[i].id === id) { return BOOKS[i]; }
  }
  return undefined;
}

/* Format a number as a UK price, e.g. 7.5 -> "£7.50" */
function formatPrice(amount) {
  return '£' + amount.toFixed(2);
}

/* Describe stock in words (never colour alone – WCAG 1.4.1) */
function stockInfo(stock) {
  if (stock === 0) { return { text: 'Out of stock', cls: 'out-of-stock' }; }
  if (stock <= 3) { return { text: 'Only ' + stock + ' left', cls: 'low-stock' }; }
  return { text: 'In stock', cls: 'in-stock' };
}
