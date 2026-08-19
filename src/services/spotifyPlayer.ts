// Wraps the Spotify Web Playback SDK for full-track playback (Premium
// accounts only) and provides a matching 30s-preview fallback for
// non-Premium accounts, so both paths expose the same tiny control surface
// to the rest of the app and never reveal Spotify's own UI/metadata.

import { SpotifyError } from '../types/spotify'

const SDK_SCRIPT_SRC = 'https://sdk.scdn.co/spotify-player.js'

let sdkReadyPromise: Promise<void> | null = null

/** Injects the SDK script (once) and resolves once `Spotify.Player` exists. */
export function loadSpotifySdk(): Promise<void> {
  if (sdkReadyPromise) return sdkReadyPromise

  sdkReadyPromise = new Promise<void>((resolve, reject) => {
    if (window.Spotify) {
      resolve()
      return
    }

    const previousReady = window.onSpotifyWebPlaybackSDKReady
    window.onSpotifyWebPlaybackSDKReady = () => {
      previousReady?.()
      resolve()
    }

    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SDK_SCRIPT_SRC}"]`)
    if (existing) return

    const script = document.createElement('script')
    script.src = SDK_SCRIPT_SRC
    script.async = true
    script.onerror = () => reject(new SpotifyError('offline', 'Kon de Spotify-speler niet laden.'))
    document.head.appendChild(script)
  })

  return sdkReadyPromise
}

export interface PlaybackSnapshot {
  paused: boolean
  positionMs: number
  durationMs: number
  /** performance.now()-style timestamp for interpolating position while playing. */
  observedAtMs: number
}

type StateListener = (state: PlaybackSnapshot | null) => void
type ErrorListener = (error: SpotifyError) => void

/** One connected Web Playback SDK device, ready to receive Web API play commands. */
export class SpotifyWebPlayer {
  private player: Spotify.Player | null = null
  private stateListeners = new Set<StateListener>()
  private errorListeners = new Set<ErrorListener>()

  async connect(getAccessToken: () => Promise<string>): Promise<string> {
    await loadSpotifySdk()

    return new Promise<string>((resolve, reject) => {
      const player = new window.Spotify.Player({
        name: 'TuneTime',
        getOAuthToken: (cb) => {
          getAccessToken().then(cb).catch(() => reject(new SpotifyError('not_authenticated', 'Spotify-koppeling verlopen.')))
        },
        volume: 0.8,
      })

      player.addListener('ready', ({ device_id }) => resolve(device_id))
      player.addListener('not_ready', () => {
        this.emitState(null)
      })
      player.addListener('player_state_changed', (state) => {
        if (!state) {
          this.emitState(null)
          return
        }
        this.emitState({
          paused: state.paused,
          positionMs: state.position,
          durationMs: state.duration,
          observedAtMs: Date.now(),
        })
      })
      player.addListener('initialization_error', ({ message }) =>
        reject(new SpotifyError('unknown', `Spotify-speler kon niet starten: ${message}`)),
      )
      player.addListener('authentication_error', ({ message }) =>
        reject(new SpotifyError('not_authenticated', `Spotify-authenticatie mislukt: ${message}`)),
      )
      player.addListener('account_error', ({ message }) =>
        reject(new SpotifyError('premium_required', `Spotify Premium vereist: ${message}`)),
      )
      player.addListener('playback_error', ({ message }) => {
        this.emitError(new SpotifyError('unknown', message))
      })

      this.player = player
      player.connect().catch(() => reject(new SpotifyError('unknown', 'Kon geen verbinding maken met Spotify.')))
    })
  }

  onStateChange(listener: StateListener): () => void {
    this.stateListeners.add(listener)
    return () => this.stateListeners.delete(listener)
  }

  onError(listener: ErrorListener): () => void {
    this.errorListeners.add(listener)
    return () => this.errorListeners.delete(listener)
  }

  private emitState(state: PlaybackSnapshot | null): void {
    for (const listener of this.stateListeners) listener(state)
  }

  private emitError(error: SpotifyError): void {
    for (const listener of this.errorListeners) listener(error)
  }

  pause(): Promise<void> {
    return this.player?.pause() ?? Promise.resolve()
  }

  resume(): Promise<void> {
    return this.player?.resume() ?? Promise.resolve()
  }

  seek(positionMs: number): Promise<void> {
    return this.player?.seek(positionMs) ?? Promise.resolve()
  }

  setVolume(volume01: number): Promise<void> {
    return this.player?.setVolume(volume01) ?? Promise.resolve()
  }

  disconnect(): void {
    this.player?.disconnect()
    this.player = null
    this.stateListeners.clear()
    this.errorListeners.clear()
  }
}

/**
 * 30-second preview fallback for listeners without Spotify Premium. Uses a
 * plain <audio> element we fully control, so no Spotify chrome/metadata is
 * ever shown even though the SDK itself isn't involved.
 */
export class PreviewAudioPlayer {
  private audio: HTMLAudioElement

  constructor() {
    this.audio = new Audio()
    this.audio.preload = 'auto'
  }

  load(previewUrl: string): void {
    this.audio.src = previewUrl
    this.audio.currentTime = 0
  }

  play(): Promise<void> {
    return this.audio.play()
  }

  pause(): void {
    this.audio.pause()
  }

  seek(positionMs: number): void {
    this.audio.currentTime = positionMs / 1000
  }

  setVolume(volume01: number): void {
    this.audio.volume = Math.min(1, Math.max(0, volume01))
  }

  get durationMs(): number {
    return Number.isFinite(this.audio.duration) ? this.audio.duration * 1000 : 30_000
  }

  get positionMs(): number {
    return this.audio.currentTime * 1000
  }

  get paused(): boolean {
    return this.audio.paused
  }

  onEnded(listener: () => void): () => void {
    this.audio.addEventListener('ended', listener)
    return () => this.audio.removeEventListener('ended', listener)
  }

  onTimeUpdate(listener: () => void): () => void {
    this.audio.addEventListener('timeupdate', listener)
    return () => this.audio.removeEventListener('timeupdate', listener)
  }

  destroy(): void {
    this.audio.pause()
    this.audio.src = ''
  }
}
