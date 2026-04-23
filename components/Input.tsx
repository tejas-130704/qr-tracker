'use client';

import clsx from 'clsx'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export default function Input({ label, error, className, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-foreground mb-2">
          {label}
        </label>
      )}
      <input
        className={clsx(
          'w-full px-4 py-2 border border-[#334155] rounded-lg',
          'bg-[#0f172a] text-[#f8fafc]',
          'focus:outline-none focus:ring-2 focus:ring-[#3b82f6] focus:border-transparent',
          'placeholder-[#64748b] transition',
          error && 'border-[#ef4444] focus:ring-[#ef4444]',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  )
}
