'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const nav = [
  { href: '/dashboard', label: 'Dashboard', icon: '⚡' },
  { href: '/training', label: 'Training', icon: '🥊' },
  { href: '/nutrition', label: 'Nutrition', icon: '🍽️' },
  { href: '/recovery', label: 'Recovery', icon: '🌙' },
  { href: '/service', label: 'Service', icon: '🤲' },
  { href: '/settings', label: 'Settings', icon: '⚙️' },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="hidden md:flex flex-col fixed left-0 top-0 h-full w-56 bg-zinc-950 border-r border-zinc-800 z-40">
      <div className="px-6 py-5 border-b border-zinc-800">
        <div className="text-brand-green font-bold text-lg tracking-tight">Personal</div>
        <div className="text-zinc-500 text-xs mt-0.5">Health Tracker</div>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1">
        {nav.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-green-500/10 text-green-400'
                  : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'
              }`}
            >
              <span className="text-base">{icon}</span>
              {label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
