import { useEffect, useMemo, useRef, useState } from 'react'
import { Bot, Send, Sparkles } from 'lucide-react'
import { Card, CardTitle, PageHeader, cn } from '../components/ui'
import { MP_INFO, MP_LIST } from '../lib/data'
import { money, pct } from '../lib/format'
import { insights, margin, productRows, returnRate, stockRows, topReasons, totals, totalsByMp, type Ctx } from '../lib/metrics'
import { useStore } from '../lib/store'
import { InsightItem } from './Dashboard'

const SUGGESTIONS = [
  'Өткен айда қай тауардан шығын көрдім?',
  'Келесі аптаға қанша тауар сатып алуым керек?',
  'Осы аптадағы таза пайдам қанша?',
  'Қай тауарлар жиі қайтарылады?',
  'Ең табысты 5 тауар',
]

// Демо: жауаптар сатушының деректерінен ережелер бойынша құралады. Өнімде бұл жерге LLM қосылады.
function answer(ctx: Ctx, q: string): string {
  const s = q.toLowerCase()
  const has = (...w: string[]) => w.some((x) => s.includes(x))

  if (has('шығын', 'минус', 'зиян', 'залал')) {
    const rows = MP_LIST.flatMap((mp) => productRows(ctx, mp, [0, 29]).map((r) => ({ ...r, mp })))
      .filter((r) => r.t.units > 0 && r.margin < 0.05)
      .sort((a, b) => a.t.profit - b.t.profit)
      .slice(0, 5)
    if (!rows.length) return 'Соңғы 30 күнде минусқа жұмыс істеген тауар жоқ. Жарайсыз!'
    return (
      'Соңғы 30 күнде маржасы 5%-дан төмен немесе минустағы тауарлар:\n\n' +
      rows.map((r) => `• ${MP_INFO[r.mp].short}, «${r.product.name}»: пайда ${money(r.t.profit)}, маржа ${pct(r.margin)}`).join('\n') +
      '\n\nНегізгі себеп: логистика мен комиссия бағаға қарағанда жоғары. «Тауарлар» бөлімінде өзіндік құнды тексеріп, бағаны көтеруді қарастырыңыз.'
    )
  }

  if (has('сатып ал', 'тапсырыс бер', 'келесі апта', 'қанша тауар', 'закуп')) {
    const plan = stockRows(ctx)
      .map((r) => ({ r, need: Math.ceil(r.velocity * 14 - r.stock) }))
      .filter((x) => x.need > 0)
      .sort((a, b) => a.r.daysLeft - b.r.daysLeft)
    if (!plan.length) return 'Қазіргі қалдық барлық тауар бойынша кем дегенде 2 аптаға жетеді. Қазір сатып алудың қажеті жоқ.'
    const sum = plan.reduce((s, x) => s + x.need * x.r.product.cost, 0)
    return (
      'Келесі 2 аптаға жету үшін (соңғы 14 күндегі сатылым қарқынымен):\n\n' +
      plan.map((x) => `• «${x.r.product.name}»: +${x.need} дана (қазір ${x.r.stock}, ~${Math.max(1, Math.round(x.r.daysLeft))} күнге жетеді)`).join('\n') +
      `\n\nСатып алуға шамамен ${money(sum)} керек.`
    )
  }

  if (has('қайтар', 'возврат')) {
    const rows = productRows(ctx, 'all', [0, 29])
      .filter((r) => r.t.returnedUnits >= 3)
      .sort((a, b) => b.returnRate - a.returnRate)
      .slice(0, 5)
    const reason = topReasons(ctx, [0, 29])[0]
    return (
      'Соңғы 30 күндегі қайтарымы ең жоғары тауарлар:\n\n' +
      rows.map((r) => `• «${r.product.name}»: ${pct(r.returnRate, 0)} (${r.t.returnedUnits} дана, ${money(r.t.returns)} ақы)`).join('\n') +
      (reason ? `\n\nЕң жиі себеп: «${reason.reason}».` : '')
    )
  }

  if (has('табысты', 'топ', 'top', 'көп сат', 'үздік')) {
    const rows = productRows(ctx, 'all', [0, 29]).sort((a, b) => b.t.profit - a.t.profit).slice(0, 5)
    return 'Соңғы 30 күндегі ең табысты 5 тауар:\n\n' + rows.map((r, i) => `${i + 1}. «${r.product.name}»: ${money(r.t.profit)} (маржа ${pct(r.margin)})`).join('\n')
  }

  if (has('таусыл', 'қалдық', 'қойма', 'остат')) {
    const rows = stockRows(ctx).filter((r) => r.daysLeft <= 10).sort((a, b) => a.daysLeft - b.daysLeft)
    if (!rows.length) return 'Барлық тауардың қоры 10 күннен астам уақытқа жетеді.'
    return 'Жақын арада таусылатын тауарлар:\n\n' + rows.map((r) => `• «${r.product.name}»: ${r.stock} дана, ~${Math.max(1, Math.round(r.daysLeft))} күнге жетеді`).join('\n')
  }

  if (has('пайда', 'табыс', 'түсім', 'салық', 'прибыль', 'апта', 'ай')) {
    const w = totals(ctx, 'all', [0, 6])
    const m = totals(ctx, 'all', [0, 29])
    const byMp = totalsByMp(ctx, [0, 6])
    return (
      `Соңғы 7 күн: таза пайда ${money(w.profit)}, түсім ${money(w.revenue)} (маржа ${pct(margin(w))}).\n` +
      `Соңғы 30 күн: таза пайда ${money(m.profit)}, түсім ${money(m.revenue)}.\n\n` +
      'Апта бойынша маркетплейстер:\n' +
      MP_LIST.map((mp) => `• ${MP_INFO[mp].name}: ${money(byMp[mp].profit)} пайда, қайтарым ${pct(returnRate(byMp[mp]), 0)}`).join('\n') +
      `\n\nСалыққа ${money(m.tax)} бөліп қойыңыз (30 күн, ${pct(ctx.taxRate, 0)}).`
    )
  }

  return 'Мен сіздің Kaspi, WB және Ozon деректеріңіз бойынша жауап беремін. Мысалы: таза пайда, шығынды тауарлар, сатып алу жоспары, қайтарымдар, таусылып бара жатқан тауарлар немесе ең табысты тауарлар туралы сұраңыз.'
}

