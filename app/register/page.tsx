'use client';

import { useState } from 'react'
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { authService } from '@/lib/api'
import Button from '@/components/Button'
import Input from '@/components/Input'
import { Card, CardBody } from '@/components/Card'

export default function Register() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    passwordConfirm: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (formData.password !== formData.passwordConfirm) {
      setError('Passwords do not match')
      return
    }

    try {
      setLoading(true)
      const response = await authService.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        passwordConfirm: formData.passwordConfirm,
      })
      const token = response.token
      
      // Store token in localStorage
      localStorage.setItem('token', token)
      
      // Redirect to dashboard
      router.push('/')
    } catch (err: any) {
      setError(err?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative background blobs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-accent/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/20 blur-[120px] pointer-events-none" />

      <div className="w-full max-w-md relative z-10 animate-slide-up">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-400 mb-2 glow-text">QR Tracker</h1>
          <p className="text-secondary font-medium tracking-wide">Create your account</p>
        </div>

        <Card className="glass-panel border-white/10 shadow-2xl">
          <CardBody className="p-8 space-y-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input
                label="Full Name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="John Doe"
                required
                className="bg-black/20 border-white/5 focus:border-accent"
              />

              <Input
                label="Email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className="bg-black/20 border-white/5 focus:border-accent"
              />

              <Input
                label="Password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="bg-black/20 border-white/5 focus:border-accent"
              />

              <Input
                label="Confirm Password"
                type="password"
                name="passwordConfirm"
                value={formData.passwordConfirm}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="bg-black/20 border-white/5 focus:border-accent"
              />

              {error && (
                <div className="p-4 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-sm font-medium animate-fade-in">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                isLoading={loading}
                className="w-full py-6 text-md shadow-lg shadow-accent/25 hover:shadow-accent/40"
              >
                Create Account
              </Button>
            </form>

            <div className="relative pt-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase tracking-widest font-semibold">
                <span className="px-3 bg-card text-secondary">Or</span>
              </div>
            </div>

            <div className="text-center pt-2">
              <p className="text-secondary text-sm">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="text-accent font-bold hover:text-purple-400 transition-colors hover:underline underline-offset-4"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </CardBody>
        </Card>

        <p className="text-center text-secondary/60 text-xs mt-8">
          By creating an account, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  )
}
