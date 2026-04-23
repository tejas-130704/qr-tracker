'use client';

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

function getVisitorId() {
  let vid = localStorage.getItem('visitorId')
  if (!vid) {
    vid = crypto.randomUUID ? crypto.randomUUID() : 'vid_' + Math.random().toString(36).substring(2, 15)
    localStorage.setItem('visitorId', vid)
  }
  return vid
}

export default function Redirect() {
  const { shortId } = useParams<{ shortId: string }>()
  const [scanData, setScanData] = useState<{ originalUrl: string, totalScans: number, isNewScan: boolean } | null>(null)
  const [displayCount, setDisplayCount] = useState<number | null>(null)

  useEffect(() => {
    if (shortId) {
      handleRedirect()
    }
  }, [shortId])

  const handleRedirect = async () => {
    const visitorId = getVisitorId()
    try {
      const response = await fetch(`${API_BASE_URL}/qr-codes/visit/${shortId}?vid=${visitorId}&json=true`, {
        headers: {
          'Accept': 'application/json'
        }
      })
      
      const text = await response.text()
      try {
        const data = JSON.parse(text)
        
        if (data.success) {
          setScanData(data.data)
          const targetCount = data.data.totalScans
          
          if (data.data.isNewScan) {
            setDisplayCount(targetCount > 0 ? targetCount - 1 : 0)
            
            // Animate the count up after a brief moment
            setTimeout(() => {
              setDisplayCount(targetCount)
            }, 800)
          } else {
            setDisplayCount(targetCount)
          }

          // Redirect after showing the UI
          setTimeout(() => {
            window.location.href = data.data.originalUrl
          }, 3000)
        } else {
          console.error("Backend returned success: false")
          window.location.href = `${API_BASE_URL}/qr-codes/visit/${shortId}?vid=${visitorId}`
        }
      } catch (e) {
        console.error("Failed to parse JSON, redirecting fallback. Response text:", text.substring(0, 50))
        window.location.href = `${API_BASE_URL}/qr-codes/visit/${shortId}?vid=${visitorId}`
      }
    } catch (e) {
      console.error("Fetch threw an error:", e)
      window.location.href = `${API_BASE_URL}/qr-codes/visit/${shortId}?vid=${visitorId}`
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-foreground font-sans p-4 text-center">
      {!scanData ? (
        <div className="animate-pulse">
          <p className="text-xl font-medium text-muted">Checking destination...</p>
        </div>
      ) : (
        <div className="space-y-6 max-w-md w-full glass-panel p-10 rounded-xl animate-slide-up border border-border shadow-2xl">
          <div className="space-y-4">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Scanning...</h1>
            <p className="text-xl text-gray-300 font-medium">
              You are one of the <span className="font-bold text-accent text-2xl px-1">1%</span> of anime fans!
            </p>
          </div>
          
          <div className="py-10 bg-black/40 rounded-2xl border border-white/5 shadow-inner">
            <div className="flex flex-col items-center justify-center gap-2">
              <div 
                className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-400 drop-shadow-lg transition-all duration-1000 ease-in-out transform"
                style={{ fontVariantNumeric: 'tabular-nums' }}
              >
                {displayCount !== null ? displayCount : scanData.totalScans}
              </div>
              <p className="text-sm text-muted mt-4 font-bold uppercase tracking-[0.2em]">Total Scans</p>
            </div>
          </div>
          
          <div className="pt-6">
            <div className="inline-flex items-center gap-2 text-sm text-muted animate-pulse">
              <svg className="animate-spin h-4 w-4 text-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Redirecting to Instagram...
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
