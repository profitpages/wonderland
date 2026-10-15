# Wonderland — Shopify Online Store 2.0 theme

A playful kids' toy store theme converted from the "2.5D kids toys" Canva design
(home, collections, product), extended with 17 optional sections.

- **Merchant setup:** see [GETTING-STARTED.md](GETTING-STARTED.md)
- **Design source & build log:** `_design-source/` (Canva copy/colors/CSS + BUILD-NOTES.md; not deployed)

## Develop

```bash
shopify theme dev --store <store>.myshopify.com
shopify theme check
```

Push only the files you changed so theme-editor edits on the store aren't overwritten:

```bash
shopify theme push --store <store>.myshopify.com --theme <id> --only sections/header.liquid
```

## Package

Zip the theme folders (`assets config layout locales sections snippets templates`) with
forward-slash paths and upload in **Online Store › Themes › Add theme › Upload zip file**.
`templates/index.sections-demo.json` is a QA page (`?view=sections-demo`) — leave it out of releases.

## Keeping in step with the store builder

The store builder's copy (`store-builder/themes/wonderland/src`) is the live version. It has these, applied there:
- the hardening passes
- the theme editor in nine languages (`t:` keys, `locales/*.schema.json`)
- the add-ons kits in `scripts/theme-addons`, including the product-information blocks: Emoji benefits, Urgency text, Clickable discount, Shipping checkpoints and Quantity selector

This repo was synced from that copy on 2026-10-15.

After changing files here:
1. Commit, then import the theme: `node scripts/import-theme.mjs wonderland ../wonderland-toys-theme`
2. Key and translate any new editor labels:
   - `node scripts/theme-schema-i18n.mjs wonderland`
   - `railway run node scripts/i18n-translate.mjs schema`
3. Copy `themes/wonderland/src` back here, so the two stay identical.

Never import an older checkout of this repo: it would undo the fixes made in the app.
