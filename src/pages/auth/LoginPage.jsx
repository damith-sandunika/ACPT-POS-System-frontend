import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useLocation, useNavigate } from 'react-router-dom'
import { KeyRound, Loader2, LogIn, ShieldCheck, UserCheck } from 'lucide-react'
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

const DEMO_ACCOUNTS = [
  {
    label: 'Admin',
    role: 'Full Access',
    username: 'demo_admin',
    password: 'admin123',
    icon: ShieldCheck,
  },
  {
    label: 'Cashier',
    role: 'POS & Orders',
    username: 'cashier',
    password: 'cashier123',
    icon: UserCheck,
  },
]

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

  const fillCredentials = (username, password) => {
    form.setValue('username', username, { shouldValidate: true })
    form.setValue('password', password, { shouldValidate: true })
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

        <div className="mt-6 rounded-xl border bg-muted/40 p-3.5 space-y-2.5">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            <KeyRound className="size-3.5" />
            <span>Demo Login Credentials (click to fill)</span>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon
              return (
                <button
                  key={acc.username}
                  type="button"
                  onClick={() => fillCredentials(acc.username, acc.password)}
                  className="flex flex-col items-start rounded-lg border bg-background p-2.5 text-left transition-colors hover:border-primary/50 hover:bg-accent/50"
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span className="flex items-center gap-1 text-xs font-semibold">
                      <Icon className="size-3.5 text-primary" />
                      {acc.label}
                    </span>
                    <span className="text-[10px] text-muted-foreground">{acc.role}</span>
                  </div>
                  <div className="mt-1 font-mono text-[11px] text-muted-foreground">
                    {acc.username} / {acc.password}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
