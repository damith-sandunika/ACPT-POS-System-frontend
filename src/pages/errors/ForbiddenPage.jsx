import { useNavigate } from 'react-router-dom'
import { ShieldAlert, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/useAuth'
import { ROLES } from '@/lib/constants'

export function ForbiddenPage() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const homePath = user?.role === ROLES.CASHIER ? '/pos' : '/'

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <ShieldAlert className="size-8" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">403 — Access Denied</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        You do not have permission to view this page. Contact an administrator if you think this is
        a mistake.
      </p>
      <Button className="mt-6" onClick={() => navigate(homePath)}>
        <ArrowLeft className="size-4" />
        Go Back
      </Button>
    </div>
  )
}
