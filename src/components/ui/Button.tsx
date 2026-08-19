import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'
type Size = 'lg' | 'md'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  size?: Size
  icon?: ReactNode
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    'bg-gradient-to-br from-brand-400 to-brand-600 text-ink shadow-lg shadow-brand-500/25 active:shadow-brand-500/10 hover:brightness-105',
  secondary: 'bg-white/10 text-white border border-white/15 backdrop-blur-md hover:bg-white/15',
  ghost: 'bg-transparent text-white/70 hover:text-white',
  danger: 'bg-danger-500/15 text-danger-500 border border-danger-500/30 hover:bg-danger-500/25',
}

const SIZE_CLASSES: Record<Size, string> = {
  lg: 'px-8 py-5 text-lg rounded-3xl gap-3',
  md: 'px-5 py-3.5 text-base rounded-2xl gap-2',
}

export function Button({ variant = 'primary', size = 'lg', icon, className = '', children, ...rest }: ButtonProps) {
  return (
    <button
      className={`inline-flex items-center justify-center font-semibold tracking-tight transition-all duration-150 active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none select-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}
