import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { DataTable } from '@/components/common/DataTable'
import { MoneyText } from '@/components/common/MoneyText'
import { formatPercent } from '@/lib/formatters'

export function BreakdownTable({ breakdown = [], periodType }) {
  const columns = useMemo(
    () => [
      {
        accessorKey: 'label',
        header: periodType === 'DAILY' ? 'Hour' : 'Date',
        cell: ({ row }) => <span className="font-mono font-medium">{row.original.label}</span>,
      },
      {
        accessorKey: 'orders',
        header: 'Orders',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => <span className="tabular-nums">{row.original.orders}</span>,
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
        header: 'Gross Profit',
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
    [periodType]
  )

  return (
    <Card className="rounded-xl">
      <CardHeader>
        <CardTitle className="text-base">
          {periodType === 'DAILY' ? 'Hourly Breakdown' : 'Daily Breakdown'}
        </CardTitle>
        <CardDescription>Click any column header to sort</CardDescription>
      </CardHeader>
      <CardContent>
        <DataTable
          columns={columns}
          data={breakdown}
          pageSize={31}
          emptyTitle="No breakdown rows"
          emptyDescription="No completed orders in this period."
        />
      </CardContent>
    </Card>
  )
}
