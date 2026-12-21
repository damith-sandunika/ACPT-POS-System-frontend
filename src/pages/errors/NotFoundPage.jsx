import { useNavigate } from 'react-router-dom'
import { FileQuestion, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <FileQuestion className="size-8" />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">404 — Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        The page you are looking for does not exist or has been moved.
      </p>
      <Button className="mt-6" onClick={() => navigate('/')}>
        <ArrowLeft className="size-4" />
        Back to Home
      </Button>
    </div>
  )
}
