import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowDownCircle, ArrowUpCircle, Loader2 } from 'lucide-react'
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
import { NumberField, TextField } from '@/components/common/FormFields'
import { cashMovementSchema } from '@/schemas/shiftSchemas'
import { useAddCashMovement } from '@/hooks/queries/useShifts'
import { CASH_MOVEMENT_TYPES } from '@/lib/constants'
import { applyServerErrors } from '@/lib/formErrors'
import { cn } from '@/lib/utils'

export function CashMovementDialog({ open, onOpenChange, shiftId }) {
  const movementMutation = useAddCashMovement()

  const form = useForm({
    resolver: zodResolver(cashMovementSchema),
    defaultValues: {
      type: CASH_MOVEMENT_TYPES.CASH_OUT,
      amount: '',
      reason: '',
    },
  })

  const type = useWatch({ control: form.control, name: 'type' })

  useEffect(() => {
    if (open) {
      form.reset({
        type: CASH_MOVEMENT_TYPES.CASH_OUT,
        amount: '',
        reason: '',
      })
    }
  }, [open, form])

  const onSubmit = async (values) => {
    if (!shiftId) return
    try {
      await movementMutation.mutateAsync({
        id: shiftId,
        payload: {
          type: values.type,
          amount: Number(values.amount),
          reason: values.reason.trim(),
        },
      })
      toast.success(
        values.type === CASH_MOVEMENT_TYPES.CASH_IN
          ? 'Cash In recorded'
          : 'Cash Out recorded'
      )
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to record cash movement')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cash In / Cash Out</DialogTitle>
          <DialogDescription>
            Record extra float added to the drawer or petty cash paid out.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {[
                {
                  value: CASH_MOVEMENT_TYPES.CASH_IN,
                  label: 'Cash In (+)',
                  icon: ArrowUpCircle,
                },
                {
                  value: CASH_MOVEMENT_TYPES.CASH_OUT,
                  label: 'Cash Out (-)',
                  icon: ArrowDownCircle,
                },
              ].map((opt) => {
                const Icon = opt.icon
                const active = type === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => form.setValue('type', opt.value)}
                    className={cn(
                      'flex h-11 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors',
                      active
                        ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                        : 'border-border bg-card text-foreground hover:bg-muted'
                    )}
                  >
                    <Icon className="size-4" />
                    {opt.label}
                  </button>
                )
              })}
            </div>

            <NumberField
              control={form.control}
              name="amount"
              label="Amount (Rs.)"
              prefix="Rs."
              min={0.01}
              step="0.01"
              placeholder="0.00"
              autoFocus
            />

            <TextField
              control={form.control}
              name="reason"
              label="Reason"
              placeholder={
                type === CASH_MOVEMENT_TYPES.CASH_IN
                  ? 'e.g. Extra change from safe'
                  : 'e.g. Paid gas cylinder / petty cash'
              }
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={movementMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={movementMutation.isPending}>
                {movementMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                Save Movement
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
