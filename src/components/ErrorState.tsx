import type { ReactNode } from 'react'
import { GlassCard } from './ui/GlassCard'

interface ErrorStateProps {
  icon: ReactNode
  title: string
  message: string
  action?: ReactNode
}

export function ErrorState({ icon, title, message, action }: ErrorStateProps) {
  return (
    <GlassCard className="animate-rise-in flex flex-col items-center gap-4 p-8 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 text-white/70">{icon}</div>
      <div className="space-y-1.5">
        <h2 className="text-lg font-bold text-white">{title}</h2>
        <p className="text-sm leading-relaxed text-white/60">{message}</p>
      </div>
      {action}
    </GlassCard>
  )
}
