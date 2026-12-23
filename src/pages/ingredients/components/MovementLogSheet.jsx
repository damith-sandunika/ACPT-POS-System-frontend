import { useState } from 'react'
import { History } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { StatusBadge } from '@/components/common/StatusBadge'
import { DateRangePicker } from '@/components/common/DateRangePicker'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { useIngredientMovements } from '@/hooks/queries/useIngredients'
import { formatDate, formatQty } from '@/lib/formatters'
import { cn } from '@/lib/utils'

export function MovementLogSheet({ open, onOpenChange, ingredient }) {
  const [dateRange, setDateRange] = useState({ from: '', to: '' })

  const {
    data: movements = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useIngredientMovements(ingredient?.id, dateRange, open && Boolean(ingredient))

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-xl flex flex-col">
        <SheetHeader className="border-b pb-4">
          <SheetTitle>Stock Movements — {ingredient?.name}</SheetTitle>
          <SheetDescription>
            Current balance:{' '}
            <strong className="text-foreground">
              {ingredient ? formatQty(ingredient.currentStock, ingredient.unit) : '—'}
            </strong>
          </SheetDescription>
        </SheetHeader>

        <div className="px-4 pt-2">
          <DateRangePicker
            from={dateRange.from}
            to={dateRange.to}
            onChange={setDateRange}
            showPresets
          />
        </div>

        <ScrollArea className="flex-1 px-4 py-3">
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full rounded-xl" />
              ))}
            </div>
          ) : isError ? (
            <ErrorState message={error?.message} onRetry={refetch} />
          ) : movements.length === 0 ? (
            <EmptyState
              icon={History}
              title="No stock movements"
              description="Stock changes from purchases, sales, wastage, and corrections will appear here."
            />
          ) : (
            <div className="space-y-2.5 pb-4">
              {movements.map((m) => {
                const isPositive = Number(m.quantityChange) > 0
                return (
                  <div
                    key={m.id}
                    className="rounded-xl border bg-card p-3.5 text-sm shadow-2xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={m.type} />
                      <span
                        className={cn(
                          'font-mono text-sm font-semibold tabular-nums',
                          isPositive
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                        )}
                      >
                        {isPositive ? '+' : ''}
                        {formatQty(m.quantityChange, ingredient?.unit)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>
                        Balance after:{' '}
                        <strong className="text-foreground tabular-nums">
                          {formatQty(m.balanceAfter, ingredient?.unit)}
                        </strong>
                      </span>
                      <span>{formatDate(m.createdAt)}</span>
                    </div>

                    {(m.reference || m.note || m.username) && (
                      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-1.5 text-xs text-muted-foreground">
                        <span className="truncate">
                          {m.reference && (
                            <span className="mr-2 font-mono text-foreground">{m.reference}</span>
                          )}
                          {m.note}
                        </span>
                        {m.username && <span className="shrink-0">by @{m.username}</span>}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </ScrollArea>
      </SheetContent>
    </Sheet>
  )
}
