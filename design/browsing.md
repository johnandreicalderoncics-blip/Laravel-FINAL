## Product browsing

Goal: a customer finds a product and puts it in the cart in as few taps as possible. · Frequency: every visit; it is the storefront's home screen. · Surfaces: phone browser first, then tablet and desktop widths.

Context: [APPLE_DESIGN.md](../APPLE_DESIGN.md). Web app (React 19 + Tailwind 4), so `hig:` rules are applied in spirit and icons come from Lucide, not SF Symbols.

### Structure
| Width | Entry point | Container | Primary action | Way back |
|---|---|---|---|---|
| Phone | Shop, first item in the bottom bar; also the site's `/` route | Scrolling grid, 2 columns | Add (on each card) | Browser back; Shop item returns to the top of the list |
| Tablet | Shop in the top header | Grid, 3 columns | Add | same |
| Desktop | Shop in the top header | Grid, 4 columns, content capped at a readable max width | Add | same |

Product detail is a separate page (`/products/{id}`), reached by tapping a card's image or name. It is a push, not a modal, so the URL is shareable and browser back works.

### Screens

#### Shop (product list)

```
┌──────────────────────────────┐
│ Shop                         │  page title
│ ┌──────────────────────────┐ │
│ │ ⌕ Search products        │ │  search field
│ └──────────────────────────┘ │
│ (All) (Drinks) (Snacks) (…)→ │  category chips, scroll sideways
│ 24 products   [In stock] [⇅] │  count · toggle · sort menu
│ ┌───────────┐ ┌───────────┐  │
│ │           │ │           │  │
│ │   image   │ │   image   │  │  square image
│ │           │ │           │  │
│ │ Name      │ │ Name      │  │
│ │ ₱120.00   │ │ ₱85.00    │  │
│ │     [Add] │ │  [− 2 +]  │  │  Add becomes a stepper
│ └───────────┘ └───────────┘  │
│ ┌───────────┐ ┌───────────┐  │
│ │   image   │ │  (dimmed) │  │
│ │ Name      │ │ Name      │  │
│ │ ₱45.00    │ │ ₱60.00    │  │
│ │     [Add] │ │ Out of    │  │
│ │           │ │ stock     │  │
│ └───────────┘ └───────────┘  │
├──────────────────────────────┤
│  Shop   Cart(3)  Orders  Me  │  bottom bar
└──────────────────────────────┘
```

