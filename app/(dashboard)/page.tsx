'use client';

import { useState, useEffect } from 'react'
import Link from 'next/link';
import { qrService } from '@/lib/api'
import MetricsCard from '@/components/MetricsCard'
import QRList from '@/components/QRList'
import Button from '@/components/Button'
import { Card, CardHeader, CardBody } from '@/components/Card'
import Loading from '@/components/Loading'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Plus, QrCode } from 'lucide-react'

interface QRCode {
  _id: string
  originalUrl: string
  shortId: string
  totalScans: number
  uniqueScans: number
  scans: number
  createdAt: string
}

export default function Dashboard() {
  const [qrCodes, setQrCodes] = useState<QRCode[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({ total: 0, totalScans: 0, avgScans: 0 })

  useEffect(() => {
    fetchQRCodes()
  }, [])

  const fetchQRCodes = async () => {
    try {
      setLoading(true)
      setError(null)
      const response: any = await qrService.getQRCodes()
      const codes = response?.data ?? response ?? []
      setQrCodes(Array.isArray(codes) ? codes : [])
      
      const validCodes = Array.isArray(codes) ? codes : []
      const total = validCodes.length
      const totalScans = validCodes.reduce((sum: number, code: QRCode) => sum + (code.totalScans || code.scans || 0), 0)
      const avgScans = total > 0 ? Math.round(totalScans / total) : 0
      
      setStats({ total, totalScans, avgScans })
    } catch (error: any) {
      console.error('Failed to fetch QR codes:', error)
      setError(error?.message || 'Failed to load dashboard data. Please try refreshing.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400">Dashboard</h1>
          <p className="text-secondary mt-2">Track, manage, and analyze your links</p>
        </div>
        <Link href="/create">
          <Button variant="primary" className="shadow-lg shadow-accent/25 hover:shadow-accent/40 flex items-center justify-center gap-2">
            <Plus size={18} />
            Create QR Code
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <MetricsCard title="Total QR Codes" value={stats.total} />
        <MetricsCard title="Total Scans" value={stats.totalScans} />
        <MetricsCard title="Avg Scans per QR" value={stats.avgScans} />
      </div>

      <Card className="glass-panel border-white/5">
        <CardHeader>
          <h2 className="text-xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-500">Your QR Codes</h2>
        </CardHeader>
        <CardBody className="p-0">
          {loading ? (
            <div className="p-12"><Loading /></div>
          ) : error ? (
            <div className="p-12 text-center">
              <p className="text-red-400 font-semibold text-lg mb-2">⚠ Failed to load data</p>
              <p className="text-secondary text-sm mb-6">{error}</p>
              <Button variant="primary" onClick={fetchQRCodes}>Retry</Button>
            </div>
          ) : qrCodes.length === 0 ? (
            <div className="p-20 text-center flex flex-col items-center justify-center">
              <div className="w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mb-6 border border-accent/20">
                <QrCode className="text-accent w-10 h-10" />
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">No QR codes yet</h3>
              <p className="text-secondary mb-8 max-w-md">Create your first masked link and start tracking your visitors with detailed analytics.</p>
              <Link href="/create">
                <Button variant="primary" className="shadow-lg shadow-accent/20">Create your first QR code</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-hidden">
               <QRList qrCodes={qrCodes} onRefresh={fetchQRCodes} />
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
