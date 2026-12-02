const { chromium } = require('playwright');
const assert = require('assert');
// Uçtan uca tarayıcı testi: npm run dev çalışırken → npm run test:e2e
// API bölümü yalnızca TaskFlow API (backend projesi) localhost:3000'de çalışıyorsa koşar.
// Sistemdeki Google Chrome kullanılır (Playwright tarayıcı indirmesi gerekmez).
const URL = process.env.APP_URL || 'http://localhost:5173';
const API = process.env.API_URL || 'http://localhost:3000';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const apiUp = await fetch(API + '/health').then((r) => r.ok).catch(() => false);
  // Canlı (https) siteden localhost'taki API'ye erişim için Chrome "yerel ağ erişimi" izni ister; testte önceden verilir.
  let ctx;
  try { ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['local-network-access'] }); }
  catch { ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); }
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  const ok = (m) => console.log('✔', m);
  await p.goto(URL);
  const items = p.locator('main ul > li');
  await items.first().waitFor();
  assert.equal(await items.count(), 6); ok('ilk açılış: 6 aktif örnek iş');

  // doğrulama
  await p.getByRole('button', { name: 'Listeye ekle' }).click();
  assert.ok(await p.getByText('Başlık en az 3 karakter olmalı').isVisible());
  assert.ok(await p.getByText(/Sorumlu: 2-30 karakter/).isVisible()); ok('boş formda doğrulama mesajları');

  // ekle
  await p.getByLabel('İş', { exact: true }).fill('Test: depo sayımı yap');
  await p.getByLabel('Not').first().fill('Rafta sayım');
  await p.getByText('Yüksek', { exact: true }).click();
  await p.getByLabel('Sorumlu').first().fill('Can');
  await p.getByRole('button', { name: 'Listeye ekle' }).click();
  await p.getByRole('heading', { name: 'Test: depo sayımı yap' }).waitFor();
  assert.equal(await items.count(), 7); ok('ekle → 7 iş, sorumlu küçük harfe çevrildi: ' + (await p.getByText('@can').count()));

  // kalıcılık
  await p.reload(); await items.first().waitFor();
  assert.equal(await items.count(), 7); ok('yenileyince kayıt duruyor (LocalStorage)');

  // tamamla
  await p.getByRole('checkbox', { name: /Test: depo sayımı yap/ }).click();
  await p.waitForTimeout(150);
  assert.equal(await items.count(), 6); ok('tamamla → aktif listeden çıktı');
  await p.getByRole('tab', { name: /Tamamlanan/ }).click();
  assert.ok(await p.getByRole('heading', { name: 'Test: depo sayımı yap' }).isVisible()); ok('Tamamlanan sekmesinde görünüyor');

  // düzenle
  await p.getByRole('button', { name: /"Test: depo sayımı yap" işini düzenle/ }).click();
  const editTitle = p.locator('main li input').first();
  await editTitle.fill('Test: depo sayımı (güncel)');
  await p.locator('main li select').selectOption('in-progress');
  await p.getByRole('button', { name: 'Kaydet' }).click();
  await p.getByRole('tab', { name: /Aktif/ }).click();
  assert.ok(await p.getByRole('heading', { name: 'Test: depo sayımı (güncel)' }).isVisible()); ok('düzenle → başlık ve durum güncellendi, Aktif\'e döndü');

  // sil + geri al
  const before = await items.count();
  await p.getByRole('button', { name: /"Test: depo sayımı \(güncel\)" işini sil/ }).click();
  assert.equal(await items.count(), before - 1);
  await p.getByRole('button', { name: 'Geri al' }).click();
  await p.waitForTimeout(150);
  assert.equal(await items.count(), before); ok('sil → geri al');

  // arama + kategori
  await p.getByLabel('Görevlerde ara').fill('KULAKLIK');
  assert.equal(await items.count(), 1); ok('arama Türkçe büyük harfle çalışıyor');
  await p.getByLabel('Görevlerde ara').fill('');
  await p.getByRole('button', { name: 'Sipariş', exact: true }).click();
  const cats = await p.locator('main li div.mt-2 > span:first-child').allInnerTexts();
  assert.ok(cats.every((c) => c.includes('SİPARİŞ'))); ok('kategori filtresi: ' + cats.length + ' sipariş işi');
  await p.getByRole('button', { name: 'Hepsi', exact: true }).click();

  // API modu
  if (!apiUp) { console.log('– TaskFlow API çalışmıyor, API testleri atlandı'); await b.close(); return; }
  await p.getByRole('button', { name: /Tarayıcıda saklanıyor/ }).click();
  await p.getByLabel('API adresi').fill(API);
  await p.getByRole('button', { name: 'Bağlan' }).click();
  await p.getByRole('button', { name: /TaskFlow API/ }).waitFor();
  await items.first().waitFor();
  const apiTitles = await p.locator('main li h3').allInnerTexts();
  assert.ok(apiTitles.includes('Kablosuz kulaklık stoğunu yenile')); ok('API modu: TaskFlow verisi geldi (' + apiTitles.length + ' aktif iş)');
  await p.getByLabel('İş', { exact: true }).fill('API üzerinden eklenen iş');
  await p.getByLabel('Sorumlu').first().fill('ayse');
  await p.getByRole('button', { name: 'Listeye ekle' }).click();
  await p.getByRole('heading', { name: 'API üzerinden eklenen iş' }).waitFor();
  const r = await (await fetch(API + '/tasks/search?keyword=' + encodeURIComponent('API üzerinden'))).json();
  assert.equal(r.count, 1); ok('API modunda ekleme backend\'e yazıldı (id ' + r.data[0].id + ')');
  await p.getByRole('checkbox', { name: /API üzerinden eklenen iş/ }).click();
  await p.waitForTimeout(200);
  const r2 = await (await fetch(API + '/tasks/' + r.data[0].id)).json();
  assert.equal(r2.data.status, 'completed'); ok('API modunda tamamla → PATCH çalıştı');

  // API kapalıysa LocalStorage'a dön
  await p.evaluate(() => localStorage.setItem('novastore.datasource.v1', JSON.stringify({ kind: 'api', apiUrl: 'http://localhost:3999' })));
  await p.reload();
  await p.getByRole('button', { name: /Tarayıcıda saklanıyor/ }).waitFor({ timeout: 8000 });
  assert.ok(await p.getByText(/Tarayıcı verisine geçildi/).isVisible()); ok('API ulaşılamaz → otomatik LocalStorage + bildirim');

  console.log('konsol hataları:', errs.filter(e => !/localhost:3999|ERR_CONNECTION_REFUSED/.test(e)).length ? errs : 'yok');
  await b.close();
})().catch((e) => { console.error('✖', e.message); process.exit(1); });
