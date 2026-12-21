import { useEffect, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { CreditCard, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { NumberField } from '@/components/common/FormFields'
import { MoneyText } from '@/components/common/MoneyText'
import { createPurchasePaymentSchema } from '@/schemas/supplierSchemas'
import { useRecordPurchasePayment } from '@/hooks/queries/usePurchases'
import { applyServerErrors } from '@/lib/formErrors'

export function RecordPaymentDialog({ open, onOpenChange, purchase }) {
  const paymentMutation = useRecordPurchasePayment()
  const balanceDue = Number(purchase?.balanceDue ?? 0)

  const schema = useMemo(() => createPurchasePaymentSchema(balanceDue), [balanceDue])

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      additionalAmount: balanceDue,
    },
  })

  useEffect(() => {
    if (open && purchase) {
      form.reset({ additionalAmount: Number(purchase.balanceDue ?? 0) })
    }
  }, [open, purchase, form])

  const onSubmit = async (values) => {
    if (!purchase) return
    try {
      await paymentMutation.mutateAsync({
        id: purchase.id,
        additionalAmount: Number(values.additionalAmount),
      })
      toast.success(`Payment recorded for ${purchase.purchaseNo}`)
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to record payment')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Record Supplier Payment</DialogTitle>
          <DialogDescription>
            Add a payment against purchase bill{' '}
            <span className="font-mono font-semibold text-foreground">
              {purchase?.purchaseNo}
            </span>{' '}
            ({purchase?.supplierName}).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5 rounded-xl border bg-muted/40 p-3.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Bill Total</span>
            <MoneyText amount={purchase?.totalAmount} />
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Already Paid</span>
            <MoneyText amount={purchase?.paidAmount} />
          </div>
          <div className="flex justify-between border-t pt-1.5 font-bold">
            <span>Balance Due</span>
            <MoneyText amount={balanceDue} className="text-rose-600 dark:text-rose-400" />
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <NumberField
              control={form.control}
              name="additionalAmount"
              label="Payment Amount (Rs.)"
              prefix="Rs."
              min={0.01}
              max={balanceDue}
              step="0.01"
              autoFocus
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={paymentMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={paymentMutation.isPending}>
                {paymentMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CreditCard className="size-4" />
                )}
                Record Payment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
