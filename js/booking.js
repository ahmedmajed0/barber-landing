/* Booking form: opens from every "Book …" button, then sends the request to WhatsApp. Settings live in js/config.js. */
(() => {
  const C = window.SITE || {}, B = C.booking || {}, ct = C.contact || {}, shop = (C.brand && C.brand.name) || '';
  const S = {
    whatsapp: ct.whatsapp || '', shopName: shop, opens: B.opens || '10:00', closes: B.closes || '20:00',
    services: (C.services || []).map(s => s.title).concat(C.extraServices || []).filter(Boolean)
  };
  if (!S.services.length) S.services = ['Haircut'];
  const modal = document.getElementById('booking');
  if (!modal) return;
  const form = modal.querySelector('form'), done = modal.querySelector('.bk-done'), panel = modal.querySelector('.bk-panel');
  const svc = form.elements.service, time = form.elements.time, date = form.elements.date;
  let lastFocus = null;
  const setT = (sel, v) => { const e = modal.querySelector(sel); if (e && v) e.textContent = v; };
  setT('#bk-title', B.title); setT('.bk-sub', B.text);
  const send = modal.querySelector('.bk-send'); if (send && B.button) send.lastChild.textContent = ' ' + B.button;

  // fill the lists
  S.services.forEach(s => svc.add(new Option(s, s)));
  const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); };
  for (let m = toMin(S.opens); m <= toMin(S.closes); m += 30) {
    const v = String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    time.add(new Option(v, v));
  }
  const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  const open = (service, trigger) => {
    lastFocus = trigger || document.activeElement;
    form.hidden = false; done.hidden = true; form.reset();
    date.min = iso(new Date());
    if (service) { const o = [...svc.options].find(x => x.value.toLowerCase() === service.toLowerCase()); if (o) svc.value = o.value; }
    modal.hidden = false;
    requestAnimationFrame(() => { modal.classList.add('on'); form.elements.name.focus({ preventScroll: true }); });
    document.documentElement.classList.add('bk-open');
  };
  const close = () => {
    modal.classList.remove('on'); document.documentElement.classList.remove('bk-open');
    setTimeout(() => { modal.hidden = true; }, 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-book]');
    if (b) { e.preventDefault(); open(b.dataset.service, b); return; }
    if (e.target.closest('[data-bk-close]') || e.target === modal) close();
  });
  document.addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {   // keep the focus inside the window
      const f = [...panel.querySelectorAll('button, input, select, textarea, a[href]')].filter(x => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!form.checkValidity()) { form.reportValidity(); return; }
    const f = form.elements, notes = f.notes.value.trim();
    const nice = new Date(f.date.value + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const text = [(B.message || 'Hello {shop}, I would like to book an appointment.').replace('{shop}', S.shopName), '',
      'Name: ' + f.name.value.trim(), 'Phone: ' + f.phone.value.trim(), 'Service: ' + f.service.value,
      'Date: ' + nice, 'Time: ' + f.time.value].concat(notes ? ['Notes: ' + notes] : []).join('\n');
    const num = String(S.whatsapp).replace(/\D/g, '');
    window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
    form.hidden = true; done.hidden = false;
    done.querySelector('button').focus({ preventScroll: true });
  });
})();
