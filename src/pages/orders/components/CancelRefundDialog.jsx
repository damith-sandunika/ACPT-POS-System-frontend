import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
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
import { TextareaField } from '@/components/common/FormFields'
import { cancelRefundSchema } from '@/schemas/orderSchemas'

export function CancelRefundDialog({
  open,
  onOpenChange,
  mode = 'cancel', // 'cancel' | 'refund'
  orderNo,
  isPending = false,
  onConfirm,
}) {
  const isRefund = mode === 'refund'

  const form = useForm({
    resolver: zodResolver(cancelRefundSchema),
    defaultValues: { reason: '' },
  })

  useEffect(() => {
    if (open) {
      form.reset({ reason: '' })
    }
  }, [open, form])

  const onSubmit = (values) => {
    onConfirm(values.reason)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isRefund ? `Refund Order ${orderNo}` : `Cancel Order ${orderNo}`}
          </DialogTitle>
          <DialogDescription>
            {isRefund
              ? 'This will issue a full refund, restore ingredient stock, and deduct the refunded amount from today’s revenue.'
              : 'This will cancel the pending order and restore all deducted ingredient stock.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <TextareaField
              control={form.control}
              name="reason"
              label={isRefund ? 'Refund Reason' : 'Cancellation Reason'}
              placeholder={
                isRefund
                  ? 'e.g. Customer returned wrong item, billing error'
                  : 'e.g. Customer changed mind, duplicate order'
              }
              rows={3}
              autoFocus
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Keep Order
              </Button>
              <Button type="submit" variant="destructive" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {isRefund ? 'Confirm Refund' : 'Confirm Cancel'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
