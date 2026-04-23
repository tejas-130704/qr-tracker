'use client';

import { useState, useEffect } from 'react'
import { adminService } from '@/lib/api'

interface AdminStats {
  totalQRCodes: number
  totalScans: number
  recentScans: any[]
  topQRs: any[]
}

export default function AdminPanel() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>('')

  useEffect(() => {
    fetchAdminStats()
  }, [])

  const fetchAdminStats = async () => {
    try {
      setLoading(true)
      setError('')
      const response: any = await adminService.getStats()
      setStats(response.data)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to fetch admin stats'
      setError(message)
      console.error('Failed to fetch admin stats:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="p-6 text-center text-secondary">Loading...</div>
  if (error) return <div className="p-6 text-center text-destructive">{error}</div>
  if (!stats) return <div className="p-6 text-center text-secondary">No stats available</div>

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">Admin Panel</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-xl shadow-2xl p-6 border border-white/5">
          <p className="text-sm text-secondary font-medium uppercase tracking-widest">Total QR Codes</p>
          <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400 mt-3">{stats.totalQRCodes}</p>
        </div>
        <div className="glass-panel rounded-xl shadow-2xl p-6 border border-white/5">
          <p className="text-sm text-secondary font-medium uppercase tracking-widest">Total Scans</p>
          <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400 mt-3">{stats.totalScans}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel rounded-xl shadow-2xl p-6 border border-white/5">
          <h2 className="text-lg font-bold text-primary mb-4">Top QR Codes</h2>
          <div className="space-y-3">
            {stats.topQRs.slice(0, 5).map((qr: any) => (
              <div key={qr._id} className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5">
                <span className="text-accent font-mono">/{qr.shortId}</span>
                <span className="text-primary font-bold">{qr.totalScans ?? qr.scans ?? 0}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel rounded-xl shadow-2xl p-6 border border-white/5">
          <h2 className="text-lg font-bold text-primary mb-4">Recent Scans</h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {stats.recentScans.slice(0, 10).map((scan: any, idx: number) => (
              <div key={idx} className="flex justify-between items-center p-3 bg-white/5 rounded-lg border border-white/5 text-sm">
                <span className="text-primary font-mono">/{scan.shortId}</span>
                <span className="text-secondary">{new Date(scan.timestamp).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