- Components:
  - **Grid of cards** for image-led items (hig:collections#Best-practices). Square image area, name (up to 2 lines), price, then the action.
  - **Search field** at the top, filtering by product name as the customer types; placeholder states the scope (hig:searching#Best-practices, hig:search-fields).
  - **Category chips** in one horizontally scrolling row, "All" first and selected by default. Not a segmented control: categories are admin-managed and can exceed the roughly five options a segmented control suits (hig:segmented-controls#Best-practices). Single selection.
  - **In stock toggle** as a chip-style toggle button with a visible on state (hig:toggles).
  - **Sort menu** showing the current choice: Featured (default order), Price: Low to High, Price: High to Low, Newest (hig:pop-up-buttons).
  - **Add button** on each card, orange fill. Once the product is in the cart it becomes a stepper showing the quantity (hig:steppers). Decreasing from 1 removes the item and brings the Add button back. The + side disables when the quantity reaches `available_quantity`.
  - **Cart badge** on the bottom bar's Cart item shows the number of items and updates immediately.
- Icons (Lucide): `search`, `x` (clear search), `arrow-up-down` (sort), `plus`, `minus`, `shopping-cart`, `image` (photo placeholder).
- Product without a photo: neutral surface with the `image` icon centered. Same size as a real photo so the grid doesn't jump.
- Guests: browsing, search and detail work without an account. Tapping Add while logged out goes to the login page and returns to the same product afterwards.
- Filter state lives in the URL query (`?category=…&q=…&sort=…&in_stock=1`) so back, refresh and shared links keep it.
- States:
  - Loading: placeholder cards in the grid's shape, shown at once (hig:loading#Best-practices). No full-page spinner.
  - Empty catalog: "No products yet" / "Check back soon."
  - No results: "No results for “{query}”" / "Check the spelling or try another category." with a **Clear Filters** button (hig:writing#Best-practices).
  - Error: "Couldn't load products" / "Check your connection and try again." with a **Try Again** button. Filters stay as they were.
  - Out of stock: card stays in place, image dimmed, the text "Out of stock" replaces the Add button. Never shown by color alone (hig:accessibility#Vision). Hidden entirely when the In stock toggle is on.
  - Low stock (quantity at or below `reorder_level`): "Only {n} left" under the price.
  - Add fails (stock changed meanwhile): the quantity reverts and a short message says "Only {n} left in stock."
  - Many products: load 24 at a time with a **Show More** button at the end, not infinite scroll, so the footer and bottom bar stay reachable.
  - Long names: wrap to 2 lines, then truncate; full name on the detail page.
  - Large text (browser at 200%): the grid drops to 1 column on phones instead of truncating prices or buttons.
  - Dark appearance: image placeholders and card surfaces use the raised-surface token; no pure-white image backgrounds.
  - Reduced motion: the Add-to-stepper change and badge update happen without animation.
- Copy: title "Shop" · search placeholder "Search products" · buttons "Add", "Show More", "Clear Filters", "Try Again" · count "{n} products" · prices as `₱1,250.00`.
- Accessibility:
  - Reading order: title, search, categories, toggle, sort, then each card as image → name → price → stock note → action.
  - Each card's link has the product name as its accessible name; the image is decorative when the name is next to it.
  - Add button label: "Add {product name} to cart". Stepper buttons: "Decrease quantity of {product name}" and "Increase quantity of {product name}"; the quantity is announced when it changes.
  - Chips and the toggle expose their selected/pressed state.
  - Result count is announced after a search or filter change.
  - All targets at least 44×44 px, including the stepper's − and + (hig:buttons).

#### Product detail

```
┌──────────────────────────────┐
│ ‹ Shop                       │  back link
│ ┌──────────────────────────┐ │
│ │                          │ │
│ │          image           │ │
│ │                          │ │
│ └──────────────────────────┘ │
│ Drinks                       │  category
│ Product name                 │  page title
│ ₱120.00                      │
│ Only 3 left                  │  stock note, when relevant
│                              │
│ Description text that can    │
│ run over several lines.      │
│                              │
├──────────────────────────────┤
│ [− 1 +]   [ Add to Cart    ] │  sticky action row
├──────────────────────────────┤
│  Shop   Cart(3)  Orders  Me  │
└──────────────────────────────┘
```

- Layout: single column on phones. From tablet width, image on the left and text with the action row on the right; the action row is no longer sticky.
- Components: back link, image, text block, quantity stepper, one filled primary button (hig:buttons). One primary action only.
- After adding: the button reads "Update Cart" if the product is already in the cart, and a brief confirmation "Added to cart" appears with a **View Cart** link. The customer stays on the page.
- States:
  - Loading: placeholder for image and text lines.
  - Not found or inactive product: "This product isn't available" with a **Back to Shop** button.
  - Out of stock: stepper hidden, button disabled and labeled "Out of Stock".
  - No description: the section is omitted, no "No description" text.
  - Guest: "Add to Cart" leads to login and back.
- Copy: "Add to Cart", "Update Cart", "Out of Stock", "View Cart", "Back to Shop".
- Accessibility: the product name is the page's main heading; the confirmation is announced; focus moves to the heading when the page opens.

### Data this needs
- Product fields: `product_id`, `product_name`, `description`, `price`, `available_quantity`, `reorder_level`, `image`, `status`, and the category name.
- Only products with `status = active` are listed (`Product::active()->with('category')`).
- Category list for the chips, limited to categories that have at least one active product.
- The current user's cart quantities per product, to show steppers instead of Add.

### Open questions
- Schema: resolved on 2026-11-14 by fast-forwarding this branch to `origin/feature/database-layer`, which has `categories`, `cart_items` and the product columns this spec uses. `main` does not have it yet.
- "Only {n} left" threshold: `reorder_level` is the staff restock threshold and can be high (30 for notebooks in the sample data). Decide whether customers see the note at `reorder_level` or at a small fixed number such as 5.
- No React entry point exists yet (`resources/js/app.js` is empty, the only view is `welcome.blade.php`), and no router or data-fetching approach has been chosen (Inertia vs a JSON API with React Router).
- "Featured" sort order: creation order for now, or best sellers (`Product::bestSellers`)?
- Image aspect ratio and upload size for product photos (square assumed).
- Currency is assumed to be Philippine peso from the payment methods (GCash).
