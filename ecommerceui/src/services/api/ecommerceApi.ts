import { httpClient } from './httpClient'
import type {
  AddressDto,
  AuthRegisterRequest,
  AuthResult,
  BrandDto,
  CartDto,
  CategoryDto,
  CouponDto,
  FavoriteDto,
  IdResponse,
  OrderDto,
  OrderStatus,
  ProductDto,
  ProductImageDto,
  ProductStatus,
  ProductVariantDto,
  ReviewDto,
  RolesResponse,
  VariantStatus,
  VariantTypeDto,
  VariantValueDto,
} from '@/types/api'

const toQuery = (params: Record<string, string | number | boolean | undefined | null>) => {
  const searchParams = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === '') return
    searchParams.set(key, String(value))
  })

  const query = searchParams.toString()
  return query ? `?${query}` : ''
}

export interface LoginRequest {
  email: string
  password: string
}

export interface ProductPayload {
  name: string
  slug: string
  description: string
  shortDescription?: string | null
  brandId: string
  categoryId: string
  status: ProductStatus
}

export interface CategoryPayload {
  name: string
  slug: string
  displayOrder: number
  image?: string | null
  parentId?: string | null
}

export interface BrandPayload {
  name: string
  slug: string
  description?: string | null
  logo?: string | null
}

export interface VariantPayload {
  productId: string
  sku: string
  barcode?: string | null
  price: number
  discountPrice?: number | null
  stock: number
  status: VariantStatus
  variantValueIds?: string[]
}

export interface ProductImagePayload {
  productId: string
  url: string
  altText?: string | null
  displayOrder: number
  isMain: boolean
}

export interface VariantTypePayload {
  name: string
}

export interface VariantValuePayload {
  variantTypeId: string
  value: string
}

export interface CartItemPayload {
  productVariantId: string
  quantity: number
}

export interface CartItemUpdatePayload {
  quantity: number
}

export interface OrderPayload {
  addressId?: string | null
  couponId?: string | null
  note?: string | null
}

