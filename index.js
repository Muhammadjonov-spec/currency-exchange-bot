require("dotenv").config()
const express=require("express")
const {Telegraf}=require("telegraf")
const config=require("./config/bot.config")
const { message } = require("telegraf/filters")
const {setupHandlers}=require("./handlers/handler")

const app=express()
const bot=new Telegraf(process.env.BOT_TOKEN)
setupHandlers(bot)

app.get('/', (req, res) => {
  res.send('✅ Valyuta boti ishlamoqda!');
});

const API_KEY = process.env.FCS_API_KEY;
const userStates={}

// bot.command("help", async(ctx)=>{
//   return ctx.reply("ozingizga kerakli valyutani tanlang va kerakli natijani oling")
// })
// bot.command("setting", async(ctx)=>{
//   return ctx.reply("Tez orada bu funksiyani kiritamiz")
// }) 
// bot.command("kurs",async(ctx)=>{
//   const message = ctx.message.text;
//   const parts = message.split(' ');
//   if(parts.length!==3){
//     return ctx.reply('❌ Iltimos, valyutalarni to`g`ri kiriting: `/kurs USD UZS`')
//   }
//   const fromCurrency = parts[1];
//   const toCurrency = parts[2];
//   await ctx.sendChatAction("typing")

//   const result= await getExchangeRate(fromCurrency, toCurrency)
//   if(result.success){
//     ctx.reply(
//       `💱 **${result.from}/${result.to}** valyuta kursi:\n\n` +
//       `📊 **Joriy kurs:** 1 ${result.from} = ${result.rate} ${result.to}\n` +
//       `📈 **Eng yuqori:** ${result.high}\n` +
//       `📉 **Eng past:** ${result.low}\n` +
//       `🔄 **O'zgarish:** ${result.change}\n` +
//       `🕒 **Yangilangan:** ${result.time}`,
//       { parse_mode: 'Markdown' }
//     )
//   }else{
//     ctx.reply(`❌ Xatolik: ${result.message}`)
//   }
// })

// bot.command("valyutalar", (ctx)=>{
//   return ctx.reply(
//     '🌍 **Mavjud valyutalar ro‘yxati:**\n\n' +
//     '`USD` – AQSh dollari\n' +
//     '`EUR` – Yevro\n' +
//     '`GBP` – Britaniya funti\n' +
//     '`JPY` – Yaponiya iyenasi\n' +
//     '`UZS` – O‘zbek so‘mi\n' +
//     '`RUB` – Rossiya rubli\n' +
//     '`CNY` – Xitoy yuani\n' +
//     '`KRW` – Janubiy Koreya voni\n\n' +
//     '_Masalan:_ `/kurs USD UZS`',
//     { parse_mode: 'Markdown' }
//   )
// })

// const getExchangeRate=async(fromCurrency, toCurrency)=>{
//       try {
//         const from = String(fromCurrency || '').trim().toUpperCase()
//         const to = String(toCurrency || '').trim().toUpperCase()

//         if (!from || !to) {
//           return {
//             success: false,
//             message: 'Valyuta kodlari to`g`ri kiritilmagan'
//           }
//         }

//         const url = `https://fcsapi.com/api-v3/forex/latest?symbol=${from}/${to}&access_key=${API_KEY}`;

//         const response= await axios.get(url)
//         if(response.data.status==true){
//           const currencyData=response.data.response
//           const pair=Object.values(currencyData)[0]

//           return{
//             success:true, from:from, to:to, rate:pair.c,
//             high:pair.h, low:pair.l, change:pair.ch, time:pair.t
//           }
//         }else{
//           return{success:false,
//             message:"Valyuta topilmadi"
//           }
//         }
//       } catch (error) {
//         console.error('API xatosi:', error.message);
//     return {
//       success: false,
//       message: 'API bilan bog`lanishda xatolik yuz berdi'
//     };
//       }
// }

// bot.start((ctx)=>{
//   ctx.reply(
//     '💱 **Valyutalar kursi boti**\n\n' +
//     'Quyidagi buyruqlardan foydalaning:\n\n' +
//     '💰 `/kurs USD UZS` – dollar → so‘m kursi\n' +
//     '💰 `/kurs EUR USD` – yevro → dollar kursi\n' +
//     '📋 `/valyutalar` – mavjud valyutalar ro‘yxati',
//     { parse_mode: 'Markdown' }
//   )
// })
const setupWebhook=async()=>{
  if (process.env.WEBHOOK_URL) {
    await bot.telegram.setWebhook(`${process.env.WEBHOOK_URL}/bot${process.env.BOT_TOKEN}`)
    console.log('Webhook o\'rnatildi')
  }
  console.log('bot ishlayabdi')
}

const WEBHOOK_PATH=`/bot${process.env.BOT_TOKEN}`
const PORT = process.env.PORT || 3000;

app.listen(config.port, async () => {
  await setupWebhook();
  console.log(`Server ${config.port}-portda ishlamoqda`);
});

bot.launch({ dropPendingUpdates: true })

process.once('SIGINT', () => bot.stop('SIGINT'))
process.once('SIGTERM', () => bot.stop('SIGTERM'))