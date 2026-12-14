const { chromium } = require('playwright');
const assert = require('assert');
const URL = process.env.APP_URL || 'http://localhost:5173';
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
  const ok = (m) => console.log('✔', m);
  await p.goto(URL);
  const items = p.locator('main ul > li');
  await items.first().waitFor();
  assert.equal(await items.count(), 6); ok('ilk açılış: 6 aktif örnek iş');

  await p.getByRole('button', { name: 'Listeye ekle' }).click();
  assert.ok(await p.getByText('Başlık en az 3 karakter olmalı').isVisible());
  assert.ok(await p.getByText(/Sorumlu: 2-30 karakter/).isVisible()); ok('boş formda doğrulama mesajları');

  await p.getByLabel('İş', { exact: true }).fill('Test: depo sayımı yap');
  await p.getByLabel('Not').first().fill('Rafta sayım');
  await p.getByText('Yüksek', { exact: true }).click();
  await p.getByLabel('Sorumlu').first().fill('Can');
  await p.getByRole('button', { name: 'Listeye ekle' }).click();
  await p.getByRole('heading', { name: 'Test: depo sayımı yap' }).waitFor();
  assert.equal(await items.count(), 7); ok('ekle → 7 iş, sorumlu küçük harfe çevrildi: ' + (await p.getByText('@can').count()));

  await p.reload(); await items.first().waitFor();
  assert.equal(await items.count(), 7); ok('yenileyince kayıt duruyor (LocalStorage)');

  await p.getByRole('checkbox', { name: /Test: depo sayımı yap/ }).click();
  await p.waitForTimeout(150);
  assert.equal(await items.count(), 6); ok('tamamla → aktif listeden çıktı');
  await p.getByRole('tab', { name: /Tamamlanan/ }).click();
  assert.ok(await p.getByRole('heading', { name: 'Test: depo sayımı yap' }).isVisible()); ok('Tamamlanan sekmesinde görünüyor');

  await p.getByRole('button', { name: /"Test: depo sayımı yap" işini düzenle/ }).click();
  const editTitle = p.locator('main li input').first();
  await editTitle.fill('Test: depo sayımı (güncel)');
  await p.locator('main li select').selectOption('in-progress');
  await p.getByRole('button', { name: 'Kaydet' }).click();
  await p.getByRole('tab', { name: /Aktif/ }).click();
  assert.ok(await p.getByRole('heading', { name: 'Test: depo sayımı (güncel)' }).isVisible()); ok('düzenle → başlık ve durum güncellendi, Aktif\'e döndü');

  const before = await items.count();
  await p.getByRole('button', { name: /"Test: depo sayımı \(güncel\)" işini sil/ }).click();
  assert.equal(await items.count(), before - 1);
  await p.getByRole('button', { name: 'Geri al' }).click();
  await p.waitForTimeout(150);
  assert.equal(await items.count(), before); ok('sil → geri al');

  await p.getByLabel('Görevlerde ara').fill('KULAKLIK');
  assert.equal(await items.count(), 1); ok('arama Türkçe büyük harfle çalışıyor');
  await p.getByLabel('Görevlerde ara').fill('');
  await p.getByRole('button', { name: 'Sipariş', exact: true }).click();
  const cats = await p.locator('main li div.mt-2 > span:first-child').allInnerTexts();
  assert.ok(cats.every((c) => c.includes('SİPARİŞ'))); ok('kategori filtresi: ' + cats.length + ' sipariş işi');
  await p.getByRole('button', { name: 'Hepsi', exact: true }).click();

  console.log('konsol hataları:', errs.length ? errs : 'yok');
  await b.close();
})().catch((e) => { console.error('✖', e.message); process.exit(1); });
