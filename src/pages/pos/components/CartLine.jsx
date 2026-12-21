import { Minus, Percent, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MoneyText } from '@/components/common/MoneyText'
import { DISCOUNT_TYPES } from '@/lib/constants'

export function CartLine({
  line,
  onIncrement,
  onDecrement,
  onRemove,
  onOpenDiscount,
}) {
  return (
    <div className="rounded-xl border bg-background p-2.5 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium leading-tight">{line.name}</p>
          <p className="text-xs text-muted-foreground">
            <MoneyText amount={line.unitPrice} /> each
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-semibold">
            <MoneyText amount={line.lineTotal} />
          </p>
          {line.discountAmount > 0 && (
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
              -<MoneyText amount={line.discountAmount} />
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`Decrease quantity of ${line.name}`}
            onClick={() => onDecrement(line.menuItemId)}
          >
            <Minus className="size-3.5" />
          </Button>
          <span className="w-8 text-center text-sm font-semibold tabular-nums">
            {line.quantity}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`Increase quantity of ${line.name}`}
            onClick={() => onIncrement(line.menuItemId)}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant={line.discountAmount > 0 ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => onOpenDiscount(line)}
            className="gap-1"
          >
            <Percent className="size-3" />
            {line.discountAmount > 0 ? (
              <Badge variant="outline" className="border-0 p-0 text-[11px]">
                {line.discountType === DISCOUNT_TYPES.PERCENTAGE
                  ? `${line.discountValue}%`
                  : 'Rs.'}
              </Badge>
            ) : (
              'Disc'
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={`Remove ${line.name}`}
            onClick={() => onRemove(line.menuItemId)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
