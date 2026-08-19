import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link2 } from 'lucide-react'
import { Button } from './ui/Button'
import { extractSpotifyTrackId } from '../utils/qrParser'

interface PasteLinkFormProps {
  onSubmit: (trackId: string) => void
}

export function PasteLinkForm({ onSubmit }: PasteLinkFormProps) {
  const [value, setValue] = useState('')
  const [invalid, setInvalid] = useState(false)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const parsed = extractSpotifyTrackId(value)
    if (!parsed) {
      setInvalid(true)
      return
    }
    setInvalid(false)
    onSubmit(parsed.trackId)
  }

  return (
    <form onSubmit={handleSubmit} className="w-full space-y-3">
      <div className="flex items-center gap-3 rounded-2xl border border-white/15 bg-white/5 px-4 py-3.5">
        <Link2 className="h-5 w-5 shrink-0 text-white/40" />
        <input
          type="text"
          inputMode="url"
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setInvalid(false)
          }}
          placeholder="https://open.spotify.com/track/…"
          className="w-full bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none"
        />
      </div>
      {invalid && (
        <p className="px-1 text-sm text-danger-500">Deze QR-code bevat geen geldig Spotify-nummer.</p>
      )}
      <Button type="submit" variant="secondary" size="md" className="w-full">
        Nummer laden
      </Button>
    </form>
  )
}
