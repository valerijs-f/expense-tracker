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
    label: 'Recent Transactions',
    to: '/recent',
  },
  {
    label: 'Balance',
    to: '/balance',
  },
]

export function breadcrumbsForPath(path: string): BreadcrumbItem[] {
  const normalizedPath = path.replace(/\/$/, '').toLowerCase() || '/'
  if (normalizedPath === '/') return []

  const current = navigationItems.find(
    (item) => typeof item.to === 'string' && item.to.toLowerCase() === normalizedPath,
  )
  if (!current?.label) return [{ label: 'Home', to: '/' }]

  return [
    { label: 'Home', to: '/' },
    { label: current.label },
  ]
}
