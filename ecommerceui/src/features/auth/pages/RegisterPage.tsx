import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { registerSchema, type RegisterSchema } from '@/schemas/auth'
import { routes } from '@/constants/routes'
import { ecommerceApi } from '@/services/api/ecommerceApi'
import { persistAuthSession } from '@/services/auth/authSession'
import { useAuthStore } from '@/stores/authStore'
import type { UserRole } from '@/types/auth'

export function RegisterPage() {
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const { register, handleSubmit } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: { firstName: '', lastName: '', email: '', password: '', confirmPassword: '' },
  })

  const registerMutation = useMutation({
    mutationFn: ecommerceApi.auth.register,
    onSuccess: (data) => {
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
      navigate(roles.includes('Admin') ? routes.admin : routes.home, { replace: true })
      toast.success('Account created')
    },
  })

  const onSubmit = handleSubmit((values) => {
    registerMutation.mutate({
      firstName: values.firstName,
      lastName: values.lastName,
      email: values.email,
      password: values.password,
    })
  })

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create account</CardTitle>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input placeholder="First name" {...register('firstName')} />
            <Input placeholder="Last name" {...register('lastName')} />
          </div>
          <Input type="email" placeholder="Email" {...register('email')} />
          <Input type="password" placeholder="Password" {...register('password')} />
          <Input type="password" placeholder="Confirm password" {...register('confirmPassword')} />
          <Button type="submit" className="w-full" disabled={registerMutation.isPending}>
            {registerMutation.isPending ? 'Creating...' : 'Create account'}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm">
        <Link className="text-primary" to={routes.auth.login}>
          Already have an account?
        </Link>
      </CardFooter>
    </Card>
  )
}
