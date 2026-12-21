import { RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { SearchInput } from '@/components/common/SearchInput'
import { DateRangePicker } from '@/components/common/DateRangePicker'
import {
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
} from '@/lib/constants'

export function OrderFilters({ filters, onChange, onReset }) {
  const hasFilters = Boolean(
    filters.search ||
      filters.from ||
      filters.to ||
      filters.status !== 'ALL' ||
      filters.type !== 'ALL' ||
      filters.paymentMethod !== 'ALL'
  )

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchInput
          value={filters.search}
          onChange={(val) => onChange({ search: val })}
          placeholder="Search order no or customer phone..."
          className="lg:w-72"
        />

        <DateRangePicker
          from={filters.from}
          to={filters.to}
          onChange={({ from, to }) => onChange({ from, to })}
          showPresets
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Select value={filters.status} onValueChange={(val) => onChange({ status: val })}>
          <SelectTrigger className="w-36">
            <SelectValue>
              {filters.status === 'ALL'
                ? 'All Statuses'
                : ORDER_STATUS_LABELS[filters.status] || filters.status}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Statuses</SelectItem>
            {Object.entries(ORDER_STATUS_LABELS).map(([k, label]) => (
              <SelectItem key={k} value={k}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={filters.type} onValueChange={(val) => onChange({ type: val })}>
          <SelectTrigger className="w-36">
            <SelectValue>
              {filters.type === 'ALL'
                ? 'All Types'
                : ORDER_TYPE_LABELS[filters.type] || filters.type}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Types</SelectItem>
            {Object.entries(ORDER_TYPE_LABELS).map(([k, label]) => (
              <SelectItem key={k} value={k}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.paymentMethod}
          onValueChange={(val) => onChange({ paymentMethod: val })}
        >
          <SelectTrigger className="w-40">
            <SelectValue>
              {filters.paymentMethod === 'ALL'
                ? 'All Payments'
                : PAYMENT_METHOD_LABELS[filters.paymentMethod] || filters.paymentMethod}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Payments</SelectItem>
            {Object.entries(PAYMENT_METHOD_LABELS).map(([k, label]) => (
              <SelectItem key={k} value={k}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            <RotateCcw className="size-3.5" />
            Reset Filters
          </Button>
        )}
      </div>
    </div>
  )
}
