import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { generateOrders, PRODUCTS, type MP } from './data'
import type { Ctx, MpFilter, Period } from './metrics'

interface Settings {
  taxRate: number
  tokens: Record<MP, string>
  costOverrides: Record<string, number>
  delisted: string[]
}

const DEFAULTS: Settings = {
  taxRate: 0.04,
  tokens: { kaspi: '', wb: '', ozon: '' },
  costOverrides: {},
  delisted: [],
}

const KEY = 'payda-settings-v1'
const ORDERS = generateOrders(PRODUCTS)

interface Store {
  ctx: Ctx
  settings: Settings
  update: (patch: Partial<Settings>) => void
  mp: MpFilter
  setMp: (mp: MpFilter) => void
  period: Period
  setPeriod: (p: Period) => void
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

  useEffect(() => localStorage.setItem(KEY, JSON.stringify(settings)), [settings])

  const ctx = useMemo<Ctx>(() => {
    const products = PRODUCTS.map((p) => ({ ...p, cost: settings.costOverrides[p.id] ?? p.cost }))
    return { products, byId: new Map(products.map((p) => [p.id, p])), orders: ORDERS, taxRate: settings.taxRate }
  }, [settings.costOverrides, settings.taxRate])

  const value: Store = {
    ctx,
    settings,
    update: (patch) => setSettings((s) => ({ ...s, ...patch })),
    mp,
    setMp,
    period,
    setPeriod,
  }
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const s = useContext(StoreContext)
  if (!s) throw new Error('useStore must be used inside StoreProvider')
  return s
}
