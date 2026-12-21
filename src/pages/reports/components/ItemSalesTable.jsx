import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DataTable } from '@/components/common/DataTable'
import { MoneyText } from '@/components/common/MoneyText'
import { formatPercent } from '@/lib/formatters'

export function ItemSalesTable({ items = [], isLoading, isError, error, onRetry }) {
  const columns = useMemo(
    () => [
      {
        accessorKey: 'itemName',
        header: 'Menu Item',
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.itemName}</p>
            <p className="text-xs text-muted-foreground">{row.original.categoryName}</p>
          </div>
        ),
      },
      {
        accessorKey: 'quantitySold',
        header: 'Qty Sold',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <span className="font-semibold tabular-nums">{row.original.quantitySold}</span>
        ),
      },
      {
        accessorKey: 'netSales',
        header: 'Net Sales',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => <MoneyText amount={row.original.netSales} className="font-medium" />,
      },
      {
        accessorKey: 'cogs',
        header: 'COGS',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <MoneyText amount={row.original.cogs} className="text-muted-foreground" />
        ),
      },
      {
        accessorKey: 'grossProfit',
        header: 'Profit',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <MoneyText
            amount={row.original.grossProfit}
            className="font-medium text-emerald-600 dark:text-emerald-400"
          />
        ),
      },
      {
        accessorKey: 'profitMarginPercent',
        header: 'Margin %',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <span className="tabular-nums font-medium">
            {formatPercent(row.original.profitMarginPercent)}
          </span>
        ),
      },
    ],
    []
  )

  return (
    <Card className="rounded-xl">
      <CardHeader>
        <CardTitle className="text-base">Item-Wise Sales &amp; Profit</CardTitle>
        <CardDescription>
          Bill discounts are allocated proportionally across items for accurate item-level profit
        </CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={items}
          isLoading={isLoading}
          isError={isError}
          error={error}
          onRetry={onRetry}
          pageSize={20}
          emptyTitle="No item sales recorded"
          emptyDescription="Completed order items for the selected period will appear here."
        />
      </CardContent>
    </Card>
  )
}
