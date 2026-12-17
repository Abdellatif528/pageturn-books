# PageTurn Books – accessible online bookshop (team prototype)

A high-fidelity prototype of a small online bookshop, built with HTML, CSS and JavaScript to WCAG 2.2 level AA.

**Live site:** https://abdellatif528.github.io/pageturn-books/

## How to run
Open `index.html` in a web browser. No installation is needed.

## Who did what
| Team member | Role | Files |
|---|---|---|
| Abdellatif Bettayeb (Person 1) | Layout, navigation and shared stylesheet (planned role); then all remaining pages, display settings, testing (WAVE, Lighthouse, keyboard, zoom, VoiceOver) and fixes | `index.html`, `catalogue.html`, `book.html`, `basket.html`, `checkout.html`, `confirmation.html`, `accessibility.html`, `privacy.html`, `contact.html`, `css/style.css`, `js/`, `images/` |

## Accessibility features (Abdellatif Bettayeb)
- Skip link, landmarks (`header`, `nav`, `main`, `footer`) and headings in order
- Alt text on every book cover
- Colour contrast at least 4.5:1, visible focus outline
- Current page marked with `aria-current="page"`
- Mobile menu button with `aria-expanded`; Escape closes it
- Stock shown in words and a symbol, not by colour alone
- Layout reflows to one column on small screens
- "Display settings" toolbar on every page: text size, high contrast, easy-read font, highlighted links (saved between visits)
