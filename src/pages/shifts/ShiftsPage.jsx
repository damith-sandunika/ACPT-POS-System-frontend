import { useEffect, useMemo, useRef, useState } from 'react'
import { useReactToPrint } from 'react-to-print'
import {
  ArrowLeftRight,
  Clock,
  Lock,
  PlayCircle,
  Printer,
  RefreshCw,
  Wallet,
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { DateRangePicker } from '@/components/common/DateRangePicker'
import { MoneyText } from '@/components/common/MoneyText'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ErrorState } from '@/components/common/ErrorState'
import { ZReport } from '@/components/receipt/ZReport'
import { useCurrentShift, useShifts } from '@/hooks/queries/useShifts'
import { useSettings } from '@/hooks/queries/useSettings'
import { useAuth } from '@/hooks/useAuth'
import { ROLES } from '@/lib/constants'
import { formatDate } from '@/lib/formatters'
import { cn } from '@/lib/utils'
import { OpenShiftDialog } from './components/OpenShiftDialog'
import { CashMovementDialog } from './components/CashMovementDialog'
import { CloseShiftDialog } from './components/CloseShiftDialog'

export function ShiftsPage() {
  const { hasRole } = useAuth()
  const isAdmin = hasRole(ROLES.ADMIN)

  const [dateRange, setDateRange] = useState({ from: '', to: '' })
  const [openDialog, setOpenDialog] = useState(false)
  const [movementDialog, setMovementDialog] = useState(false)
  const [closeDialog, setCloseDialog] = useState(false)
  const [printingShift, setPrintingShift] = useState(null)

  const zReportRef = useRef(null)

  const {
    data: currentShift,
    isLoading: currentLoading,
    isError: currentError,
    error: currentErr,
    refetch: refetchCurrent,
    isFetching: currentFetching,
  } = useCurrentShift()

  const {
    data: shifts = [],
    isLoading: historyLoading,
    isError: historyError,
    error: historyErr,
    refetch: refetchHistory,
  } = useShifts({
    from: dateRange.from || undefined,
    to: dateRange.to || undefined,
  })

  const { data: settings } = useSettings()

  const handlePrintZReport = useReactToPrint({
    contentRef: zReportRef,
    documentTitle: printingShift ? `Z-Report-Shift-${printingShift.id}` : 'Z-Report',
    onAfterPrint: () => setPrintingShift(null),
  })

  useEffect(() => {
    if (printingShift) {
      const timer = setTimeout(() => {
        handlePrintZReport()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [printingShift, handlePrintZReport])

  const columns = useMemo(
    () => [
      {
        accessorKey: 'id',
        header: 'Shift',
        cell: ({ row }) => (
          <div>
            <p className="font-mono text-sm font-semibold">#{row.original.id}</p>
            <p className="text-xs text-muted-foreground">
              {formatDate(row.original.openedAt)}
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'userName',
        header: 'Cashier',
        cell: ({ row }) => <span className="font-medium">{row.original.userName}</span>,
      },
      {
        accessorKey: 'totalOrders',
        header: 'Orders',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <span className="tabular-nums">{row.original.totalOrders ?? 0}</span>
        ),
      },
      {
        accessorKey: 'openingFloat',
        header: 'Opening Float',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => <MoneyText amount={row.original.openingFloat} />,
      },
      {
        accessorKey: 'expectedCash',
        header: 'Expected Cash',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <MoneyText amount={row.original.expectedCash} className="font-medium" />
        ),
      },
      {
        accessorKey: 'countedCash',
        header: 'Counted Cash',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) =>
          row.original.countedCash != null ? (
            <MoneyText amount={row.original.countedCash} className="font-medium" />
          ) : (
            <span className="text-muted-foreground">—</span>
          ),
      },
      {
        accessorKey: 'variance',
        header: 'Variance',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => {
          if (row.original.variance == null) {
            return <span className="text-muted-foreground">—</span>
          }
          const v = Number(row.original.variance)
          return (
            <span
              className={cn(
                'font-semibold tabular-nums',
                Math.abs(v) < 0.01
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : v > 0
                    ? 'text-blue-600 dark:text-blue-400'
                    : 'text-rose-600 dark:text-rose-400'
              )}
            >
              {v > 0 ? '+' : ''}
              <MoneyText amount={v} />
            </span>
          )
        },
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
        meta: { cellClassName: 'text-right w-32' },
        cell: ({ row }) => (
          <Button
            type="button"
            variant="outline"
            size="xs"
            onClick={(e) => {
              e.stopPropagation()
              setPrintingShift(row.original)
            }}
          >
            <Printer className="size-3.5" />
            Z-Report
          </Button>
        ),
      },
    ],
    []
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cashier Shifts & Z-Report"
        description="Track cash drawer opening float, cash in/out movements, and end-of-shift reconciliation."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              refetchCurrent()
              refetchHistory()
            }}
            disabled={currentFetching}
          >
            <RefreshCw className={cn('size-4', currentFetching && 'animate-spin')} />
            Refresh
          </Button>
        }
      />

      {/* Active Shift Card */}
      {currentLoading ? (
        <Skeleton className="h-56 rounded-2xl" />
      ) : currentError ? (
        <ErrorState
          message={currentErr?.message || 'Failed to load active shift'}
          onRetry={refetchCurrent}
        />
      ) : !currentShift ? (
        <Card className="rounded-2xl border-dashed">
          <CardContent className="flex flex-col items-center justify-between gap-4 py-8 sm:flex-row">
            <div className="flex items-center gap-4">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Wallet className="size-6" />
              </div>
              <div>
                <h3 className="text-base font-semibold">No Active Shift Open</h3>
                <p className="text-sm text-muted-foreground">
                  Open a shift with your starting cash float to track drawer reconciliation and
                  print a Z-Report when closing.
                </p>
              </div>
            </div>
            <Button size="lg" className="shrink-0" onClick={() => setOpenDialog(true)}>
              <PlayCircle className="size-4" />
              Open Shift
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="rounded-2xl border-emerald-500/30 bg-emerald-500/[0.03]">
          <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">Active Shift #{currentShift.id}</CardTitle>
                <StatusBadge status={currentShift.status} />
              </div>
              <CardDescription className="mt-1">
                Opened {formatDate(currentShift.openedAt)} by {currentShift.userName} ·{' '}
                {currentShift.totalOrders ?? 0} orders so far
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button variant="outline" onClick={() => setMovementDialog(true)}>
                <ArrowLeftRight className="size-4" />
                Cash In / Out
              </Button>
              <Button variant="outline" onClick={() => setPrintingShift(currentShift)}>
                <Printer className="size-4" />
                Print X/Z-Report
              </Button>
              <Button variant="destructive" onClick={() => setCloseDialog(true)}>
                <Lock className="size-4" />
                Close Shift
              </Button>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* Live KPI Grid */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border bg-card p-3.5">
                <p className="text-xs text-muted-foreground">Opening Float</p>
                <p className="mt-1 text-xl font-bold">
                  <MoneyText amount={currentShift.openingFloat} />
                </p>
              </div>
              <div className="rounded-xl border bg-card p-3.5">
                <p className="text-xs text-muted-foreground">Cash Sales</p>
                <p className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400">
                  <MoneyText amount={currentShift.cashSalesTotal} />
                </p>
                {Number(currentShift.cashRefundsTotal ?? 0) > 0 && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400">
                    Refunds: -<MoneyText amount={currentShift.cashRefundsTotal} />
                  </p>
                )}
              </div>
              <div className="rounded-xl border bg-card p-3.5">
                <p className="text-xs text-muted-foreground">Cash In / Cash Out</p>
                <p className="mt-1 text-sm font-semibold">
                  <span className="text-emerald-600 dark:text-emerald-400">
                    +<MoneyText amount={currentShift.cashInTotal} />
                  </span>
                  <span className="mx-1.5 text-muted-foreground">/</span>
                  <span className="text-rose-600 dark:text-rose-400">
                    -<MoneyText amount={currentShift.cashOutTotal} />
                  </span>
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {currentShift.movements?.length || 0} movements
                </p>
              </div>
              <div className="rounded-xl border-2 border-primary/40 bg-primary/5 p-3.5">
                <p className="text-xs font-medium text-primary">Expected Cash in Drawer</p>
                <p className="mt-1 text-xl font-bold text-primary">
                  <MoneyText amount={currentShift.expectedCash} />
                </p>
              </div>
            </div>

            {/* Non-cash payment method totals */}
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex items-center justify-between rounded-xl border bg-card px-3.5 py-2.5 text-sm">
                <span className="text-muted-foreground">Card Sales</span>
                <MoneyText amount={currentShift.cardSalesTotal} className="font-semibold" />
              </div>
              <div className="flex items-center justify-between rounded-xl border bg-card px-3.5 py-2.5 text-sm">
                <span className="text-muted-foreground">LankaQR Sales</span>
                <MoneyText amount={currentShift.lankaQrSalesTotal} className="font-semibold" />
              </div>
              <div className="flex items-center justify-between rounded-xl border bg-card px-3.5 py-2.5 text-sm">
                <span className="text-muted-foreground">Bank Transfer</span>
                <MoneyText
                  amount={currentShift.bankTransferSalesTotal}
                  className="font-semibold"
                />
              </div>
            </div>

            {/* Cash Movements List */}
            {currentShift.movements && currentShift.movements.length > 0 && (
              <div className="rounded-xl border bg-card p-3.5">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Cash Drawer Movements
                </p>
                <div className="space-y-1.5">
                  {currentShift.movements.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-2 text-sm border-b last:border-b-0 pb-1.5 last:pb-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <StatusBadge status={m.type} />
                        <span className="truncate">{m.reason}</span>
                        <span className="text-xs text-muted-foreground shrink-0">
                          {formatDate(m.createdAt, 'HH:mm')}
                        </span>
                      </div>
                      <MoneyText
                        amount={m.type === 'CASH_OUT' ? -Number(m.amount) : Number(m.amount)}
                        className="font-semibold shrink-0"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Shift History Table */}
      <Card className="rounded-xl">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">
              {isAdmin ? 'All Cashier Shifts' : 'My Shift History'}
            </CardTitle>
            <CardDescription>
              Review closed and open shifts or reprint 80mm Z-Reports.
            </CardDescription>
          </div>
          <DateRangePicker
            from={dateRange.from}
            to={dateRange.to}
            onChange={setDateRange}
            showPresets
          />
        </CardHeader>
        <CardContent>
          <DataTable
            columns={columns}
            data={shifts}
            isLoading={historyLoading}
            isError={historyError}
            error={historyErr}
            onRetry={refetchHistory}
            emptyIcon={Clock}
            emptyTitle="No shifts recorded"
            emptyDescription="Open your first shift above to start tracking cash drawer reconciliation."
          />
        </CardContent>
      </Card>

      <OpenShiftDialog open={openDialog} onOpenChange={setOpenDialog} />

      <CashMovementDialog
        open={movementDialog}
        onOpenChange={setMovementDialog}
        shiftId={currentShift?.id}
      />

      <CloseShiftDialog
        open={closeDialog}
        onOpenChange={setCloseDialog}
        shift={currentShift}
        onClosed={(closedShift) => setPrintingShift(closedShift)}
      />

      {/* Hidden Printable 80mm Z-Report */}
      <div className="hidden">
        <ZReport ref={zReportRef} shift={printingShift} settings={settings} />
      </div>
    </div>
  )
}
