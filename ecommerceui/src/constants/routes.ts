export const routes = {
  home: '/',
  products: '/products',
  admin: '/admin',
  auth: {
    login: '/auth/login',
    register: '/auth/register',
    forgotPassword: '/auth/forgot-password',
  },
  customer: {
    cart: '/cart',
    favorites: '/favorites',
    checkout: '/checkout',
    orders: '/orders',
    profile: '/profile',
  },
  adminPages: {
    products: '/admin/products',
    orders: '/admin/orders',
    categories: '/admin/categories',
    brands: '/admin/brands',
    variants: '/admin/variants',
    variantTypes: '/admin/variant-types',
    variantValues: '/admin/variant-values',
    coupons: '/admin/coupons',
    reviews: '/admin/reviews',
    roles: '/admin/roles',
  },
} as const
