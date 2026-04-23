'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx'
import { useEffect, useMemo, useState } from 'react'
import { LayoutDashboard, PlusCircle, Shield } from 'lucide-react'

import { qrService } from '@/lib/api'

const navItems = [
  { href: '/', label: 'Dashboard', Icon: LayoutDashboard },
  { href: '/create', label: 'Create QR Code', Icon: PlusCircle },
  { href: '/admin', label: 'Admin Panel', Icon: Shield },
  { href: '/ui-preview', label: 'UI Preview (Dev)', Icon: LayoutDashboard },
]

export default function Sidebar() {
  const pathname = usePathname()
  const [totalScans, setTotalScans] = useState<number | null>(null)

  const isActive = useMemo(() => (href: string) => pathname === href, [pathname])

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const response: any = await qrService.getQRCodes()
        const codes = Array.isArray(response?.data) ? response.data : []
        const scans = codes.reduce((sum: number, code: any) => sum + (code?.totalScans || code?.scans || 0), 0)
        if (!cancelled) setTotalScans(scans)
      } catch {
        if (!cancelled) setTotalScans(0)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <aside className="w-64 glass-panel border-r border-border shadow-2xl flex flex-col relative h-full">
      <div className="p-6 sticky top-0">
        <div className="mb-8">
          <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-500">QR Tracker</h2>
          <p className="text-xs text-secondary mt-1 tracking-wide uppercase font-semibold">Track your codes</p>
        </div>
        <nav className="space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center px-4 py-3 rounded-xl font-medium transition-all duration-200',
                isActive(item.href)
                  ? 'bg-accent/10 border border-accent/20 text-accent shadow-lg shadow-accent/10'
                  : 'text-secondary hover:bg-card hover:text-primary'
              )}
            >
              <item.Icon size={16} className="mr-2" />
              {item.label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="absolute bottom-6 left-6 right-6 p-4 bg-background/50 rounded-xl border border-white/5 backdrop-blur-md">
        <p className="text-xs text-secondary font-medium mb-1 uppercase tracking-wider">Quick Stats</p>
        <div className="text-sm flex items-center justify-between">
          <p className="text-xs text-secondary">Total scans</p>
          <p className="text-accent font-bold text-lg">{totalScans ?? '—'}</p>
        </div>
      </div>
    </aside>
  )
}
