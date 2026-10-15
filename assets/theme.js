/* Wonderland theme — vanilla JS, no dependencies. */
(() => {
  'use strict';

  const theme = window.theme || { routes: {}, strings: {} };
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const debounce = (fn, wait = 300) => {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), wait); };
  };
  const define = (name, cls) => { if (!customElements.get(name)) customElements.define(name, cls); };
  const parseHTML = (html) => new DOMParser().parseFromString(html, 'text/html');

  /* ---------- Toast ---------- */
  const toast = (msg) => {
    const el = $('[data-toast]');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove('is-visible'), 2600);
  };

  /* ---------- Body scroll lock helpers for dialogs ---------- */
  const openDialog = (dialog) => {
    if (!dialog || dialog.open) return;
    dialog.showModal();
    document.documentElement.style.overflow = 'hidden';
  };
  const closeDialog = (dialog) => {
    if (!dialog || !dialog.open) return;
    dialog.close();
  };
  document.addEventListener('close', (e) => {
    if (e.target.tagName === 'DIALOG' && !$('dialog[open]')) document.documentElement.style.overflow = '';
  }, true);
  // Click on backdrop closes any dialog
  document.addEventListener('click', (e) => {
    const d = e.target;
    if (d.tagName === 'DIALOG' && d.open) {
      const r = d.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeDialog(d);
    }
  });

  /* ---------- Header ---------- */
  class StickyHeader extends HTMLElement {
    connectedCallback() {
      this.toggle = $('[data-menu-toggle]', this);
      this.menu = $('#MobileMenu', this);
      this.toggle?.addEventListener('click', () => this.setMenu(this.toggle.getAttribute('aria-expanded') !== 'true'));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { this.setMenu(false); this.closeDropdowns(); } });
      document.addEventListener('click', (e) => { if (!this.contains(e.target)) this.closeDropdowns(); });

      // Desktop dropdowns: open on hover for mouse users, click/keyboard still work
      $$('[data-hover-details]', this).forEach((d) => {
        d.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) d.open = true; });
        d.addEventListener('mouseleave', () => { if (matchMedia('(hover: hover)').matches) d.open = false; });
        d.addEventListener('toggle', () => { if (d.open) $$('[data-hover-details]', this).forEach((o) => o !== d && (o.open = false)); });
      });

      const onScroll = () => this.classList.toggle('is-scrolled', window.scrollY > 10);
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
    setMenu(open) {
      if (!this.toggle || !this.menu) return;
      this.toggle.setAttribute('aria-expanded', String(open));
      this.menu.hidden = !open;
    }
    closeDropdowns() { $$('[data-hover-details]', this).forEach((d) => (d.open = false)); }
  }
  define('sticky-header', StickyHeader);

  /* ---------- Announcement rotation ---------- */
  $$('[data-announcement]').forEach((track) => {
    const items = $$('.announcement__item', track);
    if (items.length < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let i = 0;
    let paused = false;
    track.addEventListener('mouseenter', () => (paused = true));
    track.addEventListener('mouseleave', () => (paused = false));
    setInterval(() => {
      if (paused) return;
      items[i].classList.remove('is-active');
      i = (i + 1) % items.length;
      items[i].classList.add('is-active');
    }, Number(track.dataset.interval) || 5000);
  });

  /* ---------- Search modal + predictive search ---------- */
  const searchModal = $('[data-search-modal]');
  if (searchModal) {
    const input = $('[data-predictive-input]', searchModal);
    const results = $('[data-predictive-results]', searchModal);
    let controller;

    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-search-open]');
      if (opener) {
        e.preventDefault();
        openDialog(searchModal);
        setTimeout(() => input?.focus(), 30);
      }
      if (e.target.closest('[data-search-close]')) closeDialog(searchModal);
    });

    const search = debounce(async () => {
      const q = input.value.trim();
      if (!q) { results.innerHTML = ''; input.setAttribute('aria-expanded', 'false'); return; }
      controller?.abort();
      controller = new AbortController();
      try {
        const url = `${theme.routes.predictiveSearch}?q=${encodeURIComponent(q)}&section_id=predictive-search` +
          '&resources[type]=product,collection,page,article,query&resources[limit]=6&resources[options][fields]=title,product_type,variants.title,vendor,tag';
        const res = await fetch(url, { signal: controller.signal });
        const doc = parseHTML(await res.text());
        const content = $('#predictive-search-results', doc);
        results.innerHTML = content ? content.outerHTML : '';
        input.setAttribute('aria-expanded', content ? 'true' : 'false');
      } catch (err) {
        if (err.name !== 'AbortError') results.innerHTML = '';
      }
    }, 250);
    input?.addEventListener('input', search);
  }

  /* ---------- Cart ---------- */
  const Cart = {
    drawer: () => $('[data-cart-drawer]'),
    sectionIds() {
      const ids = ['cart-icon-bubble'];
      if (this.drawer()) ids.push('cart-drawer');
      const page = $('[data-cart-page]');
      const pageSection = page?.closest('.shopify-section');
      if (pageSection) ids.push(pageSection.id.replace('shopify-section-', ''));
      return ids;
    },
    render(sections) {
      if (!sections) return;
      Object.entries(sections).forEach(([id, html]) => {
        if (!html) return;
        const doc = parseHTML(html);
        if (id === 'cart-icon-bubble') {
          const bubble = $('#cart-icon-bubble');
          const src = $('.shopify-section', doc) || doc.body;
          if (bubble && src) bubble.innerHTML = src.innerHTML;
        } else if (id === 'cart-drawer') {
          const target = $('[data-cart-drawer-content]');
          const src = $('[data-cart-drawer-content]', doc);
          if (target && src) target.innerHTML = src.innerHTML;
        } else {
          const target = document.getElementById(`shopify-section-${id}`);
          const src = doc.getElementById(`shopify-section-${id}`) || $('.shopify-section', doc);
          if (target && src) target.innerHTML = src.innerHTML;
        }
      });
    },
    open() {
      const d = this.drawer();
      if (d && theme.cartType === 'drawer') {
        openDialog(d);
        setTimeout(() => $('[data-cart-close]', d)?.focus(), 50);
        return true;
      }
      return false;
    },
    async add(form) {
      const fd = new FormData(form);
      fd.append('sections', this.sectionIds().join(','));
      fd.append('sections_url', window.location.pathname);
      const res = await fetch(`${theme.routes.cartAdd}.js`, {
        method: 'POST',
        headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: fd
      });
      const data = await res.json();
      if (!res.ok || data.status) throw new Error(data.description || data.message || theme.strings.error);
      this.render(data.sections);
      return data;
    },
    async change(line, quantity) {
      const res = await fetch(`${theme.routes.cartChange}.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ line, quantity, sections: this.sectionIds(), sections_url: window.location.pathname })
      });
      const data = await res.json();
      if (!res.ok || data.status) throw new Error(data.description || data.message || theme.strings.error);
      this.render(data.sections);
      return data;
    },
    note: debounce((note) => {
      fetch(`${theme.routes.cart}/update.js`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ note })
      });
    }, 500)
  };
  window.WonderlandCart = Cart;

  /* ---------- Profit Pages add-ons (assets/pp-addons.js) ---------- */
  // The add-ons' script changes the cart itself; Wonderland re-renders its toy box and opens it.
  document.addEventListener('pp:cart-updated', async () => {
    try { Cart.render(await (await fetch(`${window.location.pathname}?sections=${Cart.sectionIds().join(',')}`)).json()); } catch (e) { /* keep UI */ }
  });
  document.addEventListener('pp:added', () => { if (!Cart.open()) toast(theme.strings.added); });
  document.addEventListener('pp:error', (e) => toast(e.detail?.message || theme.strings.error));
  // Picking a quantity tier sets the quantity field, so the two never disagree.
  document.addEventListener('change', (e) => {
    const t = e.target.closest('[data-pp-qb-tier]');
    if (!t) return;
    const form = document.getElementById(t.closest('[data-pp-qb]')?.dataset.form || '');
    const q = form && $('[name="quantity"]', form);
    if (q) q.value = t.value;
  });

  // Open drawer from header icon
  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-cart-open]') && Cart.open()) e.preventDefault();
    if (e.target.closest('[data-cart-close]')) closeDialog(Cart.drawer());
  });

  // Add to cart (product page, quick add, CTA)
  document.addEventListener('submit', async (e) => {
    const form = e.target.closest('[data-product-form]');
    if (!form) return;
    e.preventDefault();
    const submitter = e.submitter && e.submitter.form === form ? e.submitter : $('[type="submit"][name="add"]', form);
    const errorEl = $('[data-form-error]', form);
    if (submitter?.disabled) return;
    submitter?.classList.add('is-loading');
    submitter?.setAttribute('aria-busy', 'true');
    if (errorEl) errorEl.hidden = true;
    try {
      await Cart.add(form);
      if (!Cart.open()) {
        if (theme.cartType === 'page') window.location.href = theme.routes.cart;
        else toast(theme.strings.added);
      }
    } catch (err) {
      if (errorEl) { errorEl.textContent = err.message; errorEl.hidden = false; } else toast(err.message);
    } finally {
      submitter?.classList.remove('is-loading');
      submitter?.removeAttribute('aria-busy');
    }
  });

  // Line item quantity / remove
  const updateLine = async (line, qty, row) => {
    row?.classList.add('is-updating');
    try { await Cart.change(Number(line), qty); } catch (err) { toast(err.message); row?.classList.remove('is-updating'); }
  };
  document.addEventListener('change', (e) => {
    const input = e.target.closest('.quantity__input[data-line]');
    if (input) updateLine(input.dataset.line, Math.max(0, parseInt(input.value, 10) || 0), input.closest('.cart-item'));
    const note = e.target.closest('[data-cart-note]');
    if (note) Cart.note(note.value);
  });
  document.addEventListener('input', (e) => {
    const note = e.target.closest('[data-cart-note]');
    if (note) Cart.note(note.value);
  });
  document.addEventListener('click', (e) => {
    const rm = e.target.closest('[data-cart-remove]');
    if (rm) updateLine(rm.dataset.cartRemove, 0, rm.closest('.cart-item'));
  });

  /* ---------- Quantity input ---------- */
  class QuantityInput extends HTMLElement {
    connectedCallback() {
      this.input = $('input', this);
      $$('button', this).forEach((b) => b.addEventListener('click', () => {
        const min = Number(this.input.min || 0);
        const max = this.input.max ? Number(this.input.max) : Infinity;
        const cur = parseInt(this.input.value, 10) || 0;
        const next = b.name === 'plus' ? Math.min(cur + 1, max) : Math.max(cur - 1, min);
        if (next === cur) return;
        this.input.value = next;
        this.input.dispatchEvent(new Event('change', { bubbles: true }));
      }));
    }
  }
  define('quantity-input', QuantityInput);

  /* ---------- Product: gallery ---------- */
  class MediaGallery extends HTMLElement {
    connectedCallback() {
      this.slides = $$('.gallery__slide', this);
      this.thumbs = $$('[data-thumb]', this);
      this.zoom = $('[data-zoom-dialog]', this);
      this.index = Math.max(0, this.slides.findIndex((s) => s.classList.contains('is-active')));
      $('[data-gallery-prev]', this)?.addEventListener('click', () => this.go(this.index - 1));
      $('[data-gallery-next]', this)?.addEventListener('click', () => this.go(this.index + 1));
      this.thumbs.forEach((t) => t.addEventListener('click', () => this.goToMedia(t.dataset.thumb)));
      this.addEventListener('click', (e) => {
        const z = e.target.closest('[data-zoom-open]');
        if (z) this.openZoom(z.dataset.zoomOpen || this.slides[this.index]?.dataset.mediaId);
        if (e.target.closest('[data-zoom-close]')) closeDialog(this.zoom);
      });
      // swipe
      const stage = $('.gallery__stage', this);
      let x0 = null;
      stage?.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      stage?.addEventListener('touchend', (e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 45) this.go(this.index + (dx < 0 ? 1 : -1));
        x0 = null;
      });
      stage?.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') this.go(this.index + 1);
        if (e.key === 'ArrowLeft') this.go(this.index - 1);
      });
    }
    go(i) {
      if (!this.slides.length) return;
      const n = this.slides.length;
      this.index = (i + n) % n;
      this.slides.forEach((s, k) => {
        const on = k === this.index;
        s.classList.toggle('is-active', on);
        s.hidden = !on;
        if (!on) $$('video', s).forEach((v) => v.pause());
      });
      const id = this.slides[this.index].dataset.mediaId;
      this.thumbs.forEach((t) => {
        const on = t.dataset.thumb === id;
        t.classList.toggle('is-active', on);
        if (on) t.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      });
    }
    goToMedia(id) {
      const i = this.slides.findIndex((s) => s.dataset.mediaId === String(id));
      if (i > -1) this.go(i);
    }
    openZoom(id) {
      if (!this.zoom) return;
      openDialog(this.zoom);
      const target = $(`[data-zoom-img="${id}"]`, this.zoom);
      if (target) setTimeout(() => target.scrollIntoView({ block: 'start' }), 30);
    }
  }
  define('media-gallery', MediaGallery);

  /* ---------- Product: info / variants / sticky bar ---------- */
  class ProductInfo extends HTMLElement {
    connectedCallback() {
      this.sectionId = this.dataset.section;
      this.url = this.dataset.url;
      this.picker = $('[data-variant-picker]', this);
      this.form = this.picker ? document.getElementById(this.picker.dataset.form) : $('[data-product-form]', this);
      this.variants = JSON.parse($('[data-variants]', this)?.textContent || '[]');
      this.picker?.addEventListener('change', () => this.onVariantChange());
      if (this.hasAttribute('data-sticky')) this.initSticky();
    }

    selectedOptions() {
      return $$('fieldset', this.picker).map((fs) => $('input:checked', fs)?.value);
    }

    onVariantChange() {
      const opts = this.selectedOptions();
      $$('fieldset', this.picker).forEach((fs, i) => {
        const label = $('[data-selected-value]', fs);
        if (label) label.textContent = opts[i] || '';
      });
      const variant = this.variants.find((v) => v.options.every((o, i) => o === opts[i]));
      const idInput = this.form && $('[data-variant-id]', this.form);
      const addBtn = $('[data-add-button]', this);
      const addLabel = $('[data-add-label]', this);

      if (!variant) {
        if (addBtn) addBtn.disabled = true;
        if (addLabel) addLabel.textContent = theme.strings.unavailable;
        return;
      }
      if (idInput) { idInput.value = variant.id; idInput.dispatchEvent(new Event('change', { bubbles: true })); }
      if (!this.hasAttribute('data-local-price')) window.history.replaceState({}, '', `${this.url}?variant=${variant.id}`);
      if (variant.featured_media) $('media-gallery', this)?.goToMedia(variant.featured_media.id);
      if (addBtn) addBtn.disabled = !variant.available;
      if (addLabel) addLabel.textContent = variant.available ? theme.strings.addToCart : theme.strings.soldOut;
      if (this.hasAttribute('data-local-price')) this.renderPrice(variant); else this.refresh(variant.id);
    }

    renderPrice(v) {
      const el = $('[data-product-price] .price', this);
      if (!el) return;
      const onSale = v.compare_at_price && v.compare_at_price > v.price;
      let html = `<span class="price__current">${formatMoney(v.price)}</span>`;
      if (onSale) {
        html += `<s class="price__compare">${formatMoney(v.compare_at_price)}</s>`;
        const save = (theme.strings.saveAmount || '[amount]').replace('[amount]', formatMoney(v.compare_at_price - v.price));
        html += `<span class="price__badge">${save}</span>`;
      }
      if (!v.available) html += `<span class="price__badge price__badge--soldout">${theme.strings.soldOut}</span>`;
      el.classList.toggle('price--on-sale', !!onSale);
      el.innerHTML = html;
    }

    async refresh(variantId) {
      try {
        const res = await fetch(`${this.url}?variant=${variantId}&section_id=${this.sectionId}`);
        const doc = parseHTML(await res.text());
        // Quantity-tier and bundle prices depend on the variant too; keep the shopper's chosen tier.
        const tier = $('[data-pp-qb-tier]:checked', this)?.value;
        ['[data-product-price]', '[data-inventory]', '[data-sticky-price]', '[data-pp-qb]', '[data-pp-bundle]'].forEach((sel) => {
          const src = $(sel, doc);
          const dst = $(sel, this);
          if (src && dst) dst.innerHTML = src.innerHTML;
        });
        if (tier) { const t = $(`[data-pp-qb-tier][value="${tier}"]`, this); if (t) t.checked = true; }
        // availability classes on option labels
        const srcLabels = $$('.variant-btn', doc);
        $$('.variant-btn', this).forEach((l, i) => { if (srcLabels[i]) l.className = srcLabels[i].className; });
      } catch (e) { /* keep current UI */ }
    }

    initSticky() {
      const bar = $('[data-sticky-bar]', this);
      const target = $('[data-add-button]', this);
      if (!bar || !target || !('IntersectionObserver' in window)) return;
      const io = new IntersectionObserver(([entry]) => {
        const show = !entry.isIntersecting && entry.boundingClientRect.top < 0;
        bar.classList.toggle('is-visible', show);
        bar.setAttribute('aria-hidden', String(!show));
        $('[data-sticky-add]', bar).tabIndex = show ? 0 : -1;
      });
      io.observe(target);
    }
  }
  define('product-info', ProductInfo);

  /* ---------- Product tabs (home) ---------- */
  class ProductTabs extends HTMLElement {
    connectedCallback() {
      this.tabs = $$('[role="tab"]', this);
      this.panels = $$('[role="tabpanel"]', this);
      this.search = $('[data-tab-search]', this);
      this.empty = $('[data-no-results]', this);
      this.tabs.forEach((tab, i) => {
        tab.addEventListener('click', () => this.select(i));
        tab.addEventListener('keydown', (e) => {
          if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
            e.preventDefault();
            const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + this.tabs.length) % this.tabs.length;
            this.select(n); this.tabs[n].focus();
          }
        });
      });
      this.search?.addEventListener('input', () => this.filter());
    }
    select(i) {
      this.tabs.forEach((t, k) => {
        const on = k === i;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      this.panels.forEach((p, k) => (p.hidden = k !== i));
      this.filter();
    }
    filter() {
      const q = (this.search?.value || '').trim().toLowerCase();
      const panel = this.panels.find((p) => !p.hidden);
      if (!panel) return;
      let shown = 0;
      $$('.product-grid__item', panel).forEach((item) => {
        const match = !q || (item.dataset.searchText || '').includes(q);
        item.hidden = !match;
        if (match) shown++;
      });
      if (this.empty) this.empty.hidden = shown > 0;
    }
  }
  define('product-tabs', ProductTabs);

  /* ---------- Collection cards filter (list-collections) ---------- */
  class CollectionFilter extends HTMLElement {
    connectedCallback() {
      this.grid = $('[data-coll-grid]', this);
      this.cards = $$('.collection-card', this.grid);
      this.chips = $$('.chip[data-group]', this);
      this.search = $('[data-coll-search]', this);
      this.sort = $('[data-coll-sort]', this);
      this.count = $('[data-coll-count]', this);
      this.empty = $('[data-coll-empty]', this);
      this.group = 'all';
      this.chips.forEach((c) => c.addEventListener('click', () => {
        this.group = c.dataset.group;
        this.chips.forEach((o) => { o.classList.toggle('is-active', o === c); o.setAttribute('aria-pressed', String(o === c)); });
        this.apply();
      }));
      this.search?.addEventListener('input', () => this.apply());
      this.sort?.addEventListener('change', () => this.apply());
      this.apply();
    }
    apply() {
      const q = (this.search?.value || '').trim().toLowerCase();
      let shown = 0;
      this.cards.forEach((card) => {
        const okGroup = this.group === 'all' || card.dataset.group === this.group;
        const okQuery = !q || card.textContent.toLowerCase().includes(q);
        card.hidden = !(okGroup && okQuery);
        if (!card.hidden) shown++;
      });
      const mode = this.sort?.value || 'featured';
      const sorted = [...this.cards].sort((a, b) => {
        if (mode === 'az') return a.dataset.title.localeCompare(b.dataset.title);
        if (mode === 'count') return Number(b.dataset.count) - Number(a.dataset.count);
        return Number(a.dataset.index) - Number(b.dataset.index);
      });
      sorted.forEach((c) => this.grid.appendChild(c));
      if (this.count) this.count.textContent = (this.count.dataset.template || '[count]').replace('[count]', shown);
      if (this.empty) this.empty.hidden = shown > 0;
    }
  }
  define('collection-filter', CollectionFilter);

  /* ---------- Facets (collection page) ---------- */
  class FacetForm extends HTMLElement {
    connectedCallback() {
      this.form = $('[data-facets-form]', this);
      this.panel = $('[data-filter-panel]', this);
      this.toggle = $('[data-filter-open]', this);
      const submit = debounce(() => this.submit(), 450);
      this.addEventListener('change', (e) => {
        if (!e.target.matches('[data-facet-input]')) return;
        // On mobile drawer, wait for "Show results"; on desktop apply instantly
        if (this.panel?.classList.contains('is-open') && e.target.closest('[data-filter-panel]')) return;
        submit();
      });
      this.form?.addEventListener('submit', (e) => { e.preventDefault(); this.submit(); });
      this.toggle?.addEventListener('click', () => this.setPanel(true));
      $('[data-filter-close]', this)?.addEventListener('click', () => this.setPanel(false));
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.setPanel(false); });
    }
    setPanel(open) {
      if (!this.panel) return;
      this.panel.classList.toggle('is-open', open);
      this.toggle?.setAttribute('aria-expanded', String(open));
      document.documentElement.style.overflow = open ? 'hidden' : '';
      if (open) setTimeout(() => $('[data-filter-close]', this.panel)?.focus(), 50);
    }
    submit() {
      const params = new URLSearchParams();
      new FormData(this.form).forEach((v, k) => { if (String(v).trim() !== '') params.append(k, v); });
      window.location.href = `${this.form.action}?${params.toString()}#ProductGridSection`;
    }
  }
  define('facet-form', FacetForm);

  /* ---------- Slider row ---------- */
  class SliderRow extends HTMLElement {
    connectedCallback() {
      const track = $('[data-track]', this);
      $$('[data-slide]', this).forEach((b) => b.addEventListener('click', () => {
        track.scrollBy({ left: (b.dataset.slide === 'next' ? 1 : -1) * track.clientWidth * 0.8, behavior: 'smooth' });
      }));
    }
  }
  define('slider-row', SliderRow);

  /* ---------- Product recommendations ---------- */
  class ProductRecommendations extends HTMLElement {
    connectedCallback() {
      if (this.children.length) return;
      const io = new IntersectionObserver(async ([entry], obs) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        try {
          const res = await fetch(this.dataset.url);
          const doc = parseHTML(await res.text());
          const src = $('product-recommendations', doc);
          if (src && src.innerHTML.trim()) { this.innerHTML = src.innerHTML; Wishlist.sync(); } else this.closest('.shopify-section')?.remove();
        } catch (e) { /* silent */ }
      }, { rootMargin: '0px 0px 400px 0px' });
      io.observe(this);
    }
  }
  define('product-recommendations', ProductRecommendations);

  /* ---------- Wishlist (localStorage) ---------- */
  const Wishlist = {
    key: 'wonderland:wishlist',
    get() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch (e) { return []; } },
    set(list) { try { localStorage.setItem(this.key, JSON.stringify(list)); } catch (e) { /* private mode */ } this.sync(); },
    toggle(handle) {
      const list = this.get();
      const i = list.indexOf(handle);
      if (i > -1) list.splice(i, 1); else list.unshift(handle);
      this.set(list);
      return i === -1;
    },
    sync() {
      const list = this.get();
      $$('[data-wishlist-toggle]').forEach((b) => {
        const on = list.includes(b.dataset.wishlistToggle);
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('is-saved', on);
      });
      $$('[data-wishlist-count]').forEach((c) => { c.textContent = list.length; c.hidden = list.length === 0; });
    }
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-wishlist-toggle]');
    if (!b) return;
    e.preventDefault();
    Wishlist.toggle(b.dataset.wishlistToggle);
    if (b.closest('wishlist-page') && b.getAttribute('aria-pressed') === 'false') b.closest('.product-grid__item')?.remove();
  });
  Wishlist.sync();

  class WishlistPage extends HTMLElement {
    async connectedCallback() {
      const grid = $('[data-wishlist-grid]', this);
      const empty = $('[data-wishlist-empty]', this);
      const list = Wishlist.get();
      if (!list.length) { empty.hidden = false; return; }
      const root = (theme.routes.root || '/').replace(/\/$/, '');
      const cards = await Promise.all(list.map(async (h) => {
        try {
          const res = await fetch(`${root}/products/${encodeURIComponent(h)}?section_id=${this.dataset.cardSection}`);
          if (!res.ok) return '';
          const li = $('li', parseHTML(await res.text()));
          return li ? li.outerHTML : '';
        } catch (e) { return ''; }
      }));
      grid.innerHTML = cards.join('');
      empty.hidden = grid.children.length > 0;
      Wishlist.sync();
    }
  }
  define('wishlist-page', WishlistPage);

  /* ---------- Money formatting (client-side prices) ---------- */
  const formatMoney = (cents) => {
    const fmt = theme.moneyFormat || '${{amount}}';
    const value = Number(cents) / 100;
    const withDelims = (n, decimals, thousands = ',', dec = '.') => {
      const [i, d] = n.toFixed(decimals).split('.');
      return i.replace(/\B(?=(\d{3})+(?!\d))/g, thousands) + (d ? dec + d : '');
    };
    return fmt.replace(/\{\{\s*(\w+)\s*\}\}/, (_, key) => {
      switch (key) {
        case 'amount_no_decimals': return withDelims(value, 0);
        case 'amount_with_comma_separator': return withDelims(value, 2, '.', ',');
        case 'amount_no_decimals_with_comma_separator': return withDelims(value, 0, '.');
        case 'amount_with_apostrophe_separator': return withDelims(value, 2, "'");
        default: return withDelims(value, 2);
      }
    });
  };

  /* ---------- Slideshow ---------- */
  class SlideShow extends HTMLElement {
    connectedCallback() {
      this.slides = $$('[data-slide]', this);
      this.dots = $$('[data-dot]', this);
      this.index = 0;
      if (this.slides.length < 2) return;
      $('[data-prev]', this)?.addEventListener('click', () => this.go(this.index - 1, true));
      $('[data-next]', this)?.addEventListener('click', () => this.go(this.index + 1, true));
      this.dots.forEach((d) => d.addEventListener('click', () => this.go(Number(d.dataset.dot), true)));
      this.pauseBtn = $('[data-pause]', this);
      this.pauseBtn?.addEventListener('click', () => this.setPaused(!this.classList.contains('is-paused'), true));
      let x0 = null;
      this.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      this.addEventListener('touchend', (e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 50) this.go(this.index + (dx < 0 ? 1 : -1), true);
        x0 = null;
      });
      // pause while hovered / focused inside (WCAG 2.2.2)
      this.addEventListener('mouseenter', () => (this.hovering = true));
      this.addEventListener('mouseleave', () => (this.hovering = false));
      this.addEventListener('focusin', () => (this.hovering = true));
      this.addEventListener('focusout', () => (this.hovering = false));
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (this.dataset.autoplay === 'true' && !reduce) this.start();
      else this.setPaused(true);
    }
    start() {
      clearInterval(this.timer);
      this.timer = setInterval(() => { if (!this.hovering && !this.classList.contains('is-paused')) this.go(this.index + 1); }, Number(this.dataset.interval) || 6000);
    }
    setPaused(paused, user) {
      this.classList.toggle('is-paused', paused);
      if (this.pauseBtn) this.pauseBtn.setAttribute('aria-label', paused ? this.pauseBtn.dataset.labelPlay : this.pauseBtn.dataset.labelPause);
      if (!paused && user) this.start();
    }
    go(i, user) {
      const n = this.slides.length;
      this.index = (i + n) % n;
      this.slides.forEach((s, k) => {
        const on = k === this.index;
        s.classList.toggle('is-active', on);
        s.setAttribute('aria-hidden', String(!on));
        $$('a, button', s).forEach((el) => (on ? el.removeAttribute('tabindex') : el.setAttribute('tabindex', '-1')));
      });
      this.dots.forEach((d, k) => {
        d.classList.toggle('is-active', k === this.index);
        if (k === this.index) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current');
      });
      if (user && this.dataset.autoplay === 'true') this.start();
    }
    goToBlock(el) { const i = this.slides.indexOf(el); if (i > -1) { this.setPaused(true); this.go(i); } }
  }
  define('slide-show', SlideShow);

  /* ---------- Deferred media (click-to-load video) ---------- */
  class DeferredMedia extends HTMLElement {
    connectedCallback() {
      $('[data-play]', this)?.addEventListener('click', () => this.load());
    }
    load() {
      if (this.classList.contains('is-loaded')) return;
      const tpl = $('template', this);
      const screen = $('.video-frame__screen', this) || this;
      if (!tpl) return;
      screen.appendChild(tpl.content.cloneNode(true));
      this.classList.add('is-loaded');
      const v = $('video', screen);
      if (v) { v.play().catch(() => {}); v.focus(); }
    }
  }
  define('deferred-media', DeferredMedia);

  /* ---------- Countdown ---------- */
  class CountdownTimer extends HTMLElement {
    connectedCallback() {
      const tz = (this.dataset.tz || '+0000').replace(/^([+-]\d{2})(\d{2})$/, '$1:$2');
      this.end = new Date(`${this.dataset.end}${tz}`).getTime();
      this.nums = {};
      $$('[data-unit]', this).forEach((n) => (this.nums[n.dataset.unit] = n));
      if (Number.isNaN(this.end)) return;
      this.tick();
      this.timer = setInterval(() => this.tick(), 1000);
    }
    disconnectedCallback() { clearInterval(this.timer); }
    tick() {
      let diff = Math.max(0, this.end - Date.now());
      if (diff <= 0) {
        clearInterval(this.timer);
        if (this.dataset.expired === 'hide' && !window.Shopify?.designMode) { this.hidden = true; return; }
        $('[data-clock]', this).hidden = true;
        const msg = $('[data-expired-msg]', this);
        if (msg) msg.hidden = false;
        return;
      }
      const d = Math.floor(diff / 864e5); diff -= d * 864e5;
      const h = Math.floor(diff / 36e5); diff -= h * 36e5;
      const m = Math.floor(diff / 6e4); diff -= m * 6e4;
      const sec = Math.floor(diff / 1e3);
      const pad = (v) => String(v).padStart(2, '0');
      if (this.nums.days) this.nums.days.textContent = pad(d);
      if (this.nums.hours) this.nums.hours.textContent = pad(h);
      if (this.nums.minutes) this.nums.minutes.textContent = pad(m);
      if (this.nums.seconds) this.nums.seconds.textContent = pad(sec);
    }
  }
  define('countdown-timer', CountdownTimer);

  /* ---------- Gift finder ---------- */
  class GiftFinder extends HTMLElement {
    connectedCallback() {
      this.steps = $$('[data-step]', this);
      this.dots = $$('[data-progress]', this);
      this.done = $('[data-done]', this);
      this.link = $('[data-results-link]', this);
      this.answers = [];
      this.step = 0;
      this.addEventListener('click', (e) => {
        const opt = e.target.closest('.finder__option');
        if (opt) { this.answers[this.step] = opt.dataset.param || ''; this.show(this.step + 1); }
        if (e.target.closest('[data-back]')) this.show(this.step - 1);
        if (e.target.closest('[data-restart]')) { this.answers = []; this.show(0); }
      });
    }
    show(i) {
      this.step = Math.max(0, i);
      const finished = this.step >= this.steps.length;
      this.steps.forEach((s, k) => (s.hidden = finished || k !== this.step));
      this.dots.forEach((d, k) => {
        d.classList.toggle('is-current', k === this.step);
        d.classList.toggle('is-done', k < this.step);
      });
      this.done.hidden = !finished;
      if (finished) {
        const params = this.answers.filter(Boolean).join('&');
        const base = this.dataset.results;
        this.link.href = params ? `${base}${base.includes('?') ? '&' : '?'}${params}` : base;
        this.link.focus();
      } else {
        $('.finder__option', this.steps[this.step])?.focus();
      }
    }
  }
  define('gift-finder', GiftFinder);

  /* ---------- Video reviews ---------- */
  class VideoReviews extends HTMLElement {
    connectedCallback() {
      this.cards = $$('[data-review]', this);
      this.track = $('[data-track]', this);
      this.dialog = $('[data-player-dialog]', this);
      this.body = $('[data-player-body]', this);
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

      $$('[data-slide]', this).forEach((b) => b.addEventListener('click', () => {
        this.track.scrollBy({ left: (b.dataset.slide === 'next' ? 1 : -1) * this.track.clientWidth * 0.8, behavior: 'smooth' });
      }));

      this.cards.forEach((card, i) => {
        $('[data-open]', card)?.addEventListener('click', () => this.open(i));
        const mute = $('[data-mute]', card);
        mute?.addEventListener('click', (e) => {
          e.stopPropagation();
          const v = $('.vreview__video', card);
          if (!v) return;
          v.muted = !v.muted;
          if (!v.muted) { this.cards.forEach((c) => { if (c !== card) { const o = $('.vreview__video', c); if (o) o.muted = true; $('[data-mute]', c)?.setAttribute('aria-pressed', 'true'); } }); this.play(card); }
          mute.setAttribute('aria-pressed', String(v.muted));
          mute.setAttribute('aria-label', v.muted ? mute.dataset.labelUnmute : mute.dataset.labelMute);
        });
      });

      // Autoplay muted previews only while visible
      if (this.dataset.autoplay === 'true' && !reduce && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          entries.forEach((en) => (en.isIntersecting && en.intersectionRatio > 0.6 ? this.play(en.target) : this.pause(en.target)));
        }, { threshold: [0, 0.6, 1] });
        this.cards.forEach((c) => io.observe(c));
      }

      $('[data-player-close]', this)?.addEventListener('click', () => closeDialog(this.dialog));
      $('[data-player-prev]', this)?.addEventListener('click', () => this.open(this.current - 1));
      $('[data-player-next]', this)?.addEventListener('click', () => this.open(this.current + 1));
      this.dialog?.addEventListener('close', () => { this.body.innerHTML = ''; });
      this.dialog?.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') this.open(this.current + 1);
        if (e.key === 'ArrowLeft') this.open(this.current - 1);
      });
    }
    play(card) {
      const v = $('.vreview__video', card);
      if (!v) return;
      if (v.preload === 'none') v.preload = 'metadata';
      v.play().then(() => card.classList.add('is-playing')).catch(() => {});
    }
    pause(card) {
      const v = $('.vreview__video', card);
      if (v && !v.paused) v.pause();
    }
    open(i) {
      const n = this.cards.length;
      this.current = (i + n) % n;
      const tpl = $('template[data-player]', this.cards[this.current]);
      if (!tpl || !this.dialog) return;
      this.cards.forEach((c) => this.pause(c));
      this.body.innerHTML = '';
      this.body.appendChild(tpl.content.cloneNode(true));
      openDialog(this.dialog);
      const v = $('video', this.body);
      if (v) { v.muted = false; v.play().catch(() => { v.muted = true; v.play().catch(() => {}); }); }
      Wishlist.sync();
    }
  }
  define('video-reviews', VideoReviews);

  /* ---------- Misc ---------- */
  document.addEventListener('click', async (e) => {
    const share = e.target.closest('[data-share]');
    if (share) {
      const data = { title: share.dataset.title, url: share.dataset.url };
      if (navigator.share) { try { await navigator.share(data); } catch (err) { /* cancelled */ } } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(data.url);
        toast(window.theme?.strings?.linkCopied || 'Link copied!');
      }
    }
    const recover = e.target.closest('[data-recover-toggle]');
    if (recover) {
      const panel = $('[data-recover-panel]');
      const login = $('[data-login-panel]');
      if (panel && login) { panel.hidden = !panel.hidden; login.hidden = !panel.hidden; }
    }
  });
  document.addEventListener('submit', (e) => {
    const msg = e.target.dataset?.confirm;
    if (msg && !window.confirm(msg)) e.preventDefault();
  });
  if (window.location.hash === '#recover' || $('[data-recover-success]')) {
    const panel = $('[data-recover-panel]');
    const login = $('[data-login-panel]');
    if (panel && login) { panel.hidden = false; login.hidden = true; }
  }
  // Address forms: preselect country
  $$('select[data-default]').forEach((s) => { if (s.dataset.default) s.value = s.dataset.default; });

  /* ---------- Theme editor support ---------- */
  document.addEventListener('shopify:section:load', () => Wishlist.sync());
  document.addEventListener('shopify:block:select', (e) => {
    const tab = e.target.closest('[role="tab"]');
    if (tab) tab.click();
    const slide = e.target.closest('[data-slide]');
    if (slide) slide.closest('slide-show')?.goToBlock(slide);
    if (e.target.matches('[data-review]')) e.target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  });
})();
