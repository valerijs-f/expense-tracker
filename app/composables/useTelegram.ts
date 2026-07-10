export function useTelegram() {
  const telegram = useState<{
    user: Telegram.WebAppUser | null
    initData: string | undefined
    platform: string
    colorScheme: string
  } | null>('telegram')

  return {
    telegram,
    user: computed(() => telegram.value?.user),
    initData: computed(() => telegram.value?.initData),
    isReady: computed(() => Boolean(telegram.value)),
  }
}
