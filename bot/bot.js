const TelegramBot = require('node-telegram-bot-api')
const axios = require('axios')
require('dotenv').config()

const token = process.env.TELEGRAM_BOT_TOKEN
const webappUrl = process.env.WEBAPP_URL || 'https://your-app.vercel.app'

const bot = new TelegramBot(token, { polling: true })

// Команда /start
bot.onText(/\/start(\s+(.+))?/, async (msg, match) => {
  const chatId = msg.chat.id
  const referrerCode = match[2] // Реферальный код из ссылки

  const user = msg.from
  const username = user.username || user.first_name

  // Регистрация реферала (если есть код)
  if (referrerCode) {
    try {
      await axios.post(`${process.env.BACKEND_URL || 'http://localhost:3000'}/api/referrals/register`, {
        telegramId: user.id,
        referrerCode: referrerCode
      })
    } catch (err) {
      console.log('Referral register error:', err.message)
    }
  }

  // Приветственное сообщение
  const welcomeText = `
🚀 <b>Добро пожаловать в MemeRadar!</b>

Твой персональный трекер мем-коинов на Solana.

<b>Что умеет бот:</b>
📊 Отслеживание портфеля в реальном времени
📡 AI-фильтрованные сигналы новых токенов
🔄 Свопы через Jupiter с минимальной комиссией
💰 Реферальная программа (до 40% от комиссий)

<b>Как начать:</b>
1. Открой Mini App кнопкой ниже
2. Подключи Phantom/Solflare кошелёк
3. Получай сигналы и зарабатывай!

${referrerCode ? '✅ Ты пришёл по реферальной ссылке' : ''}
  `.trim()

  const keyboard = {
    inline_keyboard: [
      [{
        text: '🚀 Открыть MemeRadar',
        web_app: { url: webappUrl }
      }],
      [
        { text: '📢 Наш канал', url: 'https://t.me/memeradar_channel' },
        { text: '💬 Чат', url: 'https://t.me/memeradar_chat' }
      ]
    ]
  }

  await bot.sendMessage(chatId, welcomeText, {
    parse_mode: 'HTML',
    reply_markup: keyboard
  })
})

// Команда /signals - быстрые сигналы
bot.onText(/\/signals/, async (msg) => {
  const chatId = msg.chat.id

  try {
    const res = await axios.get(`${process.env.BACKEND_URL || 'http://localhost:3000'}/api/signals`)
    const signals = res.data.slice(0, 5)

    let text = '📡 <b>Топ сигналы (обновлено только что)</b>\n\n'

    signals.forEach((s, i) => {
      const emoji = s.score >= 80 ? '🟢' : s.score >= 50 ? '🟡' : '🔴'
      text += `${emoji} <b>${s.symbol}</b> | ${s.score}/100\n`
      text += `   💰 $${s.price.toFixed(6)} | 24ч: ${s.change24h >= 0 ? '+' : ''}${s.change24h.toFixed(1)}%\n`
      text += `   💧 Ликвидность: $${(s.liquidity / 1e6).toFixed(1)}M\n\n`
    })

    text += '\n🚀 Открой Mini App для покупки!'

    await bot.sendMessage(chatId, text, {
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [[{
          text: '📱 Открыть Mini App',
          web_app: { url: webappUrl }
        }]]
      }
    })
  } catch (err) {
    bot.sendMessage(chatId, '❌ Ошибка загрузки сигналов. Попробуй позже.')
  }
})

// Команда /referral
bot.onText(/\/referral/, async (msg) => {
  const chatId = msg.chat.id
  const user = msg.from
  const code = `MEME${user.id}`

  const text = `
💰 <b>Реферальная программа</b>

Твоя ссылка:
<code>https://t.me/${bot.options.username}?start=${code}</code>

<b>Система уровней:</b>
🥉 Bronze (0 рефералов) → 20%
🥈 Silver (10 рефералов) → 25%
🥇 Gold (50 рефералов) → 30%
💎 Platinum (200 рефералов) → 40%

<b>Как работает:</b>
Каждый раз когда твой реферал делает своп — ты получаешь % от комиссии платформы.

Поделись ссылкой и начни зарабатывать! 🚀
  `.trim()

  await bot.sendMessage(chatId, text, {
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [[{
        text: '📋 Копировать ссылку',
        callback_data: 'copy_ref'
      }]]
    }
  })
})

// Callback обработчики
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id

  if (query.data === 'copy_ref') {
    const code = `MEME${query.from.id}`
    await bot.answerCallbackQuery(query.id, {
      text: 'Ссылка скопирована!',
      show_alert: true
    })
  }
})

// Обработка ошибок
bot.on('polling_error', (err) => {
  console.error('Polling error:', err.message)
})

console.log('🤖 MemeRadar Bot started!')
console.log('Commands: /start, /signals, /referral')