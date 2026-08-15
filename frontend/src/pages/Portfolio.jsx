import React, { useEffect, useState } from 'react'
import { useWallet } from '../context/WalletContext'
import { TrendingUp, TrendingDown, Wallet, Copy, Check } from 'lucide-react'

export default function Portfolio() {
  const { walletAddress, balance, tokens, loading, connectWallet, disconnectWallet } = useWallet()
  const [copied, setCopied] = useState(false)
  const [totalValue, setTotalValue] = useState(0)

  useEffect(() => {
    if (tokens.length > 0) {
      const total = tokens.reduce((acc, t) => acc + (t.value || 0), 0) + balance * 150 // SOL ~$150
      setTotalValue(total)
    }
  }, [tokens, balance])

  const copyAddress = () => {
    if (walletAddress) {
      navigator.clipboard.writeText(walletAddress)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  if (!walletAddress) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center animate-float">
          <Wallet size={40} className="text-primary" />
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Подключи кошелёк</h2>
          <p className="text-gray-400">Отслеживай мем-коины и получай сигналы</p>
        </div>
        <button
          onClick={connectWallet}
          className="px-8 py-4 bg-gradient-to-r from-primary to-secondary rounded-xl font-bold text-lg hover:opacity-90 transition-all active:scale-95"
        >
          Подключить Phantom
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Wallet Card */}
      <div className="glass rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <span className="text-gray-400 text-sm">Твой кошелёк</span>
          <button 
            onClick={disconnectWallet}
            className="text-xs text-danger hover:underline"
          >
            Отключить
          </button>
        </div>

        <div className="flex items-center gap-2 mb-4">
          <span className="text-sm text-gray-300 font-mono">
            {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
          </span>
          <button onClick={copyAddress} className="text-primary">
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </button>
        </div>

        <div className="flex items-end gap-2">
          <span className="text-3xl font-bold">${totalValue.toFixed(2)}</span>
          <span className="text-success text-sm mb-1 flex items-center gap-1">
            <TrendingUp size={14} /> +12.5%
          </span>
        </div>
        <p className="text-gray-400 text-sm mt-1">{balance.toFixed(4)} SOL</p>
      </div>

      {/* Tokens List */}
      <div className="glass rounded-2xl p-4">
        <h3 className="font-bold mb-3">Твои мем-коины</h3>

        {loading ? (
          <div className="text-center py-8 text-gray-400">Загрузка...</div>
        ) : tokens.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <p>Пока нет токенов</p>
            <p className="text-sm mt-1">Купи первый мем-коин во вкладке "Своп"</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tokens.map((token, idx) => (
              <div key={idx} className="flex items-center justify-between p-3 bg-dark/50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                    {token.symbol?.[0]}
                  </div>
                  <div>
                    <p className="font-bold">{token.symbol}</p>
                    <p className="text-xs text-gray-400">{token.name}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold">${token.value?.toFixed(2)}</p>
                  <p className={`text-xs flex items-center gap-1 justify-end ${
                    token.change24h >= 0 ? 'text-success' : 'text-danger'
                  }`}>
                    {token.change24h >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                    {token.change24h?.toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <a href="#/swap" className="glass rounded-xl p-4 text-center hover:bg-primary/10 transition-all">
          <TrendingUp size={24} className="mx-auto mb-2 text-primary" />
          <p className="font-bold text-sm">Купить</p>
        </a>
        <a href="#/signals" className="glass rounded-xl p-4 text-center hover:bg-secondary/10 transition-all">
          <Radio size={24} className="mx-auto mb-2 text-secondary" />
          <p className="font-bold text-sm">Сигналы</p>
        </a>
      </div>
    </div>
  )
}