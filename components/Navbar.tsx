'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import {
  Users, History, Settings, LogOut,
  Menu, X, QrCode, Images, ChevronRight, Wallet, BarChart3
} from 'lucide-react'

const navItems = [
  { href: '/players',     label: 'Players',         icon: Users },
  { href: '/history',     label: 'Payment History', icon: History },
  { href: '/fund',        label: 'Fund Spending',   icon: Wallet },
  { href: '/fund-income', label: 'Fund Income',     icon: BarChart3 },
  { href: '/gallery',     label: 'GOC Memories',    icon: Images },
  { href: '/settings',    label: 'Settings',        icon: Settings },
]

const publicItems = [
  { href: '/stats', label: 'Public Stats', icon: BarChart3 },
  { href: '/qr',    label: 'QR Payment',   icon: QrCode },
]

export default function Navbar({ adminName, adminEmail }: { adminName?: string; adminEmail?: string }) {
  const isSuperAdmin = adminEmail === 'rishigoc@mail.com'
  const pathname = usePathname()
  const router   = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)

  useEffect(() => { setMobileOpen(false) }, [pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMobileOpen(false) }
    window.addEventListener('keydown', onEsc)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onEsc) }
  }, [mobileOpen])

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.push('/login')
  }

  function close() { setMobileOpen(false) }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-64 min-h-screen bg-white/95 border-r border-slate-200/80 fixed left-0 top-0 z-30 backdrop-blur-xl shadow-[8px_0_30px_-18px_rgba(15,23,42,0.1)]">
        <div className="px-5 py-5 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl overflow-hidden flex-shrink-0 shadow-md border-2 border-orange-100">
              <Image src="/goc-logo.png" alt="GOC Logo" width={48} height={48} className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-base font-black tracking-tight text-slate-900">G.O.C</h1>
              <p className="text-[10px] text-[#ff5e14] font-bold uppercase tracking-widest">Cricket Manager</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="px-3.5 pt-1 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Menu</p>
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname.startsWith(href)
            return (
              <Link key={href} href={href} className={active ? 'nav-link-active' : 'nav-link'}>
                <Icon size={17} className="flex-shrink-0" />
                <span className="flex-1">{label}</span>
                {active && <ChevronRight size={13} className="opacity-80" />}
              </Link>
            )
          })}
          <div className="pt-4">
            <p className="px-3.5 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Public</p>
            {publicItems.map(({ href, label, icon: Icon }) => {
              const active = pathname === href
              return (
                <Link key={href} href={href} className={active ? 'nav-link-active' : 'nav-link'}>
                  <Icon size={17} className="flex-shrink-0" />
                  <span className="flex-1">{label}</span>
                  {active && <ChevronRight size={13} className="opacity-80" />}
                </Link>
              )
            })}
          </div>
        </nav>

        <div className="px-3 pb-4 border-t border-slate-100 pt-3 flex-shrink-0">
          {adminName && (
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-[#f1f5f9] mb-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ff6b1a] to-[#ff4f00] flex items-center justify-center text-xs font-black text-white flex-shrink-0 shadow-sm">
                {adminName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">{adminName}</p>
                <p className="text-[10px] text-slate-500 font-medium">{isSuperAdmin ? 'Superadmin · Payments' : 'Admin'}</p>
              </div>
            </div>
          )}
          <button onClick={handleLogout}
            className="flex items-center gap-3 px-3.5 py-2.5 w-full rounded-2xl text-sm font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 transition-all duration-200">
            <LogOut size={17} /> Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-30 bg-white/95 border-b border-slate-200/80 backdrop-blur-xl shadow-sm">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl overflow-hidden border border-orange-200 flex-shrink-0">
              <Image src="/goc-logo.png" alt="GOC" width={32} height={32} className="w-full h-full object-cover" />
            </div>
            <span className="text-sm font-black text-slate-900">G.O.C</span>
          </div>
          <button
            onClick={() => setMobileOpen(o => !o)}
            className="w-9 h-9 flex items-center justify-center rounded-full bg-[#eef2f8] text-slate-700 hover:text-slate-900 transition-colors"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div className="md:hidden fixed inset-0 z-40 bg-slate-900/35 backdrop-blur-sm" onClick={close} />
          <div
            id="mobile-nav-drawer"
            className="md:hidden fixed left-0 right-0 top-14 bottom-0 z-50 bg-white border-t border-slate-100 flex flex-col overflow-hidden max-h-[calc(100dvh-3.5rem)]"
          >
            <div className="flex-1 overflow-y-auto overscroll-contain">
              <nav className="px-3 pt-4 pb-2 space-y-1">
                <p className="px-3.5 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Menu</p>
                {navItems.map(({ href, label, icon: Icon }) => {
                  const active = pathname.startsWith(href)
                  return (
                    <Link key={href} href={href} onClick={close}
                      className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-base font-bold transition-all ${
                        active
                          ? 'bg-gradient-to-r from-[#ff6b1a] to-[#ff4f00] text-white shadow-bubble-orange'
                          : 'text-slate-700 hover:text-slate-900 hover:bg-[#eef2f8]'
                      }`}>
                      <Icon size={20} className="flex-shrink-0" />
                      <span className="flex-1">{label}</span>
                      {active && <ChevronRight size={14} className="opacity-80" />}
                    </Link>
                  )
                })}

                <div className="pt-3">
                  <p className="px-3.5 pb-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Public</p>
                  {publicItems.map(({ href, label, icon: Icon }) => {
                    const active = pathname === href
                    return (
                      <Link key={href} href={href} onClick={close}
                        className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl text-base font-bold transition-all ${
                          active
                            ? 'bg-gradient-to-r from-[#ff6b1a] to-[#ff4f00] text-white shadow-bubble-orange'
                            : 'text-slate-700 hover:text-slate-900 hover:bg-[#eef2f8]'
                        }`}>
                        <Icon size={20} className="flex-shrink-0" />
                        <span className="flex-1">{label}</span>
                        {active && <ChevronRight size={14} className="opacity-80" />}
                      </Link>
                    )
                  })}
                </div>
              </nav>
            </div>

            <div className="flex-shrink-0 border-t border-slate-100 px-3 py-3 bg-white">
              {adminName && (
                <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl bg-[#f1f5f9] mb-2">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#ff6b1a] to-[#ff4f00] flex items-center justify-center text-sm font-black text-white flex-shrink-0">
                    {adminName.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{adminName}</p>
                    <p className="text-xs text-slate-500 font-medium">{isSuperAdmin ? 'Superadmin · Payments' : 'Admin'}</p>
                  </div>
                </div>
              )}
              <button onClick={() => { close(); handleLogout() }}
                className="flex items-center gap-3 px-4 py-3 w-full rounded-2xl text-base font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 transition-all">
                <LogOut size={20} /> Sign Out
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}
