import { useState } from 'react'
import { CreditCard, Loader2, Save, ShoppingCart, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { OrderTypeSelector } from './OrderTypeSelector'
import { CustomerSelector } from './CustomerSelector'
import { CartLine } from './CartLine'
import { CartTotals } from './CartTotals'
import { DiscountDialog } from './DiscountDialog'

export function Cart({
  editingOrderId,
  editingOrderNo,
  orderType,
  tableNo,
  customer,
  totals,
  billDiscountType,
  billDiscountValue,
  discountNote,
  applyServiceCharge,
  serviceChargePercent,
  canToggleServiceCharge,
  cashierDiscountExceeded,
  maxCashierDiscountPercent,
  isSavingPending,
  onOrderTypeChange,
  onTableNoChange,
  onCustomerChange,
  onIncrementQty,
  onDecrementQty,
  onRemoveLine,
  onSetLineDiscount,
  onSetBillDiscount,
  onToggleServiceCharge,
  onClearCart,
  onSavePending,
  onOpenPayment,
}) {
  const [discountTarget, setDiscountTarget] = useState(null) // 'BILL' | line object | null

  const hasLines = totals.lines.length > 0

  return (
    <div className="flex h-full flex-col rounded-2xl border bg-card shadow-xs">
      {/* Cart Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <ShoppingCart className="size-4 text-primary" />
          <h2 className="text-sm font-semibold">
            {editingOrderId ? `Editing ${editingOrderNo}` : 'Current Order'}
          </h2>
          {totals.totalItems > 0 && (
            <Badge variant="secondary" className="tabular-nums">
              {totals.totalItems}
            </Badge>
          )}
        </div>
        {(hasLines || editingOrderId) && (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onClearCart}
            className="text-muted-foreground hover:text-destructive"
          >
            {editingOrderId ? (
              <>
                <X className="size-3.5" />
                Cancel Edit
              </>
            ) : (
              <>
                <Trash2 className="size-3.5" />
                Clear
              </>
            )}
          </Button>
        )}
      </div>

      {/* Order Type + Customer */}
      <div className="space-y-2.5 border-b px-4 py-3">
        <OrderTypeSelector
          orderType={orderType}
          tableNo={tableNo}
          onChangeType={onOrderTypeChange}
          onChangeTableNo={onTableNoChange}
        />
        <CustomerSelector
          customer={customer}
          orderType={orderType}
          onSelect={onCustomerChange}
        />
      </div>

      {/* Cart Lines */}
      <ScrollArea className="flex-1 min-h-0 px-4 py-3">
        {!hasLines ? (
          <div className="flex h-44 flex-col items-center justify-center text-center text-muted-foreground">
            <ShoppingCart className="mb-2 size-8 opacity-30" />
            <p className="text-sm font-medium">Cart is empty</p>
            <p className="mt-0.5 text-xs">Tap menu items on the left to start an order.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {totals.lines.map((line) => (
              <CartLine
                key={line.menuItemId}
                line={line}
                onIncrement={onIncrementQty}
                onDecrement={onDecrementQty}
                onRemove={onRemoveLine}
                onOpenDiscount={(l) => setDiscountTarget(l)}
              />
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Totals & Actions */}
      <div className="border-t bg-muted/20 p-4 space-y-3">
        <CartTotals
          totals={totals}
          orderType={orderType}
          billDiscountType={billDiscountType}
          billDiscountValue={billDiscountValue}
          applyServiceCharge={applyServiceCharge}
          serviceChargePercent={serviceChargePercent}
          canToggleServiceCharge={canToggleServiceCharge}
          cashierDiscountExceeded={cashierDiscountExceeded}
          maxCashierDiscountPercent={maxCashierDiscountPercent}
          onToggleServiceCharge={onToggleServiceCharge}
          onOpenBillDiscount={() => setDiscountTarget('BILL')}
        />

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-12"
            disabled={!hasLines || isSavingPending || cashierDiscountExceeded}
            onClick={onSavePending}
          >
            {isSavingPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {editingOrderId ? 'Update Pending' : 'Save Pending'}
          </Button>
          <Button
            type="button"
            size="lg"
            className="h-12 text-base font-semibold"
            disabled={!hasLines || isSavingPending || cashierDiscountExceeded}
            onClick={onOpenPayment}
          >
            <CreditCard className="size-4" />
            Pay (F9)
          </Button>
        </div>
      </div>

      {/* Discount Dialog (Item or Bill) */}
      <DiscountDialog
        open={Boolean(discountTarget)}
        onOpenChange={(open) => !open && setDiscountTarget(null)}
        title={
          discountTarget === 'BILL'
            ? 'Bill Discount'
            : discountTarget
              ? `Item Discount — ${discountTarget.name}`
              : 'Discount'
        }
        description={
          discountTarget === 'BILL'
            ? 'Applied on the order subtotal after item discounts.'
            : 'Applied on this line item subtotal.'
        }
        initialType={
          discountTarget === 'BILL' ? billDiscountType : discountTarget?.discountType
        }
        initialValue={
          discountTarget === 'BILL' ? billDiscountValue : discountTarget?.discountValue
        }
        initialNote={discountTarget === 'BILL' ? discountNote : ''}
        showNote={discountTarget === 'BILL'}
        onApply={({ discountType, discountValue, note }) => {
          if (discountTarget === 'BILL') {
            onSetBillDiscount(discountType, discountValue, note)
          } else if (discountTarget) {
            onSetLineDiscount(discountTarget.menuItemId, discountType, discountValue)
          }
        }}
        onClear={() => {
          if (discountTarget === 'BILL') {
            onSetBillDiscount(null, 0, '')
          } else if (discountTarget) {
            onSetLineDiscount(discountTarget.menuItemId, null, 0)
          }
        }}
      />
    </div>
  )
}
