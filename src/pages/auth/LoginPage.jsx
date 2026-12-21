import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocation, useNavigate } from 'react-router-dom'
import { Loader2, LogIn } from 'lucide-react'
import { toast } from 'sonner'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { TextField } from '@/components/common/FormFields'
import { loginSchema } from '@/schemas/authSchemas'
import { useAuth } from '@/hooks/useAuth'
import { ROLES } from '@/lib/constants'
import { applyServerErrors } from '@/lib/formErrors'

export function LoginPage() {
  const { login, isAuthenticated, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const form = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  })

  useEffect(() => {
    if (isAuthenticated && user) {
      const target = user.role === ROLES.CASHIER ? '/pos' : '/'
      navigate(target, { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  const onSubmit = async (values) => {
    try {
      const loggedInUser = await login(values)
      toast.success(`Welcome back, ${loggedInUser.fullName}`)
      const from = location.state?.from?.pathname
      if (from && from !== '/login') {
        navigate(from, { replace: true })
      } else {
        navigate(loggedInUser.role === ROLES.CASHIER ? '/pos' : '/', { replace: true })
      }
    } catch (err) {
      applyServerErrors(err, form.setError, 'Invalid username or password')
    }
  }

  const isSubmitting = form.formState.isSubmitting

  return (
    <Card className="rounded-2xl shadow-md">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-xl">Sign in to your account</CardTitle>
        <CardDescription>Enter your username and password to start your shift</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <TextField
              control={form.control}
              name="username"
              label="Username"
              placeholder="e.g. admin or cashier"
              autoFocus
              autoComplete="username"
            />
            <TextField
              control={form.control}
              name="password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              autoComplete="current-password"
            />
            <Button type="submit" size="lg" className="w-full h-11" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <LogIn className="size-4" />
              )}
              Sign In
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
