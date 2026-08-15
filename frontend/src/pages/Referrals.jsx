import React, { useState, useEffect } from 'react'
import { Users, Copy, Check, Gift, TrendingUp, Award } from 'lucide-react'

const MOCK_STATS = {
  referralCode: 'MEME2024',
  totalReferrals: 12,
  totalEarned: 45.5,
  pendingEarned: 12.3,
  tier: 'Silver',
  nextTier: 'Gold',
  progress: 65,
  referrals: [
    { name: 'Alex', earned: 5.2, date: '2 дня назад' },
    { name: 'Mike', earned: 3.8, date: '3 дня назад' },
    { name: 'Sarah', earned: 8.1, date: '5 дней назад' },
  ]
}

const TIERS = [
  { name: 'Bronze', color: 'text-orange-400', min: 0, rate: '20%' },
  { name: 'Silver', color: 'text-gray-300', min: 10, rate: '25%' },
  { name: 'Gold', color: 'text-yellow-400', min: 50, rate: '30%' },
  { name: 'Platinum', color: 'text-primary', min: 200, rate: '40%' },
]

export default function Referrals() {
  const [stats, setStats] = useState(MOCK_STATS)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    // В реальности тут запрос к бэкенду
    // fetch('https://YOUR_BACKEND/api/referrals')
  }, [])

  const copyReferralLink = () => {
    const link = `https://t.me/YOUR_BOT?start=${stats.referralCode}`
    navigator.clipboard.writeText(link)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const currentTier = TIERS.find(t => t.name === stats.tier)
  const nextTierObj = TIERS[TIERS.indexOf(currentTier) + 1]

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Users size={20} className="text-primary" />
        <h2 className="text-xl font-bold">Реферальная программа</h2>
      </div>

      {/* Referral Link Card */}
      <div className="glass rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 text-primary">
          <Gift size={18} />
          <span className="font-bold">Твоя реферальная ссылка</span>
        </div>

        <div className="bg-dark/50 rounded-xl p-3 flex items-center justify-between">
          <span className="text-sm font-mono text-gray-300">
            t.me/YOUR_BOT?start={stats.referralCode}
          </span>
          <button 
            onClick={copyReferralLink}
            className="p-2 bg-primary/20 rounded-lg hover:bg-primary/30 transition-all"
          >
            {copied ? <Check size={16} className="text-success" /> : <Copy size={16} className="text-primary" />}
          </button>
        </div>

        <p className="text-xs text-gray-400">
          Делись ссылкой и получай {currentTier?.rate} от комиссий всех свопов приглашённых!
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="glass rounded-xl p-4 text-center">
          <Users size={20} className="mx-auto mb-2 text-primary" />
          <p className="text-2xl font-bold">{stats.totalReferrals}</p>
          <p className="text-xs text-gray-400">Рефералов</p>
        </div>
        <div className="glass rounded-xl p-4 text-center">
          <TrendingUp size={20} className="mx-auto mb-2 text-success" />
          <p className="text-2xl font-bold">${stats.totalEarned}</p>
          <p className="text-xs text-gray-400">Заработано</p>
        </div>
      </div>

      {/* Tier Progress */}
      <div className="glass rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award size={18} className={currentTier?.color} />
            <span className="font-bold">{stats.tier} Tier</span>
          </div>
          <span className="text-xs text-gray-400">{currentTier?.rate} комиссия</span>
        </div>

        <div className="w-full bg-dark/50 rounded-full h-2">
          <div 
            className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all"
            style={{ width: `${stats.progress}%` }}
          />
        </div>

        <p className="text-xs text-gray-400 text-center">
          {stats.progress}% до {stats.nextTier} Tier ({nextTierObj?.rate} комиссия)
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
            activeTab === 'overview' ? 'bg-primary' : 'glass text-gray-400'
          }`}
        >
          Обзор
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
            activeTab === 'history' ? 'bg-primary' : 'glass text-gray-400'
          }`}
        >
          История
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' ? (
        <div className="glass rounded-2xl p-4 space-y-3">
          <h3 className="font-bold text-sm">Как это работает</h3>
          <div className="space-y-3">
            {[
              { step: 1, text: 'Поделись своей ссылкой с друзьями' },
              { step: 2, text: 'Друг подключает кошелёк и делает своп' },
              { step: 3, text: 'Ты получаешь % от комиссии автоматически' },
            ].map(item => (
              <div key={item.step} className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary flex-shrink-0">
                  {item.step}
                </div>
                <p className="text-sm text-gray-300">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="bg-primary/5 border border-primary/20 rounded-xl p-3 mt-3">
            <p className="text-xs text-primary font-bold mb-1">💡 Лайфхак</p>
            <p className="text-xs text-gray-300">
              Пригласи 10 активных трейдеров и получи Gold статус с 30% комиссией!
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {stats.referrals.map((ref, idx) => (
            <div key={idx} className="glass rounded-xl p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold">
                  {ref.name[0]}
                </div>
                <div>
                  <p className="font-bold text-sm">{ref.name}</p>
                  <p className="text-xs text-gray-400">{ref.date}</p>
                </div>
              </div>
              <span className="text-success font-bold text-sm">+${ref.earned}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}