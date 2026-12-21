import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconClassName,
  onClick,
  className,
}) {
  return (
    <Card
      onClick={onClick}
      className={cn(
        'rounded-xl transition-colors duration-200',
        onClick && 'cursor-pointer hover:border-primary/50',
        className
      )}
    >
      <CardContent className="flex items-start justify-between gap-3 pt-6">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-medium text-muted-foreground">{title}</p>
          <div className="text-2xl font-bold tracking-tight text-foreground">{value}</div>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
        {Icon && (
          <div
            className={cn(
              'flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary',
              iconClassName
            )}
          >
            <Icon className="size-5" aria-hidden="true" />
          </div>
        )}
      </CardContent>
    </Card>
  )
}
