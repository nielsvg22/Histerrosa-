interface VinylDiscProps {
  spinning: boolean
  size?: number
}

/**
 * The neutral "mystery record" shown during playback. Deliberately shows
 * nothing about the track — no title, artist, or artwork — just a big "?"
 * so nobody can peek at the answer before it's revealed.
 */
export function VinylDisc({ spinning, size = 288 }: VinylDiscProps) {
  return (
    <div
      className="relative mx-auto rounded-full"
      style={{ width: size, height: size }}
      role="img"
      aria-label="Mysterieuze plaat, nog te onthullen"
    >
      <div className="absolute inset-0 rounded-full bg-gradient-to-br from-accent-500/30 to-brand-500/30 blur-2xl animate-pulse-glow" />
      <div
        className={`absolute inset-0 rounded-full bg-[radial-gradient(circle_at_32%_28%,#2a3442_0%,#0d1218_55%,#05070a_100%)] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)] ${spinning ? 'animate-spin-slow' : ''}`}
      >
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full border border-white/[0.06]"
            style={{
              inset: `${14 + i * 11}%`,
            }}
          />
        ))}
        <div className="absolute inset-[38%] rounded-full bg-gradient-to-br from-brand-400 to-accent-500 flex items-center justify-center shadow-inner">
          <span className="text-4xl font-black text-ink">?</span>
        </div>
      </div>
    </div>
  )
}
