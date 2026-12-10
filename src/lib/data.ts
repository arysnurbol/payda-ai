// Демо-деректер: нақты API қосылғанша осы генератор маркетплейстерден келетін деректерді имитациялайды.

export type MP = 'kaspi' | 'wb' | 'ozon'
export const MP_LIST: MP[] = ['kaspi', 'wb', 'ozon']

export const MP_INFO: Record<MP, { name: string; short: string; color: string; returnFee: number }> = {
  kaspi: { name: 'Kaspi.kz', short: 'Kaspi', color: '#F14635', returnFee: 600 },
  wb: { name: 'Wildberries', short: 'WB', color: '#A73AFD', returnFee: 900 },
  ozon: { name: 'Ozon', short: 'Ozon', color: '#005BFF', returnFee: 800 },
}

export type Category = 'electronics' | 'home' | 'apparel' | 'beauty' | 'kids'
export const CATEGORIES: Category[] = ['electronics', 'home', 'apparel', 'beauty', 'kids']
export const CATEGORY_NAME: Record<Category, [kk: string, ru: string]> = {
  electronics: ['Электроника', 'Электроника'],
  home: ['Үйге арналған тауарлар', 'Товары для дома'],
  apparel: ['Киім мен аяқ киім', 'Одежда и обувь'],
  beauty: ['Сұлулық және күтім', 'Красота и уход'],
  kids: ['Балалар тауарлары', 'Детские товары'],
}

export type Commissions = Record<MP, Record<Category, number>>

// Шамамен алынған демо-мөлшерлемелер: нақты ставка санатқа және маркетплейс тарифіне байланысты,
// сондықтан сатушы оларды Баптауларда өзгерте алады.
export const DEFAULT_COMMISSIONS: Commissions = {
  kaspi: { electronics: 0.1, home: 0.12, apparel: 0.15, beauty: 0.12, kids: 0.12 },
  wb: { electronics: 0.17, home: 0.2, apparel: 0.25, beauty: 0.22, kids: 0.2 },
  ozon: { electronics: 0.15, home: 0.19, apparel: 0.24, beauty: 0.2, kids: 0.18 },
}

export interface Listing {
  price: number
  logistics: number // 1 данаға жеткізу, ₸
  velocity: number // күніне орташа сатылым, дана
  returnRate: number
  adShare: number // жарнама шығыны, түсімнен үлес
}

export interface Product {
  id: string
  sku: string
  name: string
  nameRu: string
  category: Category
  cost: number
  stock: number
  listings: Partial<Record<MP, Listing>>
}

export type OrderStatus = 'new' | 'delivered' | 'returned' | 'cancelled'

export interface Order {
  id: string
  day: number // 0 = бүгін, 1 = кеше, ...
  productId: string
  mp: MP
  qty: number
  price: number
  status: OrderStatus
  returnReason?: string
}

export const HISTORY_DAYS = 60

type L = [price: number, logistics: number, velocity: number, returnRate?: number, adShare?: number]
const l = ([price, logistics, velocity, returnRate = 0.04, adShare = 0.05]: L): Listing => ({
  price,
  logistics,
  velocity,
  returnRate,
  adShare,
})

