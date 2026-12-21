import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { MoneyText } from '@/components/common/MoneyText'
import { formatCurrency } from '@/lib/formatters'
import { ORDER_TYPE_LABELS, PAYMENT_METHODS, PAYMENT_METHOD_LABELS } from '@/lib/constants'

const PAYMENT_METHOD_ORDER = [
  PAYMENT_METHODS.CASH,
  PAYMENT_METHODS.CARD,
  PAYMENT_METHODS.LANKA_QR,
  PAYMENT_METHODS.BANK_TRANSFER,
]

const CHART_CONFIG = {
  netSales: {
    label: 'Net Sales',
    color: 'var(--chart-1)',
  },
  grossProfit: {
    label: 'Gross Profit',
    color: 'var(--chart-2)',
  },
}

export function RevenueChart({ breakdown = [], byPaymentMethod = {}, byOrderType = {} }) {
  const paymentEntries = PAYMENT_METHOD_ORDER.map((method) => [
    method,
    Number(byPaymentMethod?.[method] ?? 0),
  ])
  const totalPayment = paymentEntries.reduce((sum, [, val]) => sum + val, 0)

  const orderTypeEntries = Object.entries(byOrderType || {})
  const totalOrderType = orderTypeEntries.reduce((sum, [, val]) => sum + Number(val ?? 0), 0)

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="rounded-xl lg:col-span-2">
        <CardHeader>
          <CardTitle className="text-base">Sales &amp; Profit Trend</CardTitle>
          <CardDescription>Net sales vs gross profit across the selected period (Rs.)</CardDescription>
        </CardHeader>
        <CardContent>
          {breakdown.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
              No sales data for this period.
            </div>
          ) : (
            <ChartContainer config={CHART_CONFIG} className="h-72 w-full">
              <BarChart data={breakdown} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
                <CartesianGrid vertical={false} strokeDasharray="3 3" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={80}
                  tickFormatter={(v) => `Rs. ${Number(v).toLocaleString()}`}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => (
                        <div className="flex flex-1 items-center justify-between gap-4">
                          <span className="text-muted-foreground">
                            {CHART_CONFIG[name]?.label || name}
                          </span>
                          <span className="font-mono font-medium tabular-nums">
                            {formatCurrency(value)}
                          </span>
                        </div>
                      )}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Bar dataKey="netSales" fill="var(--color-netSales)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="grossProfit" fill="var(--color-grossProfit)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Card className="rounded-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">By Payment Method</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {paymentEntries.length === 0 ? (
              <p className="text-xs text-muted-foreground">No payments recorded.</p>
            ) : (
              paymentEntries.map(([method, amount]) => {
                const pct = totalPayment > 0 ? (Number(amount ?? 0) / totalPayment) * 100 : 0
                return (
                  <div key={method} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">
                        {PAYMENT_METHOD_LABELS[method] || method}
                      </span>
                      <MoneyText amount={amount} className="font-semibold" />
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>

        <Card className="rounded-xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">By Order Type</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {orderTypeEntries.length === 0 ? (
              <p className="text-xs text-muted-foreground">No orders recorded.</p>
            ) : (
              orderTypeEntries.map(([type, amount]) => {
                const pct = totalOrderType > 0 ? (Number(amount ?? 0) / totalOrderType) * 100 : 0
                return (
                  <div key={type} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{ORDER_TYPE_LABELS[type] || type}</span>
                      <MoneyText amount={amount} className="font-semibold" />
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-emerald-500 transition-all"
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
