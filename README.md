# NovaStore İş Listesi

**Web Geliştirme; JavaScript Eğitimi Projesi**: Software Persona Mesleki Gelişim Programı · Abdullah Tolak

🔗 **Canlı demo:** https://novastore-is-listesi.netlify.app

NovaStore, hayali bir e-ticaret şirketi. Bu uygulama, şirketin ekibinin günlük işlerini takip ettiği bir görev listesi: siparişleri paketlemek, stok yenilemek, iadeleri incelemek gibi. Yeni iş **eklenir**, işler **listelenir**, **güncellenir** ve **silinir**. Veriler tarayıcının LocalStorage alanında saklanır; istenirse Backend Geliştirme projesindeki [TaskFlow API](https://github.com/softwareengineerabdullah/backend-gelistirme-taskflow)'ye bağlanılabilir.

![Masaüstü görünüm](screenshots/01-masaustu.png)

## Özellikler

| İşlem | Nasıl? |
|---|---|
| **Ekle** | Soldaki "Yeni iş" formu: başlık, not, kategori, öncelik, sorumlu, teslim tarihi. Başlık ve sorumlu zorunludur, form hatalı alanı açıklar. |
| **Listele** | Aktif, Tamamlanan ve Tümü sekmeleri; arama (iş, not veya kişi); kategori filtresi; teslim tarihine, önceliğe ya da eklenme sırasına göre sıralama. |
| **Güncelle** | Kutucuğa tıklayınca iş tamamlanır ya da yeniden açılır. Kalem ikonu satırı düzenleme formuna çevirir; buradan durum da değiştirilebilir. |
| **Sil** | Çöp kutusu ikonu işi siler. Alttaki bildirimden 5 saniye içinde **Geri al** yapılabilir. |

Ek olarak:
- **Vardiya özeti:** açık iş sayısı, bugün teslim edilecekler, gecikenler ve tamamlanma oranı.
- **Teslim durumu:** her işin altında "Bugün", "Yarın", "2 gün kaldı", "1 gün gecikti" gibi bir not, önceliğe göre renkli bir sol şerit.
- **Veri kaynağı seçimi:** varsayılan kaynak LocalStorage; sağ üstten TaskFlow API'ye geçilebilir. API'ye ulaşılamazsa uygulama kendiliğinden LocalStorage'a döner ve bunu bildirir.
- **Mobil uyum:** dar ekranda "Yeni iş" formu tek satır olarak başlar, dokununca açılır.
- **Erişilebilirlik:** klavyeyle kullanılabilir, ekran okuyucu etiketleri var ve "hareketi azalt" tercihine uyar.
- İlk açılışta 8 örnek NovaStore işi yüklenir. Teslim tarihleri o günün tarihine göre hesaplandığı için liste her zaman güncel görünür.

## Kurulum ve çalıştırma

**Gereksinim:** Node.js 20 veya üzeri.

```bash
git clone https://github.com/softwareengineerabdullah/web-gelistirme-javascript-novastore-is-listesi.git
cd web-gelistirme-javascript-novastore-is-listesi
npm install
npm run dev        # → http://localhost:5173
```

| Komut | Ne yapar? |
|---|---|
| `npm run dev` | Geliştirme sunucusu |
| `npm run build` | TypeScript kontrolü ve üretim derlemesi (`dist/`) |
| `npm run preview` | Derlenmiş sürümü yerelde açar |
| `npm run lint` | Kod denetimi (oxlint) |
| `npm run test:e2e` | Uçtan uca tarayıcı testi (aşağıya bakın) |

### TaskFlow API ile kullanmak (isteğe bağlı)

1. [backend-gelistirme-taskflow](https://github.com/softwareengineerabdullah/backend-gelistirme-taskflow) projesinde `npm install && npm start` çalıştırın (→ `http://localhost:3000`).
2. Bu uygulamada sağ üstteki **"Tarayıcıda saklanıyor"** düğmesine tıklayın, sonra **TaskFlow API → Bağlan**.

> Canlı siteden (https) bilgisayardaki `localhost` API'sine bağlanırken Chrome bir kez **"yerel ağ erişimi"** izni sorar. **İzin ver** demek yeterli. `npm run dev` ile yerelde açınca bu izin sorulmaz.

Bundan sonra ekleme `POST /tasks`, listeleme `GET /tasks`, güncelleme `PATCH /tasks/:id`, silme `DELETE /tasks/:id` istekleriyle yapılır.

## Proje yapısı

```
src/
├── interfaces/              # TypeScript arayüzleri
│   ├── Task.ts              #   Task, TaskInput, TaskFilters…
│   └── TaskRepository.ts    #   veri kaynağı sözleşmesi
├── pages/
│   └── HomePage.tsx         # sayfa düzeni: başlık, özet, form, liste
├── components/              # yeniden kullanılabilir parçalar
│   ├── TaskForm.tsx         #   ekleme ve düzenleme formu (ortak)
│   ├── TaskItem.tsx         #   tek iş satırı
│   ├── TaskList.tsx         #   liste, yükleniyor ve boş durumlar
│   ├── FilterBar.tsx        #   sekmeler, arama, kategori, sıralama
│   ├── StatsBar.tsx         #   vardiya özeti
│   ├── DataSourceMenu.tsx   #   LocalStorage / TaskFlow API seçimi
│   ├── Toast.tsx            #   "silindi · Geri al" bildirimi
│   └── Icons.tsx            #   SVG ikonlar
├── hooks/
│   ├── useTasks.ts          # liste durumu ve CRUD işlemleri
│   └── useToast.ts
├── services/
│   ├── localTaskRepository.ts   # LocalStorage deposu
│   ├── apiTaskRepository.ts     # TaskFlow API deposu (fetch)
│   ├── seed.ts                  # örnek işler
│   └── settings.ts              # seçili veri kaynağı
└── utils/                   # tarih, etiket ve filtreleme yardımcıları
```

**Mimari:** Bileşenler veriye yalnızca `useTasks` hook'u üzerinden ulaşır. Hook, `TaskRepository` arayüzünü uygulayan iki depodan birini kullanır: `localTaskRepository` ya da `apiTaskRepository`. Bu sayede veri kaynağını değiştirmek için arayüz koduna dokunmak gerekmez.

## Test

`e2e/e2e.test.cjs`, Playwright ile gerçek bir tarayıcıda (sistemdeki Chrome) 14 senaryoyu sırayla dener:

- ilk açılış
- boş form doğrulaması
- ekleme
- sayfa yenilenince verinin durması
- tamamlama
- düzenleme
- silme ve geri alma
- Türkçe arama ("KULAKLIK" → "kulaklık")
- kategori filtresi
- TaskFlow API'ye bağlanma
- API üzerinden ekleme
- API üzerinden tamamlama (PATCH)
- API kapalıyken LocalStorage'a otomatik dönüş

```bash
npm run dev                 # bir terminalde
npm run test:e2e            # diğerinde (API testleri için backend de çalışıyor olmalı)
```

## Ekran görüntüleri

| Mobil | Mobil · liste |
|---|---|
| ![Mobil](screenshots/02-mobil.png) | ![Mobil liste](screenshots/02-mobil-liste.png) |

| Satırda düzenleme | Veri kaynağı menüsü |
|---|---|
| ![Düzenleme](screenshots/03-duzenleme.png) | ![Veri kaynağı](screenshots/04-veri-kaynagi.png) |

## Kullanılan teknolojiler

React 19 · TypeScript · Vite · Tailwind CSS 4 · LocalStorage · Fetch API · Playwright (test) · Netlify (yayın)

Ek bir arayüz kütüphanesi kullanılmadı; ikonlar ve bileşenler projeye özel yazıldı.
