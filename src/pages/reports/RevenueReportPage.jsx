import { useState } from 'react'
import { format } from 'date-fns'
import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState } from '@/components/common/ErrorState'
import { useItemSalesReport, useRevenueReport } from '@/hooks/queries/useReports'
import { formatDateOnly } from '@/lib/formatters'
import { PeriodTabs } from './components/PeriodTabs'
import { SummaryCards } from './components/SummaryCards'
import { RevenueChart } from './components/RevenueChart'
import { BreakdownTable } from './components/BreakdownTable'
import { ItemSalesTable } from './components/ItemSalesTable'

export function RevenueReportPage() {
  const now = new Date()
  const [period, setPeriod] = useState('DAILY')
  const [date, setDate] = useState(() => format(now, 'yyyy-MM-dd'))
  const [year, setYear] = useState(() => now.getFullYear())
  const [month, setMonth] = useState(() => now.getMonth() + 1)

  const {
    data: report,
    isLoading,
    isError,
    error,
    refetch,
  } = useRevenueReport(period, { date, year, month })

  const {
    data: itemSales = [],
    isLoading: itemsLoading,
    isError: itemsError,
    error: itemsErr,
    refetch: refetchItems,
  } = useItemSalesReport(report?.period?.from, report?.period?.to)

  const periodSubtitle = report?.period
    ? report.period.from === report.period.to
      ? `Period: ${formatDateOnly(report.period.from)}`
      : `Period: ${formatDateOnly(report.period.from)} – ${formatDateOnly(report.period.to)}`
    : 'Daily, weekly, and monthly revenue, COGS, and profit margins.'

  return (
    <div className="space-y-6">
      <PageHeader
        title="Revenue & Profit Reports"
        description={periodSubtitle}
        actions={
          <Button variant="outline" onClick={() => window.print()} className="print:hidden">
            <Printer className="size-4" />
            Print Report
          </Button>
        }
      />

      <PeriodTabs
        period={period}
        onPeriodChange={setPeriod}
        date={date}
        onDateChange={setDate}
        year={year}
        month={month}
        onYearChange={setYear}
        onMonthChange={setMonth}
      />

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      ) : isError ? (
        <ErrorState
          message={error?.message || 'Failed to load revenue report'}
          onRetry={refetch}
        />
      ) : (
        <>
          <SummaryCards summary={report?.summary} />
          <RevenueChart
            breakdown={report?.breakdown}
            byPaymentMethod={report?.byPaymentMethod}
            byOrderType={report?.byOrderType}
          />
          <BreakdownTable
            breakdown={report?.breakdown}
            periodType={report?.period?.type || period}
          />
          <ItemSalesTable
            items={itemSales}
            isLoading={itemsLoading}
            isError={itemsError}
            error={itemsErr}
            onRetry={refetchItems}
          />
        </>
      )}
    </div>
  )
}
