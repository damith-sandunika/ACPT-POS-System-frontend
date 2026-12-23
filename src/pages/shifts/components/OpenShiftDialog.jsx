import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2, PlayCircle } from 'lucide-react'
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
import { openShiftSchema } from '@/schemas/shiftSchemas'
import { useOpenShift } from '@/hooks/queries/useShifts'
import { applyServerErrors } from '@/lib/formErrors'

export function OpenShiftDialog({ open, onOpenChange }) {
  const openMutation = useOpenShift()

  const form = useForm({
    resolver: zodResolver(openShiftSchema),
    defaultValues: {
      openingFloat: 0,
      notes: '',
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({ openingFloat: 0, notes: '' })
    }
  }, [open, form])

  const onSubmit = async (values) => {
    try {
      await openMutation.mutateAsync({
        openingFloat: Number(values.openingFloat),
        notes: values.notes?.trim() || null,
      })
      toast.success('Shift opened successfully')
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to open shift')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Open Cashier Shift</DialogTitle>
          <DialogDescription>
            Count the starting cash in the drawer and enter the opening float (Rs.).
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <NumberField
              control={form.control}
              name="openingFloat"
              label="Opening Float (Rs.)"
              prefix="Rs."
              min={0}
              step="0.01"
              autoFocus
            />

            <TextareaField
              control={form.control}
              name="notes"
              label="Notes (optional)"
              placeholder="e.g. Morning shift drawer count"
              rows={2}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={openMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={openMutation.isPending}>
                {openMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <PlayCircle className="size-4" />
                )}
                Open Shift
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
