# PageTurn Books – accessible online bookshop (team prototype)

A high-fidelity prototype of a small online bookshop, built with HTML, CSS and JavaScript to WCAG 2.2 level AA.

## How to run
Open `index.html` in a web browser. No installation is needed.

## Who did what
| Team member | Role | Files |
|---|---|---|
| Person 1 (your name) | Layout, navigation, Home, Catalogue and Book details pages, search and filter, shared stylesheet | `index.html`, `catalogue.html`, `book.html`, `css/style.css`, `js/nav.js`, `js/books.js`, `js/book.js`, `js/search.js`, `basket.html`, `js/basket.js`, `checkout.html`, `js/checkout.js`, `confirmation.html`, `js/confirmation.js`, `js/toolbar.js`, `accessibility.html`, `privacy.html`, `contact.html`, `js/contact.js`, `images/` |

## Accessibility features (Person 1)
- Skip link, landmarks (`header`, `nav`, `main`, `footer`) and headings in order
- Alt text on every book cover
- Colour contrast at least 4.5:1, visible focus outline
- Current page marked with `aria-current="page"`
- Mobile menu button with `aria-expanded`; Escape closes it
- Stock shown in words and a symbol, not by colour alone
- Layout reflows to one column on small screens
- "Display settings" toolbar on every page: text size, high contrast, easy-read font, highlighted links (saved between visits)
