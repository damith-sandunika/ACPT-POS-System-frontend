import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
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
import { NumberField, SelectField, SwitchField, TextField } from '@/components/common/FormFields'
import { ingredientCreateSchema, ingredientUpdateSchema } from '@/schemas/ingredientSchemas'
import { useCreateIngredient, useUpdateIngredient } from '@/hooks/queries/useIngredients'
import { UNITS, UNIT_LABELS } from '@/lib/constants'
import { formatQty } from '@/lib/formatters'
import { applyServerErrors } from '@/lib/formErrors'

const UNIT_OPTIONS = UNITS.map((u) => ({ value: u, label: UNIT_LABELS[u] || u }))

export function IngredientFormDialog({ open, onOpenChange, ingredient }) {
  const isEdit = Boolean(ingredient)
  const createMutation = useCreateIngredient()
  const updateMutation = useUpdateIngredient()
  const isPending = createMutation.isPending || updateMutation.isPending

  const form = useForm({
    resolver: zodResolver(isEdit ? ingredientUpdateSchema : ingredientCreateSchema),
    defaultValues: {
      name: '',
      unit: 'KG',
      currentStock: 0,
      reorderLevel: 0,
      unitCost: 0,
      active: true,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: ingredient?.name ?? '',
        unit: ingredient?.unit ?? 'KG',
        currentStock: ingredient?.currentStock ?? 0,
        reorderLevel: ingredient?.reorderLevel ?? 0,
        unitCost: ingredient?.unitCost ?? 0,
        active: ingredient?.active ?? true,
      })
    }
  }, [open, ingredient, form])

  const onSubmit = async (values) => {
    try {
      if (isEdit) {
        const { name, unit, reorderLevel, unitCost, active } = values
        await updateMutation.mutateAsync({
          id: ingredient.id,
          payload: { name, unit, reorderLevel, unitCost, active },
        })
        toast.success('Ingredient updated')
      } else {
        await createMutation.mutateAsync(values)
        toast.success('Ingredient created')
      }
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to save ingredient')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Ingredient' : 'Add Ingredient'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update ingredient details. Use Stock Adjustment to change current stock.'
              : 'Add a raw ingredient or packaged item (use PCS for bottles/cans).'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                control={form.control}
                name="name"
                label="Ingredient Name"
                placeholder="e.g. Chicken, Godamba Roti"
                autoFocus
                className="sm:col-span-2"
              />
              <SelectField
                control={form.control}
                name="unit"
                label="Unit"
                options={UNIT_OPTIONS}
              />
              <NumberField
                control={form.control}
                name="unitCost"
                label="Unit Cost (Rs.)"
                prefix="Rs."
                placeholder="0.00"
                min={0}
                step="0.01"
              />
              {!isEdit ? (
                <NumberField
                  control={form.control}
                  name="currentStock"
                  label="Opening Stock"
                  placeholder="0.000"
                  min={0}
                  step="0.001"
                  description="Logged as an opening PURCHASE movement."
                />
              ) : (
                <div className="rounded-lg border bg-muted/40 px-3 py-2">
                  <p className="text-xs font-medium text-muted-foreground">Current Stock</p>
                  <p className="mt-1 text-sm font-semibold tabular-nums">
                    {formatQty(ingredient.currentStock, ingredient.unit)}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Adjust via Stock Adjustment
                  </p>
                </div>
              )}
              <NumberField
                control={form.control}
                name="reorderLevel"
                label="Reorder Level"
                placeholder="0.000"
                min={0}
                step="0.001"
                description="Triggers low-stock warning."
              />
            </div>

            <SwitchField
              control={form.control}
              name="active"
              label="Active"
              description="Inactive ingredients are excluded from low-stock reports."
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending && <Loader2 className="size-4 animate-spin" />}
                {isEdit ? 'Save Changes' : 'Create Ingredient'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
