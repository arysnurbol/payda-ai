import { NavLink, Outlet, Link } from 'react-router-dom'
import { Boxes, Bot, LayoutDashboard, Package, Settings, Truck, type LucideIcon } from 'lucide-react'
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

  return (
    <div className="min-h-screen lg:pl-60">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-slate-200 bg-white p-4 lg:flex">
        <div className="mb-8 flex items-center justify-between px-2">
          <Logo className="text-lg" />
          <LangSwitch />
        </div>
        <nav className="flex flex-col gap-1">
          {[...NAV, SETTINGS_NAV].map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition',
                  isActive ? 'bg-emerald-50 text-emerald-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
                )
              }
            >
              <n.icon className="h-4.5 w-4.5" />
              {t(...n.label)}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
          <div className="mb-2 font-semibold text-slate-700">{t('Байланыс', 'Подключения')}</div>
          {MP_LIST.map((mp) => (
            <div key={mp} className="flex items-center gap-2 py-0.5">
              <MpDot mp={mp} />
              <span className="flex-1">{MP_INFO[mp].name}</span>
              <span className={settings.tokens[mp] ? 'text-emerald-600' : 'text-slate-400'}>{settings.tokens[mp] ? t('● қосулы', '● подключено') : t('демо', 'демо')}</span>
            </div>
          ))}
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
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-800 sm:text-sm">
          {t('Демо-режим: деректер ойдан құрастырылған.', 'Демо-режим: данные вымышленные.')}{' '}
          <Link to="/app/settings" className="font-semibold underline">
            {t('API кілтін қосу', 'Подключить API-ключ')}
          </Link>
        </div>
      )}

      <main className="mx-auto max-w-7xl px-4 pb-24 pt-5 sm:px-6 lg:pb-10 lg:pt-8">
        <Outlet />
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-slate-200 bg-white lg:hidden">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              cn('flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium', isActive ? 'text-emerald-600' : 'text-slate-500')
            }
          >
            <n.icon className="h-5 w-5" />
            {t(...n.short)}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
