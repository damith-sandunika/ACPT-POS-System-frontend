import { Clock, Play, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MoneyText } from '@/components/common/MoneyText'
import { calculateOrderTotals } from '@/lib/pricing'
import { formatDate } from '@/lib/formatters'

export function ParkedBillsBar({
  parkedCarts = [],
  serviceChargePercent = 10,
  onResume,
  onDelete,
}) {
  if (!parkedCarts.length) return null

  return (
    <div className="border-b bg-muted/30 px-3 py-2">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          <Clock className="size-3" />
          Parked Bills
        </span>
        <Badge variant="secondary" className="h-4 px-1.5 text-[10px] tabular-nums">
          {parkedCarts.length}
        </Badge>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {parkedCarts.map((parked) => {
          const snap = parked.snapshot || {}
          const summary = calculateOrderTotals({
            lines: snap.lines || [],
            orderType: snap.orderType,
            billDiscountType: snap.billDiscountType,
            billDiscountValue: snap.billDiscountValue,
            applyServiceCharge: snap.applyServiceCharge,
            serviceChargePercent,
          })

          return (
            <div
              key={parked.id}
              className="flex shrink-0 items-center gap-2 rounded-lg border bg-background px-2.5 py-1.5 shadow-2xs"
            >
              <div className="min-w-0 max-w-[140px]">
                <p className="truncate text-xs font-semibold leading-tight">
                  {parked.label}
                </p>
                <p className="text-[11px] text-muted-foreground tabular-nums">
                  {summary.totalItems} {summary.totalItems === 1 ? 'item' : 'items'} ·{' '}
                  <MoneyText amount={summary.grandTotal} className="font-medium text-foreground" />
                </p>
                {parked.parkedAt && (
                  <p className="text-[10px] text-muted-foreground/80">
                    {formatDate(parked.parkedAt, 'HH:mm')}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-0.5">
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  className="h-7 px-2 text-[11px]"
                  onClick={() => onResume(parked.id)}
                  aria-label={`Resume parked bill ${parked.label}`}
                >
                  <Play className="size-3" />
                  Resume
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  className="size-7 text-muted-foreground hover:text-destructive"
                  onClick={() => onDelete(parked.id)}
                  aria-label={`Delete parked bill ${parked.label}`}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
