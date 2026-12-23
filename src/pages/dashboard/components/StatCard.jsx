import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({
  title,
  value,
  subtitle,
  trendPercent,
  trendLabel = 'vs. yesterday',
  icon: Icon,
  iconClassName,
  onClick,
  className,
}) {
  const hasTrend = trendPercent !== undefined && trendPercent !== null && Number.isFinite(Number(trendPercent))
  const trendNum = hasTrend ? Number(trendPercent) : 0
  const isPositive = trendNum > 0
  const isNegative = trendNum < 0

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
          {hasTrend && (
            <div className="flex items-center gap-1.5 pt-0.5">
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums',
                  isPositive &&
                    'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
                  isNegative && 'bg-rose-500/15 text-rose-700 dark:text-rose-400',
                  !isPositive && !isNegative && 'bg-muted text-muted-foreground'
                )}
              >
                {isPositive ? (
                  <ArrowUpRight className="size-3" aria-hidden="true" />
                ) : isNegative ? (
                  <ArrowDownRight className="size-3" aria-hidden="true" />
                ) : (
                  <Minus className="size-3" aria-hidden="true" />
                )}
                {isPositive ? '+' : ''}
                {trendNum.toFixed(1)}%
              </span>
              <span className="text-[11px] text-muted-foreground">{trendLabel}</span>
            </div>
          )}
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
