// https://nuxt.com/docs/api/configuration/nuxt-config
const allowDevBypass = process.env.NUXT_TELEGRAM_ALLOW_DEV_BYPASS === 'true'

function parseRecentTransactionsLimit(value: string | undefined): number {
  const parsed = Number(value ?? '10')
  if (!Number.isFinite(parsed)) return 10
  return Math.min(50, Math.max(1, Math.round(parsed)))
}

const recentTransactionsLimit = parseRecentTransactionsLimit(
  process.env.NUXT_RECENT_TRANSACTIONS_LIMIT
)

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
      incomeCell: '',
      expenseCell: '',
      savingCell: '',
      withdrawalCell: '',
    },
    telegram: {
      publicKey: '',
      botId: '',
      whitelistIds: '',
      allowDevBypass,
    },
    recentTransactionsLimit,
    public: {
      telegram: {
        allowDevBypass,
      },
      recentTransactionsLimit,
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