export const PRODUCTS: Product[] = [
  { id: 'p01', sku: 'KT-170', name: 'Электр шәйнек 1.7 л', nameRu: 'Электрочайник 1,7 л', category: 'home', cost: 6500, stock: 150,
    listings: { kaspi: l([11990, 900, 6]), wb: l([12490, 1400, 3]), ozon: l([12290, 1200, 2]) } },
  { id: 'p02', sku: 'AF-500', name: 'Аэрогриль 5 л', nameRu: 'Аэрогриль 5 л', category: 'home', cost: 18000, stock: 34,
    listings: { kaspi: l([32990, 1800, 3]), wb: l([33990, 2900, 1.5, 0.12]), ozon: l([33490, 2600, 1]) } },
  { id: 'p03', sku: 'HD-2000', name: 'Шаш кептіргіш 2000 Вт', nameRu: 'Фен 2000 Вт', category: 'electronics', cost: 7800, stock: 85,
    listings: { kaspi: l([15990, 900, 4]), wb: l([15490, 1300, 3, 0.08]) } },
  { id: 'p04', sku: 'CS-IP15', name: 'Смартфон қабы iPhone 15', nameRu: 'Чехол для iPhone 15', category: 'electronics', cost: 900, stock: 95,
    listings: { kaspi: l([3490, 400, 14]), wb: l([2990, 450, 10, 0.06]), ozon: l([3190, 450, 6]) } },
  { id: 'p05', sku: 'TM-1000', name: 'Термос 1 л', nameRu: 'Термос 1 л', category: 'home', cost: 3200, stock: 120,
    listings: { kaspi: l([7990, 700, 5]), wb: l([7490, 900, 3]), ozon: l([7690, 850, 2]) } },
  { id: 'p06', sku: 'LG-500', name: 'Балалар конструкторы 500 бөл.', nameRu: 'Детский конструктор 500 дет.', category: 'kids', cost: 5400, stock: 70,
    listings: { kaspi: l([12990, 800, 4]), wb: l([11990, 1100, 3, 0.05]) } },
  { id: 'p07', sku: 'YM-6', name: 'Йога кілемшесі 6 мм', nameRu: 'Коврик для йоги 6 мм', category: 'home', cost: 3900, stock: 110,
    listings: { kaspi: l([8990, 900, 3]), wb: l([6990, 1600, 4, 0.1, 0.06]) } },
  { id: 'p08', sku: 'SN-M42', name: 'Ерлер кроссовкасы', nameRu: 'Мужские кроссовки', category: 'apparel', cost: 9500, stock: 64,
    listings: { wb: l([18990, 1200, 5, 0.28]), ozon: l([19490, 1300, 2, 0.22]) } },
  { id: 'p09', sku: 'DR-W01', name: 'Әйелдер көйлегі', nameRu: 'Женское платье', category: 'apparel', cost: 6200, stock: 48,
    listings: { wb: l([14990, 900, 4, 0.32]), kaspi: l([15990, 800, 1.5, 0.15]) } },
  { id: 'p10', sku: 'SPF-50', name: 'Бет кремі SPF50', nameRu: 'Крем для лица SPF50', category: 'beauty', cost: 2900, stock: 60,
    listings: { kaspi: l([7490, 500, 7]), wb: l([6990, 600, 6]), ozon: l([7290, 600, 4]) } },
  { id: 'p11', sku: 'EB-PRO', name: 'Сымсыз құлаққап', nameRu: 'Беспроводные наушники', category: 'electronics', cost: 6900, stock: 18,
    listings: { kaspi: l([14990, 600, 8]), wb: l([14490, 800, 5, 0.09]), ozon: l([14790, 750, 3]) } },
  { id: 'p12', sku: 'KS-5', name: 'Ас үй таразысы', nameRu: 'Кухонные весы', category: 'home', cost: 2100, stock: 90,
    listings: { kaspi: l([4990, 500, 5]), ozon: l([4790, 900, 2]) } },
  { id: 'p13', sku: 'OP-PIL', name: 'Ортопедиялық жастық', nameRu: 'Ортопедическая подушка', category: 'home', cost: 5600, stock: 160,
    listings: { kaspi: l([13990, 1100, 3]), wb: l([12990, 2100, 2]) } },
  { id: 'p14', sku: 'RV-X1', name: 'Робот-шаңсорғыш', nameRu: 'Робот-пылесос', category: 'electronics', cost: 42000, stock: 40,
    listings: { kaspi: l([79990, 2500, 1.2]), ozon: l([81990, 3500, 0.5, 0.06]) } },
  { id: 'p15', sku: 'CH-MAG', name: 'Көлікке телефон ұстағыш', nameRu: 'Автодержатель для телефона', category: 'electronics', cost: 1100, stock: 140,
    listings: { kaspi: l([3990, 400, 9]), wb: l([2490, 700, 6]) } },
  { id: 'p16', sku: 'BP-SCH', name: 'Мектеп рюкзагы', nameRu: 'Школьный рюкзак', category: 'kids', cost: 7400, stock: 600,
    listings: { kaspi: l([16990, 900, 3]), wb: l([15990, 1300, 4]), ozon: l([16490, 1200, 2]) } },
]

