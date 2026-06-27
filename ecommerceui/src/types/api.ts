import type { UserRole } from './auth'

export interface AuthRegisterRequest {
  email: string
  password: string
  firstName: string
  lastName: string
}

export interface AuthResult {
  accessToken: string
  refreshToken: string
  userId: string
  email: string
  roles: string[]
}

export interface IdResponse {
  id: string
}

export enum ProductStatus {
  Draft = 0,
  Published = 1,
  Archived = 2,
}

export enum OrderStatus {
  Pending = 0,
  Preparing = 1,
  Shipped = 2,
  Delivered = 3,
  Cancelled = 4,
  Returned = 5,
}

export enum VariantStatus {
  Active = 0,
  Inactive = 1,
  Discontinued = 2,
}

export interface ProductDto {
  id: string
  name: string
  slug: string
  description: string
  shortDescription?: string | null
  brandId: string
  categoryId: string
  status: ProductStatus
}

export interface BrandDto {
  id: string
  name: string
  slug: string
  description?: string | null
  logo?: string | null
  isActive: boolean
}

export interface CategoryDto {
  id: string
  name: string
  slug: string
  displayOrder: number
  image?: string | null
  isActive: boolean
  parentId?: string | null
}

export interface ProductVariantOptionDto {
  variantTypeId: string
  typeName: string
  value: string
}

export interface ProductVariantDto {
  id: string
  productId: string
  sku: string
  barcode?: string | null
  price: number
  discountPrice?: number | null
  stock: number
  status: VariantStatus
  variantValues: string[]
  variantValueIds: string[]
  options: ProductVariantOptionDto[]
}

export interface ProductImageDto {
  id: string
  productId?: string | null
  url: string
  altText?: string | null
  displayOrder: number
  isMain: boolean
}

export interface VariantTypeDto {
  id: string
  name: string
}

export interface VariantValueDto {
  id: string
  variantTypeId: string
  value: string
}

export interface CartItemDto {
  id: string
  productVariantId: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

export interface CartDto {
  id: string
  userId: string
  items: CartItemDto[]
  total: number
}

export interface FavoriteDto {
  id: string
  productId?: string | null
  userId: string
}

export interface OrderItemDto {
  id: string
  productVariantId: string
  productName: string
  variantSku: string
  quantity: number
  totalPrice: number
}

export interface OrderDto {
  id: string
  orderNumber: string
  userId: string
  status: OrderStatus
  subTotal: number
  discountAmount?: number | null
  totalAmount: number
  items: OrderItemDto[]
}

export interface AddressDto {
  id: string
  userId: string
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  street: string
  zipCode: string
  fullAddress: string
  isDefault: boolean
}

export interface CouponDto {
  id: string
  code: string
  description?: string | null
  discountAmount?: number | null
  discountPercent?: number | null
  minPurchase?: number | null
  maxUsage?: number | null
  usedCount: number
  validFrom?: string | null
  validTo?: string | null
  isActive: boolean
}

export interface ReviewDto {
  id: string
  productId?: string | null
  userId: string
  rating: number
  title?: string | null
  comment?: string | null
  isApproved: boolean
}

export interface RolesResponse {
  roles: UserRole[]
}
