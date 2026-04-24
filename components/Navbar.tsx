'use client';

import { useMemo } from 'react'
import { usePathname, useRouter } from 'next/navigation';

export default function Navbar() {
  const router = useRouter()
  const pathname = usePathname()

  const pageMeta = useMemo(() => {
    if (pathname === '/') return { title: 'Dashboard', subtitle: 'Manage and track QR codes' }
    if (pathname === '/create') return { title: 'Create', subtitle: 'Generate a new QR code link' }
    if (pathname === '/admin') return { title: 'Admin', subtitle: 'System-wide statistics' }
    if (pathname.startsWith('/qr/')) return { title: 'QR Analytics', subtitle: 'Track scans over time' }
    return { title: 'QR Tracker', subtitle: 'Manage and track QR codes' }
  }, [pathname])

  const handleLogout = () => {
    localStorage.removeItem('token')
    router.push('/hokage')
  }

  return (
    <nav className="border-b border-border bg-card/80 shadow-lg backdrop-blur-md sticky top-0 z-50">
      <div className="px-6 py-4 flex justify-between items-center max-w-7xl mx-auto">
        <div>
          <h1 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-500">{pageMeta.title}</h1>
          <p className="text-xs text-secondary mt-1 hidden sm:block">{pageMeta.subtitle}</p>
        </div>
        <div className="flex items-center gap-4">
          <button
            className="px-4 py-2 text-sm font-medium text-secondary hover:text-primary hover:bg-white/5 transition-all rounded-xl border border-transparent hover:border-white/10"
            title="User settings"
            type="button"
          >
            Settings
          </button>
          <div className="w-px h-6 bg-border" />
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all rounded-xl border border-transparent hover:border-red-500/20"
            title="Logout"
            type="button"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  )
}
