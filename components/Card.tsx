'use client';

import clsx from 'clsx'

interface CardProps {
  children: React.ReactNode
  className?: string
}

export function Card({ children, className }: CardProps) {
  return (
    <div className={clsx(
      'rounded-xl border backdrop-blur-md shadow-2xl transition-all duration-300',
      'glass-panel',
      className
    )}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className }: CardProps) {
  return (
    <div className={clsx('px-6 py-4 border-b border-border/50 bg-white/5 rounded-t-xl', className)}>
      {children}
    </div>
  )
}

export function CardBody({ children, className }: CardProps) {
  return <div className={clsx('px-6 py-4', className)}>{children}</div>
}

export function CardFooter({ children, className }: CardProps) {
  return (
    <div className={clsx('px-6 py-4 border-t border-border/50 bg-background/50 rounded-b-xl backdrop-blur-md', className)}>
      {children}
    </div>
  )
}
