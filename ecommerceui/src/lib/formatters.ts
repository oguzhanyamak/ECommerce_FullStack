import { format } from 'date-fns'
import { tr } from 'date-fns/locale'
import { OrderStatus, ProductStatus, VariantStatus } from '@/types/api'

export function formatCurrency(value: number, currency = 'TRY') {
  return new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatDate(value?: string | null) {
  if (!value) return '-'
  return format(new Date(value), 'dd.MM.yyyy HH:mm', { locale: tr })
}

export function productStatusLabel(status: ProductStatus) {
  switch (status) {
    case ProductStatus.Draft:
      return 'Draft'
    case ProductStatus.Published:
      return 'Published'
    case ProductStatus.Archived:
      return 'Archived'
  }
}

export function orderStatusLabel(status: OrderStatus) {
  switch (status) {
    case OrderStatus.Pending:
      return 'Pending'
    case OrderStatus.Preparing:
      return 'Preparing'
    case OrderStatus.Shipped:
      return 'Shipped'
    case OrderStatus.Delivered:
      return 'Delivered'
    case OrderStatus.Cancelled:
      return 'Cancelled'
    case OrderStatus.Returned:
      return 'Returned'
  }
}

export function variantStatusLabel(status: VariantStatus) {
  switch (status) {
    case VariantStatus.Active:
      return 'Active'
    case VariantStatus.Inactive:
      return 'Inactive'
    case VariantStatus.Discontinued:
      return 'Discontinued'
  }
}
