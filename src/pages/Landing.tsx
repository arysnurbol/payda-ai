import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, ResponsiveContainer } from 'recharts'
import {
  ArrowRight,
  Bot,
  Boxes,
  Check,
  ChevronDown,
  FileSpreadsheet,
  KeyRound,
  LayoutDashboard,
  Layers,
  MessageCircle,
  Minus,
  Package,
  Send,
  Sparkles,
  TrendingDown,
  Truck,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { Logo } from '../components/AppLayout'
import { LangSwitch, MpDot, Segmented, cn } from '../components/ui'
import { tgLink } from '../lib/contact'
import { CATEGORIES, CATEGORY_NAME, DEFAULT_COMMISSIONS, MP_INFO, MP_LIST, type Category, type MP } from '../lib/data'
import { money, moneyShort, pct } from '../lib/format'
import { pname, type T } from '../lib/i18n'
import { dailySeries, insights, margin, stockRows, totals, totalsByMp } from '../lib/metrics'
import { useStore } from '../lib/store'

type Pair = [kk: string, ru: string]

const PAINS: { icon: LucideIcon; title: Pair; text: Pair }[] = [
  {
    icon: Wallet,
    title: ['«Айналым бар, ақша жоқ»', '«Оборот есть, денег нет»'],
    text: [
      'Комиссия, логистика, қайтарым, жарнама, салық… Әр тауардан нақты қанша таза пайда қалатынын Excel-де қолмен есептеу мүмкін емес.',
      'Комиссия, логистика, возвраты, реклама, налог… Посчитать вручную в Excel, сколько чистой прибыли остаётся с каждого товара, невозможно.',
    ],
  },
  {
    icon: Layers,
    title: ['Үш кабинет, үш Excel', 'Три кабинета, три Excel'],
    text: [
      'Kaspi, Wildberries, Ozon: әрқайсысына бөлек кіріп, қалдықты қолмен салыстырасыз. Тауар бітіп қалса, отмена мен айыппұл.',
      'Kaspi, Wildberries, Ozon: заходите в каждый отдельно и сверяете остатки вручную. Товар закончился, значит отмена и штраф.',
    ],
  },
  {
    icon: TrendingDown,
    title: ['Минусқа сатып жүргеніңізді білмейсіз', 'Вы не знаете, что продаёте в минус'],
    text: [
      'WB логистикасы қымбаттады, бәсекелес бағаны түсірді: тауар үнсіз минусқа кетеді, ал сіз оны ай соңында ғана байқайсыз.',
      'Логистика WB подорожала, конкурент снизил цену: товар тихо уходит в минус, а вы замечаете это только в конце месяца.',
    ],
  },
]

const STEPS: { icon: LucideIcon; title: Pair; text: Pair }[] = [
  {
    icon: KeyRound,
    title: ['API кілтін қосыңыз', 'Подключите API-ключ'],
    text: ['Kaspi, WB, Ozon кабинетінен токенді көшіріп қойыңыз. Ақысыз, 2 минут.', 'Скопируйте токен из кабинета Kaspi, WB, Ozon. Бесплатно, 2 минуты.'],
  },
  {
    icon: FileSpreadsheet,
    title: ['Өзіндік құнды жүктеңіз', 'Загрузите себестоимость'],
    text: ['Тауарлардың сатып алу бағасын бір рет Excel/CSV арқылы жүктейсіз.', 'Закупочные цены товаров загружаются один раз через Excel/CSV.'],
  },
  {
    icon: Sparkles,
    title: ['Пайданы көріңіз', 'Смотрите прибыль'],
    text: ['Дашборд дайын. AI әр таң сайын не істеу керегін айтады.', 'Дашборд готов. Каждое утро AI подсказывает, что делать.'],
  },
]

const COMPARE: [Pair, boolean][] = [
  [['Түсім мен тапсырыстар', 'Выручка и заказы'], true],
  [['Нақты таза пайда (өзіндік құн, логистика, қайтарым)', 'Реальная чистая прибыль (себестоимость, логистика, возвраты)'], false],
  [['Үш маркетплейс бір экранда', 'Три маркетплейса на одном экране'], false],
  [['Салық қоры автоматты есептеледі', 'Резерв на налог считается автоматически'], false],
  [['Тауардың таусылу болжамы', 'Прогноз, когда закончится товар'], false],
  [['«Бағаны көтер», «тапсырыс бер» деген AI-ескертулер', 'AI-подсказки «подними цену», «дозакажи»'], false],
  [['Толық қазақ және орыс тілінде', 'Полностью на казахском и русском'], false],
]

const FAQ: [Pair, Pair][] = [
  [
    ['Таза пайда қалай есептеледі?', 'Как считается чистая прибыль?'],
    [
      'Түсімнен маркетплейс комиссиясы, логистика (қайтарымдағы екі жақты жеткізуді қоса), қайтару ақысы, жарнама, өзіндік құн және салық шегеріледі. Әр тауар мен әр алаң бойынша бөлек.',
      'Из выручки вычитаются комиссия маркетплейса, логистика (включая доставку туда-обратно при возврате), плата за возврат, реклама, себестоимость и налог. Отдельно по каждому товару и площадке.',
    ],
  ],
  [
    ['Тіркелу немесе карта керек пе?', 'Нужна регистрация или карта?'],
    [
      'Жоқ. Демо тіркеусіз бірден ашылады: нақты сатушының деректеріне ұқсас 60 күндік мысалмен барлық мүмкіндікті көресіз.',
      'Нет. Демо открывается сразу без регистрации: на примере 60 дней продаж вы увидите все возможности.',
    ],
  ],
  [
    ['API токенін беру қауіпсіз бе?', 'Безопасно ли давать API-токен?'],
    [
      'Payda сатылым, қалдық және комиссия деректерін ғана оқиды. Токенді маркетплейс кабинетінен кез келген уақытта өшіре аласыз, сонда қолжетімділік бірден тоқтайды.',
      'Payda только читает продажи, остатки и комиссии. Токен можно отозвать в кабинете маркетплейса в любой момент, и доступ сразу прекратится.',
    ],
  ],
  [
    ['Қандай салық режимін қолдайды?', 'Какие налоговые режимы поддерживаются?'],
    [
      'Түсімнен 2%, 3%, 4% (оңайлатылған) және 6% мөлшерлемелері. Салық қоры әр күн сайын автоматты есептеледі.',
      'Ставки 2%, 3%, 4% (упрощёнка) и 6% от выручки. Резерв на налог считается автоматически каждый день.',
    ],
  ],
  [
    ['Өзіндік құнды қалай енгіземін?', 'Как внести себестоимость?'],
    [
      'Excel/CSV үлгісін жүктеп алып, сатып алу бағаларын бір рет толтырасыз. Кейін кез келген тауардың құнын кестеде тікелей өзгертуге болады: пайда бірден қайта есептеледі.',
      'Скачайте шаблон Excel/CSV и один раз заполните закупочные цены. Потом себестоимость любого товара можно изменить прямо в таблице: прибыль пересчитается сразу.',
    ],
  ],
]

const plans = (t: T) => [
  {
    name: t('Старт', 'Старт'),
    price: '0 ₸',
    note: t('тұрақты тегін', 'бесплатно навсегда'),
    desc: t('Бастаушы сатушыға', 'Для начинающих продавцов'),
    features: [t('1 маркетплейс', '1 маркетплейс'), t('50 тауарға дейін', 'до 50 товаров'), t('Таза пайда дашборды', 'Дашборд чистой прибыли')],
    cta: t('Демодан бастау', 'Начать с демо'),
    to: '/app',
  },
  {
    name: 'Pro',
    price: '14 990 ₸',
    note: t('айына', 'в месяц'),
    desc: t('Бірнеше алаңда сататындарға', 'Для продающих на нескольких площадках'),
    popular: true,
    features: [
      'Kaspi + WB + Ozon',
      t('1 000 тауарға дейін', 'до 1 000 товаров'),
      t('AI-ескертулер мен көмекші', 'AI-подсказки и помощник'),
      t('Таңғы Telegram-есеп', 'Утренний отчёт в Telegram'),
      t('Ортақ қойма', 'Общий склад'),
    ],
    cta: t('Pro-ға қосылу', 'Подключить Pro'),
    href: tgLink(t('Сәлеметсіз бе! Payda AI Pro тарифіне қосылғым келеді.', 'Здравствуйте! Хочу подключить тариф Payda AI Pro.')),
  },
  {
    name: t('Бизнес', 'Бизнес'),
    price: '29 990 ₸',
    note: t('айына', 'в месяц'),
    desc: t('Командасы бар брендтерге', 'Для брендов с командой'),
    features: [t('Шексіз тауар', 'Без лимита товаров'), t('Бірнеше қойма', 'Несколько складов'), t('5 қызметкер', '5 сотрудников'), t('Басым қолдау', 'Приоритетная поддержка')],
    cta: t('Менеджерге жазу', 'Написать менеджеру'),
    href: tgLink(t('Сәлеметсіз бе! Payda AI Бизнес тарифі туралы білгім келеді.', 'Здравствуйте! Хочу узнать про тариф Payda AI Бизнес.')),
  },
]

/* ---------- Hero: демо-деректерден салынған дашборд макеті ---------- */

function DashboardMock() {
  const { ctx, t } = useStore()
  const data = useMemo(() => {
    const cur = totals(ctx, 'all', [0, 6])
    const prev = totals(ctx, 'all', [7, 13])
    return { cur, prev, byMp: totalsByMp(ctx, [0, 6]), series: dailySeries(ctx, 'all', 14), tips: insights(ctx).slice(0, 2) }
  }, [ctx])
  const { cur, prev, byMp, series, tips } = data
  const growth = prev.profit ? (cur.profit - prev.profit) / Math.abs(prev.profit) : 0
  const navIcons = [LayoutDashboard, Package, Boxes, Truck, Bot]

  return (
    <div className="overflow-hidden rounded-2xl bg-white text-left text-slate-900 shadow-2xl shadow-black/40 ring-1 ring-white/10">
      {/* Browser bar */}
      <div className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
        <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
        <span className="mx-auto rounded-md bg-white px-10 py-0.5 text-[11px] text-slate-400 ring-1 ring-slate-200">payda.ai/app</span>
      </div>
      <div className="flex">
        <div className="hidden w-14 shrink-0 flex-col items-center gap-3 border-r border-slate-100 py-4 sm:flex">
          <img src="/favicon.svg" alt="" className="mb-2 h-7 w-7" />
          {navIcons.map((Icon, i) => (
            <span key={i} className={cn('flex h-9 w-9 items-center justify-center rounded-lg', i === 0 ? 'bg-emerald-50 text-emerald-600' : 'text-slate-400')}>
              <Icon className="h-4.5 w-4.5" />
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <div className="text-sm font-bold sm:text-base">{t('Бизнес пульсі', 'Пульс бизнеса')}</div>
              <div className="text-[11px] text-slate-400">{t('Соңғы 7 күн · барлық алаң', 'Последние 7 дней · все площадки')}</div>
            </div>
            <div className="hidden gap-1 rounded-lg bg-slate-100 p-0.5 text-[11px] font-medium sm:flex">
              {[t('Бүгін', 'Сегодня'), t('7 күн', '7 дней'), t('Ай', 'Месяц')].map((l, i) => (
                <span key={l} className={cn('rounded-md px-2 py-0.5', i === 1 ? 'bg-white shadow-sm' : 'text-slate-500')}>{l}</span>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <div className="col-span-2 rounded-xl bg-emerald-600 p-3 text-white lg:col-span-1">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-100">{t('Таза пайда', 'Чистая прибыль')}</div>
              <div className="mt-1 text-xl font-bold tabular-nums">{money(cur.profit)}</div>
              <div className="text-[11px] text-emerald-100">↗ {pct(growth)} {t('өткен аптамен', 'к прошлой неделе')}</div>
            </div>
            {[
              [t('Түсім', 'Выручка'), money(cur.revenue)],
              [t('Маржа', 'Маржа'), pct(margin(cur))],
              [t('Салық қоры', 'Налог'), money(cur.tax)],
            ].map(([l, v], i) => (
              <div key={l} className={cn('rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100', i === 2 && 'hidden lg:block')}>
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{l}</div>
                <div className="mt-1 text-base font-bold tabular-nums sm:text-lg">{v}</div>
              </div>
            ))}
          </div>

          <div className="mt-3 grid gap-3 lg:grid-cols-5">
            <div className="rounded-xl p-3 ring-1 ring-slate-100 lg:col-span-3">
              <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-semibold text-slate-700">{t('Күн сайынғы динамика', 'Динамика по дням')}</span>
                <span className="flex gap-2">
                  <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-slate-300" />{t('Түсім', 'Выручка')}</span>
                  <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{t('Пайда', 'Прибыль')}</span>
                </span>
              </div>
              <div className="h-28 sm:h-36">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={series} margin={{ left: 0, right: 0, top: 6, bottom: 0 }}>
                    <defs>
                      <linearGradient id="mock-gp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area isAnimationActive={false} dataKey="revenue" stroke="#cbd5e1" fill="#f8fafc" strokeWidth={1.5} />
                    <Area isAnimationActive={false} dataKey="profit" stroke="#10b981" fill="url(#mock-gp)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="hidden space-y-2 rounded-xl p-3 ring-1 ring-slate-100 sm:block lg:col-span-2">
              <div className="text-[11px] font-semibold text-slate-700">{t('Алаңдар бойынша пайда', 'Прибыль по площадкам')}</div>
              {MP_LIST.map((m) => (
                <div key={m} className="flex items-center gap-2 text-xs">
                  <MpDot mp={m} />
                  <span className="flex-1 text-slate-600">{MP_INFO[m].short}</span>
                  <span className={cn('font-semibold tabular-nums', byMp[m].profit < 0 && 'text-rose-600')}>{moneyShort(byMp[m].profit, t)} ₸</span>
                </div>
              ))}
              <div className="mt-2 space-y-1.5 border-t border-slate-100 pt-2">
                {tips.map((i) => (
                  <div key={i.title} className={cn('truncate rounded-md px-2 py-1 text-[11px] font-medium', i.tone === 'red' ? 'bg-rose-50 text-rose-700' : 'bg-amber-50 text-amber-800')}>
                    {i.title}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TelegramCard({ className }: { className?: string }) {
  const { ctx, t } = useStore()
  const y = useMemo(() => totals(ctx, 'all', [1, 1]), [ctx])
  const low = useMemo(() => stockRows(ctx).sort((a, b) => a.daysLeft - b.daysLeft)[0], [ctx])
  return (
    <div className={cn('w-72 rounded-2xl bg-white p-3.5 text-left text-slate-800 shadow-2xl shadow-black/30 ring-1 ring-slate-200', className)}>
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500 text-white">
          <Send className="h-4 w-4" />
        </span>
        <div className="leading-tight">
          <div className="text-sm font-semibold">Payda AI</div>
          <div className="text-[11px] text-slate-400">Telegram · 09:00</div>
        </div>
      </div>
      <div className="mt-2.5 space-y-1 rounded-xl rounded-tl-sm bg-sky-50 p-3 text-[13px] leading-snug">
        <div className="font-semibold">☀️ {t('Қайырлы таң! Кеше:', 'Доброе утро! Вчера:')}</div>
        <div>
          💰 {t('Таза пайда', 'Чистая прибыль')} <b>{money(y.profit)}</b>
        </div>
        {low && (
          <div>
            📦 «{pname(low.product, ctx.lang)}» {t(`${Math.max(1, Math.round(low.daysLeft))} күнде бітеді`, `закончится через ${Math.max(1, Math.round(low.daysLeft))} дн.`)}
          </div>
        )}
      </div>
    </div>
  )
}

function AlertCard({ className }: { className?: string }) {
  const { t } = useStore()
  return (
    <div className={cn('w-72 rounded-2xl bg-white p-3.5 text-left shadow-2xl shadow-black/30 ring-1 ring-slate-200', className)}>
      <div className="flex items-center gap-2 text-xs font-semibold text-rose-600">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-100">
          <TrendingDown className="h-3.5 w-3.5" />
        </span>
        {t('AI-ескерту', 'AI-подсказка')}
      </div>
      <div className="mt-2 text-[13px] leading-snug text-slate-800">
        <b>{t('WB: «Йога кілемшесі»', 'WB: «Коврик для йоги»')}</b> {t('минусқа кетті.', 'ушёл в минус.')}
      </div>
      <div className="mt-2 flex items-center gap-2 text-[13px]">
        <span className="text-slate-400 line-through">6 990 ₸</span>
        <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
        <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 font-bold text-emerald-700">9 990 ₸</span>
      </div>
    </div>
  )
}

/* ---------- Калькулятор: сатушы өз санын енгізіп, нақты пайданы көреді ---------- */

function NumberField({ label, value, onChange, suffix, step = 100, max }: { label: string; value: number; onChange: (v: number) => void; suffix: string; step?: number; max?: number }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-slate-600">{label}</span>
      <span className="mt-1.5 flex items-center rounded-xl bg-white ring-1 ring-slate-200 transition focus-within:ring-2 focus-within:ring-emerald-500">
        <input
          type="number"
          inputMode="numeric"
          min={0}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Math.min(max ?? Infinity, Math.max(0, Number(e.target.value))))}
          className="w-full min-w-0 bg-transparent px-4 py-3 text-lg font-semibold tabular-nums outline-none"
        />
        <span className="pr-4 text-slate-400">{suffix}</span>
      </span>
    </label>
  )
}

const TAX = 0.04
const TARGET_MARGIN = 0.1

function ProfitCalculator() {
  const { t } = useStore()
  const [mp, setMp] = useState<MP>('wb')
  const [category, setCategory] = useState<Category>('home')
  const [price, setPrice] = useState(6990)
  const [cost, setCost] = useState(3900)
  const [logistics, setLogistics] = useState(1600)
  const [adsPct, setAdsPct] = useState(6)

  const rate = DEFAULT_COMMISSIONS[mp][category]
  const commission = price * rate
  const ads = (price * adsPct) / 100
  const tax = price * TAX
  const profit = price - commission - logistics - ads - tax - cost
  const m = price > 0 ? profit / price : 0
  const rec = Math.ceil((cost + logistics) / (1 - rate - adsPct / 100 - TAX - TARGET_MARGIN) / 100) * 100 - 10

  const rows = [
    { label: t(`Комиссия ${MP_INFO[mp].short} (${pct(rate, 0)})`, `Комиссия ${MP_INFO[mp].short} (${pct(rate, 0)})`), v: commission, c: 'bg-violet-400' },
    { label: t('Логистика', 'Логистика'), v: logistics, c: 'bg-sky-400' },
    { label: t(`Жарнама (${adsPct}%)`, `Реклама (${adsPct}%)`), v: ads, c: 'bg-amber-400' },
    { label: t('Салық (4%)', 'Налог (4%)'), v: tax, c: 'bg-indigo-400' },
    { label: t('Өзіндік құн', 'Себестоимость'), v: cost, c: 'bg-slate-400' },
  ]
  const status =
    profit < 0
      ? { text: t('Әр сатылымнан шығынға батасыз', 'Каждая продажа в убыток'), cls: 'bg-rose-500/15 text-rose-300 ring-rose-400/30' }
      : m < TARGET_MARGIN
        ? { text: t('Маржа тым төмен', 'Слишком низкая маржа'), cls: 'bg-amber-500/15 text-amber-200 ring-amber-400/30' }
        : { text: t('Тауар пайдалы', 'Товар прибыльный'), cls: 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/30' }

  return (
    <div className="grid overflow-hidden rounded-3xl bg-white shadow-xl shadow-slate-900/5 ring-1 ring-slate-200 lg:grid-cols-2">
      <div className="space-y-5 p-6 sm:p-8">
        <div>
          <span className="text-sm font-medium text-slate-600">{t('Маркетплейс', 'Маркетплейс')}</span>
          <div className="mt-1.5">
            <Segmented
              value={mp}
              onChange={setMp}
              options={MP_LIST.map((x) => ({ value: x, label: <span className="flex items-center gap-1.5"><MpDot mp={x} />{MP_INFO[x].short}</span> }))}
            />
          </div>
        </div>
        <label className="block">
          <span className="text-sm font-medium text-slate-600">{t('Санат', 'Категория')}</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="mt-1.5 w-full rounded-xl bg-white px-4 py-3 font-semibold ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {CATEGORIES.map((c) => <option key={c} value={c}>{t(...CATEGORY_NAME[c])}</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-4">
          <NumberField label={t('Сату бағасы', 'Цена продажи')} value={price} onChange={setPrice} suffix="₸" />
          <NumberField label={t('Өзіндік құн', 'Себестоимость')} value={cost} onChange={setCost} suffix="₸" />
          <NumberField label={t('Логистика / дана', 'Логистика / шт.')} value={logistics} onChange={setLogistics} suffix="₸" />
          <NumberField label={t('Жарнама', 'Реклама')} value={adsPct} onChange={setAdsPct} suffix="%" step={1} max={40} />
        </div>
        <p className="text-xs text-slate-400">
          {t(
            'Комиссия санаттың орташа мөлшерлемесімен алынған. Payda әр тауардың нақты комиссиясы мен логистикасын маркетплейстен өзі алады.',
            'Комиссия взята по средней ставке категории. Payda сам получает фактическую комиссию и логистику каждого товара из маркетплейса.',
          )}
        </p>
      </div>

      <div className="bg-grid relative bg-ink p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 text-sm text-slate-400">
          <span>{t('Кабинет көрсетеді', 'Кабинет показывает')}</span>
          <span className="text-lg font-semibold tabular-nums text-white">{money(price)}</span>
        </div>
        <div className="mt-4 space-y-2.5">
          {rows.map((r) => (
            <div key={r.label}>
              <div className="flex justify-between text-sm">
                <span className="text-slate-300">− {r.label}</span>
                <span className="tabular-nums text-slate-200">{money(r.v)}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-white/10">
                <div className={cn('h-1.5 rounded-full', r.c)} style={{ width: `${price ? Math.min(100, (r.v / price) * 100) : 0}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="text-sm text-slate-400">{t('Сізге нақты қалатыны', 'Вам реально остаётся')}</div>
          <div className="mt-1 flex flex-wrap items-end gap-x-3 gap-y-1">
            <span className={cn('text-4xl font-extrabold tracking-tight tabular-nums sm:text-5xl', profit < 0 ? 'text-rose-400' : 'text-lime')}>{money(profit)}</span>
            <span className="pb-1.5 text-slate-400">{t('маржа', 'маржа')} {pct(m)}</span>
          </div>
          <div className={cn('mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset', status.cls)}>{status.text}</div>
          {m < TARGET_MARGIN && rec > 0 && (
            <p className="mt-4 flex gap-2 rounded-xl bg-white/5 p-3 text-sm text-slate-200 ring-1 ring-white/10">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-lime" />
              <span>
                {t('AI ұсынысы: 10% маржа үшін бағаны', 'Совет AI: для маржи 10% поднимите цену до')} <b className="text-white">{money(rec)}</b>
                {t('-ге көтеріңіз.', '.')}
              </span>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

/* ---------- Мүмкіндіктер (bento) ---------- */

function Bento({ className, icon: Icon, title, text, children }: { className?: string; icon: LucideIcon; title: string; text: string; children: ReactNode }) {
  return (
    <div className={cn('flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200', className)}>
      <div className="p-6 sm:p-7">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
          <Icon className="h-5 w-5" />
        </div>
        <h3 className="mt-4 text-lg font-semibold">{title}</h3>
        <p className="mt-1.5 text-slate-600">{text}</p>
      </div>
      <div className="mt-auto px-6 pb-6 sm:px-7 sm:pb-7">{children}</div>
    </div>
  )
}

function Features() {
  const { t } = useStore()
  const bars = [
    [t('Өзіндік құн', 'Себестоимость'), 46, 'bg-slate-400'],
    [t('Комиссия', 'Комиссия'), 16, 'bg-violet-400'],
    [t('Логистика', 'Логистика'), 9, 'bg-sky-400'],
    [t('Жарнама', 'Реклама'), 5, 'bg-amber-400'],
    [t('Таза пайда', 'Чистая прибыль'), 20, 'bg-emerald-500'],
  ] as const
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Bento
        className="lg:col-span-2"
        icon={Wallet}
        title={t('Нақты таза пайда', 'Реальная чистая прибыль')}
        text={t(
          'Өзіндік құн, комиссия, логистика, қайтарым, жарнама мен салықты шегеріп, әр тауардың шынайы маржасын көрсетеді.',
          'Вычитает себестоимость, комиссию, логистику, возвраты, рекламу и налог и показывает реальную маржу каждого товара.',
        )}
      >
        <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
          <div className="flex h-4 overflow-hidden rounded-full">
            {bars.map(([l, w, c]) => (
              <div key={l} className={c} style={{ width: `${w}%` }} />
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
            {bars.map(([l, w, c]) => (
              <span key={l} className="flex items-center gap-1.5">
                <span className={cn('h-2 w-2 rounded-full', c)} />
                {l} <b className="tabular-nums text-slate-900">{w}%</b>
              </span>
            ))}
          </div>
        </div>
      </Bento>

      <Bento
        icon={Bot}
        title={t('AI-кеңесші', 'AI-советник')}
        text={t('Графиктің орнына нақты іс-әрекет: не істеу керегін өзі айтады.', 'Вместо графиков конкретное действие: сам говорит, что делать.')}
      >
        <div className="space-y-2 text-sm">
          <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-emerald-600 px-3 py-2 text-white">
            {t('Қай тауар минуста?', 'Какой товар в минусе?')}
          </div>
          <div className="w-fit max-w-[90%] rounded-2xl rounded-bl-sm bg-slate-100 px-3 py-2 text-slate-800">
            {t('WB-дегі «Йога кілемшесі»: −11.6%. Бағаны 9 990 ₸-ге көтеріңіз.', '«Коврик для йоги» на WB: −11.6%. Поднимите цену до 9 990 ₸.')}
          </div>
        </div>
      </Bento>

      <Bento
        icon={Boxes}
        title={t('Ортақ қойма', 'Общий склад')}
        text={t('Үш алаңның қалдығы бір жерде. Тауар қай күні бітетінін алдын ала білесіз.', 'Остатки трёх площадок в одном месте. Вы заранее знаете, когда закончится товар.')}
      >
        <div className="space-y-2 text-sm">
          {[
            [t('Сымсыз құлаққап', 'Наушники'), t('бүгін бітеді', 'сегодня'), 'bg-rose-50 text-rose-700'],
            [t('Аэрогриль 5 л', 'Аэрогриль 5 л'), t('5 күн', '5 дн.'), 'bg-amber-50 text-amber-700'],
            [t('Термос 1 л', 'Термос 1 л'), t('9 күн', '9 дн.'), 'bg-emerald-50 text-emerald-700'],
          ].map(([n, d, c]) => (
            <div key={n} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 ring-1 ring-slate-100">
              <span>{n}</span>
              <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', c)}>{d}</span>
            </div>
          ))}
        </div>
      </Bento>

      <Bento
        className="lg:col-span-2"
        icon={MessageCircle}
        title={t('Таңғы Telegram-есеп', 'Утренний отчёт в Telegram')}
        text={t(
          'Күн сайын 09:00-де кешегі таза пайда және назар аударатын 3 мәселе. Қосымшаны ашпай-ақ.',
          'Каждый день в 09:00: вчерашняя чистая прибыль и 3 проблемы, требующие внимания. Даже не открывая приложение.',
        )}
      >
        <div className="flex justify-center rounded-2xl bg-linear-to-br from-sky-50 to-emerald-50 p-5 ring-1 ring-slate-100">
          <TelegramCard className="shadow-lg shadow-slate-900/10" />
        </div>
      </Bento>
    </div>
  )
}

function FaqItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="group rounded-2xl bg-white px-5 ring-1 ring-slate-200 open:shadow-sm">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold [&::-webkit-details-marker]:hidden">
        {q}
        <ChevronDown className="h-5 w-5 shrink-0 text-slate-400 transition group-open:rotate-180" />
      </summary>
      <p className="-mt-1 pb-5 leading-relaxed text-slate-600">{a}</p>
    </details>
  )
}

export default function Landing() {
  const { t } = useStore()
  const demo = t('Демоны ашу', 'Открыть демо')
  const contact = tgLink(t('Сәлеметсіз бе! Payda AI-ды өз дүкеніме қосқым келеді.', 'Здравствуйте! Хочу подключить Payda AI к своему магазину.'))

  return (
    <div className="bg-white">
      {/* Nav + Hero */}
      <div className="relative overflow-hidden bg-ink text-white">
        <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
        <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[900px] -translate-x-1/2 rounded-full bg-emerald-500/25 blur-[120px]" />

        <header className="sticky top-0 z-30 border-b border-white/5 bg-ink/70 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Logo className="text-lg text-white" />
            <nav className="hidden gap-8 text-sm text-slate-300 md:flex">
              <a href="#calc" className="hover:text-white">{t('Калькулятор', 'Калькулятор')}</a>
              <a href="#features" className="hover:text-white">{t('Мүмкіндіктер', 'Возможности')}</a>
              <a href="#pricing" className="hover:text-white">{t('Баға', 'Цены')}</a>
              <a href="#faq" className="hover:text-white">{t('Сұрақтар', 'Вопросы')}</a>
            </nav>
            <div className="flex items-center gap-2">
              <LangSwitch dark />
              <Link to="/app" className="btn btn-sm bg-white text-ink hover:bg-slate-100">
                {demo}
              </Link>
            </div>
          </div>
        </header>

        <section className="relative mx-auto max-w-6xl px-4 pb-8 pt-14 text-center sm:px-6 sm:pt-20">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-300 ring-1 ring-white/10 sm:text-sm">
            <span className="flex gap-1">{MP_LIST.map((m) => <MpDot key={m} mp={m} />)}</span>
            {t('Kaspi · Wildberries · Ozon сатушыларына', 'Для продавцов Kaspi · Wildberries · Ozon')}
          </div>
          <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-balance sm:text-6xl lg:text-7xl">
            {t('Айналымды емес,', 'Смотрите не на оборот,')}{' '}
            <span className="bg-linear-to-r from-emerald-300 to-lime bg-clip-text text-transparent">{t('таза пайданы көріңіз', 'а на чистую прибыль')}</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300 text-pretty sm:text-xl">
            {t(
              'Payda AI үш маркетплейстің сатылымын бір экранға жинап, комиссия, логистика, қайтарым мен салықты шегереді. AI күн сайын қай тауар минусқа кеткенін және қайсысы таусылатынын айтады.',
              'Payda AI собирает продажи трёх маркетплейсов на одном экране и вычитает комиссию, логистику, возвраты и налог. AI каждый день говорит, какой товар ушёл в минус и какой заканчивается.',
            )}
          </p>
          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/app" className="btn btn-primary">
              {t('Демоны тіркеусіз ашу', 'Открыть демо без регистрации')} <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#calc" className="btn btn-ghost-dark">
              {t('Пайданы есептеу', 'Посчитать прибыль')}
            </a>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
            {[t('Тегін тариф бар', 'Есть бесплатный тариф'), t('Қазақша және орысша', 'На казахском и русском'), t('5 минутта қосылу', 'Подключение за 5 минут')].map((s) => (
              <span key={s} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-400" /> {s}
              </span>
            ))}
          </div>

          <div className="relative mx-auto mt-14 max-w-5xl sm:mt-16">
            <div className="pointer-events-none absolute inset-x-10 -bottom-10 top-10 rounded-[3rem] bg-emerald-500/20 blur-3xl" />
            <div className="relative">
              <DashboardMock />
            </div>
            <AlertCard className="animate-float absolute -left-24 bottom-10 hidden xl:block" />
            <TelegramCard className="animate-float absolute -right-24 -top-8 hidden [animation-delay:-3s] xl:block" />
          </div>
        </section>

        <div className="relative border-t border-white/5">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-center gap-x-10 gap-y-3 px-4 py-7 text-sm text-slate-400 sm:flex-row sm:px-6">
            <span>{t('Деректерді бір жерге жинайды:', 'Собирает данные в одном месте:')}</span>
            <div className="flex items-center gap-8">
              {MP_LIST.map((m) => (
                <span key={m} className="flex items-center gap-2 text-lg font-bold text-white">
                  <span className="h-3 w-3 rounded-full" style={{ background: MP_INFO[m].color }} />
                  {MP_INFO[m].name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Calculator */}
      <section id="calc" className="scroll-mt-16 bg-slate-50 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="eyebrow">{t('30 секундтық тексеру', 'Проверка за 30 секунд')}</div>
            <h2 className="h2 mt-3">{t('Әр сатылымнан сізге қанша қалады?', 'Сколько вам остаётся с каждой продажи?')}</h2>
            <p className="mt-4 text-lg text-slate-600">
              {t('Бір тауарыңыздың сандарын енгізіңіз. Payda дәл осыны барлық тауар бойынша күн сайын автоматты есептейді.', 'Введите цифры одного товара. Payda считает то же самое по всем товарам автоматически каждый день.')}
            </p>
          </div>
          <div className="mt-12">
            <ProfitCalculator />
          </div>
          <div className="mt-8 text-center">
            <Link to="/app/products" className="btn btn-dark">
              {t('Барлық тауарды демода көру', 'Посмотреть все товары в демо')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Pains */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <div className="eyebrow text-rose-500">{t('Таныс па?', 'Знакомо?')}</div>
          <h2 className="h2 mt-3">{t('Сатушылар Telegram-чаттарда ең жиі айтатын үш мәселе', 'Три проблемы, о которых продавцы чаще всего пишут в чатах')}</h2>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {PAINS.map((p, i) => (
            <div key={p.title[0]} className="relative rounded-3xl bg-slate-50 p-7 ring-1 ring-slate-200/70">
              <span className="absolute right-6 top-5 text-5xl font-extrabold text-slate-200">0{i + 1}</span>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-600">
                <p.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-5 text-lg font-semibold">{t(...p.title)}</h3>
              <p className="mt-2 leading-relaxed text-slate-600">{t(...p.text)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-16 bg-slate-50 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="eyebrow">{t('Мүмкіндіктер', 'Возможности')}</div>
            <h2 className="h2 mt-3">{t('Сатушыға керегінің бәрі, артығы жоқ', 'Всё, что нужно продавцу, и ничего лишнего')}</h2>
          </div>
          <div className="mt-12">
            <Features />
          </div>
          <p className="mt-6 text-center text-sm text-slate-500">
            {t('Жақында: ақылды репрайсер (өзіндік құннан төмен түспейді) және пікірлерге AI-жауап.', 'Скоро: умный репрайсер (не опускается ниже себестоимости) и AI-ответы на отзывы.')}
          </p>
        </div>
      </section>

      {/* How + Compare */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-2xl text-center">
          <div className="eyebrow">{t('Қалай жұмыс істейді', 'Как это работает')}</div>
          <h2 className="h2 mt-3">{t('3 қадам, 5 минут', '3 шага, 5 минут')}</h2>
        </div>
        <ol className="relative mt-12 grid gap-8 md:grid-cols-3 md:gap-6">
          <div className="absolute left-[16%] right-[16%] top-6 hidden h-px bg-linear-to-r from-emerald-200 via-emerald-400 to-emerald-200 md:block" />
          {STEPS.map((s, i) => (
            <li key={s.title[0]} className="relative text-center">
              <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-lg shadow-emerald-500/30">
                <s.icon className="h-5 w-5" />
              </span>
              <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-slate-400">{t(`${i + 1}-қадам`, `Шаг ${i + 1}`)}</div>
              <h3 className="mt-1 text-lg font-semibold">{t(...s.title)}</h3>
              <p className="mx-auto mt-2 max-w-xs text-slate-600">{t(...s.text)}</p>
            </li>
          ))}
        </ol>

        <div className="mx-auto mt-20 max-w-3xl">
          <h3 className="text-center text-2xl font-bold tracking-tight sm:text-3xl">{t('Маркетплейс кабинетінде не жетпейді?', 'Чего не хватает в кабинете маркетплейса?')}</h3>
          <div className="mt-8 overflow-hidden rounded-3xl ring-1 ring-slate-200">
            <div className="grid grid-cols-[1fr_80px_96px] bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:grid-cols-[1fr_120px_140px]">
              <span className="px-5 py-3.5" />
              <span className="py-3.5 text-center">{t('Кабинет', 'Кабинет')}</span>
              <span className="bg-emerald-50 py-3.5 text-center text-emerald-700">Payda AI</span>
            </div>
            {COMPARE.map(([label, cabinet]) => (
              <div key={label[0]} className="grid grid-cols-[1fr_80px_96px] items-center border-t border-slate-100 text-sm sm:grid-cols-[1fr_120px_140px] sm:text-base">
                <span className="px-5 py-3.5">{t(...label)}</span>
                <span className="flex justify-center">{cabinet ? <Check className="h-5 w-5 text-slate-400" /> : <Minus className="h-5 w-5 text-slate-300" />}</span>
                <span className="flex h-full items-center justify-center bg-emerald-50/60">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white">
                    <Check className="h-4 w-4" />
                  </span>
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-16 bg-slate-50 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <div className="eyebrow">{t('Баға', 'Цены')}</div>
            <h2 className="h2 mt-3">{t('Бір қате бағаның шығыны жазылымнан қымбат', 'Одна ошибка в цене стоит дороже подписки')}</h2>
            <p className="mt-4 text-lg text-slate-600">{t('Тегін бастаңыз, өскен кезде тарифті ауыстырыңыз.', 'Начните бесплатно, меняйте тариф по мере роста.')}</p>
          </div>
          <div className="mt-12 grid items-stretch gap-4 md:grid-cols-3">
            {plans(t).map((p) => {
              const cls = cn('btn mt-8 w-full', p.popular ? 'btn-primary' : 'btn-ghost')
              return (
                <div
                  key={p.price}
                  className={cn('relative flex flex-col rounded-3xl p-7', p.popular ? 'bg-ink text-white shadow-2xl shadow-emerald-900/20 md:-my-4 md:py-11' : 'bg-white ring-1 ring-slate-200')}
                >
                  {p.popular && (
                    <span className="absolute -top-3 left-7 rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">{t('Ең танымал', 'Самый популярный')}</span>
                  )}
                  <div className="text-lg font-semibold">{p.name}</div>
                  <div className={cn('text-sm', p.popular ? 'text-slate-400' : 'text-slate-500')}>{p.desc}</div>
                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="text-4xl font-extrabold tracking-tight">{p.price}</span>
                    <span className={p.popular ? 'text-slate-400' : 'text-slate-500'}>{p.note}</span>
                  </div>
                  <ul className="mt-6 space-y-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2.5">
                        <Check className={cn('mt-0.5 h-4 w-4 shrink-0', p.popular ? 'text-lime' : 'text-emerald-600')} /> {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto">
                    {p.to ? (
                      <Link to={p.to} className={cls}>{p.cta}</Link>
                    ) : (
                      <a href={p.href} target="_blank" rel="noopener noreferrer" className={cls}>{p.cta}</a>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-3xl scroll-mt-16 px-4 py-20 sm:px-6 sm:py-28">
        <div className="text-center">
          <div className="eyebrow">FAQ</div>
          <h2 className="h2 mt-3">{t('Жиі қойылатын сұрақтар', 'Частые вопросы')}</h2>
        </div>
        <div className="mt-10 space-y-3">
          {FAQ.map(([q, a]) => (
            <FaqItem key={q[0]} q={t(...q)} a={t(...a)} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="px-4 pb-20 sm:px-6 sm:pb-28">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-ink px-6 py-16 text-center text-white sm:px-12 sm:py-20">
          <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" />
          <div className="pointer-events-none absolute -bottom-32 left-1/2 h-72 w-[700px] -translate-x-1/2 rounded-full bg-emerald-500/30 blur-[100px]" />
          <div className="relative">
            <h2 className="h2 mx-auto max-w-3xl">{t('Ертең таңертең нақты пайдаңызды біліңіз', 'Узнайте свою реальную прибыль уже завтра утром')}</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">
              {t('Демоны қазір ашыңыз немесе Telegram-ға жазыңыз: дүкеніңізді өзіміз қосып береміз.', 'Откройте демо прямо сейчас или напишите в Telegram: подключим ваш магазин сами.')}
            </p>
            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to="/app" className="btn btn-primary">
                {demo} <ArrowRight className="h-4 w-4" />
              </Link>
              <a href={contact} target="_blank" rel="noopener noreferrer" className="btn btn-ghost-dark">
                <Send className="h-4 w-4" /> {t('Telegram-ға жазу', 'Написать в Telegram')}
              </a>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-100">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:px-6">
          <Logo />
          <span>© 2026 Payda AI · {t('Қазақстанда жасалған', 'Сделано в Казахстане')}</span>
          <a href={contact} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 font-medium text-slate-700 hover:text-slate-900">
            <Send className="h-4 w-4" /> Telegram: @nuboao
          </a>
        </div>
      </footer>
    </div>
  )
}
