import { toast } from 'sonner'

export function applyServerErrors(error, setError, fallbackMessage = 'Operation failed') {
  if (error?.error === 'VALIDATION_FAILED' && Array.isArray(error.details) && error.details.length > 0) {
    let mapped = false
    error.details.forEach(({ field, message }) => {
      if (field && setError) {
        setError(field, { type: 'server', message: message || 'Invalid value' })
        mapped = true
      }
    })
    if (mapped) {
      toast.error(error.message || 'Please fix the highlighted validation errors.')
      return true
    }
  }
  toast.error(error?.message || fallbackMessage)
  return false
}
