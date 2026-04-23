'use client';

import clsx from 'clsx'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'destructive'
  className?: string
}

export default function Badge({ children, variant = 'default', className }: BadgeProps) {
  const variants = {
    default: 'bg-[#334155] text-[#f8fafc]',
    primary: 'bg-[#1e40af] text-[#bfdbfe]',
    secondary: 'bg-[#6d28d9] text-[#ddd6fe]',
    success: 'bg-[#065f46] text-[#a7f3d0]',
    warning: 'bg-[#78350f] text-[#fef08a]',
    destructive: 'bg-[#7f1d1d] text-[#fecaca]',
  }

  return (
    <span
      className={clsx(
        'inline-flex items-center px-3 py-1 rounded-full text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}
