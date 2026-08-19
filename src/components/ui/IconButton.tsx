import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  size?: 'lg' | 'md'
  emphasis?: 'high' | 'low'
}

export function IconButton({ children, size = 'md', emphasis = 'low', className = '', ...rest }: IconButtonProps) {
  const dims = size === 'lg' ? 'h-20 w-20' : 'h-14 w-14'
  const look =
    emphasis === 'high'
      ? 'bg-gradient-to-br from-brand-400 to-brand-600 text-ink shadow-lg shadow-brand-500/30'
      : 'bg-white/10 text-white border border-white/15 backdrop-blur-md hover:bg-white/15'

  return (
    <button
      className={`inline-flex items-center justify-center rounded-full transition-all duration-150 active:scale-90 disabled:opacity-40 disabled:pointer-events-none select-none ${dims} ${look} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
