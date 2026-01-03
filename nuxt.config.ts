// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint', '@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    google: {
      serviceAccountEmail: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
      privateKey: process.env.GOOGLE_PRIVATE_KEY,
      spreadsheetId: process.env.GOOGLE_SPREADSHEET_ID,
      sheetRangeColumns: process.env.GOOGLE_SPREADSHEET_COLUMNS,
    },
    telegram: {
      publicKey: process.env.TELEGRAM_PUBLIC_KEY,
      botId: process.env.TELEGRAM_BOT_ID,
      whitelistIds: process.env.TELEGRAM_WHITELIST_IDS,
      allowDevBypass: process.env.TELEGRAM_ALLOW_DEV_BYPASS === 'true',
    }
  },
  app: {
    head: {
      script: [
        {
          src: 'https://telegram.org/js/telegram-web-app.js',
          defer: true
        }
      ]
    }
  },
  vite: {
    server: {
      allowedHosts: [
        String(process.env.ALLOWED_HOST)
      ]
    }
  }
})