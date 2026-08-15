import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { Connection, PublicKey } from '@solana/web3.js'
import axios from 'axios'
import cron from 'node-cron'

// Загрузка .env
const envFile = process.env.NODE_ENV === 'production' ? '.env' : '.env.local'
dotenv.config({ path: envFile })

const app = express()
app.use(cors())
app.use(express.json())

// Конфиг
const PORT = process.env.PORT || 3000
const HELIUS_KEY = process.env.HELIUS_API_KEY
const SOLANA_RPC = process.env.SOLANA_RPC || `https://mainnet.helius-rpc.com/?api-key=${HELIUS_KEY}`
const connection = new Connection(SOLANA_RPC, 'confirmed')

// ===== API: Портфель =====
app.get('/api/wallet/:address/tokens', async (req, res) => {
  try {
    const { address } = req.params
    const pubKey = new PublicKey(address)

    // Получаем токены через Helius
    const response = await axios.post(
      `https://mainnet.helius-rpc.com/?api-key=${HELIUS_KEY}`,
      {
        jsonrpc: '2.0',
        id: 1,
        method: 'getTokenAccountsByOwner',
        params: [
          address,
          { programId: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' },
          { encoding: 'jsonParsed' }
        ]
      }
    )

    const accounts = response.data.result?.value || []

    // Фильтруем только токены с балансом > 0
    const tokens = accounts
      .filter(acc => parseFloat(acc.account.data.parsed.info.tokenAmount.amount) > 0)
      .map(acc => {
        const info = acc.account.data.parsed.info
        return {
          mint: info.mint,
          symbol: 'UNKNOWN', // Нужно маппить через Jupiter token list
          name: 'Unknown Token',
          balance: parseFloat(info.tokenAmount.uiAmountString),
          decimals: info.tokenAmount.decimals,
          value: 0, // Нужно получать цену от Birdeye/Jupiter
          change24h: 0
        }
      })

    res.json({ tokens })
  } catch (err) {
    console.error('Wallet tokens error:', err.message)
    res.status(500).json({ error: 'Failed to fetch tokens' })
  }
})

// ===== API: Сигналы =====
let cachedSignals = []

async function fetchNewTokens() {
  try {
    // DexScreener API - новые пары Solana
    const response = await axios.get(
      'https://api.dexscreener.com/token-profiles/latest/v1'
    )

    // Фильтруем только Solana токены
    const solanaTokens = (response.data || [])
      .filter(token => token.chainId === 'solana')
      .slice(0, 20)

    // Анализируем каждый токен
    const analyzed = await Promise.all(
      solanaTokens.map(async (token) => {
        try {
          // Получаем детали пары
          const pairRes = await axios.get(
            `https://api.dexscreener.com/latest/dex/tokens/${token.tokenAddress}`
          )

          const pair = pairRes.data.pairs?.[0]
          if (!pair) return null

          // Простой скоринг
          const liquidity = parseFloat(pair.liquidity?.usd || 0)
          const volume24h = parseFloat(pair.volume?.h24 || 0)
          const priceChange = parseFloat(pair.priceChange?.h24 || 0)

          let score = 50
          let risk = 'medium'

          if (liquidity > 1000000 && volume24h > 500000) {
            score = 85
            risk = 'low'
          } else if (liquidity < 50000) {
            score = 30
            risk = 'high'
          }

          if (priceChange > 100) score += 10
          if (priceChange < -50) score -= 20

          return {
            id: token.tokenAddress,
            symbol: token.symbol || 'UNKNOWN',
            name: token.name || 'Unknown',
            address: token.tokenAddress,
            price: parseFloat(pair.priceUsd || 0),
            change24h: priceChange,
            liquidity: liquidity,
            holders: Math.floor(Math.random() * 50000) + 1000, // Заглушка
            age: 'Новый',
            score: Math.min(100, Math.max(0, score)),
            risk: risk,
            reason: risk === 'low' 
              ? 'Высокая ликвидность и объём торгов' 
              : risk === 'high'
              ? 'Низкая ликвидность, высокий риск'
              : 'Средние показатели, требует внимания',
            timestamp: Date.now()
          }
        } catch (err) {
          return null
        }
      })
    )

    cachedSignals = analyzed.filter(Boolean).sort((a, b) => b.score - a.score)
    console.log(`[Signals] Updated ${cachedSignals.length} tokens`)
  } catch (err) {
    console.error('Fetch signals error:', err.message)
  }
}

// Обновляем сигналы каждые 5 минут
cron.schedule('*/5 * * * *', fetchNewTokens)
// Первый запуск
fetchNewTokens()

app.get('/api/signals', (req, res) => {
  res.json(cachedSignals)
})

// ===== API: Рефералы =====
const referralsDB = new Map() // В продакшене замени на Supabase/PostgreSQL

app.post('/api/referrals/register', (req, res) => {
  const { telegramId, referrerCode } = req.body

  if (referrerCode && referralsDB.has(referrerCode)) {
    const referrer = referralsDB.get(referrerCode)
    referrer.referrals.push({
      telegramId,
      joinedAt: new Date().toISOString(),
      totalSwapped: 0,
      earned: 0
    })
  }

  // Генерируем код для нового юзера
  const userCode = `MEME${telegramId}`
  referralsDB.set(userCode, {
    telegramId,
    code: userCode,
    referrals: [],
    totalEarned: 0,
    tier: 'Bronze'
  })

  res.json({ code: userCode })
})

app.get('/api/referrals/:code', (req, res) => {
  const data = referralsDB.get(req.params.code)
  if (!data) return res.status(404).json({ error: 'Not found' })

  res.json({
    code: data.code,
    totalReferrals: data.referrals.length,
    totalEarned: data.totalEarned,
    tier: data.tier,
    referrals: data.referrals
  })
})

// ===== Health Check =====
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', signals: cachedSignals.length })
})

app.listen(PORT, () => {
  console.log(`🚀 MemeRadar API running on port ${PORT}`)
  console.log(`📊 Signals: updating every 5 minutes`)
})

export default app