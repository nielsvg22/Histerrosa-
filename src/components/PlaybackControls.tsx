import { useState } from 'react'
import { Pause, Play, RotateCcw, Volume1, Volume2, VolumeX } from 'lucide-react'
import { IconButton } from './ui/IconButton'
import type { PlaybackControls as Controls, PlaybackStatus } from '../hooks/usePlayback'

interface PlaybackControlsProps {
  status: PlaybackStatus
  positionMs: number
  durationMs: number
  controls: Controls
}

function formatTime(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

export function PlaybackControls({ status, positionMs, durationMs, controls }: PlaybackControlsProps) {
  const [volume, setVolume] = useState(0.8)
  const [showVolume, setShowVolume] = useState(false)
  const progress = durationMs > 0 ? Math.min(1, positionMs / durationMs) : 0

  function onVolumeChange(value: number) {
    setVolume(value)
    controls.setVolume(value)
  }

  const VolumeIcon = volume === 0 ? VolumeX : volume < 0.5 ? Volume1 : Volume2

  return (
    <div className="w-full space-y-5">
      <div className="space-y-1.5">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-400 to-accent-400 transition-[width] duration-200"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <div className="flex justify-between text-xs font-medium text-white/40 tabular-nums">
          <span>{formatTime(positionMs)}</span>
          <span>{durationMs > 0 ? formatTime(durationMs) : '--:--'}</span>
        </div>
      </div>

      <div className="flex items-center justify-center gap-5">
        <IconButton aria-label="Opnieuw starten" onClick={controls.restart}>
          <RotateCcw className="h-6 w-6" />
        </IconButton>

        <IconButton
          size="lg"
          emphasis="high"
          aria-label={status === 'playing' ? 'Pauzeren' : 'Afspelen'}
          onClick={controls.toggle}
        >
          {status === 'playing' ? <Pause className="h-9 w-9" fill="currentColor" /> : <Play className="h-9 w-9 translate-x-0.5" fill="currentColor" />}
        </IconButton>

        <IconButton aria-label="Volume" onClick={() => setShowVolume((v) => !v)}>
          <VolumeIcon className="h-6 w-6" />
        </IconButton>
      </div>

      {showVolume && (
        <div className="animate-rise-in flex items-center gap-3 px-2">
          <VolumeX className="h-4 w-4 shrink-0 text-white/40" />
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            className="h-1.5 w-full accent-brand-500"
            aria-label="Volumeniveau"
          />
          <Volume2 className="h-4 w-4 shrink-0 text-white/40" />
        </div>
      )}
    </div>
  )
}
