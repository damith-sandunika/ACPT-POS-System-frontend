import { useMemo, useState } from 'react'
import {
  Building2,
  CreditCard,
  Eye,
  Pencil,
  Plus,
  Power,
  Receipt,
  RotateCcw,
} from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { SearchInput } from '@/components/common/SearchInput'
import { DateRangePicker } from '@/components/common/DateRangePicker'
import { MoneyText } from '@/components/common/MoneyText'
import { StatusBadge } from '@/components/common/StatusBadge'
import { useSuppliers, useToggleSupplierStatus } from '@/hooks/queries/useSuppliers'
import { usePurchases } from '@/hooks/queries/usePurchases'
import { useDebounce } from '@/hooks/useDebounce'
import { formatDateOnly } from '@/lib/formatters'
import {
  PURCHASE_PAYMENT_STATUSES,
  PURCHASE_PAYMENT_STATUS_LABELS,
} from '@/lib/constants'
import { SupplierFormDialog } from './components/SupplierFormDialog'
import { PurchaseFormDialog } from './components/PurchaseFormDialog'
import { PurchaseDetailsDialog } from './components/PurchaseDetailsDialog'
import { RecordPaymentDialog } from './components/RecordPaymentDialog'

const INITIAL_PURCHASE_FILTERS = {
  supplierId: 'ALL',
  paymentStatus: 'ALL',
  from: '',
  to: '',
}

