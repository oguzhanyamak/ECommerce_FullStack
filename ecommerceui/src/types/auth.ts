export type UserRole = 'Admin' | 'Customer' | 'Seller' | 'Manager'

export interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  avatarUrl?: string | null
  roles: UserRole[]
}

export interface AuthTokens {
  accessToken: string
  refreshToken: string
  expiresAt?: string
}

export interface AuthState {
  user: User | null
  tokens: AuthTokens | null
  hydrated: boolean
}
