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
import { tableSchema } from '@/schemas/tableSchemas'
import { useCreateTable, useUpdateTable } from '@/hooks/queries/useTables'
import { applyServerErrors } from '@/lib/formErrors'
import { TABLE_AREAS } from '@/lib/constants'

const AREA_OPTIONS = TABLE_AREAS.map((a) => ({ value: a, label: a }))

export function TableFormDialog({ open, onOpenChange, table }) {
  const isEdit = Boolean(table)
  const createMutation = useCreateTable()
  const updateMutation = useUpdateTable()
  const isPending = createMutation.isPending || updateMutation.isPending

  const form = useForm({
    resolver: zodResolver(tableSchema),
    defaultValues: {
      name: '',
      capacity: 4,
      area: 'Indoor',
      displayOrder: 0,
      active: true,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        name: table?.name ?? '',
        capacity: table?.capacity ?? 4,
        area: table?.area || 'Indoor',
        displayOrder: table?.displayOrder ?? 0,
        active: table?.active ?? true,
      })
    }
  }, [open, table, form])

  const onSubmit = async (values) => {
    const payload = {
      name: values.name,
      capacity: Number(values.capacity),
      area: values.area?.trim() || null,
      displayOrder: Number(values.displayOrder ?? 0),
      active: values.active,
    }
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({ id: table.id, payload })
        toast.success(`Table "${payload.name}" updated`)
      } else {
        await createMutation.mutateAsync(payload)
        toast.success(`Table "${payload.name}" created`)
      }
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to save table')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit Table' : 'Add Table'}</DialogTitle>
          <DialogDescription>
            Configure table name, seating capacity, and dining area.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <TextField
              control={form.control}
              name="name"
              label="Table Name"
              placeholder="e.g. T1, Garden 1, VIP 1"
              autoFocus
            />

            <div className="grid grid-cols-2 gap-3">
              <NumberField
                control={form.control}
                name="capacity"
                label="Capacity (seats)"
                min={1}
                max={50}
                step={1}
              />
              <NumberField
                control={form.control}
                name="displayOrder"
                label="Display Order"
                min={0}
                step={1}
              />
            </div>

            <SelectField
              control={form.control}
              name="area"
              label="Area"
              placeholder="Select area"
              options={AREA_OPTIONS}
            />

            <SwitchField
              control={form.control}
              name="active"
              label="Active"
              description="Inactive tables are hidden from the Table Map and POS selector."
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
                {isEdit ? 'Save Changes' : 'Create Table'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
