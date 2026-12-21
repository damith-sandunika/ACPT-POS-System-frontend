import { ShoppingBag, Truck, UtensilsCrossed } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ORDER_TYPES } from '@/lib/constants'
import { cn } from '@/lib/utils'

const OPTIONS = [
  { value: ORDER_TYPES.DINE_IN, label: 'Dine-In', icon: UtensilsCrossed },
  { value: ORDER_TYPES.TAKEAWAY, label: 'Takeaway', icon: ShoppingBag },
  { value: ORDER_TYPES.DELIVERY, label: 'Delivery', icon: Truck },
]

export function OrderTypeSelector({ orderType, tableNo, onChangeType, onChangeTableNo }) {
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-muted p-1">
        {OPTIONS.map((opt) => {
          const Icon = opt.icon
          const active = orderType === opt.value
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChangeType(opt.value)}
              className={cn(
                'flex h-10 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all duration-150',
                active
                  ? 'bg-background text-primary shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              <Icon className="size-3.5" />
              <span>{opt.label}</span>
            </button>
          )
        })}
      </div>

      {orderType === ORDER_TYPES.DINE_IN && (
        <div className="flex items-center gap-2">
          <label
            htmlFor="pos-table-no"
            className="text-xs font-medium text-muted-foreground whitespace-nowrap"
          >
            Table No:
          </label>
          <Input
            id="pos-table-no"
            value={tableNo}
            onChange={(e) => onChangeTableNo(e.target.value)}
            placeholder="e.g. 5 (optional)"
            maxLength={10}
            className="h-8 text-xs"
          />
        </div>
      )}
    </div>
  )
}
