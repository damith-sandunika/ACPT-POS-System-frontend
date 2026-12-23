import { ShoppingBag, Truck, UtensilsCrossed } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTables } from '@/hooks/queries/useTables'
import { ORDER_TYPES } from '@/lib/constants'
import { cn } from '@/lib/utils'

const OPTIONS = [
  { value: ORDER_TYPES.DINE_IN, label: 'Dine-In', icon: UtensilsCrossed },
  { value: ORDER_TYPES.TAKEAWAY, label: 'Takeaway', icon: ShoppingBag },
  { value: ORDER_TYPES.DELIVERY, label: 'Delivery', icon: Truck },
]

export function OrderTypeSelector({
  orderType,
  tableId,
  tableNo,
  onChangeType,
  onChangeTableNo,
  onSelectTable,
}) {
  const { data: tables = [] } = useTables({ active: true })

  const selectedValue = tableId ? String(tableId) : 'CUSTOM'
  const selectedTable = tables.find((t) => String(t.id) === selectedValue)

  const handleSelectChange = (val) => {
    if (val === 'CUSTOM') {
      onChangeTableNo(tableNo || '')
      return
    }
    const found = tables.find((t) => String(t.id) === val)
    if (found) {
      onSelectTable?.(found.id, found.name)
    }
  }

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
            Table:
          </label>
          {tables.length > 0 && (
            <Select value={selectedValue} onValueChange={handleSelectChange}>
              <SelectTrigger className="h-8 w-36 text-xs">
                <SelectValue>
                  {selectedTable ? selectedTable.name : 'Custom / None'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CUSTOM">Custom / None</SelectItem>
                {tables.map((t) => (
                  <SelectItem key={t.id} value={String(t.id)}>
                    {t.name}
                    {t.area ? ` (${t.area})` : ''}
                    {t.occupied ? ' · Occupied' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Input
            id="pos-table-no"
            value={tableNo}
            onChange={(e) => onChangeTableNo(e.target.value)}
            placeholder="e.g. T1 or 5"
            maxLength={30}
            className="h-8 flex-1 text-xs"
          />
        </div>
      )}
    </div>
  )
}
