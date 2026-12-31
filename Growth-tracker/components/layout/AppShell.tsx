'use client'

// components/layout/AppShell.tsx — Redesigned with AeuxGlobal Dark Teal & Fresh Green Design System
import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, BookOpen, BarChart3, History,
  Settings, LogOut, Menu, X, ChevronRight,
  Sparkles, CheckSquare, Leaf, Users,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { isUserAdmin } from '@/lib/auth/admin'

interface AppShellProps {
  children: React.ReactNode
  userEmail?: string
  userName?: string
  currentPhase?: string
  isAdmin?: boolean
}

const NAV_ITEMS = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, badge: null },
  { href: '/tasks',     label: 'Daily Tasks', icon: CheckSquare,     badge: 'NEW' },
  { href: '/teams',     label: 'Teams & Groups', icon: Users,        badge: null },
  { href: '/log',       label: 'Daily Log',   icon: BookOpen,        badge: null },
  { href: '/analytics', label: 'Analytics',   icon: BarChart3,       badge: null },
  { href: '/recap',     label: 'AI Recap',    icon: Sparkles,        badge: 'AI'  },
  { href: '/history',   label: 'History',     icon: History,         badge: null },
  { href: '/settings',  label: 'Settings',    icon: Settings,        badge: null },
]

export function AppShell({ children, userEmail, userName, currentPhase, isAdmin: explicitAdmin }: AppShellProps) {
  const pathname = usePathname()
  const [mobileOpen, setMobileOpen] = useState(false)
  const isAdministrator = explicitAdmin ?? isUserAdmin(userEmail)

  // Derive initials for avatar
  const displayName = userName || userEmail?.split('@')[0] || 'Engineer'
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="min-h-screen bg-[#F3F7F6] text-[#172827] flex flex-col lg:flex-row antialiased">
      {/* Desktop Sidebar (Reference: Dark Teal #0A4144) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 z-30 bg-[#0A4144] border-r border-[#0A373C]/50 shadow-md">
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-6 py-6 border-b border-white/[0.08]">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#2CCB78] text-[#0A373C] shadow-sm flex-shrink-0 font-bold">
            <Leaf className="h-5 w-5 fill-[#0A373C]" />
          </div>
          <div className="min-w-0">
            <p className="text-base font-bold text-white tracking-tight">GrowthOS</p>
            <p className="text-[11px] text-[#A5B3AF] font-medium tracking-wide">Enterprise Tracker</p>
          </div>
        </div>

        {/* Navigation Group */}
        <div className="flex-1 px-4 py-5 overflow-y-auto space-y-6">
          <div>
            <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#7B8985]/90">
              Navigation
            </p>
            <nav className="space-y-1">
              {NAV_ITEMS.map(({ href, label, icon: Icon, badge }) => {
                const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
                return (
                  <Link
                    key={href}
                    href={href}
                    className={cn(
                      'group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
                      active
                        ? 'bg-[#0A373C] text-white shadow-sm font-semibold'
                        : 'text-[#CBDAD6] hover:bg-[#0A373C]/60 hover:text-white'
                    )}
                  >
                    <Icon
                      className={cn(
                        'h-4 w-4 flex-shrink-0 transition-colors',
                        active ? 'text-[#2CCB78]' : 'text-[#8EA8A3] group-hover:text-[#2CCB78]'
                      )}
                    />
                    <span className="truncate">{label}</span>

                    {badge && (
                      <span
                        className={cn(
                          'ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold tracking-wide uppercase',
                          badge === 'AI'
                            ? 'bg-[#2CCB78]/20 text-[#2CCB78] border border-[#2CCB78]/30'
                            : 'bg-[#E5F4EB] text-[#0A4144]'
                        )}
                      >
                        {badge}
                      </span>
                    )}

                    {!badge && active && (
                      <div className="ml-auto w-1.5 h-1.5 rounded-full bg-[#2CCB78]" />
                    )}
                  </Link>
                )
              })}
            </nav>
          </div>
        </div>

        {/* User Account Section (Reference: Bottom user account card) */}
        <div className="p-4 border-t border-white/[0.08]">
          <p className="px-2 mb-2 text-[10px] font-bold uppercase tracking-wider text-[#7B8985]/90">
            User Account
          </p>
          <div className="rounded-xl bg-[#0A373C] p-3 border border-white/5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[#12585B] text-white font-bold text-xs border border-[#2CCB78]/50 flex-shrink-0">
                {initials}
                <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#2CCB78] ring-2 ring-[#0A373C]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">{displayName}</p>
                <p className="text-[11px] text-[#A5B3AF] truncate">
                  {currentPhase ?? 'Phase 1'}
                </p>
              </div>
            </div>

            <form action="/api/auth/signout" method="POST" className="flex-shrink-0">
              <button
                type="submit"
                title="Sign out"
                aria-label="Sign out"
                className="p-1.5 rounded-lg text-[#8EA8A3] hover:text-white hover:bg-white/10 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="lg:hidden sticky top-0 inset-x-0 z-40 flex items-center justify-between px-4 py-3.5 bg-[#0A4144] border-b border-[#0A373C] text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2CCB78] text-[#0A373C]">
            <Leaf className="h-4 w-4 fill-[#0A373C]" />
          </div>
          <span className="text-base font-bold text-white tracking-tight">GrowthOS</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="rounded-lg p-2 text-[#CBDAD6] hover:bg-white/10 hover:text-white transition-colors"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative flex flex-col w-72 max-w-[80vw] bg-[#0A4144] text-white shadow-2xl z-10">
            <div className="flex items-center justify-between px-5 py-5 border-b border-white/[0.08]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#2CCB78] text-[#0A373C]">
                  <Leaf className="h-4 w-4 fill-[#0A373C]" />
                </div>
                <span className="text-base font-bold text-white">GrowthOS</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-[#8EA8A3] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-5 space-y-1 overflow-y-auto">
              <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-[#7B8985]/90">
                Navigation
              </p>
              {NAV_ITEMS.map(({ href, label, icon: Icon, badge }) => {
                const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all',
                      active
                        ? 'bg-[#0A373C] text-white font-semibold'
                        : 'text-[#CBDAD6] hover:bg-[#0A373C]/60 hover:text-white'
                    )}
                  >
                    <Icon className={cn('h-4 w-4', active ? 'text-[#2CCB78]' : 'text-[#8EA8A3]')} />
                    <span>{label}</span>
                    {badge && (
                      <span className="ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold bg-[#E5F4EB] text-[#0A4144]">
                        {badge}
                      </span>
                    )}
                  </Link>
                )
              })}
            </nav>

            <div className="p-4 border-t border-white/[0.08]">
              <div className="rounded-xl bg-[#0A373C] p-3 flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-white truncate">{displayName}</p>
                  <p className="text-[11px] text-[#A5B3AF] truncate">{currentPhase ?? 'Phase 1'}</p>
                </div>
                <form action="/api/auth/signout" method="POST">
                  <button type="submit" className="p-1.5 text-[#8EA8A3] hover:text-white">
                    <LogOut className="h-4 w-4" />
                  </button>
                </form>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 lg:pl-64 flex flex-col min-h-screen min-w-0">
        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
