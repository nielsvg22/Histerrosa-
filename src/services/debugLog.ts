// Lightweight, localStorage-backed debug trail used only by the hidden
// /debug page. Not shown anywhere in the normal game UI.

import { readJSON, writeJSON } from '../utils/storage'

const MAX_ERRORS = 12

export interface DebugApiError {
  timestamp: number
  kind: string
  message: string
}

interface DebugLogState {
  lastQrRaw: string | null
  lastTrackId: string | null
  apiErrors: DebugApiError[]
}

const KEY = 'debug_log'

function read(): DebugLogState {
  return readJSON<DebugLogState>(KEY, { lastQrRaw: null, lastTrackId: null, apiErrors: [] })
}

export function logQrScan(raw: string): void {
  const state = read()
  writeJSON(KEY, { ...state, lastQrRaw: raw })
}

export function logTrackId(trackId: string): void {
  const state = read()
  writeJSON(KEY, { ...state, lastTrackId: trackId })
}

export function logApiError(kind: string, message: string): void {
  const state = read()
  const apiErrors = [{ timestamp: Date.now(), kind, message }, ...state.apiErrors].slice(0, MAX_ERRORS)
  writeJSON(KEY, { ...state, apiErrors })
}

export function getDebugLog(): DebugLogState {
  return read()
}
