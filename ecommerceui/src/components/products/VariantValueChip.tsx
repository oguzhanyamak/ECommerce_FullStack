import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface VariantValueChipProps {
  label: string
  selected: boolean
  onClick: () => void
  multiSelect?: boolean
}

export function VariantValueChip({
  label,
  selected,
  onClick,
  multiSelect = false,
}: VariantValueChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border-2 px-3 py-2 text-sm font-semibold transition-all',
        selected
          ? 'border-primary bg-primary text-primary-foreground shadow-md ring-2 ring-primary/25'
          : 'border-border bg-muted/50 text-muted-foreground hover:border-primary/40 hover:bg-background hover:text-foreground',
      )}
    >
      <span
        className={cn(
          'flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
          selected
            ? 'border-primary-foreground bg-primary-foreground text-primary'
            : 'border-muted-foreground/40 bg-background',
        )}
      >
        {selected ? <Check className="h-2.5 w-2.5 stroke-[3]" /> : null}
      </span>
      <span>{label}</span>
      {!selected && multiSelect ? (
        <span className="text-[10px] font-medium uppercase tracking-wide opacity-60">Seç</span>
      ) : null}
    </button>
  )
}

interface VariantOptionGroupHeaderProps {
  title: string
  selectedCount: number
  multiSelect?: boolean
}

export function VariantOptionGroupHeader({
  title,
  selectedCount,
  multiSelect = false,
}: VariantOptionGroupHeaderProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="text-sm font-bold text-foreground">
        {title}
        {multiSelect ? <span className="ml-1 font-medium text-muted-foreground">(çoklu seçim)</span> : null}
      </div>
      {selectedCount > 0 ? (
        <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
          {selectedCount} seçili
        </span>
      ) : (
        <span className="text-xs font-medium text-muted-foreground">Seçim yapılmadı</span>
      )}
    </div>
  )
}
