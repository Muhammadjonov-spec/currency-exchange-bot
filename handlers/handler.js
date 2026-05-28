const { Markup } = require("telegraf")
const axios = require("axios")
const config = require("../config/bot.config")
const currencies = require("../currencies/currency")
const { formatNumber } = require("../helpers/helper")

const userStates = {}

const getExchangeRate = async (fromCurrency, toCurrency) => {
  try {
    const from = String(fromCurrency || "").trim().toUpperCase()
    const to = String(toCurrency || "").trim().toUpperCase()

    if (!from || !to) {
      return { success: false, message: "Valyuta kodlari to‘g‘ri kiritilmagan" }
    }

    const url = `${config.apiUrl}?symbol=${from}/${to}&access_key=${config.apiKey}`
    const response = await axios.get(url)

    if (response.data && response.data.status === true) {
      const currencyData = response.data.response || {}
      const pair = Object.values(currencyData)[0] || {}

      return {
        success: true,
        from,
        to,
        rate: parseFloat(pair.c) || 0,
        high: parseFloat(pair.h) || 0,
        low: parseFloat(pair.l) || 0,
        change: pair.ch || 0,
        time: pair.t || ""
      }
    }

    return { success: false, message: "Valyuta topilmadi" }
  } catch (error) {
    console.error("API xatosi:", error.message)
    return { success: false, message: "API bilan bog‘lanishda xatolik yuz berdi" }
  }
}

