import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Bot,
  Boxes,
  Check,
  FileSpreadsheet,
  KeyRound,
  Layers,
  MessageCircle,
  Minus,
  TrendingDown,
  Wallet,
  type LucideIcon,
} from 'lucide-react'
import { Logo } from '../components/AppLayout'
import { MpDot, cn } from '../components/ui'
import { MP_INFO, MP_LIST } from '../lib/data'

const PAINS: { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Wallet,
    title: '«Айналым бар, ақша жоқ»',
    text: 'Комиссия, логистика, қайтарым, жарнама, салық… Әр тауардан нақты қанша таза пайда қалатынын Excel-де қолмен есептеу мүмкін емес.',
  },
  {
    icon: Layers,
    title: 'Үш кабинет, үш Excel',
    text: 'Kaspi, Wildberries, Ozon: әрқайсысына бөлек кіріп, қалдықты қолмен салыстырасыз. Тауар бітіп қалса, отмена мен айыппұл.',
  },
  {
    icon: TrendingDown,
    title: 'Минусқа сатып жүргеніңізді білмейсіз',
    text: 'WB логистикасы қымбаттады, бәсекелес бағаны түсірді: тауар үнсіз минусқа кетеді, ал сіз оны ай соңында ғана байқайсыз.',
  },
]

const FEATURES: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Wallet, title: 'Нақты таза пайда', text: 'Өзіндік құн, комиссия, логистика, қайтарым, жарнама мен салықты шегеріп, әр тауардың шынайы маржасын көрсетеді.' },
  { icon: Boxes, title: 'Ортақ қойма', text: 'Үш алаңның қалдығы бір жерде. AI тауар қай күні таусылатынын болжап, қанша тапсырыс беру керегін айтады.' },
  { icon: Bot, title: 'AI-кеңесші', text: '«WB-дегі X тауары минусқа кетті, бағаны 4 900 ₸-ге көтеріңіз.» Графиктің орнына нақты іс-әрекет.' },
  { icon: MessageCircle, title: 'Таңғы Telegram-есеп', text: 'Күн сайын 09:00-де кешегі таза пайда және назар аударатын 3 мәселе. Қосымшаны ашпай-ақ.' },
]

const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: KeyRound, title: 'API кілтін қосыңыз', text: 'Kaspi, WB, Ozon кабинетінен токенді көшіріп қойыңыз. Ақысыз, 2 минут.' },
  { icon: FileSpreadsheet, title: 'Өзіндік құнды жүктеңіз', text: 'Тауарлардың сатып алу бағасын бір рет Excel/CSV арқылы жүктейсіз.' },
  { icon: Bot, title: 'Пайданы көріңіз', text: 'Дашборд дайын. AI әр таң сайын не істеу керегін айтады.' },
]

const COMPARE: [string, boolean][] = [
  ['Түсім мен тапсырыстар', true],
  ['Нақты таза пайда (өзіндік құн, логистика, қайтарым)', false],
  ['Үш маркетплейс бір экранда', false],
  ['Салық қоры автоматты есептеледі', false],
  ['Тауардың таусылу болжамы', false],
  ['«Бағаны көтер», «тапсырыс бер» деген AI-ескертулер', false],
  ['Толық қазақ тілінде', false],
]

const PLANS = [
  { name: 'Старт', price: '0 ₸', note: 'тұрақты тегін', features: ['1 маркетплейс', '50 тауарға дейін', 'Таза пайда дашборды'], cta: 'Тегін бастау' },
  {
    name: 'Pro',
    price: '14 990 ₸',
    note: 'айына',
    popular: true,
    features: ['Kaspi + WB + Ozon', '1 000 тауарға дейін', 'AI-ескертулер мен көмекші', 'Таңғы Telegram-есеп', 'Ортақ қойма'],
    cta: 'Демоны көру',
  },
  { name: 'Бизнес', price: '29 990 ₸', note: 'айына', features: ['Шексіз тауар', 'Бірнеше қойма', '5 қызметкер', 'Басым қолдау'], cta: 'Демоны көру' },
]

