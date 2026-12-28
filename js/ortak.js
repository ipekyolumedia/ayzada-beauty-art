/* Site ve Salon Defteri'nin ortak verisi */
(function () {
  'use strict';
  const HIZMET = {
    manikur: 'Manikür', oje: 'Kalıcı oje', protez: 'Protez tırnak', guclendirme: 'Tırnak güçlendirme',
    nailart: 'Nail art', ojecikar: 'Kalıcı oje çıkarma', pedikur: 'Pedikür',
    kas: 'Kaş şekillendirme', ipkas: 'İple kaş alımı', lifting: 'Kirpik lifting',
    cilt: 'Cilt bakımı', makyaj: 'Profesyonel makyaj', kalicimakyaj: 'Kalıcı makyaj', lazer: 'Lazer epilasyon'
  };
  const ARALIK = {
    sabah: { ad: 'Sabah', bas: '09:00', bit: '12:00' },
    ogle: { ad: 'Öğle', bas: '12:00', bit: '15:00' },
    ikindi: { ad: 'Öğleden sonra', bas: '15:00', bit: '18:00' },
    aksam: { ad: 'Akşam', bas: '18:00', bit: '21:30' }
  };
  const iki = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + iki(d.getMonth() + 1) + '-' + iki(d.getDate());
  const tarih = s => { const [y, m, g] = s.split('-').map(Number); return new Date(y, m - 1, g); };
  const gecerliTarih = s => typeof s === 'string' && /^20\d\d-\d\d-\d\d$/.test(s) && iso(tarih(s)) === s;
  const gecerliSaat = s => typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s);
  const ekle = (s, n) => { const d = tarih(s); d.setDate(d.getDate() + n); return iso(d); };
  const uzun = s => tarih(s).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
  const aralikYaz = k => ARALIK[k].ad + ' (' + ARALIK[k].bas + '–' + ARALIK[k].bit + ')';
  const dz = (s, n) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

  function kodla(o) {
    let b = ''; new TextEncoder().encode(JSON.stringify(o)).forEach(x => { b += String.fromCharCode(x); });
    return btoa(b).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  /* Bağlantıdan gelen veri güvenilmezdir: her alan tek tek doğrulanır, tanınmayan atılır. */
  function coz(t) {
    try {
      if (!t || t.length > 1500 || !/^[A-Za-z0-9_-]+$/.test(t)) return null;
      const h = atob(t.replace(/-/g, '+').replace(/_/g, '/'));
      const o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(h, c => c.charCodeAt(0))));
      if (!o || typeof o !== 'object' || o.v !== 1) return null;
      const h2 = (Array.isArray(o.h) ? o.h : []).filter(x => typeof x === 'string' && Object.hasOwn(HIZMET, x));
      const ara = x => typeof x === 'string' && Object.hasOwn(ARALIK, x);
      const r = { kimlik: /^[a-z0-9]{6,16}$/.test(o.k) ? o.k : '', ad: dz(o.a, 60), hizmet: [...new Set(h2)].slice(0, 14), gun: null, aralik: null, gun2: null, aralik2: null };
      if (gecerliTarih(o.g) && ara(o.s)) { r.gun = o.g; r.aralik = o.s; }
      if (gecerliTarih(o.g2) && ara(o.s2)) { r.gun2 = o.g2; r.aralik2 = o.s2; }
      return r.ad && r.hizmet.length && r.gun ? r : null;
    } catch (e) { return null; }
  }
  const telNo = s => { let n = String(s || '').replace(/\D/g, ''); if (n.startsWith('0090')) n = n.slice(4); else if (n.startsWith('90') && n.length === 12) n = n.slice(2); else if (n.startsWith('0')) n = n.slice(1); return /^5\d{9}$/.test(n) ? '90' + n : ''; };
  const telYaz = n => n ? '0' + n.slice(2, 5) + ' ' + n.slice(5, 8) + ' ' + n.slice(8, 10) + ' ' + n.slice(10) : '';
  const wa = (metin, tel) => 'https://wa.me/' + (tel || '') + '?text=' + encodeURIComponent(metin);
  function el(etiket, oz, ...cocuk) {
    const e = document.createElement(etiket);
    for (const k in (oz || {})) { const v = oz[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v); }
    cocuk.flat().forEach(c => { if (c != null && c !== false) e.append(c); });
    return e;
  }
  async function kopyala(m) {
    try { await navigator.clipboard.writeText(m); return true; } catch (e) {
      const t = el('textarea', { class: 'gizli' }); t.value = m; document.body.append(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch (x) { /* yok */ } t.remove(); return ok;
    }
  }
  function indir(ad, icerik, tur) {
    const u = URL.createObjectURL(new Blob([icerik], { type: tur })); const a = el('a', { href: u, download: ad });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  }
  const yeniKimlik = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), x => (x % 36).toString(36)).join('');
  window.AZ = { SALON: '905528932988', HIZMET, ARALIK, iso, tarih, gecerliTarih, gecerliSaat, ekle, uzun, aralikYaz, dz, kodla, coz, telNo, telYaz, wa, el, kopyala, indir, yeniKimlik, iki };
})();
