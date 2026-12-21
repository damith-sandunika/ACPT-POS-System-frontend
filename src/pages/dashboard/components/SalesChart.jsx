import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { formatCurrency, formatDateOnly } from '@/lib/formatters'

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

export function SalesChart({ data = [] }) {
  const chartData = data.map((d) => ({
    ...d,
    shortDate: formatDateOnly(d.date).slice(0, 5),
  }))

  return (
    <Card className="rounded-xl">
      <CardHeader>
        <CardTitle className="text-base">Last 7 Days Sales &amp; Profit</CardTitle>
        <CardDescription>Daily net sales compared with gross profit (Rs.)</CardDescription>
      </CardHeader>
      <CardContent>
        {chartData.length === 0 ? (
          <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
            No sales recorded in the last 7 days.
          </div>
        ) : (
          <ChartContainer config={CHART_CONFIG} className="h-64 w-full">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 4, bottom: 0 }}>
              <CartesianGrid vertical={false} strokeDasharray="3 3" />
              <XAxis dataKey="shortDate" tickLine={false} axisLine={false} tickMargin={8} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={76}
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
  )
}