function HeroPreview() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-emerald-200/60 via-sky-100 to-violet-200/50 blur-2xl" />
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>Кеше · барлық алаң</span>
          <span className="flex gap-1">{MP_LIST.map((m) => <MpDot key={m} mp={m} />)}</span>
        </div>
        <div className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-500">Таза пайда</div>
        <div className="text-4xl font-extrabold tracking-tight text-emerald-600">184 320 ₸</div>
        <div className="mt-1 text-xs text-slate-500">түсім 1 128 400 ₸ · маржа 16.3%</div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {MP_LIST.map((m, i) => (
            <div key={m} className="rounded-xl bg-slate-50 p-2.5">
              <div className="flex items-center gap-1 text-[11px] text-slate-500">
                <MpDot mp={m} />
                {MP_INFO[m].short}
              </div>
              <div className={cn('mt-1 text-sm font-bold', i === 1 && 'text-rose-600')}>{['121 400', '−8 900', '71 820'][i]} ₸</div>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-2 text-sm">
          <div className="rounded-xl bg-rose-50 p-3 text-rose-900">
            <b>WB: «Йога кілемшесі»</b> минусқа кетті. Бағаны 6 990 ₸-ден 9 990 ₸-ге көтеріңіз.
          </div>
          <div className="rounded-xl bg-amber-50 p-3 text-amber-900">
            <b>«Сымсыз құлаққап»</b> 1 күнде таусылады: 480 дана тапсырыс беріңіз.
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Landing() {
  return (
    <div className="bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <Logo className="text-lg" />
          <nav className="hidden gap-8 text-sm text-slate-600 md:flex">
            <a href="#features" className="hover:text-slate-900">Мүмкіндіктер</a>
            <a href="#how" className="hover:text-slate-900">Қалай жұмыс істейді</a>
            <a href="#pricing" className="hover:text-slate-900">Баға</a>
          </nav>
          <Link to="/app" className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
            Демоны ашу
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600">
            {MP_LIST.map((m) => <MpDot key={m} mp={m} />)} Kaspi · Wildberries · Ozon сатушыларына
          </div>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            Үш маркетплейс. Бір экран. <span className="text-emerald-600">Нақты таза пайда.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">
            Payda сатылымдарыңызды біріктіріп, комиссияны, логистиканы, қайтарымды және салықты шегереді. AI-көмекші қай тауар минусқа
            кеткенін, қайсысы таусылатынын күн сайын ескертеді.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/app" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700">
              Демоны ашу <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#how" className="rounded-xl px-5 py-3 font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
              Қалай жұмыс істейді
            </a>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
            {['Excel-сіз', 'Толық қазақ тілінде', '5 минутта қосылу'].map((t) => (
              <span key={t} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600" /> {t}
              </span>
            ))}
          </div>
        </div>
        <HeroPreview />
      </section>

      {/* Pains */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">Таныс па?</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">Сатушылар Telegram-чаттарда ең жиі айтатын үш мәселе</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PAINS.map((p) => (
              <div key={p.title} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                  <p.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-center text-3xl font-bold tracking-tight">Сатушыға керегінің бәрі, артығы жоқ</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-slate-200 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-slate-500">Жақында: ақылды репрайсер (өзіндік құннан төмен түспейді) және пікірлерге AI-жауап.</p>
      </section>

      {/* How */}
      <section id="how" className="scroll-mt-16 bg-slate-900 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">3 қадам, 5 минут</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold">{i + 1}</span>
                  <s.icon className="h-5 w-5 text-emerald-300" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-300">{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compare */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-center text-3xl font-bold tracking-tight">Маркетплейс кабинетінде неге жетпейді?</h2>
        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200">
          <div className="grid grid-cols-[1fr_90px_90px] bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:grid-cols-[1fr_120px_120px]">
            <span />
            <span className="text-center">Кабинет</span>
            <span className="text-center text-emerald-700">Payda</span>
          </div>
          {COMPARE.map(([label, cabinet]) => (
            <div key={label} className="grid grid-cols-[1fr_90px_90px] items-center border-t border-slate-100 px-4 py-3 text-sm sm:grid-cols-[1fr_120px_120px]">
              <span>{label}</span>
              <span className="flex justify-center">{cabinet ? <Check className="h-5 w-5 text-slate-400" /> : <Minus className="h-5 w-5 text-slate-300" />}</span>
              <span className="flex justify-center"><Check className="h-5 w-5 text-emerald-600" /></span>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-16 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">Қарапайым баға</h2>
          <p className="mt-3 text-center text-slate-600">Бір қате бағаның шығыны жазылым құнынан қымбат.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PLANS.map((p) => (
              <div key={p.name} className={cn('relative rounded-2xl border bg-white p-6', p.popular ? 'border-emerald-500 shadow-xl shadow-emerald-600/10' : 'border-slate-200')}>
                {p.popular && <span className="absolute -top-3 left-6 rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-semibold text-white">Танымал</span>}
                <div className="font-semibold">{p.name}</div>
                <div className="mt-3 text-3xl font-extrabold">{p.price}</div>
                <div className="text-sm text-slate-500">{p.note}</div>
                <ul className="mt-5 space-y-2 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-600" /> {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/app"
                  className={cn(
                    'mt-6 block rounded-xl py-2.5 text-center text-sm font-semibold',
                    p.popular ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'ring-1 ring-slate-200 hover:bg-slate-50',
                  )}
                >
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-16 text-center sm:px-6 sm:py-20">
        <h2 className="text-3xl font-bold tracking-tight">Ертең таңертең нақты пайдаңызды біліңіз</h2>
        <p className="mt-3 text-slate-600">Демо-деректермен қазір көріңіз: тіркелудің қажеті жоқ.</p>
        <Link to="/app" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700">
          Демоны ашу <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-400">© 2026 Payda · Қазақстанда жасалған</footer>
    </div>
  )
}
