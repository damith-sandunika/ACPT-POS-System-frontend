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
import { TextField } from '@/components/common/FormFields'
import { resetPasswordSchema } from '@/schemas/userSchemas'
import { useResetUserPassword } from '@/hooks/queries/useUsers'
import { applyServerErrors } from '@/lib/formErrors'

export function ResetPasswordDialog({ open, onOpenChange, user }) {
  const resetMutation = useResetUserPassword()

  const form = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  })

  useEffect(() => {
    if (open) {
      form.reset({ newPassword: '', confirmPassword: '' })
    }
  }, [open, user, form])

  const onSubmit = async (values) => {
    if (!user) return
    try {
      await resetMutation.mutateAsync({
        id: user.id,
        newPassword: values.newPassword,
      })
      toast.success(`Password reset for @${user.username}`)
      onOpenChange(false)
    } catch (err) {
      applyServerErrors(err, form.setError, 'Failed to reset password')
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reset Password — {user?.fullName}</DialogTitle>
          <DialogDescription>
            Set a new password for <span className="font-mono">@{user?.username}</span> (minimum 6
            characters).
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <TextField
              control={form.control}
              name="newPassword"
              label="New Password"
              type="password"
              placeholder="At least 6 characters"
              autoFocus
              autoComplete="new-password"
            />
            <TextField
              control={form.control}
              name="confirmPassword"
              label="Confirm Password"
              type="password"
              placeholder="Re-enter new password"
              autoComplete="new-password"
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={resetMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={resetMutation.isPending}>
                {resetMutation.isPending && <Loader2 className="size-4 animate-spin" />}
                Reset Password
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
