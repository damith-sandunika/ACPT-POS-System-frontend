import { Calendar, X } from 'lucide-react'
import { format, subDays, startOfMonth } from 'date-fns'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function DateRangePicker({
  from = '',
  to = '',
  onChange,
  showPresets = false,
  className,
}) {
  const today = format(new Date(), 'yyyy-MM-dd')

  const applyPreset = (f, t) => {
    onChange?.({ from: f, to: t })
  }

  return (
    <div className={cn('flex flex-wrap items-center gap-2', className)}>
      <div className="flex items-center gap-1.5">
        <Calendar className="size-4 text-muted-foreground shrink-0" aria-hidden="true" />
        <Input
          type="date"
          aria-label="From date"
          value={from}
          max={to || undefined}
          onChange={(e) => onChange?.({ from: e.target.value, to })}
          className="w-36"
        />
        <span className="text-xs text-muted-foreground">to</span>
        <Input
          type="date"
          aria-label="To date"
          value={to}
          min={from || undefined}
          onChange={(e) => onChange?.({ from, to: e.target.value })}
          className="w-36"
        />
        {(from || to) && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Clear date range"
            onClick={() => applyPreset('', '')}
          >
            <X className="size-3.5" />
          </Button>
        )}
      </div>

      {showPresets && (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => applyPreset(today, today)}
          >
            Today
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => applyPreset(format(subDays(new Date(), 6), 'yyyy-MM-dd'), today)}
          >
            Last 7d
          </Button>
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={() => applyPreset(format(startOfMonth(new Date()), 'yyyy-MM-dd'), today)}
          >
            This Month
          </Button>
        </div>
      )}
    </div>
  )
}
