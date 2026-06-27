import type { ProductVariantDto } from '@/types/api'

const OPTION_TYPE_ORDER = ['Renk', 'Beden', 'Kapasite', 'Numara']

export interface VariantOptionGroup {
  typeName: string
  variantTypeId: string
  values: string[]
}

export function buildVariantOptionGroups(variants: ProductVariantDto[]): VariantOptionGroup[] {
  const groupMap = new Map<string, VariantOptionGroup>()

  for (const variant of variants) {
    for (const option of variant.options ?? []) {
      const existing = groupMap.get(option.typeName)
      if (existing) {
        if (!existing.values.includes(option.value)) {
          existing.values.push(option.value)
        }
      } else {
        groupMap.set(option.typeName, {
          typeName: option.typeName,
          variantTypeId: option.variantTypeId,
          values: [option.value],
        })
      }
    }
  }

  return [...groupMap.values()].sort((a, b) => {
    const aIndex = OPTION_TYPE_ORDER.indexOf(a.typeName)
    const bIndex = OPTION_TYPE_ORDER.indexOf(b.typeName)
    return (aIndex === -1 ? 99 : aIndex) - (bIndex === -1 ? 99 : bIndex)
  })
}

export function getInitialSelection(
  variants: ProductVariantDto[],
  optionGroups: VariantOptionGroup[],
): Record<string, string> {
  const firstAvailable =
    variants.find((variant) => variant.stock > 0) ?? variants[0]

  if (!firstAvailable) return {}

  const selection: Record<string, string> = {}
  for (const group of optionGroups) {
    const option = firstAvailable.options?.find((item) => item.typeName === group.typeName)
    if (option) {
      selection[group.typeName] = option.value
    }
  }
  return selection
}

export function findVariantBySelection(
  variants: ProductVariantDto[],
  selection: Record<string, string>,
  optionGroups: VariantOptionGroup[],
): ProductVariantDto | null {
  if (optionGroups.length === 0) {
    return variants[0] ?? null
  }

  const requiredTypes = optionGroups.map((group) => group.typeName)

  return (
    variants.find((variant) =>
      requiredTypes.every((typeName) => {
        const selectedValue = selection[typeName]
        if (!selectedValue) return false
        return variant.options?.some(
          (option) => option.typeName === typeName && option.value === selectedValue,
        )
      }),
    ) ?? null
  )
}

export function isOptionAvailable(
  variants: ProductVariantDto[],
  selection: Record<string, string>,
  typeName: string,
  value: string,
): boolean {
  const trialSelection = { ...selection, [typeName]: value }

  return variants.some((variant) => {
    if (variant.stock <= 0) return false

    return Object.entries(trialSelection).every(([selectedType, selectedValue]) =>
      variant.options?.some(
        (option) => option.typeName === selectedType && option.value === selectedValue,
      ),
    )
  })
}

export function formatVariantLabel(variant: ProductVariantDto): string {
  if (variant.options?.length) {
    return variant.options.map((option) => option.value).join(' / ')
  }
  return variant.sku
}
