import { cn } from '@/lib/utils'
import { isOptionAvailable, type VariantOptionGroup } from '@/lib/variantSelection'
import type { ProductVariantDto } from '@/types/api'

interface VariantOptionPickerProps {
  variants: ProductVariantDto[]
  optionGroups: VariantOptionGroup[]
  selection: Record<string, string>
  onSelect: (typeName: string, value: string) => void
}

export function VariantOptionPicker({
  variants,
  optionGroups,
  selection,
  onSelect,
}: VariantOptionPickerProps) {
  if (optionGroups.length === 0) {
    return null
  }

  return (
    <div className="space-y-4">
      {optionGroups.map((group) => (
        <div key={group.typeName} className="space-y-2">
          <div className="text-sm font-bold text-foreground">
            {group.typeName}
            {selection[group.typeName] ? (
              <span className="ml-2 font-semibold text-primary">: {selection[group.typeName]}</span>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-2">
            {group.values.map((value) => {
              const isSelected = selection[group.typeName] === value
              const isAvailable = isOptionAvailable(variants, selection, group.typeName, value)

              return (
                <button
                  key={`${group.typeName}-${value}`}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => onSelect(group.typeName, value)}
                  className={cn(
                    'min-w-[2.75rem] rounded-md border px-3 py-2 text-sm font-semibold transition-colors',
                    isSelected
                      ? 'border-primary bg-primary text-primary-foreground'
                      : 'border-border bg-background text-foreground hover:border-primary/50',
                    !isAvailable && 'cursor-not-allowed opacity-40 line-through',
                  )}
                >
                  {value}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
