# Wonderland theme: Getting started

Set up these things once, and your store will look and work like the demo.
The same checklist appears inside the theme editor under **Theme settings › Getting started**.

---

## 1. Navigation menus (5 min)

Shopify themes can't create menus, so these belong to your store.

1. Open **Online Store › Navigation › Main menu**.
2. Suggested items:
   | Label | Link |
   |---|---|
   | Shop | Collections › *All products* |
   | New Arrivals | your "New arrivals" collection |
   | Best Sellers | your "Best sellers" collection |
   | Gift Guide | your "Gifts" collection or a page |
   | Collections | **Collections** (`/collections`), the illustrated collections page |
3. Open the **Footer** menu and add Shipping & returns, Contact us and Toy safety.

> **Good to know:** the header always shows a **Collections** link to your collections page, even if
> your menu forgets it. It hides itself when your menu already links there. You can rename it or turn
> it off in **Header › Collections link**. If you haven't picked a menu yet, the header shows Home
> and Shop all automatically.

## 2. Collections (10 min)

Create collections such as **Building & STEM, Pretend Play, Plush Friends, Outdoor Fun, Arts & Crafts,
Gifts Under $50**, then pick them in the theme editor:

- **Home › Category tiles**: one tile per collection
- **Home › Product tabs**: one tab per collection
- **Collections page › Collection cards**: illustrated cards (leave empty to list every collection automatically)

## 3. Age badges & age filters (5 min)

1. **Settings › Custom data › Products › Add definition**
2. Name: `Age range` · Namespace and key: `custom.age_range` · Type: **Single line text**
3. Fill it on each product, e.g. `0-2`, `3-5`, `6-8`, `9+`

This powers the "Ages 6+" badge on product pages, **Shop by age** tiles and the **Gift finder** quiz.

## 4. Filters & "Complete the adventure" (10 min)

Install the free **Shopify Search & Discovery** app:

- **Filters**: add Availability, Price, Product type, Age range (the metafield above) and Color.
  These appear on every collection page and are used by the Gift finder.
- **Recommendations › Complementary products**: choose add-ons per product to fill the
  "Complete the adventure" row on product pages.

## 5. Reviews (5 min)

Install a reviews app (Judge.me, Okendo, Shopify Product Reviews, Yotpo…). Star ratings appear on
product cards and product pages automatically. Then open a product page in the theme editor and add
the app's block inside the **Product reviews** section.

## 6. Wishlist (2 min)

1. **Online Store › Pages › Add page** titled "Wishlist", template **page.wishlist**
2. **Theme settings › Wishlist**: select that page

## 7. Color swatches (optional)

In **Products › [product] › Variants**, set a swatch color or image for each Color option value.
The theme shows them as round swatches automatically.

---

## Optional sections

Add these from **Add section** in the theme editor whenever you need them:
Slideshow · Scrolling text · Shop by age · Featured product · Multicolumn · Multirow ·
Image with text · Video reviews (TikTok-style) · Countdown banner · Gift finder quiz ·
Comparison table · Shoppable gallery · Video · Rich text · Blog posts · Logo strip · Custom Liquid

**Tips**

- **Video reviews:** upload vertical (9:16) MP4 clips under 30 s in **Content › Files**.
- **Countdown:** enter the end date and time in your store's timezone. The banner hides itself when the timer runs out.
- **Gift finder:** each answer has a "Filter parameter", e.g. `filter.v.price.lte=25` or
  `filter.p.m.custom.age_range=3-5`. These match the filters you enabled in Search & Discovery.

## Brand settings

**Theme settings** lets you change the logo, the color palette (ink, coral, yellow, sky, mint, lavender),
fonts, corner roundness, the depth of the chunky shadows, the free-shipping threshold and more.
Every section follows these settings.
