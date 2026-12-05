/* Applies js/config.js to the page (text, logo, links, images). Runs before the animations are built. */
(() => {
  const S = window.SITE || {};
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const html = t => esc(t).replace(/\\n|\n/g, '<br>');
  const text = (sel, v, root) => { if (v == null) return; $$(sel, root).forEach(e => { e.textContent = v; }); };
  const title = (sel, v, root) => { if (v == null) return; $$(sel, root).forEach(e => { e.innerHTML = html(v); }); };
  const keepIcon = (el, v) => { if (v == null || !el) return; const i = $('i', el); el.textContent = v; if (i) { el.append(' '); el.append(i); } };
  const waNum = () => String((S.contact && S.contact.whatsapp) || '').replace(/\D/g, '');
  const d = document;

  // ----- tab, description, share preview
  const seo = S.seo || {};
  if (seo.title) { d.title = seo.title; const m = $('meta[property="og:title"]'); if (m) m.content = seo.title; }
  if (seo.description) { const m = $('meta[name="description"]'); if (m) m.content = seo.description; const o = $('meta[property="og:description"]'); if (o) o.content = seo.description; }
  if (seo.shareImage) { const m = $('meta[property="og:image"]'); if (m) m.content = seo.shareImage; }
  const brand = S.brand || {};
  if (brand.favicon) { const l = $('link[rel="icon"]'); if (l) l.href = brand.favicon; }
  if (S.images && S.images.background) $$('.bg img').forEach(i => { i.src = S.images.background; });

  // ----- logo + name (header and footer)
  $$('.logo').forEach(a => {
    if (brand.name) { text('.logo-text b', brand.name, a); a.setAttribute('aria-label', brand.name + ', home'); }
    const small = $('.logo-text small', a);
    if (small) { if (brand.tagline) small.textContent = brand.tagline; else small.remove(); }
    if (brand.logo) {
      const svg = $('.logo-mark', a);
      if (svg) { const img = new Image(); img.className = 'logo-mark logo-img'; img.alt = ''; img.src = brand.logo; svg.replaceWith(img); }
    }
  });
  const hero = $('.hero'); if (hero && brand.name) hero.setAttribute('aria-label', brand.name);

  // ----- menu
  const n = S.nav || {};
  [['Home', n.home], ['Services', n.services], ['Downtown', n.downtown], ['About', n.about]].forEach(([k, v], i) => { if (v) { const a = $$('.nav-links a')[i]; if (a) a.textContent = v; } });
  if (n.button) text('.nav > .btn-outline', n.button);

  // ----- scenes
  const scene = (sel, o, extra) => {
    if (!o) return; const r = $(sel); if (!r) return;
    text('.eyebrow', o.eyebrow, r); title('.title', o.title, r); text('.lead', o.text, r);
    if (o.button) keepIcon($('.btn-gold', r), o.button);
    if (o.link) keepIcon($('.btn-link', r), o.link);
    if (extra) extra(r);
  };
  scene('.copy-1', S.hero); if (S.hero && S.hero.scroll) text('.scroll-cue span:last-child', S.hero.scroll);
  scene('.copy-2', S.signature); if (S.signature && S.signature.servicesLabel) text('.services-title span', S.signature.servicesLabel);
  scene('.copy-3', S.craft); scene('.copy-4', S.shop); scene('.copy-5', S.cta);

  // ----- service cards
  $$('.cards .card').forEach((c, i) => {
    const s = (S.services || [])[i]; if (!s) return;
    text('h3', s.title, c); text('p', s.text, c); text('.tag', s.tag, c);
    if (!s.tag) { const t = $('.tag', c); if (t) t.remove(); }
    if (s.image) { const im = $('.card-img', c); if (im) im.src = s.image; }
    const b = $('.btn-mini', c); if (b) { b.dataset.service = s.title; if (S.serviceButton) b.textContent = S.serviceButton; }
  });

  // ----- footer
  const f = S.footer || {}, ct = S.contact || {};
  const cols = $$('.footer-grid .f-col');
  if (cols[0]) {
    text('h4', f.menuTitle, cols[0]);
    const links = $$('a', cols[0]); (f.menu || []).forEach((v, i) => { if (links[i] && v) links[i].textContent = v; });
  }
  if (cols[1]) {
    text('h4', f.contactTitle, cols[1]);
    if (f.search === false) { const s = $('.search', cols[1]); if (s) s.remove(); }
    const rows = [['telephone', ct.phone, ct.phone && 'tel:' + String(ct.phone).replace(/[^\d+]/g, '')], ['envelope', ct.email, ct.email && 'mailto:' + ct.email], ['geo-alt', ct.address, '']].filter(r => r[1]);
    if (rows.length) {
      const box = d.createElement('div'); box.className = 'f-lines';
      rows.forEach(([ic, v, href]) => { const e = d.createElement(href ? 'a' : 'span'); e.className = 'line'; if (href) e.href = href; e.innerHTML = '<i class="bi bi-' + ic + '"></i><span>' + esc(v) + '</span>'; box.append(e); });
      cols[1].insertBefore(box, $('.search', cols[1]) || $('.socials', cols[1]));
    }
    const soc = $('.socials', cols[1]);
    if (soc) {
      soc.innerHTML = '';
      (S.social || []).forEach(s => {
        const url = s.url === 'auto' ? (waNum() ? 'https://wa.me/' + waNum() : '') : s.url;
        if (!url) return;
        const a = d.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.setAttribute('aria-label', s.label || s.icon);
        a.innerHTML = '<i class="bi bi-' + esc(s.icon) + '"></i>'; soc.append(a);
      });
      if (!soc.children.length) soc.remove();
    }
  }
  const book = $('.f-book');
  if (book) { text('h4', f.bookTitle, book); text('p', f.bookText, book); if (f.bookButton) keepIcon($('.btn-gold', book), f.bookButton); }
  const apps = S.apps || {}, stores = $$('.stores a');
  [apps.googlePlay, apps.appStore].forEach((u, i) => { const a = stores[i]; if (!a) return; if (u) a.href = u; else a.remove(); });
  if (!$$('.stores a').length) { const s = $('.stores'); if (s) s.remove(); }
  const bar = $('.footer-bar');
  if (bar) {
    bar.innerHTML = '';
    const parts = [];
    const cr = f.copyright || ('Copyright © ' + new Date().getFullYear() + (brand.name ? ' ' + brand.name : ''));
    parts.push('<span>' + esc(cr) + '</span>');
    (f.links || []).forEach(l => { if (l.label) parts.push('<a href="' + esc(l.url || '#') + '">' + esc(l.label) + '</a>'); });
    bar.innerHTML = parts.join('<i aria-hidden="true">|</i>');
  }
})();
