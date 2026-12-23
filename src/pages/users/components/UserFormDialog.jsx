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
import { SelectField, TextField } from '@/components/common/FormFields'
import { userCreateSchema, userUpdateSchema } from '@/schemas/userSchemas'
import { useCreateUser, useUpdateUser } from '@/hooks/queries/useUsers'
import { ROLES } from '@/lib/constants'
import { applyServerErrors } from '@/lib/formErrors'

const ROLE_OPTIONS = [
  { value: ROLES.CASHIER, label: 'Cashier' },
  { value: ROLES.ADMIN, label: 'Admin' },
]

export function UserFormDialog({ open, onOpenChange, user }) {
  const isEdit = Boolean(user)
  const createMutation = useCreateUser()
  const updateMutation = useUpdateUser()
  const isPending = createMutation.isPending || updateMutation.isPending

  const form = useForm({
    resolver: zodResolver(isEdit ? userUpdateSchema : userCreateSchema),
    defaultValues: {
      fullName: '',
      username: '',
      password: '',
      role: ROLES.CASHIER,
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({
        fullName: user?.fullName ?? '',
        username: user?.username ?? '',
        password: '',
        role: user?.role ?? ROLES.CASHIER,
      })
    }
  }, [open, user, form])

  const onSubmit = async (values) => {
    try {
      if (isEdit) {
        await updateMutation.mutateAsync({
          id: user.id,
          payload: { fullName: values.fullName, role: values.role },
        })
        toast.success('User updated')
      } else {
        await createMutation.mutateAsync(values)
        toast.success('User created')
      }
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to save user')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Edit User' : 'Add Staff User'}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? `Update profile details for @${user.username}.`
              : 'Create a new Cashier or Admin account.'}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <TextField
              control={form.control}
              name="fullName"
              label="Full Name"
              placeholder="e.g. Nimal Silva"
              autoFocus
            />

            {!isEdit && (
              <>
                <TextField
                  control={form.control}
                  name="username"
                  label="Username"
                  placeholder="e.g. nimal"
                  autoComplete="off"
                />
                <TextField
                  control={form.control}
                  name="password"
                  label="Initial Password"
                  type="password"
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                />
              </>
            )}

            <SelectField
              control={form.control}
              name="role"
              label="Role"
              options={ROLE_OPTIONS}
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
                {isEdit ? 'Save Changes' : 'Create User'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
