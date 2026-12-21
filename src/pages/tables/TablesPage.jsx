import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { differenceInMinutes, parseISO } from 'date-fns'
import {
  Armchair,
  Clock,
  CreditCard,
  Loader2,
  Pencil,
  RefreshCw,
  Settings2,
  Users,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { PageHeader } from '@/components/common/PageHeader'
import { MoneyText } from '@/components/common/MoneyText'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { useTables } from '@/hooks/queries/useTables'
import { orderService } from '@/services/orderService'
import { useAuth } from '@/hooks/useAuth'
import { useCartStore } from '@/store/cartStore'
import { ROLES, TABLE_AREAS } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { ManageTablesDialog } from './components/ManageTablesDialog'

function formatElapsed(occupiedSince) {
  if (!occupiedSince) return ''
  try {
    const start = parseISO(occupiedSince)
    const mins = Math.max(0, differenceInMinutes(new Date(), start))
    if (mins < 60) return `${mins}m`
    const hrs = Math.floor(mins / 60)
    const rem = mins % 60
    return rem > 0 ? `${hrs}h ${rem}m` : `${hrs}h`
  } catch {
    return ''
  }
}

export function TablesPage() {
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const isAdmin = hasRole(ROLES.ADMIN)

  const setTable = useCartStore((s) => s.setTable)
  const loadPendingOrder = useCartStore((s) => s.loadPendingOrder)

  const [selectedArea, setSelectedArea] = useState('ALL')
  const [manageOpen, setManageOpen] = useState(false)
  const [selectedOccupied, setSelectedOccupied] = useState(null)
  const [loadingOrder, setLoadingOrder] = useState(false)

  const {
    data: tables = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useTables({ active: true })

  const areas = useMemo(() => {
    const set = new Set(TABLE_AREAS)
    tables.forEach((t) => {
      if (t.area) set.add(t.area)
    })
    return ['ALL', ...Array.from(set)]
  }, [tables])

  const filteredTables = useMemo(() => {
    if (selectedArea === 'ALL') return tables
    return tables.filter((t) => (t.area || 'Indoor') === selectedArea)
  }, [tables, selectedArea])

  const stats = useMemo(() => {
    const occupied = tables.filter((t) => t.occupied).length
    return {
      total: tables.length,
      occupied,
      free: tables.length - occupied,
    }
  }, [tables])

  const handleClickTable = (table) => {
    if (!table.occupied) {
      setTable(table.id, table.name)
      navigate('/pos')
      return
    }
    setSelectedOccupied(table)
  }

  const handleEditInPos = async () => {
    if (!selectedOccupied?.activeOrderId) return
    setLoadingOrder(true)
    try {
      const order = await orderService.getById(selectedOccupied.activeOrderId)
      loadPendingOrder(order)
      setSelectedOccupied(null)
      navigate('/pos')
    } catch (err) {
      toast.error(err?.message || 'Failed to load pending order')
    } finally {
      setLoadingOrder(false)
    }
  }

  const handleViewOrder = () => {
    if (!selectedOccupied?.activeOrderId) return
    const orderId = selectedOccupied.activeOrderId
    setSelectedOccupied(null)
    navigate(`/orders/${orderId}`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Table Map"
        description="Tap a free table to start a dine-in order, or an occupied table to edit or settle."
        actions={
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw className={cn('size-4', isFetching && 'animate-spin')} />
              Refresh
            </Button>
            {isAdmin && (
              <Button onClick={() => setManageOpen(true)}>
                <Settings2 className="size-4" />
                Manage Tables
              </Button>
            )}
          </>
        }
      />

      {/* Area Filter Tabs & Live Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {areas.map((area) => {
            const active = selectedArea === area
            return (
              <Button
                key={area}
                type="button"
                variant={active ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedArea(area)}
              >
                {area === 'ALL' ? 'All Areas' : area}
              </Button>
            )
          })}
        </div>

        <div className="flex items-center gap-2 text-xs">
          <Badge
            variant="outline"
            className="gap-1.5 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
          >
            <span className="size-2 rounded-full bg-emerald-500" />
            Free: {stats.free}
          </Badge>
          <Badge
            variant="outline"
            className="gap-1.5 bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30"
          >
            <span className="size-2 rounded-full bg-amber-500" />
            Occupied: {stats.occupied}
          </Badge>
        </div>
      </div>

      {/* Table Map Grid */}
      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          message={error?.message || 'Failed to load tables'}
          onRetry={refetch}
        />
      ) : filteredTables.length === 0 ? (
        <EmptyState
          icon={Armchair}
          title="No tables found"
          description={
            selectedArea === 'ALL'
              ? 'No active tables are configured yet.'
              : `No active tables in "${selectedArea}".`
          }
          action={
            isAdmin ? (
              <Button size="sm" onClick={() => setManageOpen(true)}>
                <Settings2 className="size-4" />
                Manage Tables
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredTables.map((table) => {
            const occupied = Boolean(table.occupied)
            const elapsed = formatElapsed(table.occupiedSince)

            return (
              <button
                key={table.id}
                type="button"
                onClick={() => handleClickTable(table)}
                className={cn(
                  'group flex min-h-[156px] flex-col justify-between rounded-2xl border-2 p-4 text-left transition-all duration-150 hover:shadow-sm active:scale-[0.99]',
                  occupied
                    ? 'border-amber-500/50 bg-amber-500/5 hover:border-amber-500 hover:bg-amber-500/10'
                    : 'border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-500 hover:bg-emerald-500/10'
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-lg font-bold tracking-tight text-foreground">
                      {table.name}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span>{table.area || 'Indoor'}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5">
                        <Users className="size-3" />
                        {table.capacity}
                      </span>
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      'text-[11px] font-semibold',
                      occupied
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/40'
                        : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/40'
                    )}
                  >
                    {occupied ? 'Occupied' : 'Free'}
                  </Badge>
                </div>

                {occupied ? (
                  <div className="mt-4 space-y-1 border-t border-amber-500/20 pt-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold text-foreground">
                        {table.activeOrderNo}
                      </span>
                      {elapsed && (
                        <span className="inline-flex items-center gap-1 text-muted-foreground">
                          <Clock className="size-3" />
                          {elapsed}
                        </span>
                      )}
                    </div>
                    <p className="text-base font-bold text-amber-700 dark:text-amber-400">
                      <MoneyText amount={table.activeOrderTotal} />
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 border-t border-emerald-500/20 pt-2.5">
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Tap to start order →
                    </p>
                  </div>
                )}
              </button>
            )
          })}
        </div>
      )}

      {/* Occupied Table Quick Action Dialog */}
      <Dialog
        open={Boolean(selectedOccupied)}
        onOpenChange={(open) => !open && setSelectedOccupied(null)}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Table {selectedOccupied?.name}</DialogTitle>
            <DialogDescription>
              Occupied by pending order{' '}
              <span className="font-mono font-semibold text-foreground">
                {selectedOccupied?.activeOrderNo}
              </span>
            </DialogDescription>
          </DialogHeader>

          <div className="rounded-xl border bg-amber-500/5 p-4 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Running Total</span>
              <MoneyText
                amount={selectedOccupied?.activeOrderTotal}
                className="text-base font-bold text-foreground"
              />
            </div>
            {selectedOccupied?.occupiedSince && (
              <div className="flex justify-between text-xs">
                <span className="text-muted-foreground">Elapsed Time</span>
                <span className="font-medium">
                  {formatElapsed(selectedOccupied.occupiedSince)}
                </span>
              </div>
            )}
          </div>

          <DialogFooter className="flex-col gap-2 sm:flex-col">
            <Button
              type="button"
              className="w-full h-11"
              disabled={loadingOrder}
              onClick={handleEditInPos}
            >
              {loadingOrder ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Pencil className="size-4" />
              )}
              Edit Order in POS
            </Button>
            <Button
              type="button"
              variant="outline"
              className="w-full h-11"
              disabled={loadingOrder}
              onClick={handleViewOrder}
            >
              <CreditCard className="size-4" />
              View Details / Collect Payment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isAdmin && (
        <ManageTablesDialog open={manageOpen} onOpenChange={setManageOpen} />
      )}
    </div>
  )
}
