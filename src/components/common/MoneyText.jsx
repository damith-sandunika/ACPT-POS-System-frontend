import { formatCurrency } from '@/lib/formatters'
import { cn } from '@/lib/utils'

export function MoneyText({ amount, className }) {
  return (
    <span className={cn('tabular-nums whitespace-nowrap', className)}>
      {formatCurrency(amount)}
    </span>
  )
}
