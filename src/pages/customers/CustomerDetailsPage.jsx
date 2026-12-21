import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Mail,
  MapPin,
  Pencil,
  Phone,
  ReceiptText,
  ShoppingBag,
  StickyNote,
  Wallet,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { MoneyText } from '@/components/common/MoneyText'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ErrorState } from '@/components/common/ErrorState'
import { useCustomer, useCustomerOrders } from '@/hooks/queries/useCustomers'
import { formatDate } from '@/lib/formatters'
import { ORDER_TYPE_LABELS, PAYMENT_METHOD_LABELS } from '@/lib/constants'
import { CustomerFormDialog } from './components/CustomerFormDialog'

export function CustomerDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [page, setPage] = useState(0)
  const [editOpen, setEditOpen] = useState(false)

  const {
    data: customer,
    isLoading: customerLoading,
    isError: customerError,
    error: cErr,
    refetch: refetchCustomer,
  } = useCustomer(id)

  const {
    data: ordersPage,
    isLoading: ordersLoading,
    isError: ordersError,
    error: oErr,
    refetch: refetchOrders,
  } = useCustomerOrders(id, { page, size: 20 })

  const columns = useMemo(
    () => [
      {
        accessorKey: 'orderNo',
        header: 'Order No',
        cell: ({ row }) => (
          <span className="font-mono text-sm font-medium text-primary">
            {row.original.orderNo}
          </span>
        ),
      },
      {
        accessorKey: 'createdAt',
        header: 'Date',
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        accessorKey: 'orderType',
        header: 'Type',
        cell: ({ row }) => (
          <Badge variant="outline">
            {ORDER_TYPE_LABELS[row.original.orderType] || row.original.orderType}
          </Badge>
        ),
      },
      {
        accessorKey: 'paymentMethod',
        header: 'Payment',
        cell: ({ row }) =>
          row.original.paymentMethod
            ? PAYMENT_METHOD_LABELS[row.original.paymentMethod] || row.original.paymentMethod
            : '—',
      },
      {
        accessorKey: 'grandTotal',
        header: 'Total',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <MoneyText amount={row.original.grandTotal} className="font-medium" />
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

  if (customerLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
          <Skeleton className="h-32 rounded-xl" />
        </div>
        <Skeleton className="h-72 rounded-xl" />
      </div>
    )
  }

  if (customerError) {
    return <ErrorState message={cErr?.message || 'Failed to load customer'} onRetry={refetchCustomer} />
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={customer?.name || 'Customer Profile'}
        description={`Member since ${formatDate(customer?.createdAt)}`}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/customers')}>
              <ArrowLeft className="size-4" />
              Back to Customers
            </Button>
            <Button onClick={() => setEditOpen(true)}>
              <Pencil className="size-4" />
              Edit Customer
            </Button>
          </>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-xl md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
            <div className="flex items-start gap-2.5">
              <Phone className="mt-0.5 size-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="font-mono font-medium">{customer?.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 size-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Email</p>
                <p>{customer?.email || '—'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:col-span-2">
              <MapPin className="mt-0.5 size-4 text-muted-foreground shrink-0" />
              <div>
                <p className="text-xs text-muted-foreground">Address</p>
                <p>{customer?.address || '—'}</p>
              </div>
            </div>
            {customer?.notes && (
              <div className="flex items-start gap-2.5 sm:col-span-2">
                <StickyNote className="mt-0.5 size-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Notes</p>
                  <p className="text-muted-foreground">{customer.notes}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card className="rounded-xl">
            <CardContent className="flex items-center justify-between pt-6">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Completed Orders</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">
                  {customer?.orderCount ?? 0}
                </p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <ShoppingBag className="size-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl">
            <CardContent className="flex items-center justify-between pt-6">
              <div>
                <p className="text-xs font-medium text-muted-foreground">Total Spent</p>
                <p className="mt-1 text-2xl font-bold">
                  <MoneyText amount={customer?.totalSpent} />
                </p>
              </div>
              <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Wallet className="size-5" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card className="rounded-xl">
        <CardHeader>
          <CardTitle className="text-base">Order History</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={ordersPage?.content ?? []}
            isLoading={ordersLoading}
            isError={ordersError}
            error={oErr}
            onRetry={refetchOrders}
            manualPagination
            page={ordersPage?.page ?? page}
            totalPages={ordersPage?.totalPages ?? 1}
            totalElements={ordersPage?.totalElements ?? 0}
            onPageChange={setPage}
            onRowClick={(ord) => navigate(`/orders/${ord.id}`)}
            emptyIcon={ReceiptText}
            emptyTitle="No orders yet"
            emptyDescription="Orders placed for this customer will appear here."
          />
        </CardContent>
      </Card>

      <CustomerFormDialog open={editOpen} onOpenChange={setEditOpen} customer={customer} />
    </div>
  )
}
