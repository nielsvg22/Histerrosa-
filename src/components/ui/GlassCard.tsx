import type { HTMLAttributes } from 'react'

export function GlassCard({ className = '', children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-[2rem] border border-white/10 bg-white/[0.06] backdrop-blur-xl shadow-2xl shadow-black/40 ${className}`}
      {...rest}
    >
      {children}
    </div>
  )
}
