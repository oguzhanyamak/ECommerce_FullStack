import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { routes } from '@/constants/routes'
import { getApiErrorMessage } from '@/lib/apiError'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import { useAuthStore } from '@/stores/authStore'

export function useCustomerActions() {
  const navigate = useNavigate()
  const location = useLocation()
  const queryClient = useQueryClient()
  const user = useAuthStore((state) => state.user)
  const hydrated = useAuthStore((state) => state.hydrated)

  const favoritesQuery = useQuery({
    queryKey: ['favorites'],
    queryFn: ecommerceApi.favorites.list,
    enabled: hydrated && Boolean(user),
    retry: false,
  })

  const favoriteProductIds = new Set(
    favoritesQuery.data?.map((item) => item.productId).filter(Boolean) as string[],
  )

  const requireAuth = () => {
    if (!hydrated || !user) {
      toast.error('Bu işlem için giriş yapmalısınız')
      navigate(routes.auth.login, { state: { from: location } })
      return false
    }
    return true
  }

  const addToCartMutation = useMutation({
    mutationFn: ecommerceApi.carts.addItem,
    onSuccess: async () => {
      toast.success('Ürün sepete eklendi')
      await queryClient.invalidateQueries({ queryKey: ['cart'] })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Sepete eklenemedi'))
    },
  })

  const addFavoriteMutation = useMutation({
    mutationFn: ecommerceApi.favorites.add,
    onSuccess: async () => {
      toast.success('Favorilere eklendi')
      await queryClient.invalidateQueries({ queryKey: ['favorites'] })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Favorilere eklenemedi'))
    },
  })

  const removeFavoriteMutation = useMutation({
    mutationFn: ecommerceApi.favorites.remove,
    onSuccess: async () => {
      toast.success('Favorilerden kaldırıldı')
      await queryClient.invalidateQueries({ queryKey: ['favorites'] })
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Favorilerden kaldırılamadı'))
    },
  })

  const addToCart = (productVariantId: string, quantity = 1) => {
    if (!requireAuth()) return
    addToCartMutation.mutate({ productVariantId, quantity })
  }

  const toggleFavorite = (productId: string) => {
    if (!requireAuth()) return

    const existing = favoritesQuery.data?.find((item) => item.productId === productId)
    if (existing) {
      removeFavoriteMutation.mutate(existing.id)
      return
    }

    addFavoriteMutation.mutate(productId)
  }

  const isFavorite = (productId: string) => favoriteProductIds.has(productId)

  return {
    addToCart,
    toggleFavorite,
    isFavorite,
    isAuthenticated: hydrated && Boolean(user),
    isAddingToCart: addToCartMutation.isPending,
    isTogglingFavorite: addFavoriteMutation.isPending || removeFavoriteMutation.isPending,
  }
}
