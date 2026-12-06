import { NavLink, Outlet, Link } from 'react-router-dom'
import { Boxes, Bot, LayoutDashboard, Package, Settings, Truck } from 'lucide-react'
import { MP_INFO, MP_LIST } from '../lib/data'
import { useStore } from '../lib/store'
import { cn, MpDot } from './ui'

const NAV = [
  { to: '/app', label: 'Бизнес пульсі', short: 'Пульс', icon: LayoutDashboard, end: true },
  { to: '/app/products', label: 'Тауарлар', short: 'Тауар', icon: Package },
  { to: '/app/stock', label: 'Ортақ қойма', short: 'Қойма', icon: Boxes },
  { to: '/app/orders', label: 'Тапсырыстар', short: 'Тапсырыс', icon: Truck },
  { to: '/app/assistant', label: 'AI-көмекші', short: 'AI', icon: Bot },
]

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" className={cn('flex items-center gap-2 font-extrabold tracking-tight', className)}>
      <img src="/favicon.svg" alt="" className="h-7 w-7" />
      Payda
    </Link>
  )
}

export default function AppLayout() {
  const { settings } = useStore()
  const connected = MP_LIST.filter((mp) => settings.tokens[mp])

  return (
    <div className="min-h-screen lg:pl-60">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-slate-200 bg-white p-4 lg:flex">
        <Logo className="mb-8 px-2 text-lg" />
        <nav className="flex flex-col gap-1">
          {[...NAV, { to: '/app/settings', label: 'Баптаулар', short: '', icon: Settings, end: false }].map((n) => (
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
              {n.label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
          <div className="mb-2 font-semibold text-slate-700">Байланыс</div>
          {MP_LIST.map((mp) => (
            <div key={mp} className="flex items-center gap-2 py-0.5">
              <MpDot mp={mp} />
              <span className="flex-1">{MP_INFO[mp].name}</span>
              <span className={settings.tokens[mp] ? 'text-emerald-600' : 'text-slate-400'}>{settings.tokens[mp] ? '● қосулы' : 'демо'}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <NavLink to="/app/settings" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Баптаулар">
          <Settings className="h-5 w-5" />
        </NavLink>
      </header>

      {connected.length === 0 && (
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs text-amber-800 sm:text-sm">
          Демо-режим: деректер ойдан құрастырылған.{' '}
          <Link to="/app/settings" className="font-semibold underline">
            API кілтін қосу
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
            {n.short}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
