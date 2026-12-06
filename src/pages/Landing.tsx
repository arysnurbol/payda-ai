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
import { LangSwitch, MpDot, cn } from '../components/ui'
import { MP_INFO, MP_LIST } from '../lib/data'
import type { T } from '../lib/i18n'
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

const FEATURES: { icon: LucideIcon; title: Pair; text: Pair }[] = [
  {
    icon: Wallet,
    title: ['Нақты таза пайда', 'Реальная чистая прибыль'],
    text: [
      'Өзіндік құн, комиссия, логистика, қайтарым, жарнама мен салықты шегеріп, әр тауардың шынайы маржасын көрсетеді.',
      'Вычитает себестоимость, комиссию, логистику, возвраты, рекламу и налог и показывает реальную маржу каждого товара.',
    ],
  },
  {
    icon: Boxes,
    title: ['Ортақ қойма', 'Общий склад'],
    text: [
      'Үш алаңның қалдығы бір жерде. AI тауар қай күні таусылатынын болжап, қанша тапсырыс беру керегін айтады.',
      'Остатки трёх площадок в одном месте. AI прогнозирует, когда товар закончится, и подсказывает, сколько дозаказать.',
    ],
  },
  {
    icon: Bot,
    title: ['AI-кеңесші', 'AI-советник'],
    text: [
      '«WB-дегі X тауары минусқа кетті, бағаны 4 900 ₸-ге көтеріңіз.» Графиктің орнына нақты іс-әрекет.',
      '«Товар X на WB ушёл в минус, поднимите цену до 4 900 ₸.» Вместо графиков конкретное действие.',
    ],
  },
  {
    icon: MessageCircle,
    title: ['Таңғы Telegram-есеп', 'Утренний отчёт в Telegram'],
    text: [
      'Күн сайын 09:00-де кешегі таза пайда және назар аударатын 3 мәселе. Қосымшаны ашпай-ақ.',
      'Каждый день в 09:00: вчерашняя чистая прибыль и 3 проблемы, требующие внимания. Даже не открывая приложение.',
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
    icon: Bot,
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
  [['Толық қазақ тілінде', 'Полностью на казахском и русском'], false],
]

const TELEGRAM = 'https://t.me/nuboao'

const plans = (t: T) => [
  {
    name: t('Старт', 'Старт'),
    price: '0 ₸',
    note: t('тұрақты тегін', 'бесплатно навсегда'),
    features: [t('1 маркетплейс', '1 маркетплейс'), t('50 тауарға дейін', 'до 50 товаров'), t('Таза пайда дашборды', 'Дашборд чистой прибыли')],
    cta: t('Тегін бастау', 'Начать бесплатно'),
  },
  {
    name: 'Pro',
    price: '14 990 ₸',
    note: t('айына', 'в месяц'),
    popular: true,
    features: [
      'Kaspi + WB + Ozon',
      t('1 000 тауарға дейін', 'до 1 000 товаров'),
      t('AI-ескертулер мен көмекші', 'AI-подсказки и помощник'),
      t('Таңғы Telegram-есеп', 'Утренний отчёт в Telegram'),
      t('Ортақ қойма', 'Общий склад'),
    ],
    cta: t('Демоны көру', 'Смотреть демо'),
  },
  {
    name: t('Бизнес', 'Бизнес'),
    price: '29 990 ₸',
    note: t('айына', 'в месяц'),
    features: [t('Шексіз тауар', 'Без лимита товаров'), t('Бірнеше қойма', 'Несколько складов'), t('5 қызметкер', '5 сотрудников'), t('Басым қолдау', 'Приоритетная поддержка')],
    cta: t('Демоны көру', 'Смотреть демо'),
  },
]

function HeroPreview({ t }: { t: T }) {
  return (
    <div className="relative mx-auto w-full max-w-md">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-gradient-to-br from-emerald-200/60 via-sky-100 to-violet-200/50 blur-2xl" />
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{t('Кеше · барлық алаң', 'Вчера · все площадки')}</span>
          <span className="flex gap-1">{MP_LIST.map((m) => <MpDot key={m} mp={m} />)}</span>
        </div>
        <div className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-500">{t('Таза пайда', 'Чистая прибыль')}</div>
        <div className="text-4xl font-extrabold tracking-tight text-emerald-600">184 320 ₸</div>
        <div className="mt-1 text-xs text-slate-500">{t('түсім 1 128 400 ₸ · маржа 16.3%', 'выручка 1 128 400 ₸ · маржа 16.3%')}</div>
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
            <b>{t('WB: «Йога кілемшесі»', 'WB: «Коврик для йоги»')}</b>{' '}
            {t('минусқа кетті. Бағаны 6 990 ₸-ден 9 990 ₸-ге көтеріңіз.', 'ушёл в минус. Поднимите цену с 6 990 ₸ до 9 990 ₸.')}
          </div>
          <div className="rounded-xl bg-amber-50 p-3 text-amber-900">
            <b>{t('«Сымсыз құлаққап»', '«Беспроводные наушники»')}</b>{' '}
            {t('1 күнде таусылады: 480 дана тапсырыс беріңіз.', 'закончатся через 1 день: закажите 480 шт.')}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Landing() {
  const { t } = useStore()
  const demo = t('Демоны ашу', 'Открыть демо')
  const how = t('Қалай жұмыс істейді', 'Как это работает')

  return (
    <div className="bg-white">
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Logo className="text-lg" />
          <nav className="hidden gap-8 text-sm text-slate-600 md:flex">
            <a href="#features" className="hover:text-slate-900">{t('Мүмкіндіктер', 'Возможности')}</a>
            <a href="#how" className="hover:text-slate-900">{how}</a>
            <a href="#pricing" className="hover:text-slate-900">{t('Баға', 'Цены')}</a>
            <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="hover:text-slate-900">{t('Байланыс', 'Контакты')}</a>
          </nav>
          <div className="flex items-center gap-2">
            <LangSwitch />
            <Link to="/app" className="whitespace-nowrap rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
              {demo}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-24">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600">
            {MP_LIST.map((m) => <MpDot key={m} mp={m} />)} {t('Kaspi · Wildberries · Ozon сатушыларына', 'Для продавцов Kaspi · Wildberries · Ozon')}
          </div>
          <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
            {t('Үш маркетплейс. Бір экран.', 'Три маркетплейса. Один экран.')}{' '}
            <span className="text-emerald-600">{t('Нақты таза пайда.', 'Реальная чистая прибыль.')}</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-slate-600">
            {t(
              'Payda AI сатылымдарыңызды біріктіріп, комиссияны, логистиканы, қайтарымды және салықты шегереді. AI-көмекші қай тауар минусқа кеткенін, қайсысы таусылатынын күн сайын ескертеді.',
              'Payda AI объединяет ваши продажи и вычитает комиссию, логистику, возвраты и налог. AI-помощник каждый день предупреждает, какой товар ушёл в минус и какой скоро закончится.',
            )}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/app" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700">
              {demo} <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="#how" className="rounded-xl px-5 py-3 font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
              {how}
            </a>
          </div>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-500">
            {[t('Excel-сіз', 'Без Excel'), t('Қазақ және орыс тілінде', 'На казахском и русском'), t('5 минутта қосылу', 'Подключение за 5 минут')].map((s) => (
              <span key={s} className="flex items-center gap-1.5">
                <Check className="h-4 w-4 text-emerald-600" /> {s}
              </span>
            ))}
          </div>
        </div>
        <HeroPreview t={t} />
      </section>

      {/* Pains */}
      <section className="bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">{t('Таныс па?', 'Знакомо?')}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
            {t('Сатушылар Telegram-чаттарда ең жиі айтатын үш мәселе', 'Три проблемы, о которых продавцы чаще всего пишут в Telegram-чатах')}
          </p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {PAINS.map((p) => (
              <div key={p.title[0]} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
                  <p.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold">{t(...p.title)}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{t(...p.text)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-center text-3xl font-bold tracking-tight">{t('Сатушыға керегінің бәрі, артығы жоқ', 'Всё, что нужно продавцу, и ничего лишнего')}</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {FEATURES.map((f) => (
            <div key={f.title[0]} className="rounded-2xl border border-slate-200 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{t(...f.title)}</h3>
              <p className="mt-2 text-slate-600">{t(...f.text)}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-slate-500">
          {t(
            'Жақында: ақылды репрайсер (өзіндік құннан төмен түспейді) және пікірлерге AI-жауап.',
            'Скоро: умный репрайсер (не опускается ниже себестоимости) и AI-ответы на отзывы.',
          )}
        </p>
      </section>

      {/* How */}
      <section id="how" className="scroll-mt-16 bg-slate-900 py-16 text-white sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">{t('3 қадам, 5 минут', '3 шага, 5 минут')}</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title[0]} className="rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-sm font-bold">{i + 1}</span>
                  <s.icon className="h-5 w-5 text-emerald-300" />
                </div>
                <h3 className="mt-4 text-lg font-semibold">{t(...s.title)}</h3>
                <p className="mt-2 text-sm text-slate-300">{t(...s.text)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compare */}
      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
        <h2 className="text-center text-3xl font-bold tracking-tight">{t('Маркетплейс кабинетінде неге жетпейді?', 'Чего не хватает в кабинете маркетплейса?')}</h2>
        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200">
          <div className="grid grid-cols-[1fr_90px_90px] bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:grid-cols-[1fr_120px_120px]">
            <span />
            <span className="text-center">{t('Кабинет', 'Кабинет')}</span>
            <span className="text-center text-emerald-700">Payda AI</span>
          </div>
          {COMPARE.map(([label, cabinet]) => (
            <div key={label[0]} className="grid grid-cols-[1fr_90px_90px] items-center border-t border-slate-100 px-4 py-3 text-sm sm:grid-cols-[1fr_120px_120px]">
              <span>{t(...label)}</span>
              <span className="flex justify-center">{cabinet ? <Check className="h-5 w-5 text-slate-400" /> : <Minus className="h-5 w-5 text-slate-300" />}</span>
              <span className="flex justify-center"><Check className="h-5 w-5 text-emerald-600" /></span>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-16 bg-slate-50 py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight">{t('Қарапайым баға', 'Простые цены')}</h2>
          <p className="mt-3 text-center text-slate-600">{t('Бір қате бағаның шығыны жазылым құнынан қымбат.', 'Одна ошибка в цене стоит дороже подписки.')}</p>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {plans(t).map((p) => (
              <div key={p.price} className={cn('relative rounded-2xl border bg-white p-6', p.popular ? 'border-emerald-500 shadow-xl shadow-emerald-600/10' : 'border-slate-200')}>
                {p.popular && <span className="absolute -top-3 left-6 rounded-full bg-emerald-600 px-3 py-0.5 text-xs font-semibold text-white">{t('Танымал', 'Популярный')}</span>}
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
        <h2 className="text-3xl font-bold tracking-tight">{t('Ертең таңертең нақты пайдаңызды біліңіз', 'Узнайте свою реальную прибыль уже завтра утром')}</h2>
        <p className="mt-3 text-slate-600">{t('Демо-деректермен қазір көріңіз: тіркелудің қажеті жоқ.', 'Посмотрите прямо сейчас на демо-данных: регистрация не нужна.')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/app" className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-700">
            {demo} <ArrowRight className="h-4 w-4" />
          </Link>
          <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50">
            <MessageCircle className="h-4 w-4" /> {t('Telegram-ға жазу', 'Написать в Telegram')}
          </a>
        </div>
      </section>

      <footer className="border-t border-slate-100 py-8 text-center text-sm text-slate-400">© 2026 Payda AI · {t('Қазақстанда жасалған', 'Сделано в Казахстане')} ·{' '}
        <a href={TELEGRAM} target="_blank" rel="noopener noreferrer" className="text-slate-500 hover:text-slate-900">Telegram: @nuboao</a>
      </footer>
    </div>
  )
}
