(function () {
  'use strict';
  const { SALON, HIZMET, ARALIK, el, iso, ekle, uzun, aralikYaz, kodla, telNo, telYaz, wa, kopyala, indir, yeniKimlik, gecerliTarih, gecerliSaat, dz } = AZ;
  const $ = id => document.getElementById(id);
  const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Oje kartelası: her renk salonun gerçek bir işinden */
  const RENK = [
    ['sut', 'Süt beyazı', '#FAFAF6', 'Süt beyazı oje ve ince gümüş çizgili tırnaklar'],
    ['sedef', 'Sedef', '#D9D3DA', 'Sedef parıltılı kısa tırnaklar'],
    ['gul', 'Gül', '#DDA6B4', 'Açık gül rengi ojeli eller, arkada salonun çalışma masası'],
    ['kiraz', 'Kiraz', '#C2111F', 'Kiraz kırmızısı tırnaklar ve kalp desenli nail art'],
    ['gece', 'Gece mavisi', '#2338AE', 'Gece mavisi french uçlu tırnaklar']];
  let sira = 0;
  RENK.forEach(([k, ad, r, alt], i) => {
    const kutu = el('input', { type: 'radio', name: 'renk', value: k, 'aria-label': ad }); kutu.checked = !i;
    kutu.addEventListener('change', () => {
      const ben = ++sira, im = new Image();
      im.sizes = '(min-width:900px) 52vw, 100vw'; im.srcset = 'img/' + k + '-k.webp 640w, img/' + k + '.webp 1200w'; im.src = 'img/' + k + '.webp'; im.alt = alt;
      const goster = () => { if (ben !== sira) return; document.documentElement.dataset.renk = k; im.className = 'yeni'; const eski = [...$('kare').children]; $('kare').append(im); setTimeout(() => eski.forEach(e => e.remove()), azHareket ? 0 : 950); };
      (im.decode ? im.decode() : Promise.resolve()).then(goster, goster);
    });
    const i2 = el('i'); i2.style.setProperty('--r', r);
    $('kartela').append(el('label', { class: 'uc' }, kutu, i2, el('span', { 'aria-hidden': 'true' }, ad)));
  });

  /* Hizmetler */
  const BOLGE = [['Eller', ['manikur', 'oje', 'protez', 'guclendirme', 'nailart', 'ojecikar']], ['Ayaklar', ['pedikur', 'oje', 'ojecikar']], ['Kaş ve kirpik', ['kas', 'ipkas', 'lifting']], ['Yüz ve makyaj', ['cilt', 'makyaj', 'kalicimakyaj']], ['Vücut', ['lazer']]];
  const ACIKLAMA = { protez: 'Jel ya da akrilik', nailart: 'Size özel desen', lazer: 'Bölge ve uygunluk salonda konuşulur', kalicimakyaj: 'Uygunluk salonda konuşulur' };
  const secim = new Set(); let bolge = 0, adim = 0, gun = '', aralik = '';
  BOLGE.forEach(([ad], i) => $('bolgeler').append(el('button', { type: 'button', onclick: () => { bolge = i; liste(); } }, ad)));
  function liste() {
    [...$('bolgeler').children].forEach((b, i) => b.setAttribute('aria-pressed', i === bolge));
    $('hizmetListe').replaceChildren(...BOLGE[bolge][1].map((k, i) => {
      const c = el('input', { type: 'checkbox', value: k }); c.checked = secim.has(k); c.addEventListener('change', () => sec(k, c.checked));
      const li = el('li', {}, el('label', {}, c, el('span', { class: 'tirnak', 'aria-hidden': 'true' }), el('span', {}, el('strong', {}, HIZMET[k]), ACIKLAMA[k] && el('small', {}, ACIKLAMA[k])))); li.style.animationDelay = i * 45 + 'ms'; return li;
    }));
  }
  function sec(k, var_) { var_ ? secim.add(k) : secim.delete(k); yenile(); }
  function yenile() {
    document.querySelectorAll('#hizmetListe input').forEach(c => { c.checked = secim.has(c.value); });
    [...$('formHizmet').children].forEach(b => b.setAttribute('aria-pressed', secim.has(b.dataset.k)));
    $('secilen').replaceChildren(...(secim.size ? [el('ul', {}, [...secim].map(k => el('li', {}, HIZMET[k], el('button', { type: 'button', 'aria-label': HIZMET[k] + ' seçimini kaldır', onclick: () => sec(k, false) }, 'Kaldır')))),
      el('a', { class: 'dugme', href: '#randevu', onclick: () => { if (bitti) formuAc(); goster(1); } }, 'Gün ve saat seç')] : [el('p', {}, 'Henüz seçim yok.')]));
    $('sabit').textContent = secim.size ? 'Randevu al (' + secim.size + ' hizmet)' : 'Randevu al';
  }
  Object.keys(HIZMET).forEach(k => $('formHizmet').append(el('button', { type: 'button', 'data-k': k, onclick: () => { $('hata').textContent = ''; sec(k, !secim.has(k)); } }, HIZMET[k])));

  /* Gün ve aralık */
  const bugun = () => iso(new Date());
  const gecti = (g, a) => g < bugun() || (g === bugun() && new Date().toTimeString().slice(0, 5) >= ARALIK[a].bit);
  function gunleriCiz() {
    const b = bugun(); if (gun && gun < b) gun = '';
    $('gunler').replaceChildren(...Array.from({ length: 28 }, (_, i) => ekle(b, i)).filter(g => Object.keys(ARALIK).some(a => !gecti(g, a))).map(g => { const d = AZ.tarih(g);
      return el('button', { type: 'button', 'aria-pressed': g === gun, 'aria-label': uzun(g), onclick: e => { gun = g; if (aralik && gecti(gun, aralik)) aralik = ''; [...$('gunler').children].forEach(x => x.setAttribute('aria-pressed', x === e.currentTarget)); araliklariCiz(); $('hata').textContent = ''; } },
        g === b ? 'Bugün' : d.toLocaleDateString('tr-TR', { weekday: 'short' }), el('b', {}, String(d.getDate())), d.toLocaleDateString('tr-TR', { month: 'short' })); }));
    $('altGun').min = b; $('altGun').max = ekle(b, 120);
  }
  function araliklariCiz() {
    $('araliklar').replaceChildren(...Object.keys(ARALIK).filter(a => !gun || !gecti(gun, a)).map(a => el('button', { type: 'button', 'aria-pressed': a === aralik, onclick: () => { aralik = a; araliklariCiz(); $('hata').textContent = ''; } }, ARALIK[a].ad, el('small', {}, ARALIK[a].bas + '–' + ARALIK[a].bit))));
  }
  Object.keys(ARALIK).forEach(a => $('altAralik').append(el('option', { value: a }, aralikYaz(a))));

  /* Adımlar */
  const adimlar = [...document.querySelectorAll('.adim')]; let bitti = null;
  function denetle(n) {
    if (n === 0 && !secim.size) return 'En az bir hizmet seçin.';
    if (n === 1) {
      if (!gun) return 'Bir gün seçin.'; if (!aralik) return 'Bir saat aralığı seçin.'; if (gecti(gun, aralik)) return 'Seçtiğiniz saat aralığı geçti, yenisini seçin.';
      const g2 = $('altGun').value, a2 = $('altAralik').value;
      if (!!g2 !== !!a2) return 'Alternatif için hem gün hem saat aralığı seçin ya da ikisini de boş bırakın.';
      if (g2 && (!gecerliTarih(g2) || gecti(g2, a2) || g2 > ekle(bugun(), 120))) return 'Alternatif için ileri bir tarih seçin.';
    }
    if (n === 2) { if (dz($('ad').value, 60).length < 2) return 'Adınızı yazın.'; if (!telNo($('tel').value)) return 'Cep telefonunuzu 05xx xxx xx xx biçiminde yazın.'; }
    if (n === 3 && !$('kvkk').checked) return 'Devam etmek için aydınlatma metnini okuduğunuzu işaretleyin.';
    return '';
  }
  function goster(n, odak) {
    for (let i = 0; i < n; i++) if (denetle(i)) { n = i; break; }
    adim = n; adimlar.forEach((a, i) => { a.hidden = i !== n; });
    [...$('adimlar').children].forEach((l, i) => i === n ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current'));
    $('geri').hidden = !n; $('ileri').textContent = n === 3 ? 'WhatsApp’ta gönder' : 'Devam'; $('hata').textContent = '';
    if (n === 1) { gunleriCiz(); araliklariCiz(); } if (n === 3) ozet();
    if (odak) { adimlar[n].querySelector('h3').focus({ preventScroll: true }); const y = $('form').getBoundingClientRect().top; if (y < 0 || y > innerHeight * .6) $('form').scrollIntoView({ block: 'start' }); }
  }
  function veri() {
    const v = { ad: dz($('ad').value, 60), tel: telNo($('tel').value), not: dz($('not').value, 300), hizmet: [...secim], gun, aralik };
    if ($('altGun').value && $('altAralik').value) { v.gun2 = $('altGun').value; v.aralik2 = $('altAralik').value; } return v;
  }
  const zaman = (g, a) => uzun(g) + ', ' + aralikYaz(a);
  function satirlar(v) { return [['Hizmet', v.hizmet.map(k => HIZMET[k]).join(', ')], ['Tercih', zaman(v.gun, v.aralik)], v.gun2 && ['Alternatif', zaman(v.gun2, v.aralik2)], ['Ad', v.ad], ['Telefon', telYaz(v.tel)], v.not && ['Not', v.not]].filter(Boolean); }
  function ozet() { $('ozet').replaceChildren(...satirlar(veri()).map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b)))); }
  function mesaj(v) {
    const p = { v: 1, k: v.kimlik, a: v.ad, h: v.hizmet, g: v.gun, s: v.aralik }; if (v.gun2) { p.g2 = v.gun2; p.s2 = v.aralik2; }
    const url = new URL('defter/', location.href.split(/[?#]/)[0]).href + '#t=' + kodla(p); // telefon ve not bağlantıya konmaz
    return 'Merhaba, randevu almak istiyorum.\n\n' + satirlar(v).map(([a, b]) => a + ': ' + b).join('\n') + '\n\nSalon için, deftere ekle:\n' + url;
  }
  function formuAc() { if (bitti) { bitti.remove(); bitti = null; } $('hata').hidden = false; document.querySelector('.form-alt').hidden = false; }
  $('geri').addEventListener('click', () => goster(adim - 1, true));
  $('form').addEventListener('submit', e => {
    e.preventDefault(); const h = denetle(adim); if (h) { $('hata').textContent = h; return; }
    if (adim < 3) { goster(adim + 1, true); return; }
    const v = veri(); for (let i = 0; i < 3; i++) if (denetle(i)) { goster(i, true); return; }
    v.kimlik = yeniKimlik(); const m = mesaj(v);
    window.open(wa(m, SALON), '_blank', 'noopener');
    talepler.unshift({ kimlik: v.kimlik, hizmet: v.hizmet, gun: v.gun, aralik: v.aralik, gun2: v.gun2, aralik2: v.aralik2, saat: '', kesinGun: '' }); yaz(); randevumCiz();
    adimlar.forEach(a => { a.hidden = true; }); document.querySelector('.form-alt').hidden = true; $('hata').hidden = true;
    const kb = el('button', { type: 'button', class: 'dugme sade', onclick: async () => { kb.textContent = await kopyala(m) ? 'Kopyalandı' : 'Kopyalanamadı'; } }, 'Mesajı kopyala');
    bitti = el('div', { class: 'bitti' }, el('h3', { tabindex: '-1' }, 'Mesajınız hazır'), el('p', {}, 'WhatsApp’ta “Gönder”e dokunun. Randevunuz, salon onaylayınca kesinleşir.'),
      el('div', { class: 'dugmeler' }, el('a', { class: 'dugme', href: wa(m, SALON), target: '_blank', rel: 'noopener' }, 'WhatsApp’ı aç'), kb, el('a', { class: 'dugme sade', href: '#randevum' }, 'Randevumu gör'),
        el('button', { type: 'button', class: 'metin', onclick: () => { formuAc(); secim.clear(); gun = aralik = ''; $('not').value = $('altGun').value = $('altAralik').value = ''; $('kvkk').checked = false; yenile(); goster(0, true); } }, 'Yeni talep oluştur')));
    $('form').append(bitti); bitti.querySelector('h3').focus({ preventScroll: true });
  });

  /* Randevum (yalnızca bu cihaz) */
  const ANAHTAR = 'ayzada-randevum-v1'; let talepler = [];
  try { const t = JSON.parse(localStorage.getItem(ANAHTAR)); if (Array.isArray(t)) talepler = t.filter(x => x && gecerliTarih(x.gun) && Object.hasOwn(ARALIK, x.aralik) && Array.isArray(x.hizmet) && x.hizmet.every(h => Object.hasOwn(HIZMET, h))); } catch (e) { /* depolama kapalı */ }
  function yaz() { try { localStorage.setItem(ANAHTAR, JSON.stringify(talepler.slice(0, 20))); } catch (e) { /* depolama kapalı */ } }
  const utc = (g, s) => new Date(g + 'T' + s + ':00+03:00').toISOString().replace(/[-:]|\.\d{3}/g, '');
  function takvim(t) {
    const kesin = !!t.saat, k = s => s.replace(/[\\;,]/g, '\\$&'), a = ARALIK[t.aralik];
    const s = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ayzada Beauty Art//Randevu//TR', 'BEGIN:VEVENT', 'UID:' + t.kimlik + '@ayzada-beauty-art', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d{3}/g, ''),
      'DTSTART:' + (kesin ? utc(t.kesinGun, t.saat) : utc(t.gun, a.bas)), !kesin && 'DTEND:' + utc(t.gun, a.bit), 'SUMMARY:' + (kesin ? 'Ayzada Beauty Art randevusu' : 'Ayzada Beauty Art (salon onayı bekleniyor)'), 'STATUS:' + (kesin ? 'CONFIRMED' : 'TENTATIVE'),
      'DESCRIPTION:' + k(t.hizmet.map(h => HIZMET[h]).join(', ')) + '\\nTel: 0552 893 29 88', 'LOCATION:' + k('Dodurga, Açilla AVM No: 13/5 İç Kapı No: 17, Çankaya/Ankara'), 'END:VEVENT', 'END:VCALENDAR'].filter(Boolean);
    const kat = x => { let o = '', n = 0; for (const c of x) { const u = new TextEncoder().encode(c).length; if (n + u > 73) { o += '\r\n '; n = 1; } o += c; n += u; } return o; };
    indir('ayzada-randevu.ics', s.map(kat).join('\r\n') + '\r\n', 'text/calendar;charset=utf-8');
  }
  function randevumCiz() {
    $('randevum').hidden = $('ustRandevum').hidden = !talepler.length;
    $('randevumListe').replaceChildren(...talepler.map(t => {
      const g = el('input', { type: 'date' }), s = el('input', { type: 'time', step: '300' }); g.value = t.kesinGun || t.gun; s.value = t.saat || '';
      const uyari = el('p', { class: 'hata', role: 'alert' }); uyari.hidden = true;
      return el('article', { class: 'talep' }, el('h3', {}, t.hizmet.map(h => HIZMET[h]).join(', ')),
        t.saat ? el('p', {}, uzun(t.kesinGun) + ', ' + t.saat) : el('p', {}, zaman(t.gun, t.aralik)), !t.saat && t.gun2 && el('p', { class: 'kucuk' }, 'Alternatif: ' + zaman(t.gun2, t.aralik2)),
        el('p', { class: 'durum' }, t.saat ? 'Salonun onayladığı saat (siz eklediniz)' : 'Salon onayı bekleniyor'),
        el('details', {}, el('summary', {}, t.saat ? 'Saati değiştir' : 'Salon onayladıysa saati ekleyin'), el('div', { class: 'kesin' }, el('label', {}, 'Gün', g), el('label', {}, 'Saat', s), el('button', { type: 'button', class: 'dugme', onclick: () => { if (!gecerliTarih(g.value) || !gecerliSaat(s.value)) { uyari.hidden = false; uyari.textContent = 'Gün ve saati seçin.'; return; } t.kesinGun = g.value; t.saat = s.value; yaz(); randevumCiz(); } }, 'Kaydet')), uyari),
        el('div', { class: 'dugmeler' }, el('button', { type: 'button', class: 'metin', onclick: () => takvim(t) }, 'Takvime ekle'), el('a', { href: 'https://wa.me/' + SALON, target: '_blank', rel: 'noopener' }, 'Salona yaz'), el('button', { type: 'button', class: 'metin', onclick: () => { talepler = talepler.filter(x => x !== t); yaz(); randevumCiz(); } }, 'Bu cihazdan sil')));
    }));
  }

  /* Galeri */
  const KARE = [['sedef', 'Sedef parıltılı kısa tırnaklar'], ['g-pudra', 'Pudra tonunda oval tırnaklar'], ['g-fransiz', 'French manikür ve taşlı çiçek deseni'], ['gece', 'Gece mavisi french ve nazar desenli tırnak'], ['g-simli', 'Kırmızı simli tırnaklar'], ['g-kalp', 'Kırmızı oje ve kalp desenli nail art'], ['gul', 'Gül rengi oje, arkada salonun çalışma masası']];
  let acik = 0; const buyuk = $('buyuk');
  function buyut(i) { acik = (i + KARE.length) % KARE.length; const im = buyuk.querySelector('img'); im.src = 'img/' + KARE[acik][0] + '.webp'; im.alt = KARE[acik][1]; buyuk.querySelector('p').textContent = KARE[acik][1]; if (!buyuk.open) buyuk.showModal(); }
  KARE.forEach(([d, a], i) => $('galeri').append(el('button', { type: 'button', 'aria-label': a + ', büyüt', onclick: () => buyut(i) }, el('img', { src: 'img/' + d + '-k.webp', srcset: 'img/' + d + '-k.webp 640w, img/' + d + '.webp 1100w', sizes: '(min-width:900px) 45vw, 60vw', alt: a, loading: 'lazy', decoding: 'async' }))));
  $('bOnce').onclick = () => buyut(acik - 1); $('bSonra').onclick = () => buyut(acik + 1);
  buyuk.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') buyut(acik - 1); if (e.key === 'ArrowRight') buyut(acik + 1); });

  /* Yorumlar: Google Haritalar, birebir alıntı (28.12.2026); … kısaltma yerini gösterir */
  [['İşlem sırasında kullanılan malzemeler ve çalışma alanı son derece temiz ve hijyenikti. Hilal Abla işini gerçekten çok titiz, özenli ve detaylı yapıyor.', 'Özlem S.', '4 ay önce', 1],
    ['Hilal Hanıma 6 aydır geliyorum hem kaş hem kalıcı oje çok memnunum ❤️', 'Elif Aslı D.', 'bir ay önce'],
    ['… gönül rahatlığıyla hiç tereddüt etmeden gidebiliceğiniz güvenilir ve temiz bir güzellik merkezi 🌸🩷', 'Nazlı Y.', 'bir ay önce'],
    ['Her gittiğimde hem elinin ustalığı hem de hoş sohbeti sayesinde kapıdan çok mutlu ve memnun ayrılıyorum.', 'HCG', '4 ay önce', 1],
    ['… Hilal Hanım çok ilgili, işini iyi ve yapan güler yüzlü bir insan kendisine teşekkür ediyorum ve kesinlikle tavsiye ediyorum.', 'Miray', '2 ay önce']]
    .forEach(([m, k, z, kes]) => $('yorumSerit').append(el('figure', { class: 'yorum' }, el('blockquote', {}, '“' + (kes ? '… ' : '') + m + (kes ? ' …' : '') + '”'), el('figcaption', {}, k + ', Google yorumu, ' + z))));
  const kaydir = y => $('yorumSerit').scrollBy({ left: y * ($('yorumSerit').firstElementChild.offsetWidth + 18), behavior: azHareket ? 'auto' : 'smooth' });
  $('yOnce').onclick = () => kaydir(-1); $('ySonra').onclick = () => kaydir(1);

  $('haritaAc').onclick = () => { $('harita').classList.add('acik'); $('harita').replaceChildren(el('iframe', { src: 'https://www.google.com/maps?cid=5588706819602897347&hl=tr&z=16&output=embed', title: 'Ayzada Beauty Art haritada', referrerpolicy: 'no-referrer-when-downgrade' })); };
  document.querySelectorAll('[data-ac]').forEach(b => b.addEventListener('click', () => $(b.dataset.ac).showModal()));
  document.querySelectorAll('[data-kapat]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  if ('IntersectionObserver' in window) { const g = new Set(); const io = new IntersectionObserver(k => { k.forEach(x => x.isIntersecting ? g.add(x.target) : g.delete(x.target)); $('sabit').classList.toggle('sakla', g.size > 0); }); io.observe($('randevu')); io.observe(document.querySelector('.acilis .dugme')); }
  $('sabit').addEventListener('click', () => { if (bitti) formuAc(); goster(secim.size ? Math.max(adim, 1) : 0); });
  liste(); yenile(); randevumCiz(); goster(0);
})();
