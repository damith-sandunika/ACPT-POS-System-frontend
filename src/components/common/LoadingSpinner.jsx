import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const sizes = {
  sm: 'size-4',
  md: 'size-6',
  lg: 'size-8',
}

export function LoadingSpinner({ size = 'md', label, className }) {
  return (
    <div className={cn('inline-flex items-center gap-2 text-muted-foreground', className)}>
      <Loader2 className={cn('animate-spin text-primary', sizes[size] || sizes.md)} />
      {label && <span className="text-sm">{label}</span>}
    </div>
  )
}
