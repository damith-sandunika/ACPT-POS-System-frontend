import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, MoreHorizontal, Pencil, Plus, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { SearchInput } from '@/components/common/SearchInput'
import { MoneyText } from '@/components/common/MoneyText'
import { useCustomers } from '@/hooks/queries/useCustomers'
import { formatDate } from '@/lib/formatters'
import { CustomerFormDialog } from './components/CustomerFormDialog'

export function CustomersPage() {
  const navigate = useNavigate()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)

  const { data, isLoading, isError, error, refetch } = useCustomers({
    search: search || undefined,
    page,
    size: 20,
  })

  const handleSearchChange = (val) => {
    setSearch(val)
    setPage(0)
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Customer',
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.name}</p>
            {row.original.email && (
              <p className="text-xs text-muted-foreground">{row.original.email}</p>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'phone',
        header: 'Phone',
        cell: ({ row }) => <span className="font-mono text-sm">{row.original.phone}</span>,
      },
      {
        accessorKey: 'address',
        header: 'Address',
        cell: ({ row }) => (
          <span className="line-clamp-1 max-w-xs text-sm text-muted-foreground">
            {row.original.address || '—'}
          </span>
        ),
      },
      {
        accessorKey: 'orderCount',
        header: 'Orders',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <Badge variant="secondary" className="tabular-nums">
            {row.original.orderCount ?? 0}
          </Badge>
        ),
      },
      {
        accessorKey: 'totalSpent',
        header: 'Total Spent',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <MoneyText amount={row.original.totalSpent} className="font-medium" />
        ),
      },
      {
        accessorKey: 'createdAt',
        header: 'Joined',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        meta: { cellClassName: 'text-right w-14' },
        cell: ({ row }) => {
          const customer = row.original
          return (
            <div onClick={(e) => e.stopPropagation()}>
              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Actions for ${customer.name}`}
                    >
                      <MoreHorizontal className="size-4" />
                    </Button>
                  }
                />
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => navigate(`/customers/${customer.id}`)}>
                    <Eye className="size-4" />
                    View Profile &amp; History
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => {
                      setEditing(customer)
                      setFormOpen(true)
                    }}
                  >
                    <Pencil className="size-4" />
                    Edit
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )
        },
      },
    ],
    [navigate]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Search customers, manage contact details, and view order history."
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus className="size-4" />
            Add Customer
          </Button>
        }
      />

      <Card className="rounded-xl">
        <CardContent className="space-y-4 pt-6">
          <SearchInput
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by name or phone (e.g. 077...)"
            className="sm:w-80"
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
            onRowClick={(c) => navigate(`/customers/${c.id}`)}
            emptyIcon={Users}
            emptyTitle="No customers found"
            emptyDescription="Add customers to attach them to orders and track their purchase history."
            emptyAction={
              <Button
                size="sm"
                onClick={() => {
                  setEditing(null)
                  setFormOpen(true)
                }}
              >
                <Plus className="size-4" />
                Add Customer
              </Button>
            }
          />
        </CardContent>
      </Card>

      <CustomerFormDialog open={formOpen} onOpenChange={setFormOpen} customer={editing} />
    </div>
  )
}