const RETURN_REASONS: Record<Category, string[]> = {
  apparel: ['Өлшемі кіші', 'Өлшемі кіші', 'Өлшемі үлкен', 'Түсі суреттегідей емес'],
  electronics: ['Ақаулы / жұмыс істемейді', 'Қаптамасы жыртылған', 'Сипаттамаға сәйкес емес'],
  home: ['Қаптамасы жыртылған', 'Сапасы нашар', 'Ойымды өзгерттім'],
  beauty: ['Жарамдылық мерзімі аз', 'Қаптамасы жыртылған'],
  kids: ['Бөлшегі жетіспейді', 'Қаптамасы жыртылған', 'Ойымды өзгерттім'],
}

export const RETURN_REASON_RU: Record<string, string> = {
  'Өлшемі кіші': 'Маломерит',
  'Өлшемі үлкен': 'Большемерит',
  'Түсі суреттегідей емес': 'Цвет не как на фото',
  'Ақаулы / жұмыс істемейді': 'Брак / не работает',
  'Қаптамасы жыртылған': 'Повреждена упаковка',
  'Сипаттамаға сәйкес емес': 'Не соответствует описанию',
  'Сапасы нашар': 'Плохое качество',
  'Ойымды өзгерттім': 'Передумал',
  'Жарамдылық мерзімі аз': 'Короткий срок годности',
  'Бөлшегі жетіспейді': 'Не хватает деталей',
}

// Тұрақты кездейсоқ сандар: демо әр ашылғанда бірдей болсын.
function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateOrders(products: Product[]): Order[] {
  const rnd = mulberry32(42)
  const orders: Order[] = []
  let n = 0
  for (let day = HISTORY_DAYS - 1; day >= 0; day--) {
    const date = new Date(Date.now() - day * 864e5)
    const weekend = date.getDay() === 0 || date.getDay() === 6 ? 1.25 : 1
    const trend = 0.85 + (0.3 * (HISTORY_DAYS - day)) / HISTORY_DAYS // сатылым біртіндеп өсіп келеді
    const dayOrders: Omit<Order, 'id'>[] = []
    for (const p of products) {
      for (const mp of Object.keys(p.listings) as MP[]) {
        const li = p.listings[mp]!
        const expected = li.velocity * weekend * trend * (0.7 + rnd() * 0.6)
        const count = Math.floor(expected + rnd())
        for (let i = 0; i < count; i++) {
          const qty = rnd() < 0.08 ? 2 : 1
          let status: OrderStatus = 'delivered'
          const r = rnd()
          if (day === 0 && r < 0.75) status = 'new'
          else if (day === 1 && r < 0.3) status = 'new'
          else if (r < 0.03) status = 'cancelled'
          else if (day >= 2 && rnd() < li.returnRate) status = 'returned'
          const reasons = RETURN_REASONS[p.category]
          dayOrders.push({
            day,
            productId: p.id,
            mp,
            qty,
            price: li.price,
            status,
            returnReason: status === 'returned' ? reasons[Math.floor(rnd() * reasons.length)] : undefined,
          })
        }
      }
    }
    // Тапсырыстар күн ішінде араласып түседі.
    for (let i = dayOrders.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1))
      ;[dayOrders[i], dayOrders[j]] = [dayOrders[j], dayOrders[i]]
    }
    for (const o of dayOrders) orders.push({ ...o, id: `${MP_INFO[o.mp].short.toUpperCase()}-${100000 + n++}` })
  }
  return orders
}
