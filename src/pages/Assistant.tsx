import { useEffect, useMemo, useRef, useState } from 'react'
import { Bot, Send, Sparkles } from 'lucide-react'
import { Card, CardTitle, PageHeader, cn } from '../components/ui'
import { MP_INFO, MP_LIST } from '../lib/data'
import { money, pct } from '../lib/format'
import { pname, reasonText, translator } from '../lib/i18n'
import { insights, margin, productRows, returnRate, stockRows, topReasons, totals, totalsByMp, type Ctx } from '../lib/metrics'
import { useStore } from '../lib/store'
import { InsightItem } from './Dashboard'

const SUGGESTIONS: [string, string][] = [
  ['Өткен айда қай тауардан шығын көрдім?', 'В каком товаре я потерял деньги за месяц?'],
  ['Келесі аптаға қанша тауар сатып алуым керек?', 'Сколько товара закупить на следующую неделю?'],
  ['Осы аптадағы таза пайдам қанша?', 'Какая у меня чистая прибыль за неделю?'],
  ['Қай тауарлар жиі қайтарылады?', 'Какие товары чаще возвращают?'],
  ['Ең табысты 5 тауар', 'Топ-5 самых прибыльных товаров'],
]

// Демо: жауаптар сатушының деректерінен ережелер бойынша құралады. Өнімде бұл жерге LLM қосылады.
// Сұрақ қай тілде болса да түсінеді, жауап интерфейс тілінде.
function answer(ctx: Ctx, q: string): string {
  const t = translator(ctx.lang)
  const name = (p: Parameters<typeof pname>[0]) => pname(p, ctx.lang)
  const pcs = t('дана', 'шт.')
  const s = q.toLowerCase()
  const has = (...w: string[]) => w.some((x) => s.includes(x))

  if (has('шығын', 'минус', 'зиян', 'залал', 'убыт', 'потер')) {
    const rows = MP_LIST.flatMap((mp) => productRows(ctx, mp, [0, 29]).map((r) => ({ ...r, mp })))
      .filter((r) => r.t.units > 0 && r.margin < 0.05)
      .sort((a, b) => a.t.profit - b.t.profit)
      .slice(0, 5)
    if (!rows.length) return t('Соңғы 30 күнде минусқа жұмыс істеген тауар жоқ. Жарайсыз!', 'За последние 30 дней товаров в минусе нет. Отлично!')
    return (
      t('Соңғы 30 күнде маржасы 5%-дан төмен немесе минустағы тауарлар:', 'Товары с маржой ниже 5% или в минусе за последние 30 дней:') +
      '\n\n' +
      rows
        .map((r) => `• ${MP_INFO[r.mp].short}, «${name(r.product)}»: ${t('пайда', 'прибыль')} ${money(r.t.profit)}, ${t('маржа', 'маржа')} ${pct(r.margin)}`)
        .join('\n') +
      '\n\n' +
      t(
        'Негізгі себеп: логистика мен комиссия бағаға қарағанда жоғары. «Тауарлар» бөлімінде өзіндік құнды тексеріп, бағаны көтеруді қарастырыңыз.',
        'Главная причина: логистика и комиссия слишком высоки относительно цены. Проверьте себестоимость в разделе «Товары» и рассмотрите повышение цены.',
      )
    )
  }

  if (has('сатып ал', 'тапсырыс бер', 'келесі апта', 'қанша тауар', 'закуп', 'дозаказ', 'следующ')) {
    const plan = stockRows(ctx)
      .map((r) => ({ r, need: Math.ceil(r.velocity * 14 - r.stock) }))
      .filter((x) => x.need > 0)
      .sort((a, b) => a.r.daysLeft - b.r.daysLeft)
    if (!plan.length)
      return t(
        'Қазіргі қалдық барлық тауар бойынша кем дегенде 2 аптаға жетеді. Қазір сатып алудың қажеті жоқ.',
        'Текущих остатков хватит минимум на 2 недели по всем товарам. Закупка пока не нужна.',
      )
    const sum = plan.reduce((acc, x) => acc + x.need * x.r.product.cost, 0)
    return (
      t('Келесі 2 аптаға жету үшін (соңғы 14 күндегі сатылым қарқынымен):', 'Чтобы хватило на 2 недели (по темпу продаж за последние 14 дней):') +
      '\n\n' +
      plan
        .map((x) => {
          const d = Math.max(1, Math.round(x.r.daysLeft))
          return `• «${name(x.r.product)}»: +${x.need} ${pcs} (${t(`қазір ${x.r.stock}, ~${d} күнге жетеді`, `сейчас ${x.r.stock}, хватит на ~${d} дн.`)})`
        })
        .join('\n') +
      '\n\n' +
      t(`Сатып алуға шамамен ${money(sum)} керек.`, `На закупку нужно примерно ${money(sum)}.`)
    )
  }

  if (has('қайтар', 'возвра')) {
    const rows = productRows(ctx, 'all', [0, 29])
      .filter((r) => r.t.returnedUnits >= 3)
      .sort((a, b) => b.returnRate - a.returnRate)
      .slice(0, 5)
    const reason = topReasons(ctx, [0, 29])[0]
    return (
      t('Соңғы 30 күндегі қайтарымы ең жоғары тауарлар:', 'Товары с самым высоким процентом возвратов за 30 дней:') +
      '\n\n' +
      rows
        .map((r) => `• «${name(r.product)}»: ${pct(r.returnRate, 0)} (${r.t.returnedUnits} ${pcs}, ${money(r.t.returns)} ${t('ақы', 'сборы')})`)
        .join('\n') +
      (reason ? '\n\n' + t('Ең жиі себеп', 'Самая частая причина') + `: «${reasonText(reason.reason, ctx.lang)}».` : '')
    )
  }

  if (has('табысты', 'топ', 'top', 'көп сат', 'үздік', 'прибыльн', 'лучш')) {
    const rows = productRows(ctx, 'all', [0, 29]).sort((a, b) => b.t.profit - a.t.profit).slice(0, 5)
    return (
      t('Соңғы 30 күндегі ең табысты 5 тауар:', 'Топ-5 самых прибыльных товаров за 30 дней:') +
      '\n\n' +
      rows.map((r, i) => `${i + 1}. «${name(r.product)}»: ${money(r.t.profit)} (${t('маржа', 'маржа')} ${pct(r.margin)})`).join('\n')
    )
  }

  if (has('таусыл', 'қалдық', 'қойма', 'остат', 'законч', 'склад')) {
    const rows = stockRows(ctx).filter((r) => r.daysLeft <= 10).sort((a, b) => a.daysLeft - b.daysLeft)
    if (!rows.length) return t('Барлық тауардың қоры 10 күннен астам уақытқа жетеді.', 'Запасов всех товаров хватит больше чем на 10 дней.')
    return (
      t('Жақын арада таусылатын тауарлар:', 'Скоро закончатся:') +
      '\n\n' +
      rows
        .map((r) => {
          const d = Math.max(1, Math.round(r.daysLeft))
          return `• «${name(r.product)}»: ${r.stock} ${pcs}, ${t(`~${d} күнге жетеді`, `хватит на ~${d} дн.`)}`
        })
        .join('\n')
    )
  }

  if (has('пайда', 'табыс', 'түсім', 'салық', 'прибыл', 'выручк', 'налог', 'недел', 'месяц', 'апта', 'ай')) {
    const w = totals(ctx, 'all', [0, 6])
    const m = totals(ctx, 'all', [0, 29])
    const byMp = totalsByMp(ctx, [0, 6])
    return (
      t(
        `Соңғы 7 күн: таза пайда ${money(w.profit)}, түсім ${money(w.revenue)} (маржа ${pct(margin(w))}).\nСоңғы 30 күн: таза пайда ${money(m.profit)}, түсім ${money(m.revenue)}.`,
        `Последние 7 дней: чистая прибыль ${money(w.profit)}, выручка ${money(w.revenue)} (маржа ${pct(margin(w))}).\nПоследние 30 дней: чистая прибыль ${money(m.profit)}, выручка ${money(m.revenue)}.`,
      ) +
      '\n\n' +
      t('Апта бойынша маркетплейстер:', 'Маркетплейсы за неделю:') +
      '\n' +
      MP_LIST.map(
        (mp) =>
          `• ${MP_INFO[mp].name}: ${money(byMp[mp].profit)} ${t('пайда', 'прибыль')}, ${t('қайтарым', 'возвраты')} ${pct(returnRate(byMp[mp]), 0)}`,
      ).join('\n') +
      '\n\n' +
      t(
        `Салыққа ${money(m.tax)} бөліп қойыңыз (30 күн, ${pct(ctx.taxRate, 0)}).`,
        `Отложите на налог ${money(m.tax)} (30 дней, ${pct(ctx.taxRate, 0)}).`,
      )
    )
  }

  return t(
    'Мен сіздің Kaspi, WB және Ozon деректеріңіз бойынша жауап беремін. Мысалы: таза пайда, шығынды тауарлар, сатып алу жоспары, қайтарымдар, таусылып бара жатқан тауарлар немесе ең табысты тауарлар туралы сұраңыз.',
    'Я отвечаю по вашим данным Kaspi, WB и Ozon. Спросите, например, про чистую прибыль, убыточные товары, план закупки, возвраты, заканчивающиеся товары или самые прибыльные позиции.',
  )
}

