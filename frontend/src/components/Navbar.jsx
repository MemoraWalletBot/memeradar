import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Wallet, Radio, ArrowLeftRight, Users } from 'lucide-react'

const navItems = [
  { path: '/', icon: Wallet, label: 'Портфель' },
  { path: '/signals', icon: Radio, label: 'Сигналы' },
  { path: '/swap', icon: ArrowLeftRight, label: 'Своп' },
  { path: '/referrals', icon: Users, label: 'Рефералы' },
]

export default function Navbar() {
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 right-0 glass border-t border-primary/20 z-50">
      <div className="flex justify-around items-center py-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-lg transition-all ${
                isActive 
                  ? 'text-primary bg-primary/10' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span className="text-xs">{item.label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}