export function SuppliersPage() {
  const [activeTab, setActiveTab] = useState('suppliers')

  // Suppliers state
  const [supplierSearch, setSupplierSearch] = useState('')
  const debouncedSearch = useDebounce(supplierSearch, 250)
  const [supplierDialogOpen, setSupplierDialogOpen] = useState(false)
  const [editingSupplier, setEditingSupplier] = useState(null)

  // Purchases state
  const [purchaseFilters, setPurchaseFilters] = useState(INITIAL_PURCHASE_FILTERS)
  const [purchasePage, setPurchasePage] = useState(0)
  const [purchaseFormOpen, setPurchaseFormOpen] = useState(false)
  const [viewingPurchaseId, setViewingPurchaseId] = useState(null)
  const [payingPurchase, setPayingPurchase] = useState(null)

  const {
    data: suppliers = [],
    isLoading: suppliersLoading,
    isError: suppliersError,
    error: suppliersErr,
    refetch: refetchSuppliers,
  } = useSuppliers({ search: debouncedSearch || undefined })

  const { data: allSuppliers = [] } = useSuppliers()

  const toggleStatusMutation = useToggleSupplierStatus()

  const {
    data: purchasesPageData,
    isLoading: purchasesLoading,
    isError: purchasesError,
    error: purchasesErr,
    refetch: refetchPurchases,
  } = usePurchases({
    ...purchaseFilters,
    page: purchasePage,
    size: 20,
  })

  const updatePurchaseFilters = (patch) => {
    setPurchaseFilters((prev) => ({ ...prev, ...patch }))
    setPurchasePage(0)
  }

  const handleToggleSupplier = async (supplier) => {
    try {
      await toggleStatusMutation.mutateAsync({
        id: supplier.id,
        active: !supplier.active,
      })
      toast.success(
        `Supplier "${supplier.name}" ${!supplier.active ? 'activated' : 'deactivated'}`
      )
    } catch (err) {
      toast.error(err?.message || 'Failed to update supplier status')
    }
  }

  const supplierColumns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Supplier',
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.name}</p>
            {row.original.address && (
              <p className="text-xs text-muted-foreground truncate max-w-[240px]">
                {row.original.address}
              </p>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'phone',
        header: 'Contact',
        cell: ({ row }) => (
          <div className="text-sm">
            <p className="font-mono text-xs">{row.original.phone}</p>
            {row.original.email && (
              <p className="text-xs text-muted-foreground">{row.original.email}</p>
            )}
          </div>
        ),
      },
      {
        accessorKey: 'purchaseCount',
        header: 'Purchases',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <span className="tabular-nums text-sm">{row.original.purchaseCount ?? 0}</span>
        ),
      },
      {
        accessorKey: 'totalPurchased',
        header: 'Total Purchased',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <MoneyText amount={row.original.totalPurchased} className="font-medium" />
        ),
      },
      {
        accessorKey: 'balanceDue',
        header: 'Balance Due',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => {
          const due = Number(row.original.balanceDue ?? 0)
          return (
            <MoneyText
              amount={due}
              className={
                due > 0
                  ? 'font-semibold text-rose-600 dark:text-rose-400'
                  : 'text-muted-foreground'
              }
            />
          )
        },
      },
      {
        accessorKey: 'active',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.active} />,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        meta: { cellClassName: 'text-right w-24' },
        cell: ({ row }) => (
          <div className="flex items-center justify-end gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Edit ${row.original.name}`}
              onClick={(e) => {
                e.stopPropagation()
                setEditingSupplier(row.original)
                setSupplierDialogOpen(true)
              }}
            >
              <Pencil className="size-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`${row.original.active ? 'Deactivate' : 'Activate'} ${row.original.name}`}
              onClick={(e) => {
                e.stopPropagation()
                handleToggleSupplier(row.original)
              }}
            >
              <Power className="size-3.5" />
            </Button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  const purchaseColumns = useMemo(
    () => [
      {
        accessorKey: 'purchaseNo',
        header: 'Purchase No',
        cell: ({ row }) => (
          <div>
            <p className="font-mono text-sm font-semibold text-primary">
              {row.original.purchaseNo}
            </p>
            <p className="text-xs text-muted-foreground">
              {formatDateOnly(row.original.purchaseDate)}
              {row.original.invoiceNo ? ` · Inv: ${row.original.invoiceNo}` : ''}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'supplierName',
        header: 'Supplier',
        cell: ({ row }) => <span className="font-medium">{row.original.supplierName}</span>,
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
        accessorKey: 'totalAmount',
        header: 'Total',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <MoneyText amount={row.original.totalAmount} className="font-semibold" />
        ),
      },
      {
        accessorKey: 'paidAmount',
        header: 'Paid',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => <MoneyText amount={row.original.paidAmount} />,
      },
      {
        accessorKey: 'balanceDue',
        header: 'Balance Due',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => {
          const due = Number(row.original.balanceDue ?? 0)
          return (
            <MoneyText
              amount={due}
              className={
                due > 0
                  ? 'font-semibold text-rose-600 dark:text-rose-400'
                  : 'text-muted-foreground'
              }
            />
          )
        },
      },
      {
        accessorKey: 'paymentStatus',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.paymentStatus} />,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        meta: { cellClassName: 'text-right w-36' },
        cell: ({ row }) => {
          const canPay =
            row.original.paymentStatus !== PURCHASE_PAYMENT_STATUSES.PAID &&
            Number(row.original.balanceDue ?? 0) > 0
          return (
            <div className="flex items-center justify-end gap-1">
              {canPay && (
                <Button
                  type="button"
                  variant="secondary"
                  size="xs"
                  onClick={(e) => {
                    e.stopPropagation()
                    setPayingPurchase(row.original)
                  }}
                >
                  <CreditCard className="size-3" />
                  Pay
                </Button>
              )}
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={`View purchase ${row.original.purchaseNo}`}
                onClick={(e) => {
                  e.stopPropagation()
                  setViewingPurchaseId(row.original.id)
                }}
              >
                <Eye className="size-4" />
              </Button>
            </div>
          )
        },
      },
    ],
    []
  )

  const hasPurchaseFilters = Boolean(
    purchaseFilters.supplierId !== 'ALL' ||
      purchaseFilters.paymentStatus !== 'ALL' ||
      purchaseFilters.from ||
      purchaseFilters.to
  )

  const selectedSupplierFilter = allSuppliers.find(
    (s) => String(s.id) === String(purchaseFilters.supplierId)
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Suppliers & Purchases"
        description="Manage ingredient suppliers, record purchase bills, and settle supplier balances."
        actions={
          activeTab === 'suppliers' ? (
            <Button
              onClick={() => {
                setEditingSupplier(null)
                setSupplierDialogOpen(true)
              }}
            >
              <Plus className="size-4" />
              Add Supplier
            </Button>
          ) : (
            <Button onClick={() => setPurchaseFormOpen(true)}>
              <Plus className="size-4" />
              New Purchase
            </Button>
          )
        }
      />

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="suppliers" className="gap-1.5">
            <Building2 className="size-4" />
            Suppliers
          </TabsTrigger>
          <TabsTrigger value="purchases" className="gap-1.5">
            <Receipt className="size-4" />
            Purchases
          </TabsTrigger>
        </TabsList>

        <TabsContent value="suppliers">
          <Card className="rounded-xl">
            <CardContent className="space-y-4 pt-6">
              <SearchInput
                value={supplierSearch}
                onChange={setSupplierSearch}
                placeholder="Search suppliers by name or phone..."
                className="max-w-sm"
              />

              <DataTable
                columns={supplierColumns}
                data={suppliers}
                isLoading={suppliersLoading}
                isError={suppliersError}
                error={suppliersErr}
                onRetry={refetchSuppliers}
                emptyIcon={Building2}
                emptyTitle="No suppliers found"
                emptyDescription="Add your first supplier to start recording ingredient purchases."
                emptyAction={
                  <Button
                    size="sm"
                    onClick={() => {
                      setEditingSupplier(null)
                      setSupplierDialogOpen(true)
                    }}
                  >
                    <Plus className="size-4" />
                    Add Supplier
                  </Button>
                }
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="purchases">
          <Card className="rounded-xl">
            <CardContent className="space-y-4 pt-6">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <Select
                    value={String(purchaseFilters.supplierId)}
                    onValueChange={(val) => updatePurchaseFilters({ supplierId: val })}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue>
                        {purchaseFilters.supplierId === 'ALL'
                          ? 'All Suppliers'
                          : selectedSupplierFilter?.name || 'Supplier'}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Suppliers</SelectItem>
                      {allSuppliers.map((s) => (
                        <SelectItem key={s.id} value={String(s.id)}>
                          {s.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Select
                    value={purchaseFilters.paymentStatus}
                    onValueChange={(val) => updatePurchaseFilters({ paymentStatus: val })}
                  >
                    <SelectTrigger className="w-36">
                      <SelectValue>
                        {purchaseFilters.paymentStatus === 'ALL'
                          ? 'All Statuses'
                          : PURCHASE_PAYMENT_STATUS_LABELS[purchaseFilters.paymentStatus] ||
                            purchaseFilters.paymentStatus}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Statuses</SelectItem>
                      {Object.entries(PURCHASE_PAYMENT_STATUS_LABELS).map(([k, label]) => (
                        <SelectItem key={k} value={k}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {hasPurchaseFilters && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPurchaseFilters(INITIAL_PURCHASE_FILTERS)
                        setPurchasePage(0)
                      }}
                    >
                      <RotateCcw className="size-3.5" />
                      Reset
                    </Button>
                  )}
                </div>

                <DateRangePicker
                  from={purchaseFilters.from}
                  to={purchaseFilters.to}
                  onChange={({ from, to }) => updatePurchaseFilters({ from, to })}
                  showPresets
                />
              </div>

              <DataTable
                columns={purchaseColumns}
                data={purchasesPageData?.content ?? []}
                isLoading={purchasesLoading}
                isError={purchasesError}
                error={purchasesErr}
                onRetry={refetchPurchases}
                manualPagination
                page={purchasesPageData?.page ?? purchasePage}
                totalPages={purchasesPageData?.totalPages ?? 1}
                totalElements={purchasesPageData?.totalElements ?? 0}
                onPageChange={setPurchasePage}
                onRowClick={(p) => setViewingPurchaseId(p.id)}
                emptyIcon={Receipt}
                emptyTitle="No purchases recorded"
                emptyDescription="Record a supplier purchase bill to automatically restock ingredients."
                emptyAction={
                  <Button size="sm" onClick={() => setPurchaseFormOpen(true)}>
                    <Plus className="size-4" />
                    New Purchase
                  </Button>
                }
              />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <SupplierFormDialog
        open={supplierDialogOpen}
        onOpenChange={setSupplierDialogOpen}
        supplier={editingSupplier}
      />

      <PurchaseFormDialog open={purchaseFormOpen} onOpenChange={setPurchaseFormOpen} />

      <PurchaseDetailsDialog
        open={Boolean(viewingPurchaseId)}
        onOpenChange={(open) => !open && setViewingPurchaseId(null)}
        purchaseId={viewingPurchaseId}
        onRecordPayment={(p) => setPayingPurchase(p)}
      />

      <RecordPaymentDialog
        open={Boolean(payingPurchase)}
        onOpenChange={(open) => !open && setPayingPurchase(null)}
        purchase={payingPurchase}
      />
    </div>
  )
}