interface Msg {
  role: 'user' | 'bot'
  text: string
}

export default function Assistant() {
  const { ctx, t, lang } = useStore()
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const tips = useMemo(() => insights(ctx), [ctx])

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }, [msgs, typing])

  const ask = (q: string) => {
    if (!q.trim() || typing) return
    setMsgs((m) => [...m, { role: 'user', text: q }])
    setInput('')
    setTyping(true)
    setTimeout(() => {
      setMsgs((m) => [...m, { role: 'bot', text: answer(ctx, q) }])
      setTyping(false)
    }, 700)
  }

  const yesterday = totals(ctx, 'all', [1, 1])
  const report = [
    t('☀️ Қайырлы таң! Кешегі қорытынды:', '☀️ Доброе утро! Итоги вчерашнего дня:'),
    t(
      `Таза пайда: ${money(yesterday.profit)} (түсім ${money(yesterday.revenue)})`,
      `Чистая прибыль: ${money(yesterday.profit)} (выручка ${money(yesterday.revenue)})`,
    ),
    ...tips.filter((i) => i.tone !== 'green').slice(0, 3).map((i) => `⚠️ ${i.title}`),
  ]
  const all: Msg[] = [
    {
      role: 'bot',
      text: t(
        'Сәлеметсіз бе! Мен Payda AI көмекшісімін. Бизнесіңіз туралы кәдімгі тілмен сұрақ қойыңыз.',
        'Здравствуйте! Я помощник Payda AI. Задайте вопрос о вашем бизнесе обычными словами.',
      ),
    },
    ...msgs,
  ]

  return (
    <>
      <PageHeader
        title={t('AI-көмекші', 'AI-помощник')}
        subtitle={t(
          'Деректеріңіз туралы сұрақ қойыңыз: жауап сандармен және нақты ұсыныспен келеді',
          'Спрашивайте о своих данных: ответ придёт с цифрами и конкретной рекомендацией',
        )}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="flex h-[calc(100vh-15rem)] min-h-[480px] flex-col lg:col-span-3">
          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {all.map((m, i) => (
              <div key={i} className={cn('flex gap-2', m.role === 'user' && 'justify-end')}>
                {m.role === 'bot' && (
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Bot className="h-4 w-4" />
                  </div>
                )}
                <div
                  className={cn(
                    'max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2.5 text-sm',
                    m.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-800',
                  )}
                >
                  {m.text}
                </div>
              </div>
            ))}
            {typing && <div className="ml-10 text-sm text-slate-400">{t('жазып жатыр…', 'печатает…')}</div>}
            <div ref={end} />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map(([kk, ru]) => {
              const q = lang === 'ru' ? ru : kk
              return (
                <button key={kk} onClick={() => ask(q)} className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:border-emerald-300 hover:bg-emerald-50">
                  {q}
                </button>
              )
            })}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              ask(input)
            }}
            className="mt-3 flex gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('Мысалы: осы айда қанша салық төлеймін?', 'Например: сколько налога я заплачу в этом месяце?')}
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
            <button className="rounded-xl bg-emerald-600 px-4 text-white hover:bg-emerald-700" aria-label={t('Жіберу', 'Отправить')}>
              <Send className="h-4 w-4" />
            </button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardTitle>{t('Telegram-есеп (күн сайын 09:00)', 'Отчёт в Telegram (каждый день в 09:00)')}</CardTitle>
            <div className="rounded-2xl rounded-tl-sm bg-sky-50 p-3 text-sm leading-relaxed text-slate-800">
              {report.map((l, i) => (
                <div key={i} className={i === 0 ? 'font-semibold' : ''}>
                  {l}
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <CardTitle>
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-4 w-4 text-emerald-600" /> {t('Барлық ескертулер', 'Все предупреждения')} ({tips.length})
              </span>
            </CardTitle>
            <div className="max-h-[420px] space-y-2 overflow-y-auto">
              {tips.map((i, k) => (
                <InsightItem key={k} i={i} />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
