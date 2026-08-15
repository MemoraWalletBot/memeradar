import React, { useState, useEffect } from 'react'
import { useWallet } from '../context/WalletContext'
import { ArrowDownUp, AlertCircle, Zap, Settings } from 'lucide-react'

const SOL_MINT = 'So11111111111111111111111111111111111111112'
const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v'

// Популярные мем-коины
const POPULAR_TOKENS = [
  { symbol: 'SOL', name: 'Solana', mint: SOL_MINT, logo: '◎' },
  { symbol: 'USDC', name: 'USD Coin', mint: USDC_MINT, logo: '$' },
  { symbol: 'BONK', name: 'Bonk', mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263', logo: '🐕' },
  { symbol: 'WIF', name: 'Dogwifhat', mint: 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm', logo: '🎩' },
  { symbol: 'POPCAT', name: 'Popcat', mint: '7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr', logo: '🐱' },
  { symbol: 'PEPE', name: 'Pepe', mint: '2zyD5CaFL7vDbwMZ9jtr6d3p4J2K3zF1J8z7PnrnRJjz', logo: '🐸' },
]

export default function Swap() {
  const { walletAddress, connectWallet } = useWallet()
  const [fromToken, setFromToken] = useState(POPULAR_TOKENS[0])
  const [toToken, setToToken] = useState(POPULAR_TOKENS[2])
  const [amount, setAmount] = useState('')
  const [quote, setQuote] = useState(null)
  const [loading, setLoading] = useState(false)
  const [slippage, setSlippage] = useState(1)
  const [showSettings, setShowSettings] = useState(false)
  const [txStatus, setTxStatus] = useState(null)

  // Jupiter API endpoints
  const JUPITER_QUOTE_API = 'https://quote-api.jup.ag/v6/quote'
  const JUPITER_SWAP_API = 'https://quote-api.jup.ag/v6/swap'

  // Твои реферальные настройки (ЗАМЕНИ!)
  const PLATFORM_FEE_BPS = 50 // 0.5% комиссия
  const FEE_ACCOUNT = 'YOUR_FEE_WALLET_ADDRESS' // Замени на свой Solana адрес

  const getQuote = async () => {
    if (!amount || parseFloat(amount) <= 0) return

    setLoading(true)
    try {
      const url = new URL(JUPITER_QUOTE_API)
      url.searchParams.append('inputMint', fromToken.mint)
      url.searchParams.append('outputMint', toToken.mint)
      url.searchParams.append('amount', (parseFloat(amount) * 1e9).toString())
      url.searchParams.append('slippageBps', (slippage * 100).toString())
      url.searchParams.append('platformFeeBps', PLATFORM_FEE_BPS.toString())

      const res = await fetch(url.toString())
      const data = await res.json()

      if (data.error) {
        console.error('Quote error:', data.error)
        setQuote(null)
      } else {
        setQuote(data)
      }
    } catch (err) {
      console.error(err)
      setQuote(null)
    }
    setLoading(false)
  }

  useEffect(() => {
    const timeout = setTimeout(getQuote, 500)
    return () => clearTimeout(timeout)
  }, [amount, fromToken, toToken, slippage])

  const executeSwap = async () => {
    if (!walletAddress || !quote) return

    setTxStatus('pending')
    try {
      const res = await fetch(JUPITER_SWAP_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteResponse: quote,
          userPublicKey: walletAddress,
          feeAccount: FEE_ACCOUNT,
          wrapAndUnwrapSol: true,
          priorityLevel: 'high'
        })
      })

      const data = await res.json()

      if (data.error) {
        throw new Error(data.error)
      }

      // Подпись транзакции через кошелёк
      if (window.solana?.isPhantom) {
        const tx = await window.solana.signAndSendTransaction(data.swapTransaction)
        setTxStatus('success')
        setTimeout(() => setTxStatus(null), 5000)
      }
    } catch (err) {
      console.error('Swap error:', err)
      setTxStatus('error')
      setTimeout(() => setTxStatus(null), 5000)
    }
  }

  const switchTokens = () => {
    setFromToken(toToken)
    setToToken(fromToken)
    setQuote(null)
  }

  if (!walletAddress) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6">
        <ArrowDownUp size={48} className="text-primary" />
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Обмен токенов</h2>
          <p className="text-gray-400">Подключи кошелёк для свопа</p>
        </div>
        <button
          onClick={connectWallet}
          className="px-8 py-4 bg-gradient-to-r from-primary to-secondary rounded-xl font-bold hover:opacity-90 transition-all"
        >
          Подключить кошелёк
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Обмен</h2>
        <button 
          onClick={() => setShowSettings(!showSettings)}
          className="p-2 glass rounded-lg hover:bg-primary/10"
        >
          <Settings size={18} />
        </button>
      </div>

      {/* Settings */}
      {showSettings && (
        <div className="glass rounded-xl p-4 space-y-3">
          <p className="text-sm text-gray-400">Slippage (проскальзывание)</p>
          <div className="flex gap-2">
            {[0.5, 1, 2, 5].map(s => (
              <button
                key={s}
                onClick={() => setSlippage(s)}
                className={`flex-1 py-2 rounded-lg text-sm font-bold transition-all ${
                  slippage === s ? 'bg-primary' : 'bg-dark/50 hover:bg-primary/20'
                }`}
              >
                {s}%
              </button>
            ))}
          </div>
        </div>
      )}

      {/* From Token */}
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Отдаёшь</span>
          <span className="text-xs text-gray-500">Баланс: 0.00</span>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={fromToken.mint}
            onChange={(e) => setFromToken(POPULAR_TOKENS.find(t => t.mint === e.target.value))}
            className="bg-dark/50 rounded-xl px-3 py-2 text-sm font-bold border border-primary/20 focus:border-primary outline-none"
          >
            {POPULAR_TOKENS.map(t => (
              <option key={t.mint} value={t.mint}>{t.logo} {t.symbol}</option>
            ))}
          </select>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.0"
            className="flex-1 bg-transparent text-right text-2xl font-bold outline-none placeholder:text-gray-600"
          />
        </div>
      </div>

      {/* Switch Button */}
      <div className="flex justify-center -my-2 relative z-10">
        <button 
          onClick={switchTokens}
          className="p-3 bg-primary rounded-full hover:scale-110 transition-transform shadow-lg shadow-primary/30"
        >
          <ArrowDownUp size={20} />
        </button>
      </div>

      {/* To Token */}
      <div className="glass rounded-2xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">Получаешь</span>
        </div>
        <div className="flex items-center gap-3">
          <select 
            value={toToken.mint}
            onChange={(e) => setToToken(POPULAR_TOKENS.find(t => t.mint === e.target.value))}
            className="bg-dark/50 rounded-xl px-3 py-2 text-sm font-bold border border-secondary/20 focus:border-secondary outline-none"
          >
            {POPULAR_TOKENS.map(t => (
              <option key={t.mint} value={t.mint}>{t.logo} {t.symbol}</option>
            ))}
          </select>
          <div className="flex-1 text-right">
            {loading ? (
              <span className="text-gray-500">Загрузка...</span>
            ) : quote ? (
              <span className="text-2xl font-bold">
                {(parseInt(quote.outAmount) / 1e9).toFixed(6)}
              </span>
            ) : (
              <span className="text-2xl text-gray-600">0.0</span>
            )}
          </div>
        </div>
      </div>

      {/* Quote Details */}
      {quote && (
        <div className="glass rounded-xl p-3 space-y-2 text-sm">
          <div className="flex justify-between text-gray-400">
            <span>Курс</span>
            <span>1 {fromToken.symbol} ≈ {(parseInt(quote.outAmount) / parseInt(quote.inAmount)).toFixed(6)} {toToken.symbol}</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Комиссия платформы</span>
            <span className="text-primary">{PLATFORM_FEE_BPS / 100}%</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>Маршрут</span>
            <span className="text-success">{quote.routePlan?.length || 1} hop(s)</span>
          </div>
        </div>
      )}

      {/* Swap Button */}
      <button
        onClick={executeSwap}
        disabled={!quote || loading || txStatus === 'pending'}
        className={`w-full py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 ${
          txStatus === 'success' 
            ? 'bg-success' 
            : txStatus === 'error'
            ? 'bg-danger'
            : txStatus === 'pending'
            ? 'bg-yellow-500 animate-pulse'
            : 'bg-gradient-to-r from-primary to-secondary hover:opacity-90'
        }`}
      >
        {txStatus === 'success' ? '✓ Успешно!' : 
         txStatus === 'error' ? '✗ Ошибка' :
         txStatus === 'pending' ? 'Подписываем...' :
         !quote ? 'Введите сумму' : `Обменять ${fromToken.symbol} → ${toToken.symbol}`}
      </button>

      {/* Info */}
      <div className="flex items-start gap-2 text-xs text-gray-500">
        <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
        <p>Транзакции выполняются через Jupiter Aggregator. Комиссия 0.5% идёт на развитие платформы.</p>
      </div>
    </div>
  )
}