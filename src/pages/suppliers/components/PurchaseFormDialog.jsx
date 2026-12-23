import { useEffect, useMemo } from 'react'
import { useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { format } from 'date-fns'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form, FormField, FormItem, FormMessage } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { NumberField, SelectField, TextareaField, TextField } from '@/components/common/FormFields'
import { MoneyText } from '@/components/common/MoneyText'
import { purchaseSchema } from '@/schemas/supplierSchemas'
import { useCreatePurchase } from '@/hooks/queries/usePurchases'
import { useSuppliers } from '@/hooks/queries/useSuppliers'
import { useIngredients } from '@/hooks/queries/useIngredients'
import { applyServerErrors } from '@/lib/formErrors'
import { roundMoney } from '@/lib/pricing'

export function PurchaseFormDialog({ open, onOpenChange }) {
  const createMutation = useCreatePurchase()
  const { data: suppliers = [] } = useSuppliers({ active: true })
  const { data: ingredients = [] } = useIngredients({ active: true })

  const supplierOptions = useMemo(
    () => suppliers.map((s) => ({ value: s.id, label: `${s.name} (${s.phone})` })),
    [suppliers]
  )

  const ingredientMap = useMemo(() => {
    const map = new Map()
    ingredients.forEach((ing) => map.set(Number(ing.id), ing))
    return map
  }, [ingredients])

  const form = useForm({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      supplierId: '',
      invoiceNo: '',
      purchaseDate: format(new Date(), 'yyyy-MM-dd'),
      paidAmount: 0,
      notes: '',
      items: [{ ingredientId: '', quantity: '', unitCost: '' }],
    },
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'items',
  })

  const watchedItems = useWatch({ control: form.control, name: 'items' })
  const watchedPaid = useWatch({ control: form.control, name: 'paidAmount' })

  useEffect(() => {
    if (open) {
      form.reset({
        supplierId: '',
        invoiceNo: '',
        purchaseDate: format(new Date(), 'yyyy-MM-dd'),
        paidAmount: 0,
        notes: '',
        items: [{ ingredientId: '', quantity: '', unitCost: '' }],
      })
    }
  }, [open, form])

  const totalAmount = useMemo(() => {
    return roundMoney(
      (watchedItems || []).reduce((sum, row) => {
        const q = Number(row?.quantity ?? 0)
        const c = Number(row?.unitCost ?? 0)
        if (!Number.isFinite(q) || !Number.isFinite(c) || q <= 0 || c < 0) return sum
        return sum + q * c
      }, 0)
    )
  }, [watchedItems])

  const balanceDue = roundMoney(Math.max(0, totalAmount - (Number(watchedPaid) || 0)))

  const handleSelectIngredient = (index, val) => {
    const id = Number(val)
    form.setValue(`items.${index}.ingredientId`, id, { shouldValidate: true })
    const ing = ingredientMap.get(id)
    if (ing && ing.unitCost != null) {
      form.setValue(`items.${index}.unitCost`, Number(ing.unitCost), { shouldValidate: true })
    }
  }

  const onSubmit = async (values) => {
    const payload = {
      supplierId: Number(values.supplierId),
      invoiceNo: values.invoiceNo?.trim() || null,
      purchaseDate: values.purchaseDate,
      paidAmount: Number(values.paidAmount ?? 0),
      notes: values.notes?.trim() || null,
      items: values.items.map((it) => ({
        ingredientId: Number(it.ingredientId),
        quantity: Number(it.quantity),
        unitCost: Number(it.unitCost),
      })),
    }
    try {
      const created = await createMutation.mutateAsync(payload)
      toast.success(
        `Purchase ${created.purchaseNo} recorded! Ingredient stock and unit costs updated.`
      )
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to record purchase')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[92vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>New Ingredient Purchase</DialogTitle>
          <DialogDescription>
            Recording a purchase automatically adds stock to each ingredient and updates its
            unit cost (Rs.).
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col gap-4">
            <ScrollArea className="max-h-[62vh] pr-3">
              <div className="space-y-4 pb-2">
                <div className="grid gap-4 sm:grid-cols-3">
                  <SelectField
                    control={form.control}
                    name="supplierId"
                    label="Supplier"
                    placeholder="Select supplier"
                    options={supplierOptions}
                    className="sm:col-span-2"
                  />
                  <TextField
                    control={form.control}
                    name="purchaseDate"
                    label="Purchase Date"
                    type="date"
                  />
                  <TextField
                    control={form.control}
                    name="invoiceNo"
                    label="Supplier Invoice No (optional)"
                    placeholder="e.g. INV-2026-089"
                    className="sm:col-span-3"
                  />
                </div>

                {/* Purchase Items */}
                <div className="space-y-3 rounded-xl border bg-muted/25 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-medium">Purchased Ingredients</h4>
                      <p className="text-xs text-muted-foreground">
                        Add each ingredient with received quantity and unit cost in Rs.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => append({ ingredientId: '', quantity: '', unitCost: '' })}
                    >
                      <Plus className="size-3.5" />
                      Add Row
                    </Button>
                  </div>

                  <div className="space-y-2">
                    {fields.map((field, index) => {
                      const row = watchedItems?.[index] || {}
                      const currentIng = ingredientMap.get(Number(row.ingredientId))
                      const lineTotal = roundMoney(
                        (Number(row.quantity) || 0) * (Number(row.unitCost) || 0)
                      )

                      return (
                        <div
                          key={field.id}
                          className="grid grid-cols-1 gap-2 rounded-lg border bg-card p-2.5 sm:grid-cols-[1.5fr_115px_125px_100px_auto] sm:items-start"
                        >
                          <FormField
                            control={form.control}
                            name={`items.${index}.ingredientId`}
                            render={({ field: ingField }) => {
                              const strVal = ingField.value ? String(ingField.value) : ''
                              const selected = ingredientMap.get(Number(ingField.value))
                              return (
                                <FormItem>
                                  <Select
                                    value={strVal}
                                    onValueChange={(val) => handleSelectIngredient(index, val)}
                                  >
                                    <SelectTrigger className="w-full h-8 text-xs">
                                      <SelectValue placeholder="Select ingredient">
                                        {selected
                                          ? `${selected.name} (${selected.unit})`
                                          : 'Select ingredient'}
                                      </SelectValue>
                                    </SelectTrigger>
                                    <SelectContent>
                                      {ingredients.map((ing) => (
                                        <SelectItem key={ing.id} value={String(ing.id)}>
                                          {ing.name} ({ing.unit})
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )
                            }}
                          />

                          <FormField
                            control={form.control}
                            name={`items.${index}.quantity`}
                            render={({ field: qtyField }) => (
                              <FormItem>
                                <div className="relative flex items-center">
                                  <Input
                                    type="number"
                                    step="0.001"
                                    min="0"
                                    placeholder="Qty"
                                    value={qtyField.value ?? ''}
                                    onChange={(e) =>
                                      qtyField.onChange(
                                        e.target.value === '' ? '' : Number(e.target.value)
                                      )
                                    }
                                    className="h-8 pr-9 text-xs"
                                  />
                                  {currentIng && (
                                    <span className="pointer-events-none absolute right-2 text-[10px] font-medium text-muted-foreground">
                                      {currentIng.unit}
                                    </span>
                                  )}
                                </div>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name={`items.${index}.unitCost`}
                            render={({ field: costField }) => (
                              <FormItem>
                                <Input
                                  type="number"
                                  step="0.01"
                                  min="0"
                                  placeholder="Unit Rs."
                                  value={costField.value ?? ''}
                                  onChange={(e) =>
                                    costField.onChange(
                                      e.target.value === '' ? '' : Number(e.target.value)
                                    )
                                  }
                                  className="h-8 text-xs"
                                />
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <div className="flex h-8 items-center justify-end text-xs font-semibold">
                            <MoneyText amount={lineTotal} />
                          </div>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Remove row"
                            disabled={fields.length <= 1}
                            onClick={() => remove(index)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      )
                    })}
                  </div>

                  {form.formState.errors.items?.message && (
                    <p className="text-xs font-medium text-destructive">
                      {form.formState.errors.items.message}
                    </p>
                  )}
                </div>

                {/* Totals & Payment */}
                <div className="grid gap-4 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <NumberField
                      control={form.control}
                      name="paidAmount"
                      label="Paid Amount (Rs.)"
                      prefix="Rs."
                      min={0}
                      step="0.01"
                    />
                    <div className="flex gap-1.5">
                      <Button
                        type="button"
                        variant="secondary"
                        size="xs"
                        onClick={() =>
                          form.setValue('paidAmount', totalAmount, { shouldValidate: true })
                        }
                      >
                        Pay Full
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        onClick={() => form.setValue('paidAmount', 0, { shouldValidate: true })}
                      >
                        Unpaid (Rs. 0)
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col justify-center space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Bill Total</span>
                      <MoneyText amount={totalAmount} className="text-lg font-bold text-primary" />
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Balance Due</span>
                      <MoneyText
                        amount={balanceDue}
                        className={
                          balanceDue > 0
                            ? 'font-semibold text-rose-600 dark:text-rose-400'
                            : 'font-semibold text-emerald-600 dark:text-emerald-400'
                        }
                      />
                    </div>
                  </div>
                </div>

                <TextareaField
                  control={form.control}
                  name="notes"
                  label="Notes (optional)"
                  placeholder="Delivery or quality notes..."
                  rows={2}
                />
              </div>
            </ScrollArea>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending}>
                {createMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                Save Purchase
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
