import { z } from 'zod'
import { ProductStatus, VariantStatus } from '@/types/api'

export const productSchema = z.object({
  name: z.string().min(1, 'Ürün adı gerekli').max(500),
  slug: z.string().min(1, 'Slug gerekli').max(500),
  description: z.string().min(1, 'Açıklama gerekli'),
  shortDescription: z.string().optional(),
  brandId: z.string().min(1, 'Marka seçin'),
  categoryId: z.string().min(1, 'Kategori seçin'),
  status: z.nativeEnum(ProductStatus),
})

export type ProductSchema = z.infer<typeof productSchema>

export const categorySchema = z.object({
  name: z.string().min(1, 'Kategori adı gerekli').max(200),
  slug: z.string().min(1, 'Slug gerekli').max(200),
  displayOrder: z.coerce.number().int().min(0),
  image: z.string().optional(),
})

export type CategorySchema = z.infer<typeof categorySchema>

export const brandSchema = z.object({
  name: z.string().min(1, 'Marka adı gerekli').max(200),
  slug: z.string().min(1, 'Slug gerekli').max(200),
  description: z.string().optional(),
  logo: z.string().optional(),
})

export type BrandSchema = z.infer<typeof brandSchema>

export const variantSchema = z.object({
  productId: z.string().min(1, 'Ürün seçin'),
  sku: z.string().min(1, 'SKU gerekli').max(100),
  price: z.coerce.number().positive('Fiyat 0\'dan büyük olmalı'),
  discountPrice: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z.number().positive().optional(),
  ),
  stock: z.coerce.number().int().min(0),
  barcode: z.string().optional(),
  status: z.nativeEnum(VariantStatus),
  variantValueIds: z.array(z.string()).optional(),
})

export type VariantSchema = z.infer<typeof variantSchema>

export const productImageSchema = z.object({
  productId: z.string().min(1, 'Ürün seçin'),
  url: z.string().url('Geçerli bir URL girin'),
  altText: z.string().optional(),
  displayOrder: z.coerce.number().int().min(0),
  isMain: z.boolean(),
})

export type ProductImageSchema = z.infer<typeof productImageSchema>

export const couponSchema = z.object({
  code: z.string().min(1, 'Kupon kodu gerekli').max(50),
  description: z.string().optional(),
  discountAmount: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z.number().positive().optional(),
  ),
  discountPercent: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z.number().min(0).max(100).optional(),
  ),
  minPurchase: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z.number().min(0).optional(),
  ),
  maxUsage: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z.number().int().positive().optional(),
  ),
})

export type CouponSchema = z.infer<typeof couponSchema>
