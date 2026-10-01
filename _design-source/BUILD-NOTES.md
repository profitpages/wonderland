# Wonderland Toys: build notes

Source: Canva design "2.5D kids toys Shopify theme" (DAHWbzkCkgA), built with Canva Code.
This folder holds each page's copy and colors (`*.json`), CSS (`*.css`) and a local render (`render-*.html`).
Delete `_design-source/` before uploading the theme.

## Decisions (agreed with the designer)
- Fonts: Fredoka (headings) + Nunito (body) across the whole theme. The product page's Fraunces/DM Sans is dropped.
- One unified palette: ink #183153, soft ink #49617e, cream #fff9ee, paper #fffdf8, coral #ff826f,
  yellow #ffd84d, sky #aee4f5, mint #9be1c3, lavender #c9b7f7.
- One header (home page nav + search/account/wishlist/cart) and one full footer (home page version).
- The coral primary button uses ink text by default for contrast (setting allows white).
- The Canva "collection" page = the Shopify list-collections template. A product-grid collection template
  (filters, sort, pagination) is designed from scratch in the same style.
- Demo/sample copy on the product page becomes real product data. Reviews use a slot for a reviews app with a styled fallback.
  Wishlist is stored in the browser (localStorage) with a wishlist page template.
- The CSS illustrations (rocket, bear, blocks, robot, ball, crayons, gift) stay as defaults, and each can be replaced by an uploaded image.

## Status (2026-10-01)
- [x] Settings, locales, layouts (theme + password)
- [x] assets/base.css, assets/theme.js (cart drawer, variants, gallery/zoom, sticky bar, facets, wishlist, predictive search)
- [x] Header/footer groups, announcement bar, cart drawer, predictive search
- [x] Home: hero, category-tiles, product-tabs, feature-cards, gift-banner, testimonials, newsletter
- [x] List collections: page-hero, collection-cards, featured-collection panel, newsletter (card)
- [x] Collection: main-collection (Search & Discovery filters, sort, pagination, mobile filter drawer, empty state)
- [x] Product: main-product + trust, feature cards, story, details, complementary + related recs, reviews (app slot), FAQ (schema), CTA
- [x] Cart, search, 404, page, contact, blog, article, wishlist page, customers/*, password, gift card
- [x] shopify theme check: 0 offenses
- [x] wonderland-toys-theme.zip built (excludes _design-source)
- [x] Pushed to profit-pages-dev as "Wonderland (preview)" (theme 188686041171) and QA-ed desktop + 390px mobile; fixed: nested facet form, save badge, free-shipping math, money args in translations, mobile header overflow, hero scaling, empty-section fallbacks, photo smudge
- [ ] Store edits made in the theme editor live only on the store — run `shopify theme pull --only templates/*.json --only config/settings_data.json` before pushing templates again

## Store setup the theme expects
- Menus: `main-menu`, `footer`
- Product metafield `custom.age_range` (single line text, e.g. "6+") for the age badge
- Reviews app writing `reviews.rating` / `reviews.rating_count` (Judge.me, Okendo, Shopify Product Reviews…)
- Search & Discovery app: filters (Age, Price, Product type, Color) and complementary products
- Option-value swatches set in Shopify admin for color options
- A page using the `page.wishlist` template, selected in Theme settings › Wishlist

## Optional sections (added 2026-10-01, not placed on any page)
slideshow, marquee (scrolling text), shop-by-age, featured-product, multicolumn, multirow,
image-with-text, video-reviews (TikTok-style), countdown, gift-finder, comparison-table,
shoppable-gallery, video, rich-text, blog-posts, logo-list, custom-liquid.
- Each loads its own assets/section-*.css only when used; JS lives in theme.js.
- Preview all of them on the dev store: `?preview_theme_id=188686041171&view=sections-demo`
  (templates/index.sections-demo.json is QA-only and excluded from the zip).
- Gift finder answers carry Search & Discovery filter params (e.g. filter.v.price.lte=25).
- QA: functional tests passed in Chrome; fixed inverted slide layout, spotlight URL rewrite,
  and a page-wide sideways scroll caused by .visually-hidden labels escaping scroll rows.
