import { useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, User, X } from 'lucide-react'
import type { Player } from '../types/game'

interface PlayerManagerFormProps {
  players: Player[]
  onAdd: (name: string) => void
  onRemove: (id: string) => void
}

export function PlayerManagerForm({ players, onAdd, onRemove }: PlayerManagerFormProps) {
  const [name, setName] = useState('')

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!name.trim()) return
    onAdd(name)
    setName('')
  }

  return (
    <div className="w-full space-y-4">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="flex flex-1 items-center gap-3 rounded-2xl border border-white/15 bg-white/5 px-4 py-3">
          <User className="h-4 w-4 shrink-0 text-white/40" />
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Spelernaam"
            className="w-full bg-transparent text-sm text-white placeholder:text-white/30 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          aria-label="Speler toevoegen"
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 text-ink active:scale-90 transition-transform"
        >
          <Plus className="h-5 w-5" />
        </button>
      </form>

      {players.length > 0 && (
        <ul className="space-y-2">
          {players.map((p) => (
            <li
              key={p.id}
              className="animate-rise-in flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3"
            >
              <span className="font-medium text-white">{p.name}</span>
              <button
                type="button"
                aria-label={`${p.name} verwijderen`}
                onClick={() => onRemove(p.id)}
                className="text-white/30 hover:text-danger-500 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
