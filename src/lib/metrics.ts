import { MP_INFO, MP_LIST, type MP, type Order, type Product } from './data'
import { money, pct } from './format'

export type MpFilter = 'all' | MP
export type Period = 'today' | 'yesterday' | '7d' | '30d'
export type Range = [from: number, to: number] // күн офсеті, екі жағы да қоса

export const PERIODS: { value: Period; label: string }[] = [
  { value: 'today', label: 'Бүгін' },
  { value: 'yesterday', label: 'Кеше' },
  { value: '7d', label: '7 күн' },
  { value: '30d', label: 'Ай' },
]

export function periodRange(p: Period): Range {
  return p === 'today' ? [0, 0] : p === 'yesterday' ? [1, 1] : p === '7d' ? [0, 6] : [0, 29]
}

export function prevRange([from, to]: Range): Range {
  const len = to - from + 1
  return [from + len, to + len]
}

export interface Ctx {
  products: Product[]
  byId: Map<string, Product>
  orders: Order[]
  taxRate: number
}

export interface Totals {
  orders: number
  units: number // сатылған (қайтарылмаған) дана
  returnedUnits: number
  cancelled: number
  revenue: number
  commission: number
  logistics: number
  returns: number
  ads: number
  cogs: number
  tax: number
  profit: number
}

const empty = (): Totals => ({
  orders: 0, units: 0, returnedUnits: 0, cancelled: 0,
  revenue: 0, commission: 0, logistics: 0, returns: 0, ads: 0, cogs: 0, tax: 0, profit: 0,
})

function add(t: Totals, o: Order, p: Product, taxRate: number) {
  t.orders++
  if (o.status === 'cancelled') {
    t.cancelled++
    return
  }
  const li = p.listings[o.mp]!
  if (o.status === 'returned') {
    // Қайтарылған тауар: екі жақты логистика + қайтару ақысы, түсім жоқ.
    t.returnedUnits += o.qty
    const logistics = 2 * li.logistics * o.qty
    const fee = MP_INFO[o.mp].returnFee * o.qty
    t.logistics += logistics
    t.returns += fee
    t.profit -= logistics + fee
    return
  }
  const revenue = o.price * o.qty
  const commission = revenue * MP_INFO[o.mp].commission
  const logistics = li.logistics * o.qty
  const ads = revenue * li.adShare
  const cogs = p.cost * o.qty
  const tax = revenue * taxRate
  t.units += o.qty
  t.revenue += revenue
  t.commission += commission
  t.logistics += logistics
  t.ads += ads
  t.cogs += cogs
  t.tax += tax
  t.profit += revenue - commission - logistics - ads - cogs - tax
}

const inRange = (o: Order, [from, to]: Range) => o.day >= from && o.day <= to
const matchMp = (o: Order, mp: MpFilter) => mp === 'all' || o.mp === mp

export function totals(ctx: Ctx, mp: MpFilter, range: Range, productId?: string): Totals {
  const t = empty()
  for (const o of ctx.orders) {
    if (!inRange(o, range) || !matchMp(o, mp) || (productId && o.productId !== productId)) continue
    add(t, o, ctx.byId.get(o.productId)!, ctx.taxRate)
  }
  return t
}

export function totalsByMp(ctx: Ctx, range: Range): Record<MP, Totals> {
  const res = { kaspi: empty(), wb: empty(), ozon: empty() }
  for (const o of ctx.orders) if (inRange(o, range)) add(res[o.mp], o, ctx.byId.get(o.productId)!, ctx.taxRate)
  return res
}

export const margin = (t: Totals) => (t.revenue > 0 ? t.profit / t.revenue : 0)
export const returnRate = (t: Totals) => {
  const all = t.units + t.returnedUnits
  return all > 0 ? t.returnedUnits / all : 0
}

export function dailySeries(ctx: Ctx, mp: MpFilter, days: number) {
  const buckets = Array.from({ length: days }, empty)
  for (const o of ctx.orders) {
    if (o.day >= days || !matchMp(o, mp)) continue
    add(buckets[o.day], o, ctx.byId.get(o.productId)!, ctx.taxRate)
  }
  return buckets
    .map((t, day) => ({ day, label: dayLabel(day), revenue: Math.round(t.revenue), profit: Math.round(t.profit) }))
    .reverse()
}

