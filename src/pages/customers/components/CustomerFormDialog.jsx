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
import { TextareaField, TextField } from '@/components/common/FormFields'
import { customerSchema } from '@/schemas/customerSchemas'
import { useCreateCustomer, useUpdateCustomer } from '@/hooks/queries/useCustomers'
import { applyServerErrors } from '@/lib/formErrors'

export function CustomerFormDialog({ open, onOpenChange, customer, onSuccess }) {
  const isEdit = Boolean(customer)
  const createMutation = useCreateCustomer()
  const updateMutation = useUpdateCustomer()
  const isPending = createMutation.isPending || updateMutation.isPending

  const form = useForm({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      address: '',
      notes: '',
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: customer?.name ?? '',
        phone: customer?.phone ?? '',
        email: customer?.email ?? '',
        address: customer?.address ?? '',
        notes: customer?.notes ?? '',
      })
    }
  }, [open, customer, form])

  const onSubmit = async (values) => {
    const payload = {
      name: values.name,
      phone: values.phone,
      email: values.email?.trim() || null,
      address: values.address?.trim() || null,
      notes: values.notes?.trim() || null,
    }
    try {
      let saved
      if (isEdit) {
        saved = await updateMutation.mutateAsync({ id: customer.id, payload })
        toast.success('Customer updated')
      } else {
        saved = await createMutation.mutateAsync(payload)
        toast.success('Customer added')
      }
      onSuccess?.(saved)
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to save customer')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? 'Update customer contact details and delivery address.'
              : 'Save a customer profile for order history and delivery orders.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <TextField
                control={form.control}
                name="name"
                label="Full Name"
                placeholder="e.g. Kamal Perera"
                autoFocus
              />
              <TextField
                control={form.control}
                name="phone"
                label="Phone Number"
                placeholder="0771234567"
              />
              <TextField
                control={form.control}
                name="email"
                label="Email (optional)"
                type="email"
                placeholder="kamal@example.com"
                className="sm:col-span-2"
              />
              <TextareaField
                control={form.control}
                name="address"
                label="Address (required for Delivery orders)"
                placeholder="No. 45, Galle Road, Colombo 03"
                rows={2}
                className="sm:col-span-2"
              />
              <TextareaField
                control={form.control}
                name="notes"
                label="Notes (optional)"
                placeholder="Preferences, landmarks, etc."
                rows={2}
                className="sm:col-span-2"
              />
            </div>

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
                {isEdit ? 'Save Changes' : 'Add Customer'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
