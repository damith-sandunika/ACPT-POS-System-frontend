import { AlertTriangle, Percent } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Separator } from '@/components/ui/separator'
import { MoneyText } from '@/components/common/MoneyText'
import { DISCOUNT_TYPES, ORDER_TYPES } from '@/lib/constants'

export function CartTotals({
  totals,
  orderType,
  billDiscountType,
  billDiscountValue,
  applyServiceCharge,
  serviceChargePercent,
  canToggleServiceCharge,
  cashierDiscountExceeded,
  maxCashierDiscountPercent,
  onToggleServiceCharge,
  onOpenBillDiscount,
}) {
  return (
    <div className="space-y-2 text-sm">
      <div className="flex items-center justify-between text-muted-foreground">
        <span>Subtotal ({totals.totalItems} items)</span>
        <MoneyText amount={totals.subTotal} className="font-medium text-foreground" />
      </div>

      {totals.itemDiscountTotal > 0 && (
        <div className="flex items-center justify-between text-xs text-emerald-600 dark:text-emerald-400">
          <span>Item Discounts (already applied)</span>
          <span>
            -<MoneyText amount={totals.itemDiscountTotal} />
          </span>
        </div>
      )}

      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={onOpenBillDiscount}
          className="-ml-2 h-7 gap-1 text-xs text-primary hover:text-primary"
        >
          <Percent className="size-3" />
          {totals.billDiscountAmount > 0
            ? `Bill Discount (${
                billDiscountType === DISCOUNT_TYPES.PERCENTAGE
                  ? `${billDiscountValue}%`
                  : 'Rs.'
              })`
            : 'Add Bill Discount'}
        </Button>
        <span className="tabular-nums text-emerald-600 dark:text-emerald-400">
          {totals.billDiscountAmount > 0 ? (
            <>
              -<MoneyText amount={totals.billDiscountAmount} />
            </>
          ) : (
            <MoneyText amount={0} className="text-muted-foreground" />
          )}
        </span>
      </div>

      {orderType === ORDER_TYPES.DINE_IN && (
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-muted-foreground">
            <span>Service Charge ({serviceChargePercent}%)</span>
            {canToggleServiceCharge && (
              <Switch
                size="sm"
                checked={applyServiceCharge}
                onCheckedChange={onToggleServiceCharge}
                aria-label="Toggle service charge"
              />
            )}
          </div>
          <MoneyText amount={totals.serviceChargeAmount} />
        </div>
      )}

      {cashierDiscountExceeded && (
        <div className="flex items-start gap-1.5 rounded-lg border border-destructive/40 bg-destructive/10 p-2 text-xs text-destructive">
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
          <span>
            Total discount ({totals.effectiveDiscountPercent}%) exceeds cashier limit of{' '}
            {maxCashierDiscountPercent}%.
          </span>
        </div>
      )}

      <Separator />

      <div className="flex items-baseline justify-between pt-0.5">
        <span className="text-base font-semibold">Grand Total</span>
        <MoneyText amount={totals.grandTotal} className="text-2xl font-bold text-primary" />
      </div>
    </div>
  )
}
