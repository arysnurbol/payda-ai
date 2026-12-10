import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { DEFAULT_COMMISSIONS, generateOrders, PRODUCTS, type Commissions, type MP } from './data'
import { translator, type Lang, type T } from './i18n'
import type { Ctx, MpFilter, Period } from './metrics'

interface Settings {
  taxRate: number
  commissions: Commissions
  tokens: Record<MP, string>
  costOverrides: Record<string, number>
  delisted: string[]
}

const DEFAULTS: Settings = {
  taxRate: 0.04,
  commissions: DEFAULT_COMMISSIONS,
  tokens: { kaspi: '', wb: '', ozon: '' },
  costOverrides: {},
  delisted: [],
}

const KEY = 'payda-settings-v1'
const LANG_KEY = 'payda-lang'
const ORDERS = generateOrders(PRODUCTS)

interface Store {
  ctx: Ctx
  settings: Settings
  update: (patch: Partial<Settings>) => void
  mp: MpFilter
  setMp: (mp: MpFilter) => void
  period: Period
  setPeriod: (p: Period) => void
  lang: Lang
  setLang: (l: Lang) => void
  t: T
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(() => {
    try {
      return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return DEFAULTS
    }
  })
  const [mp, setMp] = useState<MpFilter>('all')
  const [period, setPeriod] = useState<Period>('7d')
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(LANG_KEY) === 'ru' ? 'ru' : 'kk'))

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(settings)), [settings])
  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang)
    document.documentElement.lang = lang
    document.title =
      lang === 'ru'
        ? 'Payda AI — дашборд для продавцов Kaspi, WB, Ozon'
        : 'Payda AI — Kaspi, WB, Ozon сатушыларына арналған дашборд'
  }, [lang])

  const ctx = useMemo<Ctx>(() => {
    const products = PRODUCTS.map((p) => ({ ...p, cost: settings.costOverrides[p.id] ?? p.cost }))
    return { products, byId: new Map(products.map((p) => [p.id, p])), orders: ORDERS, taxRate: settings.taxRate, commissions: settings.commissions, lang }
  }, [settings.costOverrides, settings.taxRate, settings.commissions, lang])

  const value: Store = {
    ctx,
    settings,
    update: (patch) => setSettings((s) => ({ ...s, ...patch })),
    mp,
    setMp,
    period,
    setPeriod,
    lang,
    setLang,
    t: translator(lang),
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const s = useContext(StoreContext)
  if (!s) throw new Error('useStore must be used inside StoreProvider')
  return s
}