export interface AddressPayload {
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

export interface CouponPayload {
  code: string
  description?: string | null
  discountAmount?: number | null
  discountPercent?: number | null
  minPurchase?: number | null
  maxUsage?: number | null
  validFrom?: string | null
  validTo?: string | null
}

export interface CouponUpdatePayload extends CouponPayload {
  isActive: boolean
}

export interface ReviewPayload {
  productId: string
  rating: number
  title?: string | null
  comment?: string | null
}

export interface ReviewUpdatePayload {
  rating: number
  title?: string | null
  comment?: string | null
}

export interface RoleAssignPayload {
  userId: string
  roleName: string
}

export const ecommerceApi = {
  auth: {
    login: async (payload: LoginRequest) => {
      const { data } = await httpClient.post<AuthResult>('/auth/login', payload)
      return data
    },
    register: async (payload: AuthRegisterRequest) => {
      const { data } = await httpClient.post<AuthResult>('/auth/register', payload)
      return data
    },
  },
  products: {
    list: async () => (await httpClient.get<ProductDto[]>('/products')).data,
    getById: async (id: string) => (await httpClient.get<ProductDto>(`/products/${id}`)).data,
    create: async (payload: ProductPayload) => (await httpClient.post<IdResponse>('/products', payload)).data,
    update: async (id: string, payload: ProductPayload) =>
      (await httpClient.put(`/products/${id}`, payload)).data,
    remove: async (id: string) => (await httpClient.delete(`/products/${id}`)).data,
  },
  categories: {
    list: async () => (await httpClient.get<CategoryDto[]>('/categories')).data,
    getById: async (id: string) => (await httpClient.get<CategoryDto>(`/categories/${id}`)).data,
    create: async (payload: CategoryPayload) =>
      (await httpClient.post<IdResponse>('/categories', payload)).data,
    update: async (id: string, payload: CategoryPayload) =>
      (await httpClient.put(`/categories/${id}`, payload)).data,
    remove: async (id: string) => (await httpClient.delete(`/categories/${id}`)).data,
  },
  brands: {
    list: async () => (await httpClient.get<BrandDto[]>('/brands')).data,
    getById: async (id: string) => (await httpClient.get<BrandDto>(`/brands/${id}`)).data,
    create: async (payload: BrandPayload) => (await httpClient.post<IdResponse>('/brands', payload)).data,
    update: async (id: string, payload: BrandPayload) => (await httpClient.put(`/brands/${id}`, payload)).data,
    remove: async (id: string) => (await httpClient.delete(`/brands/${id}`)).data,
  },
  productVariants: {
    list: async (productId?: string) =>
      (await httpClient.get<ProductVariantDto[]>(`/productvariants${toQuery({ productId })}`)).data,
    getById: async (id: string) => (await httpClient.get<ProductVariantDto>(`/productvariants/${id}`)).data,
    create: async (payload: VariantPayload) =>
      (await httpClient.post<IdResponse>('/productvariants', payload)).data,
    update: async (id: string, payload: VariantPayload) =>
      (await httpClient.put(`/productvariants/${id}`, payload)).data,
    remove: async (id: string) => (await httpClient.delete(`/productvariants/${id}`)).data,
  },
  productImages: {
    list: async (productId?: string) =>
      (await httpClient.get<ProductImageDto[]>(`/productimages${toQuery({ productId })}`)).data,
    create: async (payload: ProductImagePayload) =>
      (await httpClient.post<IdResponse>('/productimages', payload)).data,
    update: async (id: string, payload: ProductImagePayload) =>
      (await httpClient.put(`/productimages/${id}`, payload)).data,
    remove: async (id: string) => (await httpClient.delete(`/productimages/${id}`)).data,
  },
  variantTypes: {
    list: async () => (await httpClient.get<VariantTypeDto[]>('/varianttypes')).data,
    create: async (payload: VariantTypePayload) =>
      (await httpClient.post<IdResponse>('/varianttypes', payload)).data,
    update: async (id: string, payload: VariantTypePayload) =>
      (await httpClient.put(`/varianttypes/${id}`, payload)).data,
    remove: async (id: string) => (await httpClient.delete(`/varianttypes/${id}`)).data,
  },
  variantValues: {
    list: async (variantTypeId?: string) =>
      (await httpClient.get<VariantValueDto[]>(`/variantvalues${toQuery({ variantTypeId })}`)).data,
    create: async (payload: VariantValuePayload) =>
      (await httpClient.post<IdResponse>('/variantvalues', payload)).data,
    update: async (id: string, payload: VariantValuePayload) =>
      (await httpClient.put(`/variantvalues/${id}`, payload)).data,
    remove: async (id: string) => (await httpClient.delete(`/variantvalues/${id}`)).data,
  },
  carts: {
    getMine: async () => (await httpClient.get<CartDto>('/carts/me')).data,
    addItem: async (payload: CartItemPayload) =>
      (await httpClient.post<IdResponse>('/carts/items', payload)).data,
    updateItem: async (id: string, payload: CartItemUpdatePayload) =>
      (await httpClient.put(`/carts/items/${id}`, payload)).data,
    removeItem: async (id: string) => (await httpClient.delete(`/carts/items/${id}`)).data,
  },
  favorites: {
    list: async () => (await httpClient.get<FavoriteDto[]>('/favorites')).data,
    add: async (productId: string) =>
      (await httpClient.post<IdResponse>('/favorites', { productId })).data,
    remove: async (id: string) => (await httpClient.delete(`/favorites/${id}`)).data,
  },
  orders: {
    list: async (userId?: string) =>
      (await httpClient.get<OrderDto[]>(`/orders${toQuery({ userId })}`)).data,
    getById: async (id: string) => (await httpClient.get<OrderDto>(`/orders/${id}`)).data,
    create: async (payload: OrderPayload) => (await httpClient.post<IdResponse>('/orders', payload)).data,
    updateStatus: async (id: string, status: OrderStatus) =>
      (await httpClient.put(`/orders/${id}/status`, { status })).data,
    cancel: async (id: string) => (await httpClient.post(`/orders/${id}/cancel`)).data,
  },
  addresses: {
    list: async (userId?: string) =>
      (await httpClient.get<AddressDto[]>(`/addresses${toQuery({ userId })}`)).data,
    create: async (payload: AddressPayload) => (await httpClient.post<IdResponse>('/addresses', payload)).data,
    update: async (id: string, payload: AddressPayload) =>
      (await httpClient.put(`/addresses/${id}`, payload)).data,
    remove: async (id: string) => (await httpClient.delete(`/addresses/${id}`)).data,
  },
  coupons: {
    list: async () => (await httpClient.get<CouponDto[]>('/coupons')).data,
    validate: async (code: string, cartTotal: number) =>
      (await httpClient.get<CouponDto>(`/coupons/validate${toQuery({ code, cartTotal })}`)).data,
    create: async (payload: CouponPayload) => (await httpClient.post<IdResponse>('/coupons', payload)).data,
    update: async (id: string, payload: CouponUpdatePayload) =>
      (await httpClient.put(`/coupons/${id}`, payload)).data,
    remove: async (id: string) => (await httpClient.delete(`/coupons/${id}`)).data,
  },
  reviews: {
    list: async (productId?: string, approvedOnly = true) =>
      (await httpClient.get<ReviewDto[]>(`/reviews${toQuery({ productId, approvedOnly })}`)).data,
    create: async (payload: ReviewPayload) => (await httpClient.post<IdResponse>('/reviews', payload)).data,
    update: async (id: string, payload: ReviewUpdatePayload) =>
      (await httpClient.put(`/reviews/${id}`, payload)).data,
    approve: async (id: string) => (await httpClient.post(`/reviews/${id}/approve`)).data,
    remove: async (id: string) => (await httpClient.delete(`/reviews/${id}`)).data,
  },
  roles: {
    all: async () => (await httpClient.get<RolesResponse>('/roles/all')).data,
    userRoles: async (userId: string) =>
      (await httpClient.get<{ userId: string; roles: string[] }>(`/roles/user/${userId}`)).data,
    create: async (roleName: string) =>
      (await httpClient.post('/roles/create', JSON.stringify(roleName), {
        headers: { 'Content-Type': 'application/json' },
      })).data,
    delete: async (roleName: string) => (await httpClient.delete(`/roles/delete/${roleName}`)).data,
    assign: async (payload: RoleAssignPayload) => (await httpClient.post('/roles/assign', payload)).data,
    remove: async (payload: RoleAssignPayload) => (await httpClient.post('/roles/remove', payload)).data,
  },
}
