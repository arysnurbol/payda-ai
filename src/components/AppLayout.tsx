import { NavLink, Outlet, Link } from 'react-router-dom'
import { ArrowRight, Boxes, Bot, LayoutDashboard, Package, Send, Settings, Sparkles, Truck, type LucideIcon } from 'lucide-react'
import { tgLink } from '../lib/contact'
import { MP_INFO, MP_LIST } from '../lib/data'
import { useStore } from '../lib/store'
import { cn, LangSwitch, MpDot } from './ui'

type NavItem = { to: string; label: [string, string]; short: [string, string]; icon: LucideIcon; end?: boolean }

const NAV: NavItem[] = [
  { to: '/app', label: ['Бизнес пульсі', 'Пульс бизнеса'], short: ['Пульс', 'Пульс'], icon: LayoutDashboard, end: true },
  { to: '/app/products', label: ['Тауарлар', 'Товары'], short: ['Тауар', 'Товары'], icon: Package },
  { to: '/app/stock', label: ['Ортақ қойма', 'Общий склад'], short: ['Қойма', 'Склад'], icon: Boxes },
  { to: '/app/orders', label: ['Тапсырыстар', 'Заказы'], short: ['Тапсырыс', 'Заказы'], icon: Truck },
  { to: '/app/assistant', label: ['AI-көмекші', 'AI-помощник'], short: ['AI', 'AI'], icon: Bot },
]
const SETTINGS_NAV: NavItem = { to: '/app/settings', label: ['Баптаулар', 'Настройки'], short: ['', ''], icon: Settings }

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2 font-extrabold tracking-tight', className)}>
      <img src="/favicon.svg" alt="" className="h-7 w-7" />
      Payda <span className="text-emerald-600">AI</span>
    </Link>
  )
}

export default function AppLayout() {
  const { settings, t } = useStore()
  const connected = MP_LIST.filter((mp) => settings.tokens[mp])
  const contactLink = tgLink(t('Сәлеметсіз бе! Демоны көрдім, Payda AI-ды өз дүкеніме қосқым келеді.', 'Здравствуйте! Посмотрел демо, хочу подключить Payda AI к своему магазину.'))

  return (
    <div className="min-h-screen lg:pl-60">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-slate-200 bg-white p-4 lg:flex">
        <div className="mb-8 px-2 pt-1">
          <Logo className="text-lg" />
        </div>
        <nav className="flex flex-col gap-1">
          {[...NAV, SETTINGS_NAV].map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cn(
                  'group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                  isActive ? 'bg-ink text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )
              }
            >
              <n.icon className="h-4.5 w-4.5" />
              {t(...n.label)}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-3">
          {connected.length === 0 && (
            <div className="relative overflow-hidden rounded-2xl bg-ink p-4 text-white">
              <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-emerald-500/40 blur-2xl" />
              <Sparkles className="relative h-5 w-5 text-lime" />
              <div className="relative mt-2 text-sm font-semibold leading-snug">{t('Өз дүкеніңіздің пайдасын көріңіз', 'Увидьте прибыль своего магазина')}</div>
              <p className="relative mt-1 text-xs text-slate-400">{t('Kaspi, WB, Ozon-ды 5 минутта қосып береміз.', 'Подключим Kaspi, WB, Ozon за 5 минут.')}</p>
              <a href={contactLink} target="_blank" rel="noopener noreferrer" className="relative mt-3 flex items-center justify-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-600">
                <Send className="h-3.5 w-3.5" /> {t('Telegram-ға жазу', 'Написать в Telegram')}
              </a>
            </div>
          )}
          <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
            <div className="mb-2 flex items-center justify-between">
              <span className="font-semibold text-slate-700">{t('Байланыс', 'Подключения')}</span>
              <LangSwitch />
            </div>
            {MP_LIST.map((mp) => (
              <div key={mp} className="flex items-center gap-2 py-0.5">
                <MpDot mp={mp} />
                <span className="flex-1">{MP_INFO[mp].name}</span>
                <span className={settings.tokens[mp] ? 'text-emerald-600' : 'text-slate-400'}>{settings.tokens[mp] ? t('● қосулы', '● подключено') : t('демо', 'демо')}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <div className="flex items-center gap-1">
          <LangSwitch />
          <NavLink to="/app/settings" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label={t('Баптаулар', 'Настройки')}>
            <Settings className="h-5 w-5" />
          </NavLink>
        </div>
      </header>

      {connected.length === 0 && (
        <div className="bg-ink text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex min-w-0 items-center gap-2 text-xs sm:text-sm">
              <span className="shrink-0 rounded-md bg-lime px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-ink">{t('Демо', 'Демо')}</span>
              <span className="truncate text-slate-300">
                <span className="hidden sm:inline">{t('Бұл мысал-дүкен. Өз деректеріңізді көргіңіз келе ме?', 'Это пример магазина. Хотите увидеть свои данные?')}</span>
                <span className="sm:hidden">{t('Мысал-дүкен', 'Пример магазина')}</span>
              </span>
            </div>
            <a href={contactLink} target="_blank" rel="noopener noreferrer" className="flex shrink-0 items-center gap-1 text-xs font-semibold text-lime hover:underline sm:text-sm">
              {t('Дүкенімді қосу', 'Подключить магазин')} <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-5 sm:px-6 lg:pb-10 lg:pt-8">
        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              cn('group flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium', isActive ? 'text-slate-900' : 'text-slate-500')
            }
          >
            {({ isActive }) => (
              <>
                <span className={cn('flex h-7 w-12 items-center justify-center rounded-full transition', isActive && 'bg-emerald-100 text-emerald-700')}>
                  <n.icon className="h-5 w-5" />
                </span>
                {t(...n.short)}
              </>
            )}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
