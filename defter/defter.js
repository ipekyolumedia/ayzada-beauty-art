(function () {
  'use strict';
  const { HIZMET, ARALIK, el, iso, tarih, ekle, uzun, aralikYaz, coz, telNo, telYaz, wa, indir, yeniKimlik, gecerliTarih, gecerliSaat, dz, iki } = AZ;
  const $ = id => document.getElementById(id), ANAHTAR = 'ayzada-defter-v1';
  const DURUM = { bekliyor: 'Onay bekliyor', onayli: 'Onaylandı', geldi: 'Geldi', iptal: 'İptal' };
  const bos = () => ({ v: 1, kayit: [], ara: {}, sure: 60, yedek: '', ertele: {}, hatirlat: {} });

  /* Bağlantı: önce veriyi al, adres çubuğundan hemen temizle */
  let bekleyen = null, bozuk = false;
  function adresiOku() { const m = location.hash.match(/^#t=(.*)$/s); if (!location.hash) return false; history.replaceState(null, '', location.pathname); if (!m) return false; bekleyen = coz(m[1]); bozuk = !bekleyen; return true; }
  adresiOku();

  const sayi = (x, a, b, y) => Number.isInteger(+x) && +x >= a && +x <= b ? +x : y;
  function temizKayit(r) {
    if (!r || typeof r !== 'object' || !gecerliTarih(r.gun) || !gecerliSaat(r.saat)) return null;
    const ad = dz(r.ad, 60), h = Array.isArray(r.hizmet) ? [...new Set(r.hizmet.filter(x => typeof x === 'string' && Object.hasOwn(HIZMET, x)))] : [];
    if (!ad || !h.length) return null;
    const o = { id: /^[a-z0-9]{6,16}$/.test(r.id) ? r.id : yeniKimlik(), ad, tel: telNo(r.tel), hizmet: h, gun: r.gun, saat: r.saat, sure: sayi(r.sure, 5, 480, 60), not: dz(r.not, 200), durum: Object.hasOwn(DURUM, r.durum) ? r.durum : 'bekliyor' };
    if (r.ornek === true) o.ornek = true; return o;
  }
  function temiz(d) {
    if (!d || typeof d !== 'object' || !Array.isArray(d.kayit)) return null; const o = bos(), g = new Set();
    d.kayit.slice(0, 20000).forEach(r => { const t = temizKayit(r); if (t && !g.has(t.id)) { g.add(t.id); o.kayit.push(t); } });
    for (const k in (d.ara || {})) if (Object.hasOwn(HIZMET, k)) { const n = sayi(d.ara[k], 1, 730, 0); if (n) o.ara[k] = n; }
    for (const k in (d.ertele || {})) if (k.length < 90 && gecerliTarih(d.ertele[k])) o.ertele[k] = d.ertele[k];
    for (const k in (d.hatirlat || {})) if (g.has(k) && gecerliTarih(d.hatirlat[k])) o.hatirlat[k] = d.hatirlat[k];
    o.sure = sayi(d.sure, 5, 480, 60); if (gecerliTarih(d.yedek)) o.yedek = d.yedek; return o;
  }
  let veri = bos(), depo = true;
  function oku() { try { veri = temiz(JSON.parse(localStorage.getItem(ANAHTAR))) || bos(); } catch (e) { veri = bos(); } }
  function yaz() { try { localStorage.setItem(ANAHTAR, JSON.stringify(veri)); depo = true; } catch (e) { depo = false; bildir('Kaydedilemedi. Tarayıcı depolamaya izin vermiyor (gizli sekme olabilir).'); } return depo; }
  oku();

  let gun = iso(new Date()), gorunum = 'gun', sekme = 'ajanda', duzen = null, kaynak = null, secHizmet = new Set(), zaman;
  const bugun = () => iso(new Date());
  function bildir(m) { $('bildirim').textContent = m; clearTimeout(zaman); zaman = setTimeout(() => { $('bildirim').textContent = ''; }, 5000); }
  function sor(bas, metin, dugmeler) { return new Promise(coz2 => { $('soruBas').textContent = bas; $('soruMetin').textContent = metin; const d = $('soru'); $('soruDugme').replaceChildren(...dugmeler.map(([ad, deger, sinif]) => el('button', { type: 'button', class: sinif || '', onclick: () => { d.close(); coz2(deger); } }, ad))); d.oncancel = () => coz2(null); d.showModal(); }); }
  const dk = s => +s.slice(0, 2) * 60 + +s.slice(3), bitis = r => { const t = Math.min(dk(r.saat) + r.sure, 1439); return iki(t / 60 | 0) + ':' + iki(t % 60); };
  const hz = r => r.hizmet.map(h => HIZMET[h]).join(', ');
  const cakisan = r => veri.kayit.filter(x => x.id !== r.id && x.gun === r.gun && x.durum !== 'iptal' && dk(x.saat) < dk(r.saat) + r.sure && dk(r.saat) < dk(x.saat) + x.sure);
  const gununki = g => veri.kayit.filter(r => r.gun === g).sort((a, b) => a.saat.localeCompare(b.saat));
  const haftaBasi = g => ekle(g, -((tarih(g).getDay() + 6) % 7));
  const kisi = r => r.tel || 'ad:' + r.ad.toLocaleLowerCase('tr');
  const ilkAd = r => r.ad.split(' ')[0];
  const ac = (metin, tel) => window.open(wa(metin, tel), '_blank', 'noopener');

  /* Hazır metinler: gönderen her zaman salon sahibi */
  const METIN = {
    onay: r => 'Merhaba ' + ilkAd(r) + ', randevunuz onaylandı.\n' + uzun(r.gun) + ', saat ' + r.saat + '\n' + hz(r) + '\n\nAyzada Beauty Art\nDodurga, Açilla AVM No: 13/5 İç Kapı No: 17',
    oneri: (r, g, s) => 'Merhaba ' + ilkAd(r) + ', istediğiniz saat uygun değil. ' + uzun(g) + ', saat ' + s + ' size uyar mı?\n' + hz(r) + '\n\nAyzada Beauty Art',
    hatirlat: r => 'Merhaba ' + ilkAd(r) + ', randevunuzu hatırlatmak isteriz.\n' + uzun(r.gun) + ', saat ' + r.saat + '\n' + hz(r) + '\n\nGelemeyecekseniz haber vermeniz yeterli.\nAyzada Beauty Art',
    bakim: b => 'Merhaba ' + ilkAd(b.r) + ', son ' + HIZMET[b.h].toLocaleLowerCase('tr') + ' randevunuzun üzerinden ' + b.gecen + ' gün geçti. Dilerseniz size uygun bir gün ayarlayalım.\n\nAyzada Beauty Art'
  };

  function kart(r) {
    const c = r.durum === 'iptal' ? [] : cakisan(r), d = [];
    const dug = (ad, f, s) => d.push(el('button', { type: 'button', class: s || '', onclick: f }, ad)), durum = x => { r.durum = x; yaz(); ciz(); };
    if (r.durum === 'bekliyor') { dug('Onayla ve yaz', () => { ac(METIN.onay(r), r.tel); durum('onayli'); }, 'ana'); dug('Başka saat öner', () => oneriAc(r)); }
    if (r.durum === 'onayli') { if (r.gun > bugun()) dug('Hatırlat', () => hatirlat(r)); if (r.gun <= bugun()) dug('Geldi', () => durum('geldi'), 'ana'); dug('Onay metni', () => ac(METIN.onay(r), r.tel)); }
    dug('Düzenle', () => formAc(r)); if (r.durum === 'bekliyor' || r.durum === 'onayli') dug('İptal et', () => durum('iptal')); else dug('Geri al', () => durum('onayli'));
    dug('Sil', async () => { if (await sor('Kaydı sil', r.ad + ', ' + uzun(r.gun) + ' ' + r.saat + '. Geri alınamaz.', [['Sil', true, 'tehlike'], ['Vazgeç', false]])) { veri.kayit = veri.kayit.filter(x => x.id !== r.id); delete veri.hatirlat[r.id]; yaz(); ciz(); } });
    return el('article', { class: 'randevu ' + r.durum }, el('p', { class: 'saat' }, r.saat, el('small', {}, 'bitiş ' + bitis(r))),
      el('div', {}, el('strong', {}, r.ad), r.ornek && el('span', { class: 'rozet' }, 'ÖRNEK VERİ'), el('p', {}, hz(r)), el('p', { class: 'soluk' }, DURUM[r.durum] + (r.tel ? ', ' + telYaz(r.tel) : ', telefon yok')), r.not && el('p', { class: 'soluk' }, 'Not: ' + r.not), c.length > 0 && el('p', { class: 'uyari' }, 'Çakışıyor: ' + c.map(x => x.ad + ' ' + x.saat).join(', '))), el('div', { class: 'dugmeler' }, d));
  }
  function hatirlat(r) { ac(METIN.hatirlat(r), r.tel); veri.hatirlat[r.id] = bugun(); yaz(); ciz(); }

  function ajandaCiz() {
    const b = bugun(), hb = haftaBasi(gun);
    $('gunAd').textContent = gorunum === 'gun' ? uzun(gun) : tarih(hb).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }) + ' – ' + tarih(ekle(hb, 6)).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
    document.querySelectorAll('[data-g]').forEach(x => x.setAttribute('aria-pressed', x.dataset.g === gorunum)); $('bugunGit').hidden = gun === b;
    $('serit').replaceChildren(...Array.from({ length: 7 }, (_, i) => { const g = ekle(hb, i), n = gununki(g).filter(r => r.durum !== 'iptal').length;
      return el('button', { type: 'button', class: g === b ? 'bugun' : '', 'aria-pressed': g === gun, 'aria-label': uzun(g) + ', ' + n + ' randevu', onclick: () => { gun = g; gorunum = 'gun'; ciz(); } }, tarih(g).toLocaleDateString('tr-TR', { weekday: 'short' }), el('b', {}, String(tarih(g).getDate())), el('i', {}, n ? n + ' rnd.' : '–')); }));
    const y = gununki(ekle(b, 1)).filter(r => r.durum === 'onayli');
    $('yarin').replaceChildren(...(gun === b && gorunum === 'gun' && y.length ? [el('div', { class: 'yarin' }, el('h3', {}, 'Yarınki randevuları hatırlat'), y.map(r => el('div', {}, el('span', {}, r.saat + ' ' + r.ad), el('button', { type: 'button', onclick: () => hatirlat(r) }, veri.hatirlat[r.id] ? 'Metin açıldı, yine aç' : 'Hatırlat'))))] : []));
    if (gorunum === 'hafta') {
      $('liste').replaceChildren(...Array.from({ length: 7 }, (_, i) => ekle(hb, i)).map(g => el('div', { class: 'gunluk' }, el('h3', {}, uzun(g)), gununki(g).length ? gununki(g).map(r => el('button', { type: 'button', class: 'satir', onclick: () => { gun = g; gorunum = 'gun'; ciz(); } }, el('b', {}, r.saat), el('span', {}, r.ad + ', ' + hz(r)), el('i', { class: r.durum !== 'iptal' && cakisan(r).length ? 'uyari' : 'soluk' }, r.durum !== 'iptal' && cakisan(r).length ? 'Çakışıyor' : DURUM[r.durum]))) : el('p', { class: 'soluk' }, 'Randevu yok'))));
    } else {
      const l = gununki(gun);
      $('liste').replaceChildren(...(l.length ? l.map(kart) : [el('div', { class: 'bos' }, el('p', {}, 'Bu gün için randevu yok.'), el('button', { type: 'button', onclick: () => formAc(null) }, 'Randevu ekle'), !veri.kayit.length && el('button', { type: 'button', onclick: ornekler }, 'Örnek veriyle dene'))]));
    }
  }

  /* Bakım zamanı: kişi + hizmet için son yapılan tarih; ileri tarihli randevusu olan listelenmez */
  function bakimlar() {
    const b = bugun(), son = new Map(), ileri = new Set();
    veri.kayit.forEach(r => { if (r.durum === 'iptal') return; r.hizmet.forEach(h => { const k = kisi(r) + '/' + h; if (r.gun > b || (r.gun === b && r.durum !== 'geldi')) ileri.add(k); else if (r.durum === 'geldi' || r.durum === 'onayli') { if (!son.has(k) || son.get(k).r.gun < r.gun) son.set(k, { r, h }); } }); });
    const c = []; son.forEach((x, k) => { const a = veri.ara[x.h]; if (!a || ileri.has(k)) return; const gecen = Math.round((tarih(b) - tarih(x.r.gun)) / 864e5), kalan = a - gecen; if (kalan > 7) return; if (veri.ertele[k] && veri.ertele[k] > b) return; c.push({ k, r: x.r, h: x.h, gecen, kalan }); });
    return c.sort((x, y) => x.kalan - y.kalan);
  }
  function bakimCiz() {
    const l = bakimlar(), n = l.filter(x => x.kalan <= 0).length; $('bakimSayi').textContent = n || '';
    $('bakimListe').replaceChildren(...(l.length ? l.map(x => el('article', { class: 'randevu' }, el('p', { class: 'saat' }, String(x.gecen), el('small', {}, 'gün geçti')), el('div', {}, el('strong', {}, x.r.ad), x.r.ornek && el('span', { class: 'rozet' }, 'ÖRNEK VERİ'), el('p', {}, HIZMET[x.h]), el('p', { class: x.kalan <= 0 ? 'uyari' : 'soluk' }, x.kalan < 0 ? 'Zamanı ' + -x.kalan + ' gün önce geldi' : x.kalan ? x.kalan + ' gün sonra' : 'Zamanı bugün')),
      el('div', { class: 'dugmeler' }, el('button', { type: 'button', class: 'ana', onclick: () => ac(METIN.bakim(x), x.r.tel) }, 'WhatsApp metnini aç'), el('button', { type: 'button', onclick: () => formAc(null, { ad: x.r.ad, tel: x.r.tel, hizmet: [x.h] }) }, 'Randevu ekle'), el('button', { type: 'button', onclick: () => { veri.ertele[x.k] = ekle(bugun(), 7); yaz(); ciz(); } }, '7 gün gizle'))))
      : [el('p', { class: 'bos' }, Object.keys(veri.ara).length ? 'Şu an zamanı gelen kimse yok.' : 'Önce aşağıdan en az bir hizmete gün aralığı yazın.')]));
  }
  Object.keys(HIZMET).forEach(h => { const i = el('input', { type: 'number', min: 1, max: 730, inputmode: 'numeric', placeholder: 'gün', 'data-h': h }); i.addEventListener('change', () => { const n = sayi(i.value, 1, 730, 0); if (n) veri.ara[h] = n; else { delete veri.ara[h]; i.value = ''; } yaz(); bakimCiz(); }); $('aralar').append(el('label', {}, HIZMET[h], i)); });

  function ciz() {
    ajandaCiz(); bakimCiz();
    ['ajanda', 'bakim', 'ayar'].forEach(s => { $(s).hidden = s !== sekme; }); document.querySelectorAll('[data-s]').forEach(b => b.dataset.s === sekme ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
    document.querySelectorAll('[data-h]').forEach(i => { if (i !== document.activeElement) i.value = veri.ara[i.dataset.h] || ''; });
    $('sure').value = veri.sure; $('ornekSerit').hidden = !veri.kayit.some(r => r.ornek);
    const gercek = veri.kayit.filter(r => !r.ornek).length, gecen = veri.yedek ? Math.round((tarih(bugun()) - tarih(veri.yedek)) / 864e5) : null;
    $('sonYedek').textContent = veri.yedek ? 'Son yedek: ' + uzun(veri.yedek) : 'Henüz yedek alınmadı.';
    $('yedekSerit').hidden = !(gercek >= 3 && (gecen === null || gecen >= 7)); $('yedekSerit').firstElementChild.textContent = gecen === null ? 'Henüz yedek almadınız.' : 'Son yedeğin üzerinden ' + gecen + ' gün geçti.';
    $('adlar').replaceChildren(...[...new Set(veri.kayit.map(r => r.ad))].slice(-300).map(a => el('option', { value: a })));
  }

  /* Kayıt formu */
  Object.keys(HIZMET).forEach(h => $('fHizmet').append(el('button', { type: 'button', 'data-f': h, onclick: e => { secHizmet.has(h) ? secHizmet.delete(h) : secHizmet.add(h); e.currentTarget.setAttribute('aria-pressed', secHizmet.has(h)); } }, HIZMET[h])));
  function formAc(r, on, talep) {
    duzen = r; kaynak = talep || null; const o = r || on || {};
    $('kayitBas').textContent = talep ? 'Yeni randevu talebi' : r ? 'Randevuyu düzenle' : 'Randevu ekle';
    $('fAd').value = o.ad || ''; $('fTel').value = telYaz(o.tel || ''); $('fNot').value = o.not || ''; $('fGun').value = o.gun || (gun < bugun() ? bugun() : gun); $('fSaat').value = o.saat || ''; $('fSure').value = o.sure || veri.sure;
    secHizmet = new Set(o.hizmet || []); document.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', secHizmet.has(b.dataset.f)));
    $('talepBilgi').hidden = !talep; if (talep) $('talepBilgi').replaceChildren(el('p', {}, 'İstediği zaman: ' + uzun(talep.gun) + ', ' + aralikYaz(talep.aralik)), talep.gun2 ? el('p', {}, 'Alternatif: ' + uzun(talep.gun2) + ', ' + aralikYaz(talep.aralik2)) : '', el('p', { class: 'soluk' }, 'Saati siz belirleyin. Telefon ve not WhatsApp mesajında yazar.'));
    $('fKaydet').textContent = talep ? 'Deftere kaydet' : 'Kaydet'; $('fHata').textContent = ''; cakismaYaz(); $('kayit').showModal();
  }
  const formdan = () => ({ id: duzen ? duzen.id : kaynak && kaynak.kimlik || yeniKimlik(), ad: dz($('fAd').value, 60), tel: telNo($('fTel').value), hizmet: Object.keys(HIZMET).filter(h => secHizmet.has(h)), gun: $('fGun').value, saat: $('fSaat').value, sure: sayi($('fSure').value, 5, 480, 0), not: dz($('fNot').value, 200), durum: duzen ? duzen.durum : 'bekliyor' });
  function cakismaYaz() { const r = formdan(), c = gecerliTarih(r.gun) && gecerliSaat(r.saat) && r.sure ? cakisan(r) : []; $('cakisma').hidden = !c.length; $('cakisma').textContent = c.length ? 'Bu saatte başka randevu var: ' + c.map(x => x.ad + ' ' + x.saat + '–' + bitis(x)).join(', ') : ''; return c; }
  ['fGun', 'fSaat', 'fSure'].forEach(i => $(i).addEventListener('input', cakismaYaz));
  $('fAd').addEventListener('change', () => { if ($('fTel').value) return; const e = [...veri.kayit].reverse().find(r => r.tel && r.ad === dz($('fAd').value, 60)); if (e) $('fTel').value = telYaz(e.tel); });
  $('kayitForm').addEventListener('submit', async e => {
    e.preventDefault(); const r = formdan(), hata = r.ad.length < 2 ? 'Adı yazın.' : $('fTel').value.trim() && !r.tel ? 'Telefonu 05xx xxx xx xx biçiminde yazın ya da boş bırakın.' : !r.hizmet.length ? 'En az bir hizmet seçin.' : !gecerliTarih(r.gun) ? 'Günü seçin.' : !gecerliSaat(r.saat) ? 'Saati seçin.' : !r.sure ? 'Süreyi 5 ile 480 dakika arasında yazın.' : '';
    $('fHata').textContent = hata; if (hata) return;
    const c = cakismaYaz(); if (c.length && !await sor('Saat çakışıyor', c.map(x => x.ad + ' ' + x.saat + '–' + bitis(x)).join(', ') + ' ile aynı zamana denk geliyor.', [['Saati değiştireyim', false, 'ana'], ['Yine de kaydet', true]])) return;
    if (duzen && duzen.ornek) r.ornek = true; const i = veri.kayit.findIndex(x => x.id === r.id);
    if (i > -1) { if (veri.kayit[i].gun !== r.gun || veri.kayit[i].saat !== r.saat) delete veri.hatirlat[r.id]; veri.kayit[i] = r; } else veri.kayit.push(r);
    if (!yaz()) return; gun = r.gun; gorunum = 'gun'; sekme = 'ajanda'; $('kayit').close(); ciz(); bildir('Deftere kaydedildi.'); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  });

  let oneriR = null;
  function oneriAc(r) { oneriR = r; $('oGun').value = r.gun; $('oSaat').value = ''; $('oHata').textContent = ''; $('oCakisma').hidden = true; $('oneri').showModal(); }
  ['oGun', 'oSaat'].forEach(i => $(i).addEventListener('input', () => { const g = $('oGun').value, s = $('oSaat').value, c = gecerliTarih(g) && gecerliSaat(s) ? cakisan({ ...oneriR, gun: g, saat: s }) : []; $('oCakisma').hidden = !c.length; $('oCakisma').textContent = c.length ? 'Bu saatte başka randevu var: ' + c.map(x => x.ad + ' ' + x.saat).join(', ') : ''; }));
  $('oneriForm').addEventListener('submit', e => { e.preventDefault(); const g = $('oGun').value, s = $('oSaat').value; if (!gecerliTarih(g) || !gecerliSaat(s)) { $('oHata').textContent = 'Gün ve saati seçin.'; return; } ac(METIN.oneri(oneriR, g, s), oneriR.tel); $('oneri').close(); });

  /* Yedek */
  function yedekAl() { veri.yedek = bugun(); yaz(); indir('salon-defteri-yedek-' + bugun() + '.json', JSON.stringify({ tur: 'ayzada-salon-defteri', ...veri }, null, 1), 'application/json'); ciz(); }
  $('yedekAl').onclick = $('yedekHizli').onclick = yedekAl;
  $('yedekYukle').addEventListener('change', async e => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return; let d = null;
    try { if (f.size < 8e6) { const j = JSON.parse(await f.text()); if (j && j.tur === 'ayzada-salon-defteri') d = temiz(j); } } catch (x) { /* geçersiz dosya */ }
    if (!d) { bildir('Bu dosya bir Salon Defteri yedeği değil. Hiçbir şey değişmedi.'); return; }
    const s = await sor('Yedeği geri yükle', 'Yedekte ' + d.kayit.length + ' kayıt var, defterde ' + veri.kayit.length + '. Birleştirirseniz aynı kayıtta yedekteki hâli geçerli olur.', [['Birleştir', 'b', 'ana'], ['Defterin yerine koy', 'y', 'tehlike'], ['Vazgeç', null]]);
    if (!s) return;
    if (s === 'b') { const m = new Map(veri.kayit.map(r => [r.id, r])); d.kayit.forEach(r => m.set(r.id, r)); veri = { ...veri, kayit: [...m.values()], ara: { ...veri.ara, ...d.ara }, ertele: { ...veri.ertele, ...d.ertele }, hatirlat: { ...veri.hatirlat, ...d.hatirlat } }; } else veri = d;
    if (yaz()) bildir('Yedek yüklendi.'); ciz();
  });
  $('hepsiniSil').onclick = async () => { if (await sor('Tüm defteri sil', veri.kayit.length + ' kayıt ve bütün ayarlar bu cihazdan silinecek. Geri alınamaz.', [['Tümünü sil', true, 'tehlike'], ['Vazgeç', false]])) { try { localStorage.removeItem(ANAHTAR); } catch (e) { /* yok */ } veri = bos(); ciz(); bildir('Defter boşaltıldı.'); } };
  $('sure').addEventListener('change', () => { veri.sure = sayi($('sure').value, 5, 480, veri.sure); $('sure').value = veri.sure; yaz(); });

  function ornekler() {
    const b = bugun(), o = (ad, h, n, saat, sure, durum) => ({ id: yeniKimlik(), ad: 'Örnek ' + ad, tel: '', hizmet: h, gun: ekle(b, n), saat, sure, not: '', durum, ornek: true });
    veri.kayit = veri.kayit.filter(r => !r.ornek).concat([o('Ayşe', ['oje'], 0, '10:00', 60, 'onayli'), o('Zeynep', ['kas', 'lifting'], 0, '10:30', 60, 'bekliyor'), o('Elif', ['protez'], 0, '14:00', 120, 'bekliyor'), o('Deniz', ['manikur', 'pedikur'], 1, '11:00', 90, 'onayli'), o('Ece', ['oje'], -24, '16:00', 60, 'geldi')]);
    yaz(); gun = b; sekme = 'ajanda'; gorunum = 'gun'; ciz(); bildir('Örnek veri eklendi.');
  }
  $('ornekEkle').onclick = ornekler;
  $('ornekSil').onclick = () => { veri.kayit = veri.kayit.filter(r => !r.ornek); yaz(); ciz(); bildir('Örnekler temizlendi.'); };

  $('yeni').onclick = () => formAc(null); $('geriGun').onclick = () => { gun = ekle(gun, gorunum === 'gun' ? -1 : -7); ciz(); }; $('ileriGun').onclick = () => { gun = ekle(gun, gorunum === 'gun' ? 1 : 7); ciz(); }; $('bugunGit').onclick = () => { gun = bugun(); ciz(); };
  document.querySelectorAll('[data-g]').forEach(b => { b.onclick = () => { gorunum = b.dataset.g; ciz(); }; }); document.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { sekme = b.dataset.s; ciz(); }; });
  document.querySelectorAll('[data-kapat]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  addEventListener('storage', e => { if (e.key === ANAHTAR || e.key === null) { oku(); ciz(); } });

  async function talebiSun() {
    if (bozuk) { bozuk = false; bildir('Bağlantı eksik ya da bozuk. Mesajdaki bilgileri “Randevu ekle” ile elle girebilirsiniz.'); return; }
    const t = bekleyen; bekleyen = null; if (!t) return;
    const var_ = t.kimlik && veri.kayit.find(r => r.id === t.kimlik);
    if (var_) { gun = var_.gun; gorunum = 'gun'; sekme = 'ajanda'; ciz(); bildir('Bu talep zaten defterde.'); return; }
    formAc(null, { ad: t.ad, hizmet: t.hizmet, gun: t.gun, saat: ARALIK[t.aralik].bas }, t);
  }
  addEventListener('hashchange', () => { if (adresiOku()) { document.querySelectorAll('dialog[open]').forEach(d => d.close()); talebiSun(); } });
  ciz(); talebiSun();
})();
