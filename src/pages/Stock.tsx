import { useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { Badge, Card, MpDot, PageHeader, cn } from '../components/ui'
import { MP_LIST } from '../lib/data'
import { money, num } from '../lib/format'
import { pname, type T } from '../lib/i18n'
import { stockRows, stockTone } from '../lib/metrics'
import { useStore } from '../lib/store'

function daysText(d: number, t: T) {
  if (!isFinite(d)) return t('сатылым жоқ', 'нет продаж')
  if (d < 1) return t('бүгін бітеді', 'закончится сегодня')
  return t(`${Math.round(d)} күнге жетеді`, `хватит на ${Math.round(d)} дн.`)
}

export default function Stock() {
  const { ctx, settings, update, t, lang } = useStore()
  const [synced, setSynced] = useState<string | null>(null)
  const [syncing, setSyncing] = useState(false)

  const rows = useMemo(() => stockRows(ctx).sort((a, b) => a.daysLeft - b.daysLeft), [ctx])
  const units = rows.reduce((s, r) => s + r.stock, 0)
  const value = rows.reduce((s, r) => s + r.stock * r.product.cost, 0)
  const red = rows.filter((r) => r.daysLeft <= 3).length
  const toCustomer = rows.reduce((s, r) => s + r.toCustomer, 0)
  const returning = rows.reduce((s, r) => s + r.returning, 0)
  const pcs = t('дана', 'шт.')

  const toggle = (id: string) =>
    update({ delisted: settings.delisted.includes(id) ? settings.delisted.filter((x) => x !== id) : [...settings.delisted, id] })

  const sync = () => {
    setSyncing(true)
    setTimeout(() => {
      setSyncing(false)
      setSynced(new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }))
    }, 900)
  }

  return (
    <>
      <PageHeader
        title={t('Ортақ қойма және қалдықтар', 'Общий склад и остатки')}
        subtitle={t(
          'Бір қойма, үш алаң: Kaspi-де сатылса, WB мен Ozon-дағы қалдық та автоматты азаяды',
          'Один склад, три площадки: продали на Kaspi, и остаток на WB и Ozon уменьшится автоматически',
        )}
      >
        <button
          onClick={sync}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700"
        >
          <RefreshCw className={cn('h-4 w-4', syncing && 'animate-spin')} />
          {syncing
            ? t('Синхрондалуда…', 'Синхронизация…')
            : synced
              ? t(`Синхрондалды ${synced}`, `Синхронизировано ${synced}`)
              : t('Барлық алаңмен синхрондау', 'Синхронизировать все площадки')}
        </button>
      </PageHeader>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Card>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{t('Қоймада', 'На складе')}</div>
          <div className="mt-2 text-2xl font-bold tabular-nums">{num(units)} {pcs}</div>
          <div className="mt-1 text-xs text-slate-500">{t('өзіндік құны', 'по себестоимости')} {money(value)}</div>
        </Card>
        <Card>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{t('Қызыл аймақ', 'Красная зона')}</div>
          <div className={cn('mt-2 text-2xl font-bold', red ? 'text-rose-600' : 'text-emerald-600')}>{red} {t('тауар', 'товара')}</div>
          <div className="mt-1 text-xs text-slate-500">{t('3 күннен аз қалған', 'осталось меньше 3 дней')}</div>
        </Card>
        <Card>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{t('Клиентке жолда', 'В пути к клиенту')}</div>
          <div className="mt-2 text-2xl font-bold tabular-nums">{num(toCustomer)} {pcs}</div>
          <div className="mt-1 text-xs text-slate-500">{t('жаңа тапсырыстар', 'новые заказы')}</div>
        </Card>
        <Card>
          <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{t('Қайтарылып жатыр', 'Возвращаются')}</div>
          <div className="mt-2 text-2xl font-bold tabular-nums">{num(returning)} {pcs}</div>
          <div className="mt-1 text-xs text-slate-500">{t('соңғы 5 күн', 'за последние 5 дней')}</div>
        </Card>
      </div>

      <Card className="mt-4 overflow-x-auto p-0 sm:p-0">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3 font-medium">{t('Тауар', 'Товар')}</th>
              <th className="px-3 py-3 text-right font-medium">{t('Қалдық', 'Остаток')}</th>
              <th className="px-3 py-3 text-right font-medium">{t('Күніне', 'В день')}</th>
              <th className="px-3 py-3 font-medium">{t('Болжам (AI)', 'Прогноз (AI)')}</th>
              <th className="px-3 py-3 text-right font-medium">{t('Жолда', 'В пути')}</th>
              <th className="px-3 py-3 text-right font-medium">{t('Тапсырыс беру', 'Дозаказать')}</th>
              <th className="px-4 py-3 text-right font-medium">{t('Сатылым', 'Продажи')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const off = settings.delisted.includes(r.product.id)
              const need = Math.max(0, Math.ceil(r.velocity * 30 - r.stock))
              const tone = stockTone(r.daysLeft)
              return (
                <tr key={r.product.id} className={cn('border-b border-slate-50 last:border-0', off && 'opacity-50')}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{pname(r.product, lang)}</div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-400">
                      {r.product.sku}
                      {MP_LIST.filter((m) => r.product.listings[m]).map((m) => (
                        <MpDot key={m} mp={m} />
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-right font-semibold tabular-nums">{num(r.stock)}</td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-600">{r.velocity.toFixed(1)}</td>
                  <td className="px-3 py-3">
                    <Badge tone={tone}>
                      {tone === 'slate' && isFinite(r.daysLeft)
                        ? t(`${Math.round(r.daysLeft)} күн · артық қор`, `${Math.round(r.daysLeft)} дн. · излишек`)
                        : daysText(r.daysLeft, t)}
                    </Badge>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums text-slate-600">
                    {r.toCustomer} <span className="text-slate-400">/ {r.returning}↩</span>
                  </td>
                  <td className="px-3 py-3 text-right tabular-nums">{need ? <span className="font-semibold text-amber-700">+{num(need)}</span> : <span className="text-slate-400">—</span>}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => toggle(r.product.id)}
                      className={cn(
                        'rounded-lg px-3 py-1 text-xs font-semibold ring-1 ring-inset',
                        off ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-white text-slate-600 ring-slate-200 hover:bg-slate-50',
                      )}
                    >
                      {off ? t('Қайта қосу', 'Вернуть в продажу') : t('Барлық алаңнан алу', 'Снять со всех площадок')}
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <div className="border-t border-slate-100 px-4 py-2 text-xs text-slate-400">
          {t(
            'Болжам соңғы 14 күндегі сатылым қарқыны бойынша. «Тапсырыс беру» = 30 күнге жететін қор минус қалдық. «Жолда»: клиентке / қайтарылып жатыр.',
            'Прогноз по темпу продаж за последние 14 дней. «Дозаказать» = запас на 30 дней минус остаток. «В пути»: к клиенту / возвращаются.',
          )}
        </div>
      </Card>
    </>
  )
}
