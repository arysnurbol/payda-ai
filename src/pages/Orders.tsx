import { useMemo, useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Check, Sparkles } from 'lucide-react'
import { Card, CardTitle, Filters, MpDot, PageHeader, cn } from '../components/ui'
import { MP_INFO, MP_LIST } from '../lib/data'
import { money, pct } from '../lib/format'
import { pname, reasonText } from '../lib/i18n'
import { periodRange, returnRate, topReasons, totalsByMp } from '../lib/metrics'
import { useStore } from '../lib/store'

export default function Orders() {
  const { ctx, mp, period, t, lang } = useStore()
  const [packed, setPacked] = useState<Set<string>>(new Set())

  const fresh = useMemo(
    () => ctx.orders.filter((o) => o.status === 'new' && (mp === 'all' || o.mp === mp)).sort((a, b) => a.day - b.day),
    [ctx, mp],
  )
  const byMp = useMemo(() => totalsByMp(ctx, periodRange(period)), [ctx, period])
  const reasons = useMemo(
    () => topReasons(ctx, periodRange(period), undefined, mp).slice(0, 6).map((r) => ({ ...r, label: reasonText(r.reason, lang) })),
    [ctx, mp, period, lang],
  )

  const togglePacked = (id: string) =>
    setPacked((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const left = fresh.filter((o) => !packed.has(o.id)).length
  const topReason = reasons[0]

  return (
    <>
      <PageHeader
        title={t('Тапсырыстар мен қайтарулар', 'Заказы и возвраты')}
        subtitle={t('Үш маркетплейстің тапсырыстары бір лентада', 'Заказы трёх маркетплейсов в одной ленте')}
      >
        <Filters />
      </PageHeader>

      <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Card>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{t('Қаптауға дайын', 'К упаковке')}</div>
          <div className="mt-2 text-3xl font-bold tabular-nums">{left}</div>
          <div className="mt-1 text-xs text-slate-500">
            {fresh.length - left} {t('қапталды', 'упаковано')}
          </div>
        </Card>
        {MP_LIST.map((m) => {
          const tot = byMp[m]
          return (
            <Card key={m}>
              <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500">
                <MpDot mp={m} /> {MP_INFO[m].short}: {t('сатып алу пайызы', 'процент выкупа')}
              </div>
              <div className="mt-2 text-3xl font-bold tabular-nums">{tot.units + tot.returnedUnits ? pct(1 - returnRate(tot), 0) : '—'}</div>
              <div className="mt-1 text-xs text-slate-500">
                {tot.returnedUnits} {t('қайтарым', 'возвратов')} · {money(tot.returns)} {t('ақы', 'сборы')}
              </div>
            </Card>
          )
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardTitle>{t('Жаңа тапсырыстар', 'Новые заказы')}</CardTitle>
          <div className="max-h-[480px] divide-y divide-slate-100 overflow-y-auto">
            {fresh.map((o) => {
              const p = ctx.byId.get(o.productId)!
              const done = packed.has(o.id)
              return (
                <div key={o.id} onClick={() => togglePacked(o.id)} className={cn('flex cursor-pointer items-center gap-3 py-2.5', done && 'opacity-50')}>
                  <span
                    role="checkbox"
                    aria-checked={done}
                    aria-label={t('Қапталды', 'Упаковано')}
                    className={cn(
                      'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border',
                      done ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300',
                    )}
                  >
                    {done && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <MpDot mp={o.mp} />
                  <div className="min-w-0 flex-1">
                    <div className={cn('truncate text-sm font-medium', done && 'line-through')}>
                      {pname(p, lang)} {o.qty > 1 && <span className="text-slate-500">×{o.qty}</span>}
                    </div>
                    <div className="text-xs text-slate-400">
                      {o.id} · {o.day === 0 ? t('бүгін', 'сегодня') : t('кеше', 'вчера')}
                    </div>
                  </div>
                  <div className="text-sm font-semibold tabular-nums">{money(o.price * o.qty)}</div>
                </div>
              )
            })}
            {fresh.length === 0 && <p className="py-8 text-center text-sm text-slate-500">{t('Жаңа тапсырыс жоқ', 'Новых заказов нет')}</p>}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardTitle>{t('Қайтару себептері', 'Причины возвратов')}</CardTitle>
          {topReason && (
            <div className="mb-3 flex gap-2 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-900">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                {t(
                  `AI талдауы: қайтарымдардың ең жиі себебі «${topReason.label}». Киім мен аяқ киім карточкаларына өлшем кестесін қосыңыз, электроникада қаптаманы тексеріңіз.`,
                  `AI-анализ: самая частая причина возвратов «${topReason.label}». Добавьте размерную сетку в карточки одежды и обуви, проверьте упаковку электроники.`,
                )}
              </span>
            </div>
          )}
          <div className="h-64">
            <ResponsiveContainer>
              <BarChart data={reasons} layout="vertical" margin={{ left: 10, right: 16 }}>
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="label" width={130} tick={{ fontSize: 11, fill: '#475569' }} tickLine={false} axisLine={false} />
                <Tooltip formatter={(v) => [`${v} ${t('дана', 'шт.')}`, t('Қайтарым', 'Возвраты')]} cursor={{ fill: '#f8fafc' }} />
                <Bar isAnimationActive={false} dataKey="count" fill="#fb7185" radius={[0, 6, 6, 0]} barSize={16} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </>
  )
}
