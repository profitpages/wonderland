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