interface Msg {
  role: 'user' | 'bot'
  text: string
}

export default function Assistant() {
  const { ctx } = useStore()
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: 'bot', text: 'Сәлеметсіз бе! Мен Payda AI-көмекшісімін. Бизнесіңіз туралы кәдімгі тілмен сұрақ қойыңыз.' },
  ])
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
    `☀️ Қайырлы таң! Кешегі қорытынды:`,
    `Таза пайда: ${money(yesterday.profit)} (түсім ${money(yesterday.revenue)})`,
    ...tips.filter((t) => t.tone !== 'green').slice(0, 3).map((t) => `⚠️ ${t.title}`),
  ]

  return (
    <>
      <PageHeader title="AI-көмекші" subtitle="Деректеріңіз туралы сұрақ қойыңыз: жауап сандармен және нақты ұсыныспен келеді" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="flex h-[calc(100vh-15rem)] min-h-[480px] flex-col lg:col-span-3">
          <div className="flex-1 space-y-3 overflow-y-auto pr-1">
            {msgs.map((m, i) => (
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
            {typing && <div className="ml-10 text-sm text-slate-400">жазып жатыр…</div>}
            <div ref={end} />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => ask(s)} className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-600 hover:border-emerald-300 hover:bg-emerald-50">
                {s}
              </button>
            ))}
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
              placeholder="Мысалы: осы айда қанша салық төлеймін?"
              className="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100"
            />
            <button className="rounded-xl bg-emerald-600 px-4 text-white hover:bg-emerald-700" aria-label="Жіберу">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-2">
          <Card>
            <CardTitle>Telegram-есеп (күн сайын 09:00)</CardTitle>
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
                <Sparkles className="h-4 w-4 text-emerald-600" /> Барлық ескертулер ({tips.length})
              </span>
            </CardTitle>
            <div className="max-h-[420px] space-y-2 overflow-y-auto">
              {tips.map((t, i) => (
                <InsightItem key={i} i={t} />
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  )
}
