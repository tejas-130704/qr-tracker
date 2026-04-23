'use client';

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation';
import { qrService } from '@/lib/api'
import { AreaChart, Area, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import QRCode from 'react-qr-code'

interface QRDetailsData {
  _id: string
  originalUrl: string
  shortId: string
  totalScans: number
  uniqueScans: number
  scans?: number
  createdAt: string
  analytics?: any[]
}

export default function QRDetails() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const [data, setData] = useState<QRDetailsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchQRDetails()
  }, [id])

  const fetchQRDetails = async () => {
    try {
      setLoading(true)
      const response: any = await qrService.getQRCode(id!)
      setData(response.data)
    } catch (err: any) {
      setError(err?.message || 'Failed to load QR details')
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <div className="p-6 text-center text-[#94a3b8]">Loading...</div>
  if (error) return <div className="p-6 text-center text-[#ef4444]">{error}</div>
  if (!data) return <div className="p-6 text-center text-[#94a3b8]">QR Code not found</div>

  const shortUrl = `${window.location.origin}/visit/${data.shortId}`

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl mx-auto py-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">QR Code Details</h1>
          <p className="text-accent mt-2 font-mono text-sm tracking-wide">/{data.shortId}</p>
        </div>
        <button
          onClick={() => router.push('/')}
          className="px-4 py-2 text-primary bg-white/5 hover:bg-white/10 transition-colors border border-white/10 rounded-xl font-medium shadow-sm"
        >
          ← Back to Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel rounded-xl shadow-2xl p-6 md:col-span-1 border-white/5 flex flex-col items-center justify-center">
          <h2 className="text-lg font-bold text-primary w-full text-left mb-6">Asset Preview</h2>
          <div className="p-4 bg-white/10 backdrop-blur border border-white/20 shadow-[0_0_30px_rgba(99,102,241,0.2)] rounded-xl">
            <QRCode 
              value={shortUrl}
              size={200}
              level="H"
              className="bg-white p-2 rounded"
            />
          </div>
        </div>

        <div className="glass-panel rounded-xl shadow-2xl p-6 border-white/5 md:col-span-2 space-y-6">
          <h2 className="text-lg font-bold text-primary mb-4">Link Settings</h2>
          <div>
            <p className="text-xs text-secondary font-medium uppercase tracking-wider mb-2">Masked Short Link</p>
            <code className="text-accent font-mono break-all text-sm block bg-accent/5 p-3 rounded-lg border border-accent/20 shadow-inner">{shortUrl}</code>
          </div>
          <div>
            <p className="text-xs text-secondary font-medium uppercase tracking-wider mb-2">Original Destination</p>
            <code className="text-primary font-mono opacity-80 break-all text-sm block bg-background/50 p-3 rounded-lg border border-white/5">{data.originalUrl}</code>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-background/40 p-4 rounded-xl border border-white/5">
              <p className="text-xs text-secondary font-medium uppercase tracking-wider mb-1">Total Scans</p>
              <p className="text-4xl font-extrabold text-accent">{data.totalScans || data.scans || 0}</p>
            </div>
            <div className="bg-background/40 p-4 rounded-xl border border-white/5">
              <p className="text-xs text-secondary font-medium uppercase tracking-wider mb-1">Unique Scans</p>
              <p className="text-4xl font-extrabold text-success">{data.uniqueScans || 0}</p>
            </div>
          </div>
          <div>
            <p className="text-xs text-secondary font-medium uppercase tracking-wider mt-4">Created On</p>
            <p className="text-primary mt-1 font-medium">{new Date(data.createdAt).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
        </div>
      </div>

      <div className="glass-panel rounded-xl shadow-2xl p-6 border-white/5">
        <h2 className="text-lg font-bold text-primary mb-6">Scan Trends Overview</h2>
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.analytics || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorUnique" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22C55E" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#22C55E" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="date" stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 12 }} tickLine={false} axisLine={false} />
              <YAxis stroke="#9CA3AF" tick={{ fill: '#9CA3AF', fontSize: 12 }} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#111827', border: '1px solid rgba(255,255,255,0.1)', color: '#E5E7EB', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                itemStyle={{ fontWeight: 500 }}
              />
              <Legend wrapperStyle={{ paddingTop: '20px' }} iconType="circle" />
              <Area type="monotone" name="Total Scans" dataKey="scans" stroke="#6366F1" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" activeDot={{ r: 6, strokeWidth: 0 }} />
              <Area type="monotone" name="Unique Scans" dataKey="uniqueScans" stroke="#22C55E" strokeWidth={3} fillOpacity={1} fill="url(#colorUnique)" activeDot={{ r: 6, strokeWidth: 0 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
