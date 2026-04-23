'use client';

import Link from 'next/link';
import { qrService } from '@/lib/api'
import { formatDistanceToNow } from 'date-fns'
import { useState } from 'react'
import QRCode from 'react-qr-code'

interface QRCodeData {
  _id: string
  originalUrl: string
  shortId: string
  totalScans?: number
  uniqueScans?: number
  scans?: number
  createdAt: string
}

interface QRListProps {
  qrCodes: QRCodeData[]
  onRefresh: () => void
}

export default function QRList({ qrCodes, onRefresh }: QRListProps) {
  const [selectedQR, setSelectedQR] = useState<{ url: string, targetUrl: string, shortId: string } | null>(null)

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this QR code?')) {
      try {
        await qrService.deleteQR(id)
        onRefresh()
      } catch (error) {
        console.error('Failed to delete QR code:', error)
      }
    }
  }

  const handleCopyUrl = (shortId: string) => {
    const url = `${window.location.origin}/visit/${shortId}`
    navigator.clipboard.writeText(url)
    alert('URL copied to clipboard!')
  }

  const handleDownloadQR = () => {
    if (!selectedQR) return;
    const svg = document.getElementById('qr-code-svg');
    if (!svg) return;
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();
    img.onload = () => {
      // Add padding
      const padding = 20;
      canvas.width = img.width + padding * 2;
      canvas.height = img.height + padding * 2;
      if (ctx) {
        ctx.fillStyle = "white";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, padding, padding);
        const pngFile = canvas.toDataURL("image/png");
        const downloadLink = document.createElement("a");
        downloadLink.download = `QR-${selectedQR.shortId}.png`;
        downloadLink.href = pngFile;
        downloadLink.click();
      }
    };
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svgData)));
  };

  return (
    <div className="overflow-x-auto relative">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border/50 bg-white/5">
            <th className="text-left px-6 py-4 font-semibold text-secondary uppercase tracking-wider text-xs">Short ID</th>
            <th className="text-left px-6 py-4 font-semibold text-secondary uppercase tracking-wider text-xs">Original URL</th>
            <th className="text-center px-6 py-4 font-semibold text-secondary uppercase tracking-wider text-xs">Scans (Total / Unique)</th>
            <th className="text-left px-6 py-4 font-semibold text-secondary uppercase tracking-wider text-xs">Created</th>
            <th className="text-right px-6 py-4 font-semibold text-secondary uppercase tracking-wider text-xs">Actions</th>
          </tr>
        </thead>
        <tbody>
          {qrCodes.map((qr) => (
            <tr key={qr._id} className="border-b border-border/50 hover:bg-white/5 transition-colors duration-200">
              <td className="px-6 py-4 font-mono text-accent bg-accent/10 rounded my-2 mx-6 inline-block text-xs border border-accent/20">/{qr.shortId}</td>
              <td className="px-6 py-4 text-primary truncate max-w-xs" title={qr.originalUrl}>
                {qr.originalUrl}
              </td>
              <td className="px-6 py-4 text-center font-bold text-foreground">
                <span className="text-accent">{qr.totalScans || qr.scans || 0}</span>
                <span className="text-secondary mx-1">/</span>
                <span className="text-success">{qr.uniqueScans || 0}</span>
              </td>
              <td className="px-6 py-4 text-secondary text-sm">
                {formatDistanceToNow(new Date(qr.createdAt), { addSuffix: true })}
              </td>
              <td className="px-6 py-4 text-right space-x-3">
                <button
                  onClick={() => setSelectedQR({ 
                    url: `${window.location.origin}/visit/${qr.shortId}`, 
                    targetUrl: qr.originalUrl, 
                    shortId: qr.shortId 
                  })}
                  className="text-accent hover:underline font-medium"
                >
                  QR Code
                </button>
                <button
                  onClick={() => handleCopyUrl(qr.shortId)}
                  className="text-primary hover:underline"
                >
                  Copy
                </button>
                <Link
                  href={`/qr/${qr._id}`}
                  className="text-primary hover:underline"
                >
                  Stats
                </Link>
                <button
                  onClick={() => handleDelete(qr._id)}
                  className="text-destructive hover:underline"
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {selectedQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-[#111827] border border-white/10 rounded-xl shadow-2xl p-6 max-w-sm w-full animate-slide-up flex flex-col items-center">
            <h2 className="text-xl font-bold text-white mb-1">Generated QR Code</h2>
            <p className="text-sm text-accent font-mono mb-6">/{selectedQR.shortId}</p>
            
            <div className="p-4 bg-white rounded-xl shadow-[0_0_20px_rgba(99,102,241,0.2)] mb-6">
              <QRCode 
                id="qr-code-svg"
                value={selectedQR.url}
                size={220}
                level="H"
                className="bg-white rounded"
              />
            </div>
            
            <div className="w-full bg-white/5 rounded block p-3 mb-6 text-center border border-white/10">
              <p className="text-[11px] text-gray-400 uppercase font-semibold mb-1 tracking-wider">Destination</p>
              <p className="text-xs text-white truncate max-w-full" title={selectedQR.targetUrl}>{selectedQR.targetUrl}</p>
            </div>
            
            <div className="flex gap-2 w-full">
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(selectedQR.url);
                  alert('URL copied!');
                }}
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg transition-all font-medium text-sm shadow-sm"
              >
                Copy Link
              </button>
              <button 
                onClick={handleDownloadQR}
                className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-lg transition-all font-medium text-sm shadow-sm"
              >
                Download
              </button>
              <button 
                onClick={() => setSelectedQR(null)}
                className="flex-1 py-2.5 bg-accent hover:bg-accent/80 text-white rounded-lg transition-all font-medium text-sm shadow-md"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
