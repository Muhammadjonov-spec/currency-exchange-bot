require("dotenv").config()

const config={
  botToken: process.env.BOT_TOKEN,
  apiKey: process.env.FCS_API_KEY,
  port: process.env.PORT || 3000,
  apiUrl: 'https://fcsapi.com/api-v3/forex/latest',
}

module.exports=config