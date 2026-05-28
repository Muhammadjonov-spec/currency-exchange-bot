require("dotenv").config()
const express = require("express")
const { Telegraf } = require("telegraf")
const config = require("./config/bot.config")
const { setupHandlers } = require("./handlers/handler")

const app = express()
const bot = new Telegraf(config.botToken) // config.botToken ishlatilsin

setupHandlers(bot)

app.use(express.json())


app.get('/', (req, res) => {
  res.send('✅ Valyuta boti ishlamoqda!')
})


app.get('/ping', (req, res) => {
  res.send('pong')
})


const WEBHOOK_PATH = `/webhook/${config.botToken}`
app.post(WEBHOOK_PATH, (req, res) => {
  bot.handleUpdate(req.body, res)
})


const setupWebhook = async () => {
  const webhookUrl = process.env.WEBHOOK_URL
  if (!webhookUrl) {
    console.log('WEBHOOK_URL aniqlanmagan, polling rejimida ishga tushiriladi')

    bot.launch({ dropPendingUpdates: true })
    return
  }
  
  const fullWebhookUrl = `${webhookUrl}${WEBHOOK_PATH}`
  await bot.telegram.setWebhook(fullWebhookUrl)
  console.log(`Webhook o'rnatildi: ${fullWebhookUrl}`)
}

const PORT = config.port || 3000

app.listen(PORT, async () => {
  console.log(`Server ${PORT}-portda ishlamoqda`)
  await setupWebhook()
})


process.once('SIGINT', () => {
  bot.telegram.deleteWebhook()
  bot.stop('SIGINT')
  process.exit(0)
})
process.once('SIGTERM', () => {
  bot.telegram.deleteWebhook()
  bot.stop('SIGTERM')
  process.exit(0)
})