import { useEffect } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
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
import { discountSchema } from '@/schemas/orderSchemas'
import { DISCOUNT_TYPES } from '@/lib/constants'
import { cn } from '@/lib/utils'

export function DiscountDialog({
  open,
  onOpenChange,
  title = 'Apply Discount',
  description,
  initialType = DISCOUNT_TYPES.PERCENTAGE,
  initialValue = 0,
  initialNote = '',
  showNote = false,
  onApply,
  onClear,
}) {
  const form = useForm({
    resolver: zodResolver(discountSchema),
    defaultValues: {
      discountType: initialType || DISCOUNT_TYPES.PERCENTAGE,
      discountValue: initialValue || '',
      note: initialNote || '',
    },
  })

  const discountType = useWatch({ control: form.control, name: 'discountType' })

  useEffect(() => {
    if (open) {
      form.reset({
        discountType: initialType || DISCOUNT_TYPES.PERCENTAGE,
        discountValue: initialValue > 0 ? initialValue : '',
        note: initialNote || '',
      })
    }
  }, [open, initialType, initialValue, initialNote, form])

  const onSubmit = (values) => {
    onApply({
      discountType: values.discountType,
      discountValue: Number(values.discountValue),
      note: values.note || '',
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-muted p-1">
              {[
                { value: DISCOUNT_TYPES.PERCENTAGE, label: 'Percentage (%)' },
                { value: DISCOUNT_TYPES.FIXED, label: 'Fixed (Rs.)' },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => form.setValue('discountType', opt.value)}
                  className={cn(
                    'h-9 rounded-md text-xs font-semibold transition-colors',
                    discountType === opt.value
                      ? 'bg-background text-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <NumberField
              control={form.control}
              name="discountValue"
              label={
                discountType === DISCOUNT_TYPES.PERCENTAGE
                  ? 'Discount Percentage (%)'
                  : 'Discount Amount (Rs.)'
              }
              prefix={discountType === DISCOUNT_TYPES.FIXED ? 'Rs.' : undefined}
              suffix={discountType === DISCOUNT_TYPES.PERCENTAGE ? '%' : undefined}
              placeholder={discountType === DISCOUNT_TYPES.PERCENTAGE ? 'e.g. 10' : 'e.g. 150.00'}
              min={0}
              max={discountType === DISCOUNT_TYPES.PERCENTAGE ? 100 : undefined}
              step="0.01"
              autoFocus
            />

            {showNote && (
              <TextField
                control={form.control}
                name="note"
                label="Reason / Note (optional)"
                placeholder="e.g. Regular customer"
              />
            )}

            <DialogFooter className="gap-2">
              {initialValue > 0 && onClear && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={() => {
                    onClear()
                    onOpenChange(false)
                  }}
                >
                  Remove
                </Button>
              )}
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit">Apply</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
