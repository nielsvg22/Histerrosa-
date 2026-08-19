// Minimal ambient typings for the Spotify Web Playback SDK.
// https://developer.spotify.com/documentation/web-playback-sdk

export {}

declare global {
  interface Window {
    onSpotifyWebPlaybackSDKReady: () => void
    Spotify: typeof Spotify
  }

  namespace Spotify {
    interface PlayerInit {
      name: string
      getOAuthToken: (callback: (token: string) => void) => void
      volume?: number
    }

    interface Track {
      uri: string
      id: string | null
      name: string
      duration_ms: number
    }

    interface PlaybackState {
      paused: boolean
      position: number
      duration: number
      track_window: {
        current_track: Track
      }
    }

    interface WebPlaybackInstance {
      device_id: string
    }

    interface Error {
      message: string
    }

    class Player {
      constructor(init: PlayerInit)
      connect(): Promise<boolean>
      disconnect(): void
      addListener(event: 'ready', callback: (instance: WebPlaybackInstance) => void): boolean
      addListener(event: 'not_ready', callback: (instance: WebPlaybackInstance) => void): boolean
      addListener(event: 'player_state_changed', callback: (state: PlaybackState | null) => void): boolean
      addListener(
        event: 'initialization_error' | 'authentication_error' | 'account_error' | 'playback_error',
        callback: (error: Error) => void,
      ): boolean
      removeListener(event: string): boolean
      getCurrentState(): Promise<PlaybackState | null>
      setName(name: string): Promise<void>
      getVolume(): Promise<number>
      setVolume(volume: number): Promise<void>
      pause(): Promise<void>
      resume(): Promise<void>
      togglePlay(): Promise<void>
      seek(positionMs: number): Promise<void>
      previousTrack(): Promise<void>
      nextTrack(): Promise<void>
    }
  }
}