export function dayLabel(day: number) {
  const d = new Date(Date.now() - day * 864e5)
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`
}

export interface ProductRow {
  product: Product
  t: Totals
  margin: number
  unitProfit: number
  roi: number
  returnRate: number
}

export function productRows(ctx: Ctx, mp: MpFilter, range: Range): ProductRow[] {
  const map = new Map<string, Totals>()
  for (const o of ctx.orders) {
    if (!inRange(o, range) || !matchMp(o, mp)) continue
    let t = map.get(o.productId)
    if (!t) map.set(o.productId, (t = empty()))
    add(t, o, ctx.byId.get(o.productId)!, ctx.taxRate)
  }
  return ctx.products
    .filter((p) => mp === 'all' || p.listings[mp])
    .map((product) => {
      const t = map.get(product.id) ?? empty()
      return {
        product,
        t,
        margin: margin(t),
        unitProfit: t.units > 0 ? t.profit / t.units : 0,
        roi: t.cogs > 0 ? t.profit / t.cogs : 0,
        returnRate: returnRate(t),
      }
    })
}

/** Соңғы `days` күндегі орташа тәуліктік сатылым (барлық алаң). */
export function velocity(ctx: Ctx, productId: string, days = 14) {
  let units = 0
  for (const o of ctx.orders) if (o.productId === productId && o.day < days && o.status !== 'cancelled') units += o.qty
  return units / days
}

export interface StockRow {
  product: Product
  stock: number
  toCustomer: number
  returning: number
  velocity: number
  daysLeft: number
}

export function stockRows(ctx: Ctx): StockRow[] {
  return ctx.products.map((product) => {
    let toCustomer = 0
    let returning = 0
    for (const o of ctx.orders) {
      if (o.productId !== product.id) continue
      if (o.status === 'new') toCustomer += o.qty
      if (o.status === 'returned' && o.day <= 4) returning += o.qty
    }
    const v = velocity(ctx, product.id)
    return { product, stock: product.stock, toCustomer, returning, velocity: v, daysLeft: v > 0 ? product.stock / v : Infinity }
  })
}

export const stockTone = (daysLeft: number) => (daysLeft <= 3 ? 'red' : daysLeft <= 7 ? 'yellow' : daysLeft > 60 ? 'slate' : 'green')

/** Мақсатты маржаға жету үшін қажет баға (қайтарымдар ескерілген), ...90 ₸-ге дөңгелектенген. */
export function recommendedPrice(p: Product, mp: MP, taxRate: number, target = 0.1) {
  const li = p.listings[mp]!
  const returnsPerSold = (li.returnRate / (1 - li.returnRate)) * (2 * li.logistics + MP_INFO[mp].returnFee)
  const price = (p.cost + li.logistics + returnsPerSold) / (1 - MP_INFO[mp].commission - li.adShare - taxRate - target)
  return Math.ceil(price / 100) * 100 - 10
}

export type Tone = 'red' | 'yellow' | 'green'
export interface Insight {
  tone: Tone
  title: string
  text: string
  mp?: MP
}

export function insights(ctx: Ctx): Insight[] {
  const out: Insight[] = []

  // 1. Минусқа кеткен немесе маржасы төмен тауарлар (соңғы 14 күн).
  for (const p of ctx.products) {
    for (const mp of MP_LIST) {
      if (!p.listings[mp]) continue
      const t = totals(ctx, mp, [0, 13], p.id)
      if (t.revenue === 0) continue
      const m = margin(t)
      if (m < 0.05) {
        const rec = recommendedPrice(p, mp, ctx.taxRate)
        out.push({
          tone: m < 0 ? 'red' : 'yellow',
          mp,
          title: m < 0 ? `${MP_INFO[mp].short}: «${p.name}» минусқа кетті` : `${MP_INFO[mp].short}: «${p.name}» маржасы төмен`,
          text: `Маржа ${pct(m)}, 14 күндегі пайда ${money(t.profit)}. Бағаны ${money(p.listings[mp]!.price)}-ден ${money(rec)}-ге көтеру ұсынылады (мақсат: 10% маржа).`,
        })
      }
    }
  }

  // 2. Таусылып бара жатқан тауарлар.
  for (const s of stockRows(ctx)) {
    if (s.daysLeft > 7) continue
    const need = Math.max(0, Math.ceil(s.velocity * 30 - s.stock))
    out.push({
      tone: s.daysLeft <= 3 ? 'red' : 'yellow',
      title: `«${s.product.name}» ${Math.max(1, Math.round(s.daysLeft))} күнде таусылады`,
      text: `Қоймада ${s.stock} дана қалды, күніне ~${s.velocity.toFixed(1)} дана сатылады. Бір айға жету үшін ${need} дана тапсырыс беріңіз.`,
    })
  }

  // 3. Қайтарымы жоғары тауарлар (30 күн).
  for (const p of ctx.products) {
    for (const mp of MP_LIST) {
      if (!p.listings[mp]) continue
      const t = totals(ctx, mp, [0, 29], p.id)
      const rr = returnRate(t)
      if (rr < 0.18 || t.returnedUnits < 5) continue
      const reason = topReasons(ctx, [0, 29], p.id, mp)[0]
      out.push({
        tone: 'yellow',
        mp,
        title: `${MP_INFO[mp].short}: «${p.name}» жиі қайтарылады`,
        text: `Қайтарым ${pct(rr, 0)}. Негізгі себеп: «${reason?.reason}» (${reason?.count} рет). Карточкадағы өлшем кестесін тексеріңіз.`,
      })
    }
  }

  // 4. Ең табысты тауар (7 күн).
  const best = productRows(ctx, 'all', [0, 6]).sort((a, b) => b.t.profit - a.t.profit)[0]
  if (best) {
    out.push({
      tone: 'green',
      title: `Апта көшбасшысы: «${best.product.name}»`,
      text: `7 күнде ${money(best.t.profit)} таза пайда әкелді (маржа ${pct(best.margin)}). Жарнама бюджетін осы тауарға бағыттаңыз.`,
    })
  }

  const order: Record<Tone, number> = { red: 0, yellow: 1, green: 2 }
  return out.sort((a, b) => order[a.tone] - order[b.tone])
}

export function topReasons(ctx: Ctx, range: Range, productId?: string, mp: MpFilter = 'all') {
  const counts = new Map<string, number>()
  for (const o of ctx.orders) {
    if (o.status !== 'returned' || !inRange(o, range) || !matchMp(o, mp)) continue
    if (productId && o.productId !== productId) continue
    counts.set(o.returnReason!, (counts.get(o.returnReason!) ?? 0) + o.qty)
  }
  return [...counts.entries()].map(([reason, count]) => ({ reason, count })).sort((a, b) => b.count - a.count)
}
