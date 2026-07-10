import type { BreadcrumbItem, NavigationMenuItem } from '@nuxt/ui'

export const navigationItems: NavigationMenuItem[] = [
  {
    label: 'Home',
    to: '/',
  },
  {
    label: 'Add Transaction',
    to: '/add',
  },
  {
    label: 'Recent',
    to: '/recent',
  },
  {
    label: 'Check Balance',
    to: '/balance',
  },
]

export function breadcrumbsForPath(path: string): BreadcrumbItem[] {
  if (path === '/') return []

  const current = navigationItems.find((item) => item.to === path)
  if (!current?.label) return [{ label: 'Home', to: '/' }]

  return [
    { label: 'Home', to: '/' },
    { label: current.label },
  ]
}
