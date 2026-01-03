export default defineNuxtPlugin(() => {
  const tg = window.Telegram?.WebApp
  if (!tg) return

  tg.ready()

  const telegram = useState('telegram', () => ({
    user: tg.initDataUnsafe?.user ?? null,
    initData: tg.initData,
    platform: tg.platform,
    colorScheme: tg.colorScheme,
  }))

  telegram.value = {
    user: tg.initDataUnsafe?.user ?? null,
    initData: tg.initData,
    platform: tg.platform,
    colorScheme: tg.colorScheme,
  }
})
