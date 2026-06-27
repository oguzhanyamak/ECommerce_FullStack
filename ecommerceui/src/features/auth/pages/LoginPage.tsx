import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { loginSchema, type LoginSchema } from '@/schemas/auth'
import { routes } from '@/constants/routes'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import { persistAuthSession } from '@/services/auth/authSession'
import { useAuthStore } from '@/stores/authStore'
import { type UserRole } from '@/types/auth'

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const setSession = useAuthStore((state) => state.setSession)
  const { register, handleSubmit } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  })

  const loginMutation = useMutation({
    mutationFn: ecommerceApi.auth.login,
    onSuccess: (data, variables) => {
      const roles = data.roles as UserRole[]
      const user = {
        id: data.userId,
        email: data.email,
        roles,
      }

      const tokens = {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      }

      setSession({ user, tokens })
      persistAuthSession({ user, tokens })

      const nextPath = roles.includes('Admin') ? routes.admin : routes.home
      navigate((location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? nextPath, {
        replace: true,
      })

      toast.success(`Hoş geldin ${variables.email}`)
    },
  })

  const onSubmit = handleSubmit((values) => {
    loginMutation.mutate({ email: values.email, password: values.password })
  })

  return (
    <Card className="border-2 shadow-md">
      <CardHeader>
        <CardTitle>Giriş Yap</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={onSubmit}>
          <Input type="email" placeholder="E-posta" {...register('email')} />
          <Input type="password" placeholder="Şifre" {...register('password')} />
          <Button type="submit" className="w-full rounded-md font-bold" disabled={loginMutation.isPending}>
            {loginMutation.isPending ? 'Giriş yapılıyor...' : 'Giriş Yap'}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between text-sm font-medium">
        <Link className="font-semibold text-primary hover:underline" to={routes.auth.register}>
          Hesap oluştur
        </Link>
        <Link className="text-muted-foreground hover:text-foreground" to={routes.home}>
          Mağazaya dön
        </Link>
      </CardFooter>
    </Card>
  )
}
