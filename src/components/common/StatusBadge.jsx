import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  RotateCcw,
  XCircle,
  Ban,
  ArrowUpCircle,
  ArrowDownCircle,
  SlidersHorizontal,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

const CONFIG = {
  // Order statuses
  PENDING: {
    label: 'Pending',
    icon: Clock,
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  },
  COMPLETED: {
    label: 'Completed',
    icon: CheckCircle2,
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  },
  CANCELLED: {
    label: 'Cancelled',
    icon: XCircle,
    className: 'bg-muted text-muted-foreground border-border',
  },
  REFUNDED: {
    label: 'Refunded',
    icon: RotateCcw,
    className: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30',
  },

  // Stock statuses
  LOW: {
    label: 'Low Stock',
    icon: AlertTriangle,
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  },
  OUT_OF_STOCK: {
    label: 'Out of Stock',
    icon: Ban,
    className: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30',
  },
  IN_STOCK: {
    label: 'In Stock',
    icon: CheckCircle2,
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  },

  // Active / Inactive
  ACTIVE: {
    label: 'Active',
    icon: CheckCircle2,
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  },
  INACTIVE: {
    label: 'Inactive',
    icon: Ban,
    className: 'bg-muted text-muted-foreground border-border',
  },

  // Stock movements
  PURCHASE: {
    label: 'Purchase',
    icon: ArrowUpCircle,
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  },
  WASTAGE: {
    label: 'Wastage',
    icon: ArrowDownCircle,
    className: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30',
  },
  CORRECTION: {
    label: 'Correction',
    icon: SlidersHorizontal,
    className: 'bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30',
  },
  SALE: {
    label: 'Sale',
    icon: ArrowDownCircle,
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  },
  REVERSAL: {
    label: 'Reversal',
    icon: RotateCcw,
    className: 'bg-violet-500/15 text-violet-700 dark:text-violet-400 border-violet-500/30',
  },

  // Shift statuses
  OPEN: {
    label: 'Open',
    icon: CheckCircle2,
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  },
  CLOSED: {
    label: 'Closed',
    icon: Clock,
    className: 'bg-muted text-muted-foreground border-border',
  },
  CASH_IN: {
    label: 'Cash In',
    icon: ArrowUpCircle,
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  },
  CASH_OUT: {
    label: 'Cash Out',
    icon: ArrowDownCircle,
    className: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30',
  },

  // Purchase payment statuses
  PAID: {
    label: 'Paid',
    icon: CheckCircle2,
    className: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30',
  },
  PARTIAL: {
    label: 'Partial',
    icon: Clock,
    className: 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30',
  },
  UNPAID: {
    label: 'Unpaid',
    icon: AlertTriangle,
    className: 'bg-rose-500/15 text-rose-700 dark:text-rose-400 border-rose-500/30',
  },
}

export function StatusBadge({ status, label, className }) {
  const key = typeof status === 'boolean' ? (status ? 'ACTIVE' : 'INACTIVE') : status
  const entry = CONFIG[key] || {
    label: label || String(key || 'Unknown'),
    icon: null,
    className: 'bg-muted text-muted-foreground border-border',
  }
  const Icon = entry.icon

  return (
    <Badge
      variant="outline"
      className={cn('gap-1 font-medium whitespace-nowrap', entry.className, className)}
    >
      {Icon && <Icon className="size-3" aria-hidden="true" />}
      <span>{label || entry.label}</span>
    </Badge>
  )
}
