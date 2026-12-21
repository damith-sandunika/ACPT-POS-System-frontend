import { CreditCard } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { MoneyText } from '@/components/common/MoneyText'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ErrorState } from '@/components/common/ErrorState'
import { usePurchase } from '@/hooks/queries/usePurchases'
import { formatDate, formatDateOnly, formatQty } from '@/lib/formatters'
import { PURCHASE_PAYMENT_STATUSES } from '@/lib/constants'

export function PurchaseDetailsDialog({ open, onOpenChange, purchaseId, onRecordPayment }) {
  const { data: purchase, isLoading, isError, error, refetch } = usePurchase(purchaseId, open)

  const canPay =
    purchase &&
    purchase.paymentStatus !== PURCHASE_PAYMENT_STATUSES.PAID &&
    Number(purchase.balanceDue ?? 0) > 0

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[88vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center gap-2 pr-6">
            <DialogTitle>
              {purchase ? `Purchase ${purchase.purchaseNo}` : 'Purchase Details'}
            </DialogTitle>
            {purchase && <StatusBadge status={purchase.paymentStatus} />}
          </div>
          <DialogDescription>
            {purchase
              ? `${purchase.supplierName} · Date: ${formatDateOnly(purchase.purchaseDate)}`
              : 'Loading purchase bill details...'}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-3 py-4">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-40 w-full" />
          </div>
        ) : isError || !purchase ? (
          <ErrorState
            message={error?.message || 'Failed to load purchase details'}
            onRetry={refetch}
          />
        ) : (
          <ScrollArea className="max-h-[60vh] pr-2">
            <div className="space-y-4">
              <div className="grid gap-3 rounded-xl border bg-muted/30 p-3.5 text-sm sm:grid-cols-2">
                <div>
                  <span className="text-xs text-muted-foreground">Supplier</span>
                  <p className="font-medium">{purchase.supplierName}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Invoice No</span>
                  <p className="font-mono">{purchase.invoiceNo || '—'}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Recorded By</span>
                  <p>{purchase.createdByName || '—'}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Created At</span>
                  <p>{formatDate(purchase.createdAt)}</p>
                </div>
                {purchase.notes && (
                  <div className="sm:col-span-2">
                    <span className="text-xs text-muted-foreground">Notes</span>
                    <p className="text-xs">{purchase.notes}</p>
                  </div>
                )}
              </div>

              <div className="overflow-x-auto rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-muted/40">
                      <TableHead>Ingredient</TableHead>
                      <TableHead className="text-right">Qty</TableHead>
                      <TableHead className="text-right">Unit Cost</TableHead>
                      <TableHead className="text-right">Line Total</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {(purchase.items || []).map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.ingredientName}</TableCell>
                        <TableCell className="text-right font-mono text-xs tabular-nums">
                          {formatQty(item.quantity, item.unit)}
                        </TableCell>
                        <TableCell className="text-right">
                          <MoneyText amount={item.unitCost} />
                        </TableCell>
                        <TableCell className="text-right font-semibold">
                          <MoneyText amount={item.lineTotal} />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="ml-auto max-w-xs space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Amount</span>
                  <MoneyText amount={purchase.totalAmount} className="font-semibold" />
                </div>
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Paid Amount</span>
                  <MoneyText amount={purchase.paidAmount} className="font-medium" />
                </div>
                <div className="flex justify-between border-t pt-1.5 text-base font-bold">
                  <span>Balance Due</span>
                  <MoneyText
                    amount={purchase.balanceDue}
                    className={
                      Number(purchase.balanceDue ?? 0) > 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }
                  />
                </div>
              </div>
            </div>
          </ScrollArea>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
          {canPay && (
            <Button
              type="button"
              onClick={() => {
                onOpenChange(false)
                onRecordPayment?.(purchase)
              }}
            >
              <CreditCard className="size-4" />
              Record Payment
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
