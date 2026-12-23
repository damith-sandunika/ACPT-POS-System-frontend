import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, Plus, ReceiptText } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { MoneyText } from '@/components/common/MoneyText'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useOrders } from '@/hooks/queries/useOrders'
import { formatDate } from '@/lib/formatters'
import { ORDER_TYPE_LABELS, PAYMENT_METHOD_LABELS } from '@/lib/constants'
import { OrderFilters } from './components/OrderFilters'

const INITIAL_FILTERS = {
  search: '',
  from: '',
  to: '',
  status: 'ALL',
  type: 'ALL',
  paymentMethod: 'ALL',
}

export function OrdersPage() {
  const navigate = useNavigate()
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [page, setPage] = useState(0)

  const { data, isLoading, isError, error, refetch } = useOrders({
    ...filters,
    page,
    size: 20,
  })

  const updateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }))
    setPage(0)
  }

  const resetFilters = () => {
    setFilters(INITIAL_FILTERS)
    setPage(0)
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'orderNo',
        header: 'Order No',
        cell: ({ row }) => (
          <div>
            <p className="font-mono text-sm font-semibold text-primary">
              {row.original.orderNo}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDate(row.original.createdAt)}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'orderType',
        header: 'Type',
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            <Badge variant="outline">
              {ORDER_TYPE_LABELS[row.original.orderType] || row.original.orderType}
            </Badge>
            {row.original.tableNo && (
              <span className="text-xs text-muted-foreground">T-{row.original.tableNo}</span>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'customerName',
        header: 'Customer',
        cell: ({ row }) => (
          <span className="text-sm">{row.original.customerName || 'Walk-in'}</span>
        ),
      },
      {
        accessorKey: 'cashierName',
        header: 'Cashier',
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">{row.original.cashierName}</span>
        ),
      },
      {
        accessorKey: 'itemCount',
        header: 'Items',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <span className="tabular-nums text-sm">{row.original.itemCount}</span>
        ),
      },
      {
        accessorKey: 'paymentMethod',
        header: 'Payment',
        cell: ({ row }) => {
          const pm = row.original.paymentMethod
          if (!pm) return '—'
          if (pm === 'SPLIT') return <Badge variant="secondary">Split</Badge>
          return PAYMENT_METHOD_LABELS[pm] || pm
        },
      },
      {
        accessorKey: 'grandTotal',
        header: 'Total',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <MoneyText amount={row.original.grandTotal} className="font-semibold" />
        ),
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        meta: { cellClassName: 'text-right w-12' },
        cell: ({ row }) => (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={`View order ${row.original.orderNo}`}
            onClick={(e) => {
              e.stopPropagation()
              navigate(`/orders/${row.original.id}`)
            }}
          >
            <Eye className="size-4" />
          </Button>
        ),
      },
    ],
    [navigate]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Orders"
        description="Browse orders, inspect line items, collect pending payments, or reprint receipts."
        actions={
          <Button onClick={() => navigate('/pos')}>
            <Plus className="size-4" />
            New Order (POS)
          </Button>
        }
      />

      <Card className="rounded-xl">
        <CardContent className="space-y-4 pt-6">
          <OrderFilters
            filters={filters}
            onChange={updateFilters}
            onReset={resetFilters}
          />

          <DataTable
            columns={columns}
            data={data?.content ?? []}
            isLoading={isLoading}
            isError={isError}
            error={error}
            onRetry={refetch}
            manualPagination
            page={data?.page ?? page}
            totalPages={data?.totalPages ?? 1}
            totalElements={data?.totalElements ?? 0}
            onPageChange={setPage}
            onRowClick={(ord) => navigate(`/orders/${ord.id}`)}
            emptyIcon={ReceiptText}
            emptyTitle="No orders found"
            emptyDescription="No orders match the current filters."
            emptyAction={
              <Button size="sm" onClick={() => navigate('/pos')}>
                <Plus className="size-4" />
                Open POS Terminal
              </Button>
            }
          />
        </CardContent>
      </Card>
    </div>
  )
}
