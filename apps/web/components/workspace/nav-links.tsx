'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Building2, ClipboardList, FileBarChart, Inbox, LayoutDashboard, Mail, Megaphone, ReceiptIndianRupee, ShieldCheck, UserRound, UsersRound } from 'lucide-react'

const ICONS = { home: LayoutDashboard, roles: ClipboardList, organization: Building2, team: UsersRound, leads: Megaphone, requests: Inbox, email: Mail, reports: FileBarChart, billing: ReceiptIndianRupee, privacy: ShieldCheck, account: UserRound }
export type NavItem = { label: string; href: string; icon: keyof typeof ICONS; exact?: boolean }

export function NavLinks({ items, counts }: { items: readonly NavItem[]; counts: Record<string, number> }) {
  const pathname = usePathname()
  return items.map(({ label, href, icon, exact }) => {
    const Icon = ICONS[icon]
    const active = pathname === href || (!exact && pathname.startsWith(`${href}/`))
    return <Link href={href} key={href} aria-current={active ? 'page' : undefined}><Icon aria-hidden="true" />{label}{counts[href] > 0 && <span className="nav-count">{counts[href]}<span className="visually-hidden"> waiting</span></span>}</Link>
  })
}
