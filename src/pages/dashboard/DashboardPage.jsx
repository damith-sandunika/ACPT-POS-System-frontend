import { useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  BarChart3,
  ReceiptText,
  ShoppingCart,
  TrendingUp,
  Wallet,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/common/PageHeader'
import { MoneyText } from '@/components/common/MoneyText'
import { ErrorState } from '@/components/common/ErrorState'
import { useDashboard } from '@/hooks/queries/useReports'
import { formatPercent } from '@/lib/formatters'
import { StatCard } from './components/StatCard'
import { SalesChart } from './components/SalesChart'
import { TopItemsCard } from './components/TopItemsCard'

export function DashboardPage() {
  const navigate = useNavigate()
  const { data, isLoading, isError, error, refetch } = useDashboard()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Today's sales, profit margin, and inventory alerts at a glance."
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/reports/revenue')}>
              <BarChart3 className="size-4" />
              Revenue Reports
            </Button>
            <Button onClick={() => navigate('/pos')}>
              <ShoppingCart className="size-4" />
              Open POS
            </Button>
          </>
        }
      />

      {isLoading ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 rounded-xl" />
            ))}
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <Skeleton className="h-80 rounded-xl lg:col-span-2" />
            <Skeleton className="h-80 rounded-xl" />
          </div>
        </div>
      ) : isError ? (
        <ErrorState message={error?.message || 'Failed to load dashboard'} onRetry={refetch} />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Today's Net Sales"
              value={<MoneyText amount={data?.todayNetSales} />}
              trendPercent={data?.netSalesChangePercent}
              subtitle={`${data?.todayOrders ?? 0} completed orders`}
              icon={Wallet}
            />
            <StatCard
              title="Today's Orders"
              value={<span className="tabular-nums">{data?.todayOrders ?? 0}</span>}
              trendPercent={data?.ordersChangePercent}
              subtitle="Completed orders today"
              icon={ReceiptText}
              iconClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400"
              onClick={() => navigate('/orders')}
            />
            <StatCard
              title="Today's Gross Profit"
              value={<MoneyText amount={data?.todayGrossProfit} />}
              trendPercent={data?.grossProfitChangePercent}
              subtitle={`Profit Margin: ${formatPercent(data?.todayProfitMarginPercent)}`}
              icon={TrendingUp}
              iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            />
            <StatCard
              title="Low Stock Alerts"
              value={
                <div className="flex items-center gap-2">
                  <span className="tabular-nums">{data?.lowStockCount ?? 0}</span>
                  {(data?.lowStockCount ?? 0) > 0 && (
                    <Badge variant="destructive" className="text-[11px]">
                      Action needed
                    </Badge>
                  )}
                </div>
              }
              subtitle="Click to view low-stock report"
              icon={AlertTriangle}
              iconClassName={
                (data?.lowStockCount ?? 0) > 0
                  ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              }
              onClick={() => navigate('/reports/low-stock')}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <SalesChart data={data?.last7Days ?? []} />
            </div>
            <TopItemsCard items={data?.topItemsToday ?? []} />
          </div>
        </>
      )}
    </div>
  )
}
