import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Loader2 } from 'lucide-react'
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
import { NumberField, SelectField, TextareaField } from '@/components/common/FormFields'
import { stockAdjustmentSchema } from '@/schemas/ingredientSchemas'
import { useAdjustStock } from '@/hooks/queries/useIngredients'
import { formatQty } from '@/lib/formatters'
import { applyServerErrors } from '@/lib/formErrors'

const TYPE_OPTIONS = [
  { value: 'PURCHASE', label: 'Purchase (Add stock)' },
  { value: 'WASTAGE', label: 'Wastage (Deduct stock)' },
  { value: 'CORRECTION', label: 'Correction (Set exact counted stock)' },
]

export function StockAdjustmentDialog({ open, onOpenChange, ingredient }) {
  const adjustMutation = useAdjustStock()

  const form = useForm({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: {
      type: 'PURCHASE',
      quantity: '',
      note: '',
    },
  })

  const selectedType = useWatch({ control: form.control, name: 'type' })

  useEffect(() => {
    if (open) {
      form.reset({
        type: 'PURCHASE',
        quantity: '',
        note: '',
      })
    }
  }, [open, ingredient, form])

  const onSubmit = async (values) => {
    if (!ingredient) return
    try {
      await adjustMutation.mutateAsync({ id: ingredient.id, payload: values })
      toast.success(`Stock updated for ${ingredient.name}`)
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to adjust stock')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Adjust Stock — {ingredient?.name}</DialogTitle>
          <DialogDescription>
            Current stock:{' '}
            <strong className="text-foreground">
              {ingredient ? formatQty(ingredient.currentStock, ingredient.unit) : '—'}
            </strong>
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <SelectField
              control={form.control}
              name="type"
              label="Adjustment Type"
              options={TYPE_OPTIONS}
            />
            <NumberField
              control={form.control}
              name="quantity"
              label={
                selectedType === 'CORRECTION'
                  ? `New Counted Stock (${ingredient?.unit || ''})`
                  : `Quantity (${ingredient?.unit || ''})`
              }
              placeholder="0.000"
              min={0}
              step="0.001"
              autoFocus
              description={
                selectedType === 'CORRECTION'
                  ? 'Enter the exact physical count; the difference will be logged.'
                  : selectedType === 'WASTAGE'
                    ? 'Amount to deduct from current stock.'
                    : 'Amount to add to current stock.'
              }
            />
            <TextareaField
              control={form.control}
              name="note"
              label="Reason / Note"
              placeholder="e.g. Morning market purchase, spoiled batch, stock count"
              rows={3}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={adjustMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={adjustMutation.isPending}>
                {adjustMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                Save Adjustment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
