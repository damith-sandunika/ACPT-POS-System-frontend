import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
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
import { TextField } from '@/components/common/FormFields'
import { changePasswordSchema } from '@/schemas/authSchemas'
import { authService } from '@/services/authService'
import { applyServerErrors } from '@/lib/formErrors'

export function ChangePasswordDialog({ open, onOpenChange }) {
  const form = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  })

  const mutation = useMutation({
    mutationFn: ({ currentPassword, newPassword }) =>
      authService.changePassword({ currentPassword, newPassword }),
    onSuccess: () => {
      toast.success('Password updated successfully')
      form.reset()
      onOpenChange(false)
    },
    onError: (err) => applyServerErrors(err, form.setError, 'Failed to change password'),
  })

  const onSubmit = (values) => {
    mutation.mutate(values)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) form.reset()
        onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Change Password</DialogTitle>
          <DialogDescription>
            Enter your current password and choose a new password (minimum 6 characters).
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <TextField
              control={form.control}
              name="currentPassword"
              label="Current Password"
              type="password"
              autoFocus
              autoComplete="current-password"
              placeholder="Enter current password"
            />
            <TextField
              control={form.control}
              name="newPassword"
              label="New Password"
              type="password"
              autoComplete="new-password"
              placeholder="At least 6 characters"
            />
            <TextField
              control={form.control}
              name="confirmPassword"
              label="Confirm New Password"
              type="password"
              autoComplete="new-password"
              placeholder="Re-enter new password"
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={mutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                {mutation.isPending && <Loader2 className="size-4 animate-spin" />}
                Update Password
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
