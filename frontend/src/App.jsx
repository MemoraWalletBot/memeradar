import React, { useState, useEffect } from 'react'
import { Routes, Route, useLocation } from 'react-router-dom'
import { WebAppProvider } from '@vkruglikov/react-telegram-web-app'
import Navbar from './components/Navbar'
import Portfolio from './pages/Portfolio'
import Signals from './pages/Signals'
import Swap from './pages/Swap'
import Referrals from './pages/Referrals'
import { WalletContextProvider } from './context/WalletContext'

function App() {
  const [telegramUser, setTelegramUser] = useState(null)
  const location = useLocation()

  useEffect(() => {
    // Инициализация Telegram WebApp
    if (window.Telegram?.WebApp) {
      const tg = window.Telegram.WebApp
      tg.ready()
      tg.expand()
      tg.enableClosingConfirmation()

      if (tg.initDataUnsafe?.user) {
        setTelegramUser(tg.initDataUnsafe.user)
      }

      // Установка цвета header
      tg.setHeaderColor('#0F0F1A')
      tg.setBackgroundColor('#0F0F1A')
    }
  }, [])

  return (
    <WebAppProvider>
      <WalletContextProvider>
        <div className="min-h-screen bg-dark pb-20">
          {/* Header */}
          <div className="sticky top-0 z-50 glass px-4 py-3">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold gradient-text">MemeRadar</h1>
              {telegramUser && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-400">
                    {telegramUser.first_name}
                  </span>
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                    {telegramUser.first_name?.[0]}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Main Content */}
          <main className="px-4 py-4">
            <Routes>
              <Route path="/" element={<Portfolio />} />
              <Route path="/signals" element={<Signals />} />
              <Route path="/swap" element={<Swap />} />
              <Route path="/referrals" element={<Referrals />} />
            </Routes>
          </main>

          {/* Bottom Navigation */}
          <Navbar />
        </div>
      </WalletContextProvider>
    </WebAppProvider>
  )
}

export default App