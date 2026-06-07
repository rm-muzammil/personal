'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const nav = [
  { href: '/dashboard', label: 'Home', icon: '⚡' },
  { href: '/training', label: 'Train', icon: '🥊' },
  { href: '/nutrition', label: 'Nutrition', icon: '🍽️' },
  { href: '/recovery', label: 'Recovery', icon: '🌙' },
  { href: '/service', label: 'Service', icon: '🤲' },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-zinc-950 border-t border-zinc-800 z-50 safe-bottom">
      <div className="flex">
        {nav.map(({ href, label, icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center gap-0.5 py-3 text-xs font-medium transition-colors ${
                active ? 'text-green-400' : 'text-zinc-500'
              }`}
            >
              <span className="text-lg leading-none">{icon}</span>
              <span>{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