const setupHandlers = (bot) => {
  bot.start((ctx) => {
    const userId = ctx.from.id
    userStates[userId] = { step: "select_from" }

    return ctx.reply(
      "💱 **Valyuta konvertatsiya boti**\n\n" +
      "1️⃣ **Qaysi valyutadan** konvertatsiya qilmoqchisiz?\n\n" +
      "_Yoki buyruqlardan foydalaning:_\n" +
      "📊 `/kurs USD UZS` – kursni ko‘rish\n" +
      "💰 `/convert 100 USD UZS` – konvertatsiya qilish\n" +
      "📋 `/valyutalar` – valyutalar ro‘yxati",
      {
        parse_mode: 'Markdown',
        reply_markup: Markup.keyboard([
          ['🇺🇸 USD', '🇪🇺 EUR'],
          ['🇺🇿 UZS', '🇷🇺 RUB'],
          ['🇬🇧 GBP', '🇯🇵 JPY']
        ]).resize().reply_markup
      }
    )
  })
  bot.help((ctx) => {
    ctx.reply(
      '💱 **Valyuta konvertatsiya boti**\n\n' +
      '**Interaktiv usul:**\n' +
      '1️⃣ /start ni bosing\n' +
      '2️⃣ Valyutalarni tugmalardan tanlang\n' +
      '3️⃣ Summani kiriting\n\n' +
      '**Buyruqlar orqali:**\n' +
      '📊 `/kurs USD UZS` – kursni ko‘rish\n' +
      '💰 `/convert 100 USD UZS` – konvertatsiya qilish\n' +
      '📋 `/valyutalar` – valyutalar ro‘yxati\n\n' +
      '❌ `/cancel` – amalni bekor qilish',
      { parse_mode: 'Markdown' }
    );
  });
  bot.command('kurs', async (ctx) => {

    const message = ctx.message.text;
    const parts = message.split(' ');
    
    if (parts.length !== 3) {
      return ctx.reply(
        '❌ Iltimos, valyutalarni to‘g‘ri kiriting:\n\n' +
        '📌 `/kurs USD UZS`\n' +
        '📌 `/kurs EUR USD`',
        { parse_mode: 'Markdown' }
      );
    }
    
    const fromCurrency = parts[1];
    const toCurrency = parts[2];
    

    await ctx.sendChatAction('typing');
    

    const result = await getExchangeRate(fromCurrency, toCurrency);
    
    if (result.success) {
      ctx.reply(
        `💱 **${result.from}/${result.to}** valyuta kursi:\n\n` +
        `📊 **Joriy kurs:** 1 ${result.from} = ${formatNumber(result.rate)} ${result.to}\n` +
        `📈 **Eng yuqori:** ${formatNumber(result.high)}\n` +
        `📉 **Eng past:** ${formatNumber(result.low)}\n\n` +
        `🔄 Konvertatsiya qilish uchun: \`/convert MIQDOR ${result.from} ${result.to}\`\n` +
        `📌 _Masalan:_ \`/convert 100 ${result.from} ${result.to}\``,
        { parse_mode: 'Markdown' }
      );
    } else {
      ctx.reply(`❌ Xatolik: ${result.message}`);
    }
  });
  bot.command('convert', async (ctx) => {

    const message = ctx.message.text;
    const parts = message.split(' ');
    
    if (parts.length !== 4) {
      return ctx.reply(
        '❌ Iltimos, to‘g‘ri formatda yozing:\n\n' +
        '📌 `/convert 100 USD UZS`\n' +
        '📌 `/convert 50 EUR USD`',
        { parse_mode: 'Markdown' }
      );
    }
    
    const amount = parseFloat(parts[1]);
    const fromCurrency = parts[2];
    const toCurrency = parts[3];
    

    if (isNaN(amount) || amount <= 0) {
      return ctx.reply('❌ Iltimos, miqdorni to‘g‘ri son ko‘rinishida kiriting. Masalan: 100');
    }
    
    await ctx.sendChatAction('typing');
    
    const result = await getExchangeRate(fromCurrency, toCurrency);
    
    if (result.success) {
      const convertedAmount = (amount * result.rate).toFixed(2);
      
      ctx.reply(
        `💱 **Valyuta konvertatsiyasi:**\n\n` +
        `💰 **${formatNumber(amount)} ${result.from}** = **${formatNumber(convertedAmount)} ${result.to}**\n\n` +
        `📊 _Kurs: 1 ${result.from} = ${formatNumber(result.rate)} ${result.to}_`,
        { parse_mode: 'Markdown' }
      );
    } else {
      ctx.reply(`❌ Xatolik: ${result.message}`);
    }
  });

  bot.command('valyutalar', (ctx) => {
    let currencyList = '';
    currencies.forEach(c => {
      currencyList += `\`${c.code}\` – ${c.name}\n`;
    });
    
    ctx.reply(
      '🌍 **Mavjud valyutalar ro‘yxati:**\n\n' +
      currencyList + '\n' +
      '📌 **Foydalanish:**\n' +
      '• `/kurs USD UZS` – kursni ko‘rish\n' +
      '• `/convert 100 USD UZS` – konvertatsiya\n' +
      '• Yoki /start bosib tugmalardan foydalaning',
      { parse_mode: 'Markdown' }
    );
  });
  bot.command('cancel', (ctx) => {
    const userId = ctx.from.id;
    delete userStates[userId];
    
    ctx.reply(
      '❌ Amal bekor qilindi.\n\n' +
      '🔄 Yangi konvertatsiya uchun /start ni bosing yoki:\n' +
      '📊 `/kurs USD UZS` – kursni ko‘rish\n' +
      '💰 `/convert 100 USD UZS` – konvertatsiya qilish',
      Markup.removeKeyboard()
    );
  });


  bot.on("text", async (ctx) => {
    const userId = ctx.from.id
    const text = ctx.message.text

    if (!userStates[userId]) {
      return ctx.reply("Iltimos, avval /start buyrug‘ini bosing")
    }

    const state = userStates[userId]

    if (state.step === "select_from") {
      const selectedFrom = currencies.find((c) => text.includes(c.code))

      if (!selectedFrom) {
        return ctx.reply("❌ Iltimos, tugmalardan birini tanlang")
      }

      state.from = selectedFrom.code
      state.step = "select_to"

      const remaining = currencies.filter((c) => c.code !== state.from)
      const buttons = []

      for (let i = 0; i < remaining.length; i += 2) {
        if (remaining[i + 1]) {
          buttons.push([remaining[i].code, remaining[i + 1].code])
        } else {
          buttons.push([remaining[i].code])
        }
      }

      return ctx.reply(
        `✅ **${state.from}** tanlandi.\n\n` +
        "2️⃣ Endi **qaysi valyutaga** o‘tkazmoqchisiz?",
        Markup.keyboard(buttons).resize()
      )
    }

    if (state.step === "select_to") {
      const selectedTo = currencies.find((c) => text.includes(c.code))

      if (!selectedTo) {
        return ctx.reply("❌ Iltimos, tugmalardan birini tanlang")
      }

      if (selectedTo.code === state.from) {
        return ctx.reply("❌ Bir xil valyutani tanlay olmaysiz. Boshqasini tanlang.")
      }

      state.to = selectedTo.code
      state.step = "enter_amount"

      return ctx.reply(
        `✅ **${state.from}** → **${state.to}** tanlandi.\n\n` +
        `3️⃣ Endi **${state.from}** da miqdorni kiriting:\n` +
        "_(faqat son yozing, masalan: 12000)_",
        Markup.removeKeyboard()
      )
    }

    if (state.step === "enter_amount") {
      const amount = parseFloat(text.replace(/\s/g, ""))

      if (Number.isNaN(amount) || amount <= 0) {
        return ctx.reply("❌ Iltimos, faqat musbat son kiriting.\nMasalan: 12000 yoki 100.50")
      }

      await ctx.sendChatAction("typing")
      const result = await getExchangeRate(state.from, state.to)

      if (result.success) {
        const convertedAmount = (amount * result.rate).toFixed(2)

        await ctx.reply(
          "✅ **Konvertatsiya muvaffaqiyatli!**\n\n" +
          `💰 **${formatNumber(amount)} ${result.from}** = ` +
          `**${formatNumber(convertedAmount)} ${result.to}**\n\n` +
          `📊 **Kurs:** 1 ${result.from} = ${formatNumber(result.rate)} ${result.to}\n\n` +
          "🔄 Yana konvertatsiya qilish uchun /start ni bosing",
          { parse_mode: "Markdown" }
        )
      } else {
        await ctx.reply(`❌ Xatolik: ${result.message}\n\n🔄 /start ni bosing`)
      }

      delete userStates[userId]
    }
  })
}

module.exports = { setupHandlers }
