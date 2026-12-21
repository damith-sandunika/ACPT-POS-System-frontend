import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useReactToPrint } from 'react-to-print'
import {
  ArrowLeft,
  ChefHat,
  CreditCard,
  Pencil,
  Printer,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { PageHeader } from '@/components/common/PageHeader'
import { StatusBadge } from '@/components/common/StatusBadge'
import { MoneyText } from '@/components/common/MoneyText'
import { ErrorState } from '@/components/common/ErrorState'
import { Receipt } from '@/components/receipt/Receipt'
import { KotTicket } from '@/components/receipt/KotTicket'
import {
  useCancelOrder,
  useOrder,
  usePayOrder,
  useRefundOrder,
} from '@/hooks/queries/useOrders'
import { useSettings } from '@/hooks/queries/useSettings'
import { useAuth } from '@/hooks/useAuth'
import { useCartStore } from '@/store/cartStore'
import {
  DISCOUNT_TYPES,
  ORDER_STATUSES,
  ORDER_TYPE_LABELS,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
  ROLES,
} from '@/lib/constants'
import { formatDate } from '@/lib/formatters'
import { PaymentDialog } from '@/pages/pos/components/PaymentDialog'
import { CancelRefundDialog } from './components/CancelRefundDialog'

export function OrderDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { hasRole } = useAuth()
  const isAdmin = hasRole(ROLES.ADMIN)
  const loadPendingOrder = useCartStore((s) => s.loadPendingOrder)

  const [payOpen, setPayOpen] = useState(false)
  const [actionMode, setActionMode] = useState(null) // 'cancel' | 'refund' | null
  const [printMode, setPrintMode] = useState(null) // 'reprint' | 'fresh' | null
  const [printingKot, setPrintingKot] = useState(false)

  const receiptRef = useRef(null)
  const kotRef = useRef(null)

  const { data: order, isLoading, isError, error, refetch } = useOrder(id)
  const { data: settings } = useSettings()
  const payMutation = usePayOrder()
  const cancelMutation = useCancelOrder()
  const refundMutation = useRefundOrder()

  const triggerPrint = useReactToPrint({
    contentRef: receiptRef,
    documentTitle: order?.orderNo || 'Receipt',
    onAfterPrint: () => setPrintMode(null),
  })

  const triggerKotPrint = useReactToPrint({
    contentRef: kotRef,
    documentTitle: order?.kotNumber || order?.orderNo || 'KOT',
    onAfterPrint: () => setPrintingKot(false),
  })

  useEffect(() => {
    if (printMode && order) {
      const timer = setTimeout(() => {
        triggerPrint()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [printMode, order, triggerPrint])

  useEffect(() => {
    if (printingKot && order) {
      const timer = setTimeout(() => {
        triggerKotPrint()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [printingKot, order, triggerKotPrint])

  const handlePay = async (paymentPayload) => {
    try {
      await payMutation.mutateAsync({ id: order.id, payload: paymentPayload })
      toast.success(`Order ${order.orderNo} paid! Printing receipt...`)
      setPayOpen(false)
      setPrintMode('fresh')
    } catch (err) {
      toast.error(err?.message || 'Payment failed')
    }
  }

  const handleCancelOrRefund = async (reason) => {
    try {
      if (actionMode === 'refund') {
        await refundMutation.mutateAsync({ id: order.id, reason })
        toast.success(`Order ${order.orderNo} refunded and stock restored`)
      } else {
        await cancelMutation.mutateAsync({ id: order.id, reason })
        toast.success(`Order ${order.orderNo} cancelled and stock restored`)
      }
      setActionMode(null)
    } catch (err) {
      toast.error(err?.message || `Failed to ${actionMode} order`)
    }
  }

  const handleEditInPos = () => {
    loadPendingOrder(order)
    navigate('/pos')
  }

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    )
  }

  if (isError || !order) {
    return <ErrorState message={error?.message || 'Order not found'} onRetry={refetch} />
  }

  const isPending = order.status === ORDER_STATUSES.PENDING
  const isCompleted = order.status === ORDER_STATUSES.COMPLETED

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Order ${order.orderNo}`}
        description={`Created on ${formatDate(order.createdAt)} by ${order.cashier?.fullName || '—'}`}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/orders')}>
              <ArrowLeft className="size-4" />
              Orders
            </Button>

            <Button variant="outline" onClick={() => setPrintingKot(true)}>
              <ChefHat className="size-4" />
              Print KOT
            </Button>

            {isPending && (
              <>
                <Button variant="outline" onClick={handleEditInPos}>
                  <Pencil className="size-4" />
                  Edit in POS
                </Button>
                <Button variant="destructive" onClick={() => setActionMode('cancel')}>
                  <XCircle className="size-4" />
                  Cancel
                </Button>
                <Button onClick={() => setPayOpen(true)}>
                  <CreditCard className="size-4" />
                  Collect Payment
                </Button>
              </>
            )}

            {isCompleted && (
              <>
                <Button variant="outline" onClick={() => setPrintMode('reprint')}>
                  <Printer className="size-4" />
                  Reprint Receipt
                </Button>
                {isAdmin && (
                  <Button variant="destructive" onClick={() => setActionMode('refund')}>
                    <RotateCcw className="size-4" />
                    Refund Order
                  </Button>
                )}
              </>
            )}

            {!isPending && !isCompleted && (
              <Button variant="outline" onClick={() => setPrintMode('reprint')}>
                <Printer className="size-4" />
                Reprint Receipt
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left: Line Items & Totals */}
        <Card className="rounded-xl lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Order Items</CardTitle>
            <StatusBadge status={order.status} />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="overflow-x-auto rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Item</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Discount</TableHead>
                    <TableHead className="text-right">Line Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(order.items || []).map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="font-medium">
                          {item.itemName}
                          {item.portionName && (
                            <Badge variant="secondary" className="ml-1.5 text-[10px]">
                              {item.portionName}
                            </Badge>
                          )}
                        </div>
                        {item.modifiersSummary && (
                          <p className="text-xs text-muted-foreground">
                            + {item.modifiersSummary}
                          </p>
                        )}
                        {item.kitchenNote && (
                          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                            Note: {item.kitchenNote}
                          </p>
                        )}
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{item.quantity}</TableCell>
                      <TableCell className="text-right">
                        <MoneyText amount={item.unitPrice} />
                      </TableCell>
                      <TableCell className="text-right text-emerald-600 dark:text-emerald-400">
                        {Number(item.discountAmount ?? 0) > 0 ? (
                          <span>
                            -<MoneyText amount={item.discountAmount} />
                            <span className="ml-1 text-[11px] text-muted-foreground">
                              (
                              {item.discountType === DISCOUNT_TYPES.PERCENTAGE
                                ? `${item.discountValue}%`
                                : 'Rs.'}
                              )
                            </span>
                          </span>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        <MoneyText amount={item.lineTotal} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            <div className="ml-auto max-w-xs space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Gross Total</span>
                <MoneyText amount={order.grossTotal} />
              </div>
              {Number(order.itemDiscountTotal ?? 0) > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>Item Discounts</span>
                  <span>
                    -<MoneyText amount={order.itemDiscountTotal} />
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Sub Total</span>
                <MoneyText amount={order.subTotal} className="font-medium" />
              </div>
              {Number(order.billDiscountAmount ?? 0) > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>
                    Bill Discount (
                    {order.billDiscountType === DISCOUNT_TYPES.PERCENTAGE
                      ? `${order.billDiscountValue}%`
                      : 'Rs.'}
                    )
                  </span>
                  <span>
                    -<MoneyText amount={order.billDiscountAmount} />
                  </span>
                </div>
              )}
              {Number(order.serviceChargeAmount ?? 0) > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Service Charge ({order.serviceChargePercent}%)</span>
                  <MoneyText amount={order.serviceChargeAmount} />
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Grand Total</span>
                <MoneyText amount={order.grandTotal} className="text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right: Metadata & Payment */}
        <div className="space-y-4">
          <Card className="rounded-xl">
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Order Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Type</span>
                <Badge variant="outline">
                  {ORDER_TYPE_LABELS[order.orderType] || order.orderType}
                </Badge>
              </div>
              {order.kotNumber && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">KOT No</span>
                  <span className="font-mono font-medium">{order.kotNumber}</span>
                </div>
              )}
              {order.tableNo && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Table No</span>
                  <span className="font-medium">{order.tableNo}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Cashier</span>
                <span className="font-medium">{order.cashier?.fullName || '—'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Customer</span>
                {order.customer ? (
                  <button
                    type="button"
                    onClick={() => navigate(`/customers/${order.customer.id}`)}
                    className="font-medium text-primary hover:underline text-right"
                  >
                    {order.customer.name} ({order.customer.phone})
                  </button>
                ) : (
                  <span>Walk-in</span>
                )}
              </div>
              {order.customer?.address && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground shrink-0">Address</span>
                  <span className="text-right text-xs">{order.customer.address}</span>
                </div>
              )}
              {order.discountNote && (
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground shrink-0">Discount Note</span>
                  <span className="text-right text-xs">{order.discountNote}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-xl">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-base">Payment Details</CardTitle>
              {order.payments && order.payments.length > 1 && (
                <Badge variant="outline" className="text-[11px]">
                  Split ({order.payments.length})
                </Badge>
              )}
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {(() => {
                const paymentList =
                  order.payments && order.payments.length > 0
                    ? order.payments
                    : order.payment
                      ? [order.payment]
                      : []
                if (paymentList.length === 0) {
                  return <p className="text-xs text-muted-foreground">Not paid yet.</p>
                }
                return paymentList.map((p, idx) => {
                  const refText = p.reference || p.cardReference
                  return (
                    <div
                      key={p.id ?? idx}
                      className={idx > 0 ? 'space-y-2 border-t pt-3' : 'space-y-2'}
                    >
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Method</span>
                        <Badge variant="secondary">
                          {PAYMENT_METHOD_LABELS[p.method] || p.method}
                        </Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Amount Paid</span>
                        <MoneyText amount={p.amount} className="font-medium" />
                      </div>
                      {p.method === PAYMENT_METHODS.CASH ? (
                        <>
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Tendered</span>
                            <MoneyText amount={p.amountTendered ?? p.amount} />
                          </div>
                          {Number(p.changeAmount ?? 0) > 0 && (
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Change</span>
                              <MoneyText
                                amount={p.changeAmount}
                                className="font-medium text-emerald-600 dark:text-emerald-400"
                              />
                            </div>
                          )}
                        </>
                      ) : (
                        refText && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Reference</span>
                            <span className="font-mono text-xs">{refText}</span>
                          </div>
                        )
                      )}
                      {p.paidAt && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Paid At</span>
                          <span className="text-xs">{formatDate(p.paidAt)}</span>
                        </div>
                      )}
                    </div>
                  )
                })
              })()}
            </CardContent>
          </Card>

          {(order.cancelledAt || order.refundedAt) && (
            <Card className="rounded-xl border-destructive/30 bg-destructive/5">
              <CardHeader className="pb-2">
                <CardTitle className="text-base text-destructive">
                  {order.refundedAt ? 'Refund Information' : 'Cancellation Information'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-1.5 text-sm">
                <p className="text-xs text-muted-foreground">
                  {order.refundedAt
                    ? `Refunded on ${formatDate(order.refundedAt)}`
                    : `Cancelled on ${formatDate(order.cancelledAt)}`}
                </p>
                {order.cancelRefundReason && (
                  <p className="font-medium">{order.cancelRefundReason}</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      <PaymentDialog
        open={payOpen}
        onOpenChange={setPayOpen}
        grandTotal={Number(order.grandTotal ?? 0)}
        isPending={payMutation.isPending}
        onConfirmPayment={handlePay}
      />

      <CancelRefundDialog
        open={Boolean(actionMode)}
        onOpenChange={(open) => !open && setActionMode(null)}
        mode={actionMode || 'cancel'}
        orderNo={order.orderNo}
        isPending={cancelMutation.isPending || refundMutation.isPending}
        onConfirm={handleCancelOrRefund}
      />

      {/* Hidden Printable 80mm Receipt & KOT */}
      <div className="hidden">
        <Receipt
          ref={receiptRef}
          order={order}
          settings={settings}
          isReprint={printMode === 'reprint'}
        />
        <KotTicket ref={kotRef} order={order} settings={settings} />
      </div>
    </div>
  )
}
