import type { ReactNode } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { ConfirmDeleteDialog } from '@/components/dialogs/ConfirmDeleteDialog'
import { PageShell } from '@/components/common/PageShell'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BrandFormDialog } from '@/features/products/components/BrandFormDialog'
import { CategoryFormDialog } from '@/features/products/components/CategoryFormDialog'
import { ProductFormDialog } from '@/features/products/components/ProductFormDialog'
import { ProductImageFormDialog } from '@/features/products/components/ProductImageFormDialog'
import { VariantFormDialog } from '@/features/products/components/VariantFormDialog'
import { VariantMatrixDialog } from '@/features/products/components/VariantMatrixDialog'
import { routes } from '@/constants/routes'
import { formatCurrency, productStatusLabel, variantStatusLabel } from '@/lib/formatters'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import type { BrandDto, CategoryDto, ProductDto, ProductImageDto, ProductVariantDto } from '@/types/api'

type DeleteTarget =
  | { type: 'product'; item: ProductDto }
  | { type: 'category'; item: CategoryDto }
  | { type: 'brand'; item: BrandDto }
  | { type: 'variant'; item: ProductVariantDto }
  | { type: 'image'; item: ProductImageDto }

export function ProductsPage() {
  const queryClient = useQueryClient()

  const productsQuery = useQuery({ queryKey: ['admin-products'], queryFn: ecommerceApi.products.list })
  const categoriesQuery = useQuery({ queryKey: ['admin-categories'], queryFn: ecommerceApi.categories.list })
  const brandsQuery = useQuery({ queryKey: ['admin-brands'], queryFn: ecommerceApi.brands.list })
  const variantsQuery = useQuery({ queryKey: ['admin-variants'], queryFn: () => ecommerceApi.productVariants.list() })
  const imagesQuery = useQuery({ queryKey: ['admin-images'], queryFn: () => ecommerceApi.productImages.list() })

  const brands = brandsQuery.data ?? []
  const categories = categoriesQuery.data ?? []
  const products = productsQuery.data ?? []

  const brandMap = useMemo(() => new Map(brands.map((b) => [b.id, b.name])), [brands])
  const categoryMap = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories])
  const productMap = useMemo(() => new Map(products.map((p) => [p.id, p.name])), [products])

  const [productDialog, setProductDialog] = useState<{ open: boolean; product?: ProductDto | null }>({ open: false })
  const [categoryDialog, setCategoryDialog] = useState<{ open: boolean; category?: CategoryDto | null }>({ open: false })
  const [brandDialog, setBrandDialog] = useState<{ open: boolean; brand?: BrandDto | null }>({ open: false })
  const [variantDialog, setVariantDialog] = useState<{ open: boolean; variant?: ProductVariantDto | null }>({ open: false })
  const [matrixDialogOpen, setMatrixDialogOpen] = useState(false)
  const [imageDialog, setImageDialog] = useState<{ open: boolean; image?: ProductImageDto | null }>({ open: false })
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null)

  const deleteMutation = useMutation({
    mutationFn: async (target: DeleteTarget) => {
      switch (target.type) {
        case 'product':
          return ecommerceApi.products.remove(target.item.id)
        case 'category':
          return ecommerceApi.categories.remove(target.item.id)
        case 'brand':
          return ecommerceApi.brands.remove(target.item.id)
        case 'variant':
          return ecommerceApi.productVariants.remove(target.item.id)
        case 'image':
          return ecommerceApi.productImages.remove(target.item.id)
      }
    },
    onSuccess: async (_, target) => {
      toast.success('Kayıt silindi')
      const keys: Record<DeleteTarget['type'], string[]> = {
        product: ['admin-products', 'products'],
        category: ['admin-categories', 'categories'],
        brand: ['admin-brands', 'brands'],
        variant: ['admin-variants', 'productVariants'],
        image: ['admin-images', 'productImages'],
      }
      for (const key of keys[target.type]) {
        await queryClient.invalidateQueries({ queryKey: [key] })
      }
      setDeleteTarget(null)
    },
    onError: () => toast.error('Silme işlemi başarısız'),
  })

  return (
    <PageShell
      title="Katalog Yönetimi"
      description="Ürün, kategori, marka, varyant ve görselleri yönetin."
      actions={
        <Button onClick={() => setProductDialog({ open: true, product: null })}>
          <Plus className="mr-2 h-4 w-4" />
          Yeni Ürün
        </Button>
      }
    >
      <Tabs defaultValue="products" className="space-y-4">
        <TabsList className="flex h-auto flex-wrap">
          <TabsTrigger value="products">Ürünler</TabsTrigger>
          <TabsTrigger value="categories">Kategoriler</TabsTrigger>
          <TabsTrigger value="brands">Markalar</TabsTrigger>
          <TabsTrigger value="variants">Varyantlar</TabsTrigger>
          <TabsTrigger value="assets">Görseller</TabsTrigger>
        </TabsList>

        <TabsContent value="products">
          <TabCard
            title="Ürünler"
            onAdd={() => setProductDialog({ open: true, product: null })}
            addLabel="Ürün Ekle"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ad</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead>Marka</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => (
                  <TableRow key={product.id}>
                    <TableCell className="font-medium">{product.name}</TableCell>
                    <TableCell><Badge>{productStatusLabel(product.status)}</Badge></TableCell>
                    <TableCell>{brandMap.get(product.brandId) ?? '-'}</TableCell>
                    <TableCell>{categoryMap.get(product.categoryId) ?? '-'}</TableCell>
                    <TableCell className="text-right">
                      <RowActions
                        onEdit={() => setProductDialog({ open: true, product })}
                        onDelete={() => setDeleteTarget({ type: 'product', item: product })}
                        viewTo={`${routes.products}/${product.id}`}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabCard>
        </TabsContent>

        <TabsContent value="categories">
          <TabCard
            title="Kategoriler"
            onAdd={() => setCategoryDialog({ open: true, category: null })}
            addLabel="Kategori Ekle"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ad</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Sıra</TableHead>
                  <TableHead>Aktif</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>{category.name}</TableCell>
                    <TableCell>{category.slug}</TableCell>
                    <TableCell>{category.displayOrder}</TableCell>
                    <TableCell>{category.isActive ? 'Evet' : 'Hayır'}</TableCell>
                    <TableCell className="text-right">
                      <RowActions
                        onEdit={() => setCategoryDialog({ open: true, category })}
                        onDelete={() => setDeleteTarget({ type: 'category', item: category })}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabCard>
        </TabsContent>

        <TabsContent value="brands">
          <TabCard
            title="Markalar"
            onAdd={() => setBrandDialog({ open: true, brand: null })}
            addLabel="Marka Ekle"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ad</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Aktif</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {brands.map((brand) => (
                  <TableRow key={brand.id}>
                    <TableCell>{brand.name}</TableCell>
                    <TableCell>{brand.slug}</TableCell>
                    <TableCell>{brand.isActive ? 'Evet' : 'Hayır'}</TableCell>
                    <TableCell className="text-right">
                      <RowActions
                        onEdit={() => setBrandDialog({ open: true, brand })}
                        onDelete={() => setDeleteTarget({ type: 'brand', item: brand })}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabCard>
        </TabsContent>

        <TabsContent value="variants">
          <TabCard
            title="Varyantlar"
            onAdd={() => setVariantDialog({ open: true, variant: null })}
            addLabel="Varyant Ekle"
            headerActions={
              <Button variant="outline" size="sm" onClick={() => setMatrixDialogOpen(true)}>
                Kombinasyon Oluştur
              </Button>
            }
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ürün</TableHead>
                  <TableHead>Seçenekler</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Fiyat</TableHead>
                  <TableHead>Stok</TableHead>
                  <TableHead>Durum</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {variantsQuery.data?.map((variant) => (
                  <TableRow key={variant.id}>
                    <TableCell>{productMap.get(variant.productId) ?? variant.productId.slice(0, 8)}</TableCell>
                    <TableCell className="max-w-[220px] truncate text-sm">
                      {variant.options?.length
                        ? variant.options.map((option) => `${option.typeName}: ${option.value}`).join(' · ')
                        : variant.variantValues?.join(', ') || '—'}
                    </TableCell>
                    <TableCell>{variant.sku}</TableCell>
                    <TableCell>{formatCurrency(variant.price)}</TableCell>
                    <TableCell>{variant.stock}</TableCell>
                    <TableCell>{variantStatusLabel(variant.status)}</TableCell>
                    <TableCell className="text-right">
                      <RowActions
                        onEdit={() => setVariantDialog({ open: true, variant })}
                        onDelete={() => setDeleteTarget({ type: 'variant', item: variant })}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabCard>
        </TabsContent>

        <TabsContent value="assets">
          <TabCard
            title="Ürün Görselleri"
            onAdd={() => setImageDialog({ open: true, image: null })}
            addLabel="Görsel Ekle"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ürün</TableHead>
                  <TableHead>URL</TableHead>
                  <TableHead>Ana</TableHead>
                  <TableHead>Sıra</TableHead>
                  <TableHead className="text-right">İşlemler</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {imagesQuery.data?.map((image) => (
                  <TableRow key={image.id}>
                    <TableCell>{productMap.get(image.productId ?? '') ?? '-'}</TableCell>
                    <TableCell className="max-w-xs truncate">{image.url}</TableCell>
                    <TableCell>{image.isMain ? 'Evet' : 'Hayır'}</TableCell>
                    <TableCell>{image.displayOrder}</TableCell>
                    <TableCell className="text-right">
                      <RowActions
                        onEdit={() => setImageDialog({ open: true, image })}
                        onDelete={() => setDeleteTarget({ type: 'image', item: image })}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TabCard>
        </TabsContent>
      </Tabs>

      <ProductFormDialog
        open={productDialog.open}
        onOpenChange={(open) => setProductDialog((prev) => ({ ...prev, open }))}
        product={productDialog.product}
        brands={brands}
        categories={categories}
      />
      <CategoryFormDialog
        open={categoryDialog.open}
        onOpenChange={(open) => setCategoryDialog((prev) => ({ ...prev, open }))}
        category={categoryDialog.category}
      />
      <BrandFormDialog
        open={brandDialog.open}
        onOpenChange={(open) => setBrandDialog((prev) => ({ ...prev, open }))}
        brand={brandDialog.brand}
      />
      <VariantFormDialog
        open={variantDialog.open}
        onOpenChange={(open) => setVariantDialog((prev) => ({ ...prev, open }))}
        variant={variantDialog.variant}
        products={products}
      />
      <VariantMatrixDialog
        open={matrixDialogOpen}
        onOpenChange={setMatrixDialogOpen}
        products={products}
      />
      <ProductImageFormDialog
        open={imageDialog.open}
        onOpenChange={(open) => setImageDialog((prev) => ({ ...prev, open }))}
        image={imageDialog.image}
        products={products}
      />

      <ConfirmDeleteDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Kaydı Sil"
        description="Bu işlem geri alınamaz. Devam etmek istiyor musunuz?"
        isPending={deleteMutation.isPending}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget)}
      />
    </PageShell>
  )
}

function TabCard({
  title,
  addLabel,
  onAdd,
  headerActions,
  children,
}: {
  title: string
  addLabel: string
  onAdd: () => void
  headerActions?: ReactNode
  children: ReactNode
}) {
  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-semibold">{title}</h3>
          <div className="flex items-center gap-2">
            {headerActions}
            <Button variant="outline" size="sm" onClick={onAdd}>
              <Plus className="mr-1 h-4 w-4" />
              {addLabel}
            </Button>
          </div>
        </div>
        {children}
      </CardContent>
    </Card>
  )
}

function RowActions({
  onEdit,
  onDelete,
  viewTo,
}: {
  onEdit: () => void
  onDelete: () => void
  viewTo?: string
}) {
  return (
    <div className="flex justify-end gap-1">
      {viewTo ? (
        <Button asChild variant="ghost" size="sm">
          <Link to={viewTo}>Görüntüle</Link>
        </Button>
      ) : null}
      <Button variant="ghost" size="icon" onClick={onEdit} aria-label="Düzenle">
        <Pencil className="h-4 w-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={onDelete} aria-label="Sil" className="text-destructive">
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  )
}
