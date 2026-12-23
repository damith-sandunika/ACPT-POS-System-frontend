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
import { SwitchField, TextareaField, TextField } from '@/components/common/FormFields'
import { supplierSchema } from '@/schemas/supplierSchemas'
import { useCreateSupplier, useUpdateSupplier } from '@/hooks/queries/useSuppliers'
import { applyServerErrors } from '@/lib/formErrors'

export function SupplierFormDialog({ open, onOpenChange, supplier }) {
  const isEdit = Boolean(supplier)
  const createMutation = useCreateSupplier()
  const updateMutation = useUpdateSupplier()
  const isPending = createMutation.isPending || updateMutation.isPending

  const form = useForm({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      address: '',
      notes: '',
      active: true,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: supplier?.name ?? '',
        phone: supplier?.phone ?? '',
        email: supplier?.email ?? '',
        address: supplier?.address ?? '',
        notes: supplier?.notes ?? '',
        active: supplier?.active ?? true,
      })
    }
  }, [open, supplier, form])

  const onSubmit = async (values) => {
    const payload = {
      name: values.name,
      phone: values.phone,
      email: values.email?.trim() || null,
      address: values.address?.trim() || null,
      notes: values.notes?.trim() || null,
      active: values.active,
    }
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: supplier.id, payload })
        toast.success('Supplier updated')
      } else {
        await createMutation.mutateAsync(payload)
        toast.success('Supplier created')
      }
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to save supplier')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Supplier' : 'Add Supplier'}</DialogTitle>
          <DialogDescription>
            Manage supplier contact information for ingredient purchase bills.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <TextField
              control={form.control}
              name="name"
              label="Supplier Name"
              placeholder="e.g. Lanka Fresh Poultry"
              autoFocus
            />

            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                control={form.control}
                name="phone"
                label="Phone"
                placeholder="0771234567"
              />
              <TextField
                control={form.control}
                name="email"
                label="Email (optional)"
                type="email"
                placeholder="orders@supplier.lk"
              />
            </div>

            <TextField
              control={form.control}
              name="address"
              label="Address (optional)"
              placeholder="Street, City"
            />

            <TextareaField
              control={form.control}
              name="notes"
              label="Notes (optional)"
              placeholder="Delivery days, payment terms..."
              rows={2}
            />

            <SwitchField
              control={form.control}
              name="active"
              label="Active"
              description="Inactive suppliers cannot be selected on new purchase bills."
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
                {isEdit ? 'Save Changes' : 'Create Supplier'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
