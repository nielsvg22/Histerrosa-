export function Logo({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const textSize = size === 'lg' ? 'text-4xl' : 'text-xl'
  const dot = size === 'lg' ? 'h-3 w-3' : 'h-2 w-2'

  return (
    <div className="inline-flex items-center gap-2 select-none">
      <span className={`${dot} rounded-full bg-gradient-to-br from-brand-400 to-brand-600 shadow-[0_0_16px] shadow-brand-500/60`} />
      <span className={`${textSize} font-black tracking-tight text-white`}>
        Tune<span className="text-brand-400">Time</span>
      </span>
    </div>
  )
}
