'use client';

interface MetricsCardProps {
  title: string
  value: number | string
  change?: number
}

export default function MetricsCard({ title, value, change }: MetricsCardProps) {
  return (
    <div className="glass-panel rounded-xl shadow-2xl p-6 transition-all duration-300 hover:shadow-accent/20 hover:border-accent group relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1 h-full bg-accent opacity-0 group-hover:opacity-100 transition-opacity" />
      <p className="text-sm text-secondary font-medium uppercase tracking-widest">{title}</p>
      <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400 mt-3">{value}</p>
      {change !== undefined && (
        <p className={`text-sm mt-3 flex items-center font-medium ${change >= 0 ? 'text-success' : 'text-destructive'}`}>
          {change >= 0 ? '↗' : '↘'} {Math.abs(change)}% from last week
        </p>
      )}
    </div>
  )
}
