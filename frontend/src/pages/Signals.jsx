import React, { useState, useEffect } from 'react'
import { Radio, Shield, AlertTriangle, TrendingUp, Clock, Zap } from 'lucide-react'

const MOCK_SIGNALS = [
  {
    id: 1,
    symbol: 'BONK',
    name: 'Bonk',
    address: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
    price: 0.00001234,
    change24h: 45.2,
    liquidity: 1250000,
    holders: 15234,
    age: '2ч',
    score: 87,
    risk: 'medium',
    reason: 'Высокая ликвидность, растущее комьюнити, dev активен',
    timestamp: Date.now() - 3600000
  },
  {
    id: 2,
    symbol: 'WIF',
    name: 'Dogwifhat',
    address: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm',
    price: 1.85,
    change24h: -12.5,
    liquidity: 890000,
    holders: 8750,
    age: '5ч',
    score: 45,
    risk: 'high',
    reason: 'Dev продал 60% за 30 минут, ликвидность падает',
    timestamp: Date.now() - 7200000
  },
  {
    id: 3,
    symbol: 'POPCAT',
    name: 'Popcat',
    address: '7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr',
    price: 0.45,
    change24h: 125.8,
    liquidity: 2100000,
    holders: 22100,
    age: '30мин',
    score: 92,
    risk: 'low',
    reason: 'Топовая ликвидность, сильный тренд, проверенный токен',
    timestamp: Date.now() - 1800000
  }
]

function RiskBadge({ risk, score }) {
  const colors = {
    low: 'bg-success/20 text-success',
    medium: 'bg-yellow-500/20 text-yellow-400',
    high: 'bg-danger/20 text-danger'
  }

  return (
    <div className={`px-2 py-1 rounded-lg text-xs font-bold ${colors[risk]}`}>
      {score}/100
    </div>
  )
}

export default function Signals() {
  const [signals, setSignals] = useState(MOCK_SIGNALS)
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(false)

  const fetchSignals = async () => {
    setLoading(true)
    try {
      // В реальности тут будет запрос к бэкенду
      // const res = await fetch('https://YOUR_BACKEND/api/signals')
      // const data = await res.json()
      // setSignals(data)

      // Сейчас используем мок + рандомизация
      setSignals(prev => prev.map(s => ({
        ...s,
        change24h: s.change24h + (Math.random() - 0.5) * 5
      })))
    } catch (err) {
      console.error(err)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchSignals()
    const interval = setInterval(fetchSignals, 30000) // Обновление каждые 30 сек
    return () => clearInterval(interval)
  }, [])

  const filtered = filter === 'all' 
    ? signals 
    : signals.filter(s => s.risk === filter)

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Radio size={20} className="text-primary" />
          <h2 className="text-xl font-bold">Сигналы</h2>
        </div>
        <div className="flex items-center gap-1 text-success text-sm">
          <Zap size={14} />
          <span>Live</span>
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {['all', 'low', 'medium', 'high'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
              filter === f 
                ? 'bg-primary text-white' 
                : 'glass text-gray-400 hover:text-white'
            }`}
          >
            {f === 'all' ? 'Все' : f === 'low' ? 'Безопасные' : f === 'medium' ? 'Средние' : 'Рискованные'}
          </button>
        ))}
      </div>

      {/* Signals List */}
      <div className="space-y-3">
        {loading && signals.length === 0 && (
          <div className="text-center py-12 text-gray-400">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p>Сканируем блокчейн...</p>
          </div>
        )}

        {filtered.map(signal => (
          <div key={signal.id} className="glass rounded-2xl p-4 space-y-3">
            {/* Top Row */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 flex items-center justify-center text-lg font-bold">
                  {signal.symbol[0]}
                </div>
                <div>
                  <h3 className="font-bold text-lg">{signal.symbol}</h3>
                  <p className="text-xs text-gray-400">{signal.name}</p>
                </div>
              </div>
              <RiskBadge risk={signal.risk} score={signal.score} />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="bg-dark/50 rounded-lg p-2">
                <p className={`font-bold ${signal.change24h >= 0 ? 'text-success' : 'text-danger'}`}>
                  {signal.change24h >= 0 ? '+' : ''}{signal.change24h.toFixed(1)}%
                </p>
                <p className="text-xs text-gray-400">24ч</p>
              </div>
              <div className="bg-dark/50 rounded-lg p-2">
                <p className="font-bold">${(signal.liquidity / 1e6).toFixed(1)}M</p>
                <p className="text-xs text-gray-400">Ликвидность</p>
              </div>
              <div className="bg-dark/50 rounded-lg p-2">
                <p className="font-bold">{signal.holders.toLocaleString()}</p>
                <p className="text-xs text-gray-400">Холдеры</p>
              </div>
            </div>

            {/* AI Analysis */}
            <div className="bg-primary/5 border border-primary/20 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-1">
                <Shield size={14} className="text-primary" />
                <span className="text-xs text-primary font-bold">AI Анализ</span>
              </div>
              <p className="text-sm text-gray-300">{signal.reason}</p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <a 
                href={`#/swap?token=${signal.address}`}
                className="flex-1 py-3 bg-gradient-to-r from-primary to-secondary rounded-xl font-bold text-center hover:opacity-90 transition-all active:scale-95"
              >
                Купить
              </a>
              <button 
                onClick={() => navigator.clipboard.writeText(signal.address)}
                className="px-4 py-3 glass rounded-xl hover:bg-primary/10 transition-all"
              >
                <Copy size={18} />
              </button>
            </div>

            <div className="flex items-center gap-1 text-xs text-gray-500">
              <Clock size={12} />
              <span>{signal.age} назад</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}