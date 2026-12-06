import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { AlertTriangle, CheckCircle2, Sparkles, XCircle } from 'lucide-react'
import { Card, CardTitle, change, Filters, Kpi, MpDot, PageHeader, cn } from '../components/ui'
import { MP_INFO, MP_LIST } from '../lib/data'
import { money, moneyShort, pct } from '../lib/format'
import { dailySeries, insights, margin, periodRange, prevRange, totals, totalsByMp, type Insight } from '../lib/metrics'
import { useStore } from '../lib/store'

export function InsightItem({ i }: { i: Insight }) {
  const Icon = i.tone === 'red' ? XCircle : i.tone === 'yellow' ? AlertTriangle : CheckCircle2
  return (
    <div className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3">
      <Icon
        className={cn(
          'mt-0.5 h-5 w-5 shrink-0',
          i.tone === 'red' ? 'text-rose-500' : i.tone === 'yellow' ? 'text-amber-500' : 'text-emerald-500',
        )}
      />
      <div>
        <div className="text-sm font-semibold">{i.title}</div>
        <div className="mt-0.5 text-sm text-slate-600">{i.text}</div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { ctx, mp, period, t } = useStore()

  const cur = useMemo(() => totals(ctx, mp, periodRange(period)), [ctx, mp, period])
  const prev = useMemo(() => totals(ctx, mp, prevRange(periodRange(period))), [ctx, mp, period])
  const byMp = useMemo(() => totalsByMp(ctx, periodRange(period)), [ctx, period])
  const series = useMemo(() => dailySeries(ctx, mp, period === '30d' ? 30 : 14), [ctx, mp, period])
  const tips = useMemo(() => insights(ctx), [ctx])

  const pie = MP_LIST.map((m) => ({ name: MP_INFO[m].short, value: Math.round(byMp[m].revenue), color: MP_INFO[m].color }))
  const pieTotal = pie.reduce((s, p) => s + p.value, 0)
  const profitLabel = t('Таза пайда', 'Чистая прибыль')
  const revenueLabel = t('Түсім', 'Выручка')

  const breakdown = [
    { label: t('Өзіндік құн', 'Себестоимость'), value: cur.cogs, color: 'bg-slate-400' },
    { label: t('Маркетплейс комиссиясы', 'Комиссия маркетплейса'), value: cur.commission, color: 'bg-violet-400' },
    { label: t('Логистика', 'Логистика'), value: cur.logistics, color: 'bg-sky-400' },
    { label: t('Жарнама', 'Реклама'), value: cur.ads, color: 'bg-amber-400' },
    { label: t('Қайтарымдар', 'Возвраты'), value: cur.returns, color: 'bg-rose-400' },
    { label: t('Салық', 'Налог'), value: cur.tax, color: 'bg-indigo-400' },
    { label: profitLabel, value: cur.profit, color: 'bg-emerald-500', total: true },
  ]

  return (
    <>
      <PageHeader
        title={t('Бизнес пульсі', 'Пульс бизнеса')}
        subtitle={t('Бүгін қанша таза пайда таптыңыз және қай жерде мәселе бар', 'Сколько чистой прибыли вы заработали и где проблемы')}
      >
        <Filters />
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi label={profitLabel} value={money(cur.profit)} delta={change(cur.profit, prev.profit)} accent={cur.profit >= 0 ? 'green' : 'red'} />
        <Kpi label={revenueLabel} value={money(cur.revenue)} delta={change(cur.revenue, prev.revenue)} hint={`${cur.units} ${t('дана', 'шт.')}`} />
        <Kpi label={t('Маржа', 'Маржа')} value={pct(margin(cur))} hint={`${t('бұрын', 'ранее')} ${pct(margin(prev))}`} />
        <Kpi label={t('Салық қоры', 'Резерв на налог')} value={money(cur.tax)} hint={t(`түсімнің ${pct(ctx.taxRate, 0)}`, `${pct(ctx.taxRate, 0)} от выручки`)} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle
            right={
              <div className="flex gap-3 text-xs text-slate-500">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-slate-300" />{revenueLabel}</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-emerald-500" />{profitLabel}</span>
              </div>
            }
          >
            {t('Күн сайынғы динамика', 'Динамика по дням')}
          </CardTitle>
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={series} margin={{ left: -10, right: 8, top: 4 }}>
                <defs>
                  <linearGradient id="gp" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#f1f5f9" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(v) => moneyShort(v, t)} tick={{ fontSize: 11, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                <Tooltip formatter={(v, n) => [money(Number(v)), n === 'revenue' ? revenueLabel : profitLabel]} />
                <Area isAnimationActive={false} dataKey="revenue" stroke="#cbd5e1" fill="#f1f5f9" strokeWidth={2} />
                <Area isAnimationActive={false} dataKey="profit" stroke="#10b981" fill="url(#gp)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <CardTitle>{t('Маркетплейс үлесі (түсім)', 'Доля маркетплейсов (выручка)')}</CardTitle>
          <div className="relative h-44">
            <ResponsiveContainer>
              <PieChart>
                <Pie isAnimationActive={false} data={pie} dataKey="value" innerRadius={52} outerRadius={78} paddingAngle={2} stroke="none">
                  {pie.map((p) => (
                    <Cell key={p.name} fill={p.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => money(Number(v))} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-xs text-slate-500">{t('Барлығы', 'Всего')}</div>
              <div className="text-sm font-bold">{moneyShort(pieTotal, t)} ₸</div>
            </div>
          </div>
          <div className="mt-2 space-y-2">
            {MP_LIST.map((m) => (
              <div key={m} className="flex items-center gap-2 text-sm">
                <MpDot mp={m} />
                <span className="flex-1">{MP_INFO[m].name}</span>
                <span className="tabular-nums text-slate-500">{pieTotal ? pct(byMp[m].revenue / pieTotal, 0) : '—'}</span>
                <span className={cn('w-24 text-right font-semibold tabular-nums', byMp[m].profit < 0 && 'text-rose-600')}>
                  {money(byMp[m].profit)}
                </span>
              </div>
            ))}
            <div className="text-right text-[11px] text-slate-400">{t('оң жақта: таза пайда', 'справа: чистая прибыль')}</div>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-3">
          <CardTitle
            right={
              <Link to="/app/assistant" className="text-xs font-semibold text-emerald-700 hover:underline">
                {t('AI-ға сұрақ қою →', 'Спросить AI →')}
              </Link>
            }
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-4 w-4 text-emerald-600" /> {t('AI-кеңесші: күннің басты ескертулері', 'AI-советник: главное за день')}
            </span>
          </CardTitle>
          <div className="space-y-2">
            {tips.slice(0, 5).map((i, k) => (
              <InsightItem key={k} i={i} />
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardTitle>{t('Түсім қайда кетеді', 'Куда уходит выручка')}</CardTitle>
          <div className="space-y-3">
            {breakdown.map((b) => (
              <div key={b.label}>
                <div className="mb-1 flex justify-between text-sm">
                  <span className={b.total ? 'font-semibold' : 'text-slate-600'}>{b.label}</span>
                  <span className="tabular-nums">
                    {money(b.value)} <span className="text-xs text-slate-400">{cur.revenue ? pct(b.value / cur.revenue, 0) : ''}</span>
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div className={cn('h-2 rounded-full', b.color)} style={{ width: `${cur.revenue ? Math.max(0, Math.min(100, (b.value / cur.revenue) * 100)) : 0}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  )
}
