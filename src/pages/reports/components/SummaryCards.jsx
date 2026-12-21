import { Banknote, Percent, ReceiptText, TrendingUp, Wallet } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { MoneyText } from '@/components/common/MoneyText'
import { StatCard } from '@/pages/dashboard/components/StatCard'
import { formatPercent } from '@/lib/formatters'

export function SummaryCards({ summary }) {
  if (!summary) return null

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Net Sales"
          value={<MoneyText amount={summary.netSales} />}
          subtitle={`Gross Sales: Rs. ${Number(summary.grossSales ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          icon={Wallet}
        />
        <StatCard
          title="Gross Profit"
          value={<MoneyText amount={summary.grossProfit} />}
          subtitle={`COGS: Rs. ${Number(summary.cogs ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          icon={TrendingUp}
          iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
        />
        <StatCard
          title="Profit Margin"
          value={
            <span className="tabular-nums">{formatPercent(summary.profitMarginPercent)}</span>
          }
          subtitle={`${summary.orders ?? 0} completed orders`}
          icon={Percent}
          iconClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400"
        />
        <StatCard
          title="Total Collected"
          value={<MoneyText amount={summary.totalCollected} />}
          subtitle={`Avg Order: Rs. ${Number(summary.averageOrderValue ?? 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}`}
          icon={Banknote}
          iconClassName="bg-violet-500/10 text-violet-600 dark:text-violet-400"
        />
      </div>

      <Card className="rounded-xl">
        <CardContent className="grid grid-cols-2 gap-4 pt-5 sm:grid-cols-3 lg:grid-cols-6 text-sm">
          <div>
            <p className="text-xs text-muted-foreground">Completed Orders</p>
            <p className="mt-0.5 font-semibold tabular-nums flex items-center gap-1">
              <ReceiptText className="size-3.5 text-muted-foreground" />
              {summary.orders ?? 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Gross Sales</p>
            <p className="mt-0.5 font-semibold">
              <MoneyText amount={summary.grossSales} />
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total Discounts</p>
            <p className="mt-0.5 font-semibold text-amber-600 dark:text-amber-400">
              -<MoneyText amount={summary.discounts} />
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Service Charge</p>
            <p className="mt-0.5 font-semibold">
              <MoneyText amount={summary.serviceCharge} />
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Refunds</p>
            <p className="mt-0.5 font-semibold text-rose-600 dark:text-rose-400">
              <MoneyText amount={summary.refunds} />
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">COGS</p>
            <p className="mt-0.5 font-semibold">
              <MoneyText amount={summary.cogs} />
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
