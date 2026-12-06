import type { ReactNode } from 'react'
import { ArrowDownRight, ArrowUpRight } from 'lucide-react'
import { MP_INFO, MP_LIST, type MP } from '../lib/data'
import { periods } from '../lib/metrics'
import { useStore } from '../lib/store'

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('min-w-0 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgb(15_23_42/0.04)] sm:p-5', className)}>{children}</div>
}

export function CardTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-2">
      <h3 className="text-sm font-semibold text-slate-800">{children}</h3>
      {right}
    </div>
  )
}

export function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T
  onChange: (v: T) => void
  options: { value: T; label: ReactNode }[]
}) {
  return (
    <div className="inline-flex rounded-xl bg-slate-100 p-1 text-sm">
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'whitespace-nowrap rounded-lg px-3 py-1.5 font-medium transition',
            value === o.value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function MpDot({ mp }: { mp: MP }) {
  return <span className="inline-block h-2 w-2 shrink-0 rounded-full" style={{ background: MP_INFO[mp].color }} />
}

export function Filters({ period = true }: { period?: boolean }) {
  const s = useStore()
  return (
    <div className="flex flex-wrap gap-2">
      <Segmented
        value={s.mp}
        onChange={s.setMp}
        options={[
          { value: 'all', label: s.t('Барлығы', 'Все') },
          ...MP_LIST.map((mp) => ({
            value: mp,
            label: (
              <span className="flex items-center gap-1.5">
                <MpDot mp={mp} />
                {MP_INFO[mp].short}
              </span>
            ),
          })),
        ]}
      />
      {period && <Segmented value={s.period} onChange={s.setPeriod} options={periods(s.t)} />}
    </div>
  )
}

export function LangSwitch({ dark }: { dark?: boolean }) {
  const { lang, setLang } = useStore()
  return (
    <div className={cn('inline-flex rounded-lg p-0.5 text-xs font-semibold', dark ? 'bg-white/10' : 'bg-slate-100')}>
      {(['kk', 'ru'] as const).map((l) => (
        <button
          key={l}
          onClick={() => setLang(l)}
          aria-pressed={lang === l}
          className={cn(
            'rounded-md px-2 py-1 transition',
            lang === l
              ? dark
                ? 'bg-white text-ink'
                : 'bg-white text-slate-900 shadow-sm'
              : dark
                ? 'text-white/60 hover:text-white'
                : 'text-slate-500 hover:text-slate-800',
          )}
        >
          {l === 'kk' ? 'Қаз' : 'Рус'}
        </button>
      ))}
    </div>
  )
}

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <h1 className="text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {children}
    </div>
  )
}

export function Delta({ value, inverse, dark }: { value: number; inverse?: boolean; dark?: boolean }) {
  if (!isFinite(value)) return null
  const good = inverse ? value < 0 : value >= 0
  const Icon = value >= 0 ? ArrowUpRight : ArrowDownRight
  return (
    <span
      className={cn(
        'inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-xs font-semibold',
        good ? (dark ? 'bg-emerald-400/15 text-emerald-300' : 'bg-emerald-50 text-emerald-700') : dark ? 'bg-rose-400/15 text-rose-300' : 'bg-rose-50 text-rose-700',
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {Math.abs(value * 100).toFixed(1)}%
    </span>
  )
}

export function Kpi({
  label,
  value,
  delta,
  hint,
  accent,
  highlight,
}: {
  label: string
  value: string
  delta?: number
  hint?: string
  accent?: 'green' | 'red'
  highlight?: boolean
}) {
  return (
    <div
      className={cn(
        'relative min-w-0 overflow-hidden rounded-2xl border p-4 sm:p-5',
        highlight ? 'border-transparent bg-ink text-white shadow-lg shadow-slate-900/10' : 'border-slate-200/80 bg-white shadow-[0_1px_2px_rgb(15_23_42/0.04)]',
      )}
    >
      {highlight && <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/30 blur-2xl" />}
      <div className={cn('relative text-xs font-medium uppercase tracking-wide', highlight ? 'text-slate-400' : 'text-slate-500')}>{label}</div>
      <div
        className={cn(
          'relative mt-2 whitespace-nowrap text-lg font-bold tabular-nums tracking-tight sm:text-2xl xl:text-3xl',
          highlight ? (accent === 'red' ? 'text-rose-300' : 'text-lime') : accent === 'green' ? 'text-emerald-600' : accent === 'red' && 'text-rose-600',
        )}
      >
        {value}
      </div>
      <div className={cn('relative mt-1.5 flex items-center gap-2 text-xs', highlight ? 'text-slate-400' : 'text-slate-500')}>
        {delta !== undefined && <Delta value={delta} dark={highlight} />}
        {hint}
      </div>
    </div>
  )
}

const TONES = {
  red: 'bg-rose-50 text-rose-700 ring-rose-200',
  yellow: 'bg-amber-50 text-amber-700 ring-amber-200',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200',
}

export function Badge({ tone, children }: { tone: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset', TONES[tone])}>
      {children}
    </span>
  )
}

export const change = (cur: number, prev: number) => (prev === 0 ? NaN : (cur - prev) / Math.abs(prev))
