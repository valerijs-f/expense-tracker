export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const tg = window.Telegram?.WebApp

  const telegram = useState<{
    user: Telegram.WebAppUser | null
    initData: string | undefined
    platform: string
    colorScheme: string
  } | null>('telegram', () => null)

  if (tg) {
    tg.ready()
    telegram.value = {
      user: tg.initDataUnsafe?.user ?? null,
      initData: tg.initData,
      platform: tg.platform,
      colorScheme: tg.colorScheme,
    }
    return
  }

  if (config.public.telegram.allowDevBypass) {
    telegram.value = {
      // Must match the dev user in server/services/telegram.service.ts
      user: {
        id: 123456789,
        username: 'local-dev',
        first_name: 'Local',
      },
      initData: 'dev-bypass',
      platform: 'web',
      colorScheme: 'light',
    }
  }
})
