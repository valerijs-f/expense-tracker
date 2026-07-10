// https://nuxt.com/docs/api/configuration/nuxt-config
const allowDevBypass = process.env.NUXT_TELEGRAM_ALLOW_DEV_BYPASS === 'true'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/eslint', '@nuxt/ui'],
  css: ['~/assets/css/main.css'],
  runtimeConfig: {
    google: {
      serviceAccountEmail: '',
      privateKey: '',
      spreadsheetId: '',
      spreadsheetRangeColumns: '',
      balanceCell: '',
    },
    telegram: {
      publicKey: '',
      botId: '',
      whitelistIds: '',
      allowDevBypass,
    },
    public: {
      telegram: {
        allowDevBypass,
      },
    },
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