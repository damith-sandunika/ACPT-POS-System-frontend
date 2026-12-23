import { useEffect, useMemo } from 'react'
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
import { ScrollArea } from '@/components/ui/scroll-area'
import { NumberField, SelectField, SwitchField, TextField } from '@/components/common/FormFields'
import { itemSchema } from '@/schemas/itemSchemas'
import { useCreateItem, useUpdateItem } from '@/hooks/queries/useItems'
import { useCategories } from '@/hooks/queries/useCategories'
import { useIngredients } from '@/hooks/queries/useIngredients'
import { applyServerErrors } from '@/lib/formErrors'
import { RecipeEditor } from './RecipeEditor'
import { PortionsEditor } from './PortionsEditor'
import { ModifiersEditor } from './ModifiersEditor'

export function ItemFormDialog({ open, onOpenChange, item }) {
  const isEdit = Boolean(item)
  const createMutation = useCreateItem()
  const updateMutation = useUpdateItem()
  const isPending = createMutation.isPending || updateMutation.isPending

  const { data: categories = [] } = useCategories()
  const { data: ingredients = [] } = useIngredients({ active: true })

  const categoryOptions = useMemo(
    () => categories.map((c) => ({ value: c.id, label: c.name })),
    [categories]
  )

  const form = useForm({
    resolver: zodResolver(itemSchema),
    defaultValues: {
      code: '',
      name: '',
      categoryId: '',
      sellingPrice: '',
      costPrice: 0,
      imageUrl: '',
      active: true,
      recipe: [],
      portions: [],
      modifiers: [],
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        code: item?.code ?? '',
        name: item?.name ?? '',
        categoryId: item?.categoryId ?? '',
        sellingPrice: item?.sellingPrice ?? '',
        costPrice: item?.costPrice ?? 0,
        imageUrl: item?.imageUrl ?? '',
        active: item?.active ?? true,
        recipe:
          item?.recipe?.map((r) => ({
            ingredientId: r.ingredientId,
            quantity: r.quantity,
          })) ?? [],
        portions:
          item?.portions?.map((p, idx) => ({
            id: p.id,
            name: p.name,
            sellingPrice: p.sellingPrice,
            costPrice: p.costPrice ?? 0,
            recipeMultiplier: p.recipeMultiplier ?? 1,
            displayOrder: p.displayOrder ?? idx,
            active: p.active ?? true,
          })) ?? [],
        modifiers:
          item?.modifiers?.map((m) => ({
            id: m.id,
            name: m.name,
            price: m.price ?? 0,
            cost: m.cost ?? 0,
            active: m.active ?? true,
          })) ?? [],
      })
    }
  }, [open, item, form])

  const onSubmit = async (values) => {
    const payload = {
      ...values,
      imageUrl: values.imageUrl?.trim() || null,
      portions: (values.portions || []).map((p, idx) => ({
        ...(p.id ? { id: p.id } : {}),
        name: p.name,
        sellingPrice: Number(p.sellingPrice),
        costPrice: Number(p.costPrice ?? 0),
        recipeMultiplier: Number(p.recipeMultiplier ?? 1),
        displayOrder: Number(p.displayOrder ?? idx),
        active: Boolean(p.active),
      })),
      modifiers: (values.modifiers || []).map((m) => ({
        ...(m.id ? { id: m.id } : {}),
        name: m.name,
        price: Number(m.price ?? 0),
        cost: Number(m.cost ?? 0),
        active: Boolean(m.active),
      })),
    }
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: item.id, payload })
        toast.success('Menu item updated')
      } else {
        await createMutation.mutateAsync(payload)
        toast.success('Menu item created')
      }
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to save menu item')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Menu Item' : 'Add Menu Item'}</DialogTitle>
          <DialogDescription>
            Set pricing (in Rs.) and configure the recipe ingredients used per portion.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex min-h-0 flex-1 flex-col gap-4">
            <ScrollArea className="max-h-[62vh] pr-3">
              <div className="space-y-4 pb-2">
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    control={form.control}
                    name="code"
                    label="Item Code"
                    placeholder="e.g. KOT-CHK"
                    autoFocus
                  />
                  <SelectField
                    control={form.control}
                    name="categoryId"
                    label="Category"
                    placeholder="Select category"
                    options={categoryOptions}
                  />
                  <TextField
                    control={form.control}
                    name="name"
                    label="Item Name"
                    placeholder="e.g. Chicken Kottu"
                    className="sm:col-span-2"
                  />
                  <NumberField
                    control={form.control}
                    name="sellingPrice"
                    label="Selling Price (Rs.)"
                    prefix="Rs."
                    placeholder="1200.00"
                    min={0.01}
                    step="0.01"
                  />
                  <NumberField
                    control={form.control}
                    name="costPrice"
                    label="Cost Price (Rs.)"
                    prefix="Rs."
                    placeholder="700.00"
                    min={0}
                    step="0.01"
                    description="Saved cost price is used for profit reports."
                  />
                  <TextField
                    control={form.control}
                    name="imageUrl"
                    label="Image URL (optional)"
                    placeholder="https://..."
                    className="sm:col-span-2"
                  />
                </div>

                <RecipeEditor form={form} ingredients={ingredients} />

                <PortionsEditor form={form} />

                <ModifiersEditor form={form} />

                <SwitchField
                  control={form.control}
                  name="active"
                  label="Active"
                  description="Inactive items are hidden from the POS screen."
                />
              </div>
            </ScrollArea>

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
                {isEdit ? 'Save Changes' : 'Create Item'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
