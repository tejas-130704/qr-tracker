'use client';

import { useState } from 'react'
import { useRouter } from 'next/navigation';
import { qrService } from '@/lib/api'
import QRCode from 'react-qr-code'
import Button from '@/components/Button'
import Input from '@/components/Input'
import { Card, CardHeader, CardBody } from '@/components/Card'

export default function CreateQR() {
  const router = useRouter()
  const [url, setUrl] = useState('')
  const [customId, setCustomId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [generatedQR, setGeneratedQR] = useState<any>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    
    if (!url.trim()) {
      setError('URL is required')
      return
    }

    try {
      setLoading(true)
      const payload: any = { originalUrl: url }
      if (customId) payload.shortId = customId

      const response: any = await qrService.generateQR(payload)
      setGeneratedQR(response.data)
      setUrl('')
      setCustomId('')
    } catch (err: any) {
      setError(err?.message || 'Failed to create QR code')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto animate-fade-in py-8">
      <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400 mb-8">Create Link & QR</h1>

      <Card className="glass-panel border-white/5 shadow-2xl shadow-accent/5">
        <CardBody className="p-8 space-y-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="URL to Track"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              required
            />

            <Input
              label="Custom Short ID (Optional)"
              type="text"
              value={customId}
              onChange={(e) => setCustomId(e.target.value)}
              placeholder="my-campaign"
            />

            {error && (
              <div className="p-4 bg-destructive text-white rounded-lg text-sm">
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={loading}
              className="w-full"
            >
              Create QR Code
            </Button>
          </form>

          {generatedQR && (
            <div className="border-t border-border/50 pt-8 mt-8">
              <h2 className="text-xl font-bold text-primary mb-6">Your Ready-to-Use Asset</h2>
              <div className="flex flex-col items-center gap-6">
                <div className="p-4 bg-white/10 backdrop-blur border border-white/20 shadow-[0_0_40px_rgba(99,102,241,0.4)] rounded-xl transition-shadow duration-500">
                  <QRCode 
                    value={`${window.location.origin}/visit/${generatedQR.shortId}`}
                    size={256}
                    level="H"
                    className="rounded bg-white p-2"
                  />
                </div>
                <div className="w-full space-y-4 text-sm bg-card/50 border border-white/5 p-5 rounded-xl">
                  <div>
                    <p className="text-secondary font-semibold uppercase tracking-wider text-xs mb-2">Masked Short Link:</p>
                    <code className="text-accent break-all block p-3 rounded-lg border border-accent/20 bg-accent/5 font-mono shadow-inner text-base">
                      {`${window.location.origin}/visit/${generatedQR.shortId}`}
                    </code>
                  </div>
                  <div>
                    <p className="text-secondary font-semibold uppercase tracking-wider text-xs mb-2">Original Destination:</p>
                    <code className="text-primary break-all block p-3 rounded-lg border border-white/5 bg-background font-mono opacity-80">
                      {generatedQR.originalUrl}
                    </code>
                  </div>
                </div>
                <Button
                  onClick={() => router.push(`/qr/${generatedQR._id}`)}
                  variant="secondary"
                  size="lg"
                  className="w-full"
                >
                  View Analytics
                </Button>
              </div>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  )
}
