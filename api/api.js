const config=require("../config/bot.config")

const axios=require("axios")

const getExchangeRate=async(fromCurrency, toCurrency)=>{
      try {
        const from = String(fromCurrency || '').trim().toUpperCase()
        const to = String(toCurrency || '').trim().toUpperCase()

        if (!from || !to) {
          return {
            success: false,
            message: 'Valyuta kodlari to`g`ri kiritilmagan'
          }
        }

        const url = `https://fcsapi.com/api-v3/forex/latest?symbol=${from}/${to}&access_key=${API_KEY}`;

        const response= await axios.get(url)
        if(response.data.status==true){
          const currencyData=response.data.response
          const pair=Object.values(currencyData)[0]

          return{
            success:true, from:from, to:to, rate:parseFloat(pair.c),
            high:parseFloat(pair.h), low:parseFloat(pair.l), change:pair.ch, time:pair.t
          }
        }else{
          return{success:false,
            message:"Valyuta topilmadi"
          }
        }
      } catch (error) {
        console.error('API xatosi:', error.message);
    return {
      success: false,
      message: 'API bilan bog`lanishda xatolik yuz berdi'
    };
      }
}

module.exports={getExchangeRate}
