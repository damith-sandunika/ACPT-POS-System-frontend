import { useState } from 'react'
import { format } from 'date-fns'
import { Download, Printer } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/common/PageHeader'
import { ErrorState } from '@/components/common/ErrorState'
import { useItemSalesReport, useRevenueReport } from '@/hooks/queries/useReports'
import { formatDateOnly } from '@/lib/formatters'
import { exportToCsv } from '@/lib/csv'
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

  const periodSlug = report?.period
    ? `${(report.period.type || period).toLowerCase()}-${report.period.from}${
        report.period.to && report.period.to !== report.period.from
          ? `_to_${report.period.to}`
          : ''
      }`
    : period.toLowerCase()

  const handleExportBreakdownCsv = () => {
    const rows = (report?.breakdown ?? []).map((b) => [
      b.label,
      b.orders ?? 0,
      Number(b.netSales ?? 0).toFixed(2),
      Number(b.cogs ?? 0).toFixed(2),
      Number(b.grossProfit ?? 0).toFixed(2),
      Number(b.profitMarginPercent ?? 0).toFixed(2),
    ])
    if (rows.length === 0) {
      toast.info('No breakdown rows to export')
      return
    }
    exportToCsv(
      `revenue-breakdown-${periodSlug}.csv`,
      [
        period === 'DAILY' ? 'Hour' : 'Date',
        'Orders',
        'Net Sales (Rs.)',
        'COGS (Rs.)',
        'Gross Profit (Rs.)',
        'Profit Margin (%)',
      ],
      rows
    )
    toast.success('Revenue breakdown CSV exported')
  }

  const handleExportItemsCsv = () => {
    const rows = (itemSales ?? []).map((it) => [
      it.itemName,
      it.categoryName || '',
      it.quantitySold ?? 0,
      Number(it.netSales ?? 0).toFixed(2),
      Number(it.cogs ?? 0).toFixed(2),
      Number(it.grossProfit ?? 0).toFixed(2),
      Number(it.profitMarginPercent ?? 0).toFixed(2),
    ])
    if (rows.length === 0) {
      toast.info('No item-wise rows to export')
      return
    }
    exportToCsv(
      `item-sales-${periodSlug}.csv`,
      [
        'Menu Item',
        'Category',
        'Qty Sold',
        'Net Sales (Rs.)',
        'COGS (Rs.)',
        'Gross Profit (Rs.)',
        'Profit Margin (%)',
      ],
      rows
    )
    toast.success('Item-wise sales CSV exported')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Revenue & Profit Reports"
        description={periodSubtitle}
        actions={
          <div className="flex items-center gap-2 print:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="outline" disabled={isLoading || !report}>
                    <Download className="size-4" />
                    Export CSV
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExportBreakdownCsv}>
                  Revenue Breakdown CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportItemsCsv}>
                  Item-wise Sales CSV
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="size-4" />
              Print / Save PDF
            </Button>
          </div>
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
