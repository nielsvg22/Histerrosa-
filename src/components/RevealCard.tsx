import type { SpotifyTrack } from '../types/spotify'
import { releaseYearOf } from '../types/spotify'

export function RevealCard({ track }: { track: SpotifyTrack }) {
  const cover = track.album.images[0]?.url
  const artistNames = track.artists.map((a) => a.name).join(', ')

  return (
    <div className="animate-pop-in flex flex-col items-center gap-5 text-center">
      <div className="h-56 w-56 overflow-hidden rounded-3xl bg-white/5 shadow-2xl shadow-black/50">
        {cover ? (
          <img src={cover} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/20">Geen albumhoes</div>
        )}
      </div>

      <div className="space-y-1">
        <h2 className="text-2xl font-black text-white">{track.name}</h2>
        <p className="text-base font-medium text-white/60">{artistNames}</p>
      </div>

      <div className="rounded-2xl bg-gradient-to-br from-brand-400/15 to-accent-500/15 px-6 py-3 border border-white/10">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/40">Uitgebracht in</p>
        <p className="text-4xl font-black text-brand-400">{releaseYearOf(track)}</p>
      </div>

      <p className="text-sm text-white/40">{track.album.name}</p>
    </div>
  )
}
