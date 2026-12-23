import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { AlertTriangle, CheckCircle2, Download, Package, Printer, Utensils } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { StatusBadge } from '@/components/common/StatusBadge'
import { EmptyState } from '@/components/common/EmptyState'
import { useLowStockReport } from '@/hooks/queries/useReports'
import { formatQty } from '@/lib/formatters'
import { exportToCsv } from '@/lib/csv'

export function LowStockReportPage() {
  const navigate = useNavigate()
  const { data, isLoading, isError, error, refetch } = useLowStockReport()

  const ingredients = data?.ingredients ?? []
  const affectedItems = data?.affectedItems ?? []

  const ingredientColumns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Ingredient',
        cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
      },
      {
        accessorKey: 'unit',
        header: 'Unit',
        cell: ({ row }) => (
          <Badge variant="outline" className="font-mono text-xs">
            {row.original.unit}
          </Badge>
        ),
      },
      {
        accessorKey: 'currentStock',
        header: 'Current Stock',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <span className="font-mono font-semibold tabular-nums">
            {formatQty(row.original.currentStock, row.original.unit)}
          </span>
        ),
      },
      {
        accessorKey: 'reorderLevel',
        header: 'Reorder Level',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <span className="font-mono text-muted-foreground tabular-nums">
            {formatQty(row.original.reorderLevel, row.original.unit)}
          </span>
        ),
      },
      {
        accessorKey: 'shortage',
        header: 'Shortage',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <span className="font-mono font-semibold text-rose-600 dark:text-rose-400 tabular-nums">
            {formatQty(row.original.shortage, row.original.unit)}
          </span>
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
    ],
    []
  )

  const handleExportCsv = () => {
    if (ingredients.length === 0) {
      toast.info('No low-stock ingredients to export')
      return
    }
    const rows = ingredients.map((ing) => [
      ing.name,
      ing.unit,
      Number(ing.currentStock ?? 0).toFixed(3),
      Number(ing.reorderLevel ?? 0).toFixed(3),
      Number(ing.shortage ?? 0).toFixed(3),
      ing.status,
    ])
    exportToCsv(
      `low-stock-report-${format(new Date(), 'yyyy-MM-dd')}.csv`,
      ['Ingredient', 'Unit', 'Current Stock', 'Reorder Level', 'Shortage', 'Status'],
      rows
    )
    toast.success('Low stock report CSV exported')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Low Stock Report"
        description="Active ingredients at or below their reorder level and affected menu items."
        actions={
          <div className="flex items-center gap-2 print:hidden">
            <Button variant="outline" onClick={() => navigate('/ingredients')}>
              <Package className="size-4" />
              Manage Stock
            </Button>
            <Button
              variant="outline"
              onClick={handleExportCsv}
              disabled={isLoading || ingredients.length === 0}
            >
              <Download className="size-4" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={() => window.print()}>
              <Printer className="size-4" />
              Print / Save PDF
            </Button>
          </div>
        }
      />

      <Card className="rounded-xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Low &amp; Out-of-Stock Ingredients</CardTitle>
            <CardDescription>
              Sorted by severity relative to reorder level
            </CardDescription>
          </div>
          {!isLoading && (
            <Badge
              variant={ingredients.length > 0 ? 'destructive' : 'secondary'}
              className="tabular-nums"
            >
              {ingredients.length} ingredients
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          <DataTable
            columns={ingredientColumns}
            data={ingredients}
            isLoading={isLoading}
            isError={isError}
            error={error}
            onRetry={refetch}
            emptyIcon={CheckCircle2}
            emptyTitle="All stock levels are healthy"
            emptyDescription="No active ingredients are currently at or below their reorder level."
          />
        </CardContent>
      </Card>

      <Card className="rounded-xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Affected Menu Items</CardTitle>
            <CardDescription>
              Menu items using low-stock ingredients or currently unavailable on the POS screen
            </CardDescription>
          </div>
          {!isLoading && (
            <Badge variant="outline" className="gap-1 tabular-nums">
              <AlertTriangle className="size-3 text-amber-500" />
              {affectedItems.length} items
            </Badge>
          )}
        </CardHeader>
        <CardContent>
          {affectedItems.length === 0 ? (
            <EmptyState
              icon={Utensils}
              title="No menu items affected"
              description="All active menu items have sufficient stock."
              className="py-8"
            />
          ) : (
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {affectedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border bg-muted/30 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.name}</p>
                    <p className="text-xs text-muted-foreground">
                      <span className="font-mono">{item.code}</span> · {item.categoryName}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0 text-[11px]">
                    Affected
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
