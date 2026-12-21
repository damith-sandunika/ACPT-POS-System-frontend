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
import { NumberField, SwitchField, TextField } from '@/components/common/FormFields'
import { categorySchema } from '@/schemas/categorySchemas'
import { useCreateCategory, useUpdateCategory } from '@/hooks/queries/useCategories'
import { applyServerErrors } from '@/lib/formErrors'

export function CategoryFormDialog({ open, onOpenChange, category }) {
  const isEdit = Boolean(category)
  const createMutation = useCreateCategory()
  const updateMutation = useUpdateCategory()
  const isPending = createMutation.isPending || updateMutation.isPending

  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      displayOrder: 0,
      active: true,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: category?.name ?? '',
        displayOrder: category?.displayOrder ?? 0,
        active: category?.active ?? true,
      })
    }
  }, [open, category, form])

  const onSubmit = async (values) => {
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: category.id, payload: values })
        toast.success('Category updated')
      } else {
        await createMutation.mutateAsync(values)
        toast.success('Category created')
      }
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to save category')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Category' : 'Add Category'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update category details and POS display order.'
              : 'Create a new menu category for organizing POS items.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <TextField
              control={form.control}
              name="name"
              label="Category Name"
              placeholder="e.g. Kottu, Fried Rice, Beverages"
              autoFocus
            />
            <NumberField
              control={form.control}
              name="displayOrder"
              label="Display Order"
              placeholder="0"
              min={0}
              step={1}
              description="Lower numbers appear first on the POS screen."
            />
            <SwitchField
              control={form.control}
              name="active"
              label="Active"
              description="Inactive categories are hidden from the POS screen."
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
                {isEdit ? 'Save Changes' : 'Create Category'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
