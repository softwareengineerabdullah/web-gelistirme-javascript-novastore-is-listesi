import type { Task } from '../interfaces/Task'
import { addDays } from '../utils/date'

// İlk açılışta gösterilen örnek NovaStore işleri.
// Teslim tarihleri bugüne göre hesaplanır; böylece liste her zaman güncel görünür.
export function createSeedTasks(): Task[] {
  const now = Date.now()
  const at = (minutesAgo: number) => new Date(now - minutesAgo * 60_000).toISOString()
  const rows: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>[] = [
    { title: "Sipariş #1042'yi paketle", description: 'Konya teslimatlı, 2 ürün. Kargo etiketi yazdırılacak.', status: 'in-progress', priority: 'high', assignee: 'mehmet', category: 'order', dueDate: addDays(0) },
    { title: 'Kablosuz kulaklık stoğunu yenile', description: 'Stok 8 adede düştü. Tedarikçiden 50 adet sipariş geçilecek.', status: 'todo', priority: 'high', assignee: 'ayse', category: 'stock', dueDate: addDays(1) },
    { title: 'Kargo firmasıyla gecikme toplantısı', description: 'Son hafta 6 sipariş geç teslim edildi; neden ve çözüm konuşulacak.', status: 'todo', priority: 'high', assignee: 'emre', category: 'order', dueDate: addDays(-1) },
    { title: "İade talebi #318'i incele", description: 'Müşteri bedenin küçük geldiğini bildirdi. Değişim mi iade mi?', status: 'todo', priority: 'medium', assignee: 'mehmet', category: 'order', dueDate: addDays(2) },
    { title: "Yılbaşı kampanya banner'ını güncelle", description: 'Ana sayfa görseli ve indirim metni değişecek.', status: 'todo', priority: 'medium', assignee: 'zeynep', category: 'general', dueDate: addDays(6) },
    { title: 'Kitap kategorisine 12 yeni ürün ekle', description: 'Açıklama, fiyat ve kapak görselleri girilecek.', status: 'in-progress', priority: 'low', assignee: 'zeynep', category: 'stock', dueDate: addDays(9) },
    { title: 'Kasım satış raporunu hazırla', description: 'Ciro ve kategori dağılımı yönetime sunuldu.', status: 'completed', priority: 'medium', assignee: 'emre', category: 'general', dueDate: addDays(-2) },
    { title: 'Kozmetik ürünlerinin son kullanma tarihlerini kontrol et', description: '3 ay içinde tarihi dolacak ürünler listelendi.', status: 'completed', priority: 'low', assignee: 'ayse', category: 'stock', dueDate: addDays(-3) },
  ]
  return rows.map((r, i) => ({ ...r, id: i + 1, createdAt: at((rows.length - i) * 47), updatedAt: at((rows.length - i) * 47) }))
}
