import { Plus } from 'lucide-react'
import type { TimelineCard } from '../types/game'

interface TimelinePlacementProps {
  timeline: TimelineCard[]
  onPlace: (insertIndex: number) => void
  disabled?: boolean
}

function SlotButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brand-400/40 py-3.5 text-sm font-semibold text-brand-400 transition-colors active:scale-[0.98] disabled:opacity-40"
    >
      <Plus className="h-4 w-4" />
      {label}
    </button>
  )
}

export function TimelinePlacement({ timeline, onPlace, disabled }: TimelinePlacementProps) {
  if (timeline.length === 0) {
    return (
      <div className="w-full space-y-2">
        <p className="px-1 text-sm text-white/50">Dit is je eerste kaart — plaats hem op je tijdlijn.</p>
        <SlotButton label="Plaats hier" onClick={() => onPlace(0)} disabled={disabled} />
      </div>
    )
  }

  return (
    <div className="w-full space-y-2">
      <p className="px-1 text-sm text-white/50">Waar hoort dit nummer chronologisch thuis?</p>
      <SlotButton label={`Voor ${timeline[0].year}`} onClick={() => onPlace(0)} disabled={disabled} />
      {timeline.map((card, i) => (
        <div key={card.id} className="space-y-2">
          <div className="flex items-center justify-between rounded-2xl bg-white/[0.06] px-4 py-3">
            <span className="truncate text-sm font-medium text-white/80">{card.title}</span>
            <span className="ml-3 shrink-0 text-sm font-bold text-brand-400">{card.year}</span>
          </div>
          <SlotButton
            label={i === timeline.length - 1 ? `Na ${card.year}` : `Tussen ${card.year} en ${timeline[i + 1].year}`}
            onClick={() => onPlace(i + 1)}
            disabled={disabled}
          />
        </div>
      ))}
    </div>
  )
}
