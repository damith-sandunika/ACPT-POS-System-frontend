import { Award } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { MoneyText } from '@/components/common/MoneyText'

export function TopItemsCard({ items = [] }) {
  return (
    <Card className="rounded-xl">
      <CardHeader>
        <CardTitle className="text-base">Top Selling Items Today</CardTitle>
        <CardDescription>Most ordered menu items so far today</CardDescription>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <div className="flex h-52 flex-col items-center justify-center text-center text-muted-foreground">
            <Award className="mb-2 size-8 opacity-30" />
            <p className="text-sm">No completed sales today yet.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((item, idx) => (
              <div
                key={`${item.itemName}-${idx}`}
                className="flex items-center justify-between gap-3 rounded-lg border bg-muted/25 px-3 py-2.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.itemName}</p>
                    <p className="text-xs text-muted-foreground">
                      <Badge variant="secondary" className="h-4 px-1.5 text-[10px] tabular-nums">
                        {item.quantitySold} sold
                      </Badge>
                    </p>
                  </div>
                </div>
                <MoneyText amount={item.netSales} className="text-sm font-semibold shrink-0" />
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
