import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const MONTHS = [
  { value: 1, label: 'January' },
  { value: 2, label: 'February' },
  { value: 3, label: 'March' },
  { value: 4, label: 'April' },
  { value: 5, label: 'May' },
  { value: 6, label: 'June' },
  { value: 7, label: 'July' },
  { value: 8, label: 'August' },
  { value: 9, label: 'September' },
  { value: 10, label: 'October' },
  { value: 11, label: 'November' },
  { value: 12, label: 'December' },
]

export function PeriodTabs({
  period,
  onPeriodChange,
  date,
  onDateChange,
  year,
  month,
  onYearChange,
  onMonthChange,
}) {
  const currentYear = new Date().getFullYear()
  const years = Array.from({ length: 6 }, (_, i) => currentYear - 3 + i)
  const selectedMonthLabel = MONTHS.find((m) => m.value === Number(month))?.label || 'Month'

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between print:hidden">
      <Tabs value={period} onValueChange={onPeriodChange}>
        <TabsList>
          <TabsTrigger value="DAILY">Daily</TabsTrigger>
          <TabsTrigger value="WEEKLY">Weekly (Mon–Sun)</TabsTrigger>
          <TabsTrigger value="MONTHLY">Monthly</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="flex flex-wrap items-center gap-2">
        {(period === 'DAILY' || period === 'WEEKLY') && (
          <div className="flex items-center gap-2">
            <label htmlFor="report-date" className="text-xs font-medium text-muted-foreground">
              {period === 'WEEKLY' ? 'Week containing:' : 'Date:'}
            </label>
            <Input
              id="report-date"
              type="date"
              value={date}
              onChange={(e) => onDateChange(e.target.value)}
              className="w-40"
            />
          </div>
        )}

        {period === 'MONTHLY' && (
          <div className="flex items-center gap-2">
            <Select value={String(month)} onValueChange={(v) => onMonthChange(Number(v))}>
              <SelectTrigger className="w-36">
                <SelectValue>{selectedMonthLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m) => (
                  <SelectItem key={m.value} value={String(m.value)}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={String(year)} onValueChange={(v) => onYearChange(Number(v))}>
              <SelectTrigger className="w-28">
                <SelectValue>{year}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={String(y)}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>
    </div>
  )
}
