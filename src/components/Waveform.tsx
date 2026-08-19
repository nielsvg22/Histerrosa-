const BAR_COUNT = 24

export function Waveform({ active }: { active: boolean }) {
  return (
    <div className="flex h-10 items-end justify-center gap-[3px]" aria-hidden="true">
      {Array.from({ length: BAR_COUNT }).map((_, i) => {
        const height = 30 + ((i * 37) % 70)
        return (
          <span
            key={i}
            className={`wave-bar w-[3px] rounded-full bg-gradient-to-t from-brand-500 to-accent-400 ${active ? '' : 'opacity-30'}`}
            style={{
              height: `${height}%`,
              animationDelay: `${(i % 8) * 0.09}s`,
              animationPlayState: active ? 'running' : 'paused',
            }}
          />
        )
      })}
    </div>
  )
}
