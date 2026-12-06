import { useMemo, useState } from 'react'
import { Badge, Card, Filters, MpDot, PageHeader, Segmented, cn } from '../components/ui'
import { MP_LIST } from '../lib/data'
import { money, num, pct } from '../lib/format'
import { pname } from '../lib/i18n'
import { periodRange, productRows, stockRows, type ProductRow } from '../lib/metrics'
import { useStore } from '../lib/store'

type View = 'all' | 'loss' | 'top' | 'illiquid'

const marginTone = (m: number, units: number) => (units === 0 ? 'slate' : m < 0 ? 'red' : m < 0.1 ? 'yellow' : 'green')

export default function Products() {
  const { ctx, mp, period, settings, update, t } = useStore()
  const [view, setView] = useState<View>('all')

  const rows = useMemo(() => productRows(ctx, mp, periodRange(period)), [ctx, mp, period])
  const days = useMemo(() => new Map(stockRows(ctx).map((s) => [s.product.id, s.daysLeft])), [ctx])

  const shown = useMemo(() => {
    const sorted = [...rows].sort((a, b) => b.t.profit - a.t.profit)
    if (view === 'loss') return sorted.filter((r) => r.t.profit < 0 || r.margin < 0.05)
    if (view === 'top') return sorted.slice(0, 10)
    if (view === 'illiquid') return sorted.filter((r) => r.t.units === 0 || (days.get(r.product.id) ?? 0) > 60)
    return sorted
  }, [rows, view, days])

  const setCost = (id: string, cost: number) => update({ costOverrides: { ...settings.costOverrides, [id]: cost } })
  const sold = t('Сатылды', 'Продано')
  const perUnit = t('1 данадан', 'С 1 шт.')
  const profit = t('Таза пайда', 'Чистая прибыль')
  const costLabel = t('Өзіндік құн', 'Себестоимость')

  return (
    <>
      <PageHeader
        title={t('Тауарлар және unit-экономика', 'Товары и unit-экономика')}
        subtitle={t('Қай тауар ақша әкеледі, қайсысы минусқа жұмыс істейді', 'Какой товар приносит деньги, а какой работает в минус')}
      >
        <Filters />
      </PageHeader>

      <div className="mb-4 overflow-x-auto">
        <Segmented
          value={view}
          onChange={setView}
          options={[
            { value: 'all', label: t('Барлығы', 'Все') },
            { value: 'loss', label: t('Минустағы тауарлар', 'Товары в минусе') },
            { value: 'top', label: t('Ең табысты TOP-10', 'TOP-10 по прибыли') },
            { value: 'illiquid', label: t('Өтімділігі төмен', 'Неликвид') },
          ]}
        />
      </div>

      {/* Desktop table */}
      <Card className="hidden overflow-x-auto p-0 sm:block sm:p-0">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">{t('Тауар', 'Товар')}</th>
              <th className="px-3 py-3 text-right font-medium">{sold}</th>
              <th className="px-3 py-3 text-right font-medium">{t('Түсім', 'Выручка')}</th>
              <th className="px-3 py-3 text-right font-medium">{costLabel}</th>
              <th className="px-3 py-3 text-right font-medium">{t('Шығындар*', 'Расходы*')}</th>
              <th className="px-3 py-3 text-right font-medium">{perUnit}</th>
              <th className="px-3 py-3 text-right font-medium">{t('Маржа', 'Маржа')}</th>
              <th className="px-3 py-3 text-right font-medium">ROI</th>
              <th className="px-4 py-3 text-right font-medium">{profit}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.product.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/60">
                <td className="px-4 py-3">
                  <Name r={r} />
                </td>
                <td className="px-3 py-3 text-right tabular-nums">{num(r.t.units)}</td>
                <td className="px-3 py-3 text-right tabular-nums">{money(r.t.revenue)}</td>
                <td className="px-3 py-3 text-right">
                  <CostInput value={r.product.cost} onChange={(v) => setCost(r.product.id, v)} />
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-500">
                  {money(r.t.commission + r.t.logistics + r.t.returns + r.t.ads)}
                </td>
                <td className={cn('px-3 py-3 text-right tabular-nums', r.unitProfit < 0 && 'text-rose-600')}>{money(r.unitProfit)}</td>
                <td className="px-3 py-3 text-right">
                  <Badge tone={marginTone(r.margin, r.t.units)}>{r.t.units ? pct(r.margin) : '—'}</Badge>
                </td>
                <td className="px-3 py-3 text-right tabular-nums text-slate-600">{r.t.cogs ? pct(r.roi, 0) : '—'}</td>
                <td className={cn('px-4 py-3 text-right font-semibold tabular-nums', r.t.profit < 0 ? 'text-rose-600' : 'text-emerald-700')}>
                  {money(r.t.profit)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t border-slate-100 px-4 py-2 text-xs text-slate-400">
          {t(
            '* Комиссия + логистика + қайтарымдар + жарнама. Өзіндік құнды өзгертуге болады: пайда бірден қайта есептеледі.',
            '* Комиссия + логистика + возвраты + реклама. Себестоимость можно изменить: прибыль пересчитается сразу.',
          )}
        </div>
      </Card>

      {/* Mobile cards */}
      <div className="space-y-3 sm:hidden">
        {shown.map((r) => (
          <Card key={r.product.id}>
            <div className="flex items-start justify-between gap-2">
              <Name r={r} />
              <Badge tone={marginTone(r.margin, r.t.units)}>{r.t.units ? pct(r.margin) : '—'}</Badge>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-slate-500">
              <div>{sold}<div className="text-sm font-semibold text-slate-900">{num(r.t.units)}</div></div>
              <div>{perUnit}<div className={cn('text-sm font-semibold', r.unitProfit < 0 ? 'text-rose-600' : 'text-slate-900')}>{money(r.unitProfit)}</div></div>
              <div>{profit}<div className={cn('text-sm font-semibold', r.t.profit < 0 ? 'text-rose-600' : 'text-emerald-700')}>{money(r.t.profit)}</div></div>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              {costLabel}
              <CostInput value={r.product.cost} onChange={(v) => setCost(r.product.id, v)} />
            </div>
          </Card>
        ))}
      </div>

      {shown.length === 0 && <p className="py-10 text-center text-sm text-slate-500">{t('Бұл сүзгі бойынша тауар жоқ 🎉', 'По этому фильтру товаров нет 🎉')}</p>}
    </>
  )
}

function Name({ r }: { r: ProductRow }) {
  const { lang } = useStore()
  return (
    <div>
      <div className="font-medium">{pname(r.product, lang)}</div>
      <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
        {r.product.sku}
        {MP_LIST.filter((m) => r.product.listings[m]).map((m) => (
          <MpDot key={m} mp={m} />
        ))}
      </div>
    </div>
  )
}

function CostInput({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <span className="inline-flex items-center gap-1">
      <input
        type="number"
        min={0}
        step={100}
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
        className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-right tabular-nums outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
      />
      <span className="text-slate-400">₸</span>
    </span>
  )
}
