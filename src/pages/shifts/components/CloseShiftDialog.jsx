import { useEffect, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, Lock } from 'lucide-react'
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
import { NumberField, TextareaField } from '@/components/common/FormFields'
import { MoneyText } from '@/components/common/MoneyText'
import { closeShiftSchema } from '@/schemas/shiftSchemas'
import { useCloseShift } from '@/hooks/queries/useShifts'
import { applyServerErrors } from '@/lib/formErrors'
import { roundMoney } from '@/lib/pricing'
import { cn } from '@/lib/utils'

export function CloseShiftDialog({ open, onOpenChange, shift, onClosed }) {
  const closeMutation = useCloseShift()
  const expectedCash = Number(shift?.expectedCash ?? 0)

  const form = useForm({
    resolver: zodResolver(closeShiftSchema),
    defaultValues: {
      countedCash: expectedCash,
      notes: '',
    },
  })

  const countedCash = useWatch({ control: form.control, name: 'countedCash' })

  useEffect(() => {
    if (open && shift) {
      form.reset({
        countedCash: Number(shift.expectedCash ?? 0),
        notes: shift.notes || '',
      })
    }
  }, [open, shift, form])

  const variance = useMemo(() => {
    const counted = Number(countedCash)
    if (!Number.isFinite(counted)) return 0
    return roundMoney(counted - expectedCash)
  }, [countedCash, expectedCash])

  const onSubmit = async (values) => {
    if (!shift) return
    try {
      const closed = await closeMutation.mutateAsync({
        id: shift.id,
        payload: {
          countedCash: Number(values.countedCash),
          notes: values.notes?.trim() || null,
        },
      })
      toast.success('Shift closed! Z-Report is ready.')
      onOpenChange(false)
      onClosed?.(closed)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to close shift')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Close Shift #{shift?.id}</DialogTitle>
          <DialogDescription>
            Count the physical cash in your drawer to reconcile and generate the Z-Report.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5 rounded-xl border bg-muted/40 p-3.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Opening Float</span>
            <MoneyText amount={shift?.openingFloat} />
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>+ Cash Sales</span>
            <MoneyText amount={shift?.cashSalesTotal} />
          </div>
          {Number(shift?.cashRefundsTotal ?? 0) > 0 && (
            <div className="flex justify-between text-rose-600 dark:text-rose-400">
              <span>- Cash Refunds</span>
              <span>
                -<MoneyText amount={shift?.cashRefundsTotal} />
              </span>
            </div>
          )}
          <div className="flex justify-between text-muted-foreground">
            <span>+ Cash In / - Cash Out</span>
            <span>
              +<MoneyText amount={shift?.cashInTotal} /> / -
              <MoneyText amount={shift?.cashOutTotal} />
            </span>
          </div>
          <div className="flex justify-between border-t pt-1.5 font-bold text-foreground">
            <span>Expected Cash</span>
            <MoneyText amount={expectedCash} className="text-primary" />
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <NumberField
              control={form.control}
              name="countedCash"
              label="Counted Cash in Drawer (Rs.)"
              prefix="Rs."
              min={0}
              step="0.01"
              autoFocus
            />

            {/* Live Variance Preview */}
            <div
              className={cn(
                'flex items-center justify-between rounded-xl border px-4 py-3',
                Math.abs(variance) < 0.01
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                  : variance > 0
                    ? 'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400'
                    : 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-400'
              )}
            >
              <span className="text-sm font-medium">
                {Math.abs(variance) < 0.01
                  ? 'Variance (Exact Match)'
                  : variance > 0
                    ? 'Variance (Excess)'
                    : 'Variance (Shortage)'}
              </span>
              <span className="text-lg font-bold tabular-nums">
                {variance > 0 ? '+' : ''}
                <MoneyText amount={variance} />
              </span>
            </div>

            <TextareaField
              control={form.control}
              name="notes"
              label="Closing Notes (optional)"
              placeholder="Explain any shortage/excess or handover notes..."
              rows={2}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={closeMutation.isPending}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="destructive"
                disabled={closeMutation.isPending}
              >
                {closeMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Lock className="size-4" />
                )}
                Close Shift &amp; Generate Z-Report
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
