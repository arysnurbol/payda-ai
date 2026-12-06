import { RETURN_REASON_RU, type Product } from './data'

export type Lang = 'kk' | 'ru'
export type T = (kk: string, ru: string) => string

export const translator =
  (lang: Lang): T =>
  (kk, ru) =>
    lang === 'ru' ? ru : kk

export const pname = (p: Product, lang: Lang) => (lang === 'ru' ? p.nameRu : p.name)
export const reasonText = (reason: string, lang: Lang) => (lang === 'ru' ? (RETURN_REASON_RU[reason] ?? reason) : reason)
