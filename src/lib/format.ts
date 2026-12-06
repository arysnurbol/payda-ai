import type { T } from './i18n'

const nf = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 })

export const num = (v: number) => nf.format(Math.round(v))
export const money = (v: number) => `${nf.format(Math.round(v))} ₸`
export const pct = (v: number, digits = 1) => `${(v * 100).toFixed(digits)}%`

export function moneyShort(v: number, t: T) {
  const a = Math.abs(v)
  if (a >= 1e6) return `${(v / 1e6).toFixed(1)} млн`
  if (a >= 1e3) return `${Math.round(v / 1e3)} ${t('мың', 'тыс.')}`
  return String(Math.round(v))
}
