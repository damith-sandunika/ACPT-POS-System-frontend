import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useReactToPrint } from 'react-to-print'
import { toast } from 'sonner'
import { SearchInput } from '@/components/common/SearchInput'
import { Receipt } from '@/components/receipt/Receipt'
import { KotTicket } from '@/components/receipt/KotTicket'
import { useCategories } from '@/hooks/queries/useCategories'
import { useItems } from '@/hooks/queries/useItems'
import { useSettings } from '@/hooks/queries/useSettings'
import { useCreateOrder, usePayOrder, useUpdateOrder } from '@/hooks/queries/useOrders'
import { useAuth } from '@/hooks/useAuth'
import { useCartStore } from '@/store/cartStore'
import { calculateOrderTotals } from '@/lib/pricing'
import { ORDER_TYPES, ROLES } from '@/lib/constants'
import { CategoryTabs } from './components/CategoryTabs'
import { ItemGrid } from './components/ItemGrid'
import { Cart } from './components/Cart'
import { PaymentDialog } from './components/PaymentDialog'
import { CustomizeItemDialog } from './components/CustomizeItemDialog'

export function PosPage() {
  const { hasRole } = useAuth()
  const isAdmin = hasRole(ROLES.ADMIN)

  const [selectedCategoryId, setSelectedCategoryId] = useState('ALL')
  const [search, setSearch] = useState('')
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [customizingItem, setCustomizingItem] = useState(null)
  const [receiptOrder, setReceiptOrder] = useState(null)
  const [kotOrder, setKotOrder] = useState(null)
  const [lastOrderForKot, setLastOrderForKot] = useState(null)

  const searchInputRef = useRef(null)
  const receiptRef = useRef(null)
  const kotRef = useRef(null)

  const { data: categories = [] } = useCategories({ active: true })
  const {
    data: items = [],
    isLoading: itemsLoading,
    isError: itemsError,
    error: itemsErr,
    refetch: refetchItems,
  } = useItems({
    active: true,
    categoryId: selectedCategoryId !== 'ALL' ? selectedCategoryId : undefined,
    search: search || undefined,
  })
  const { data: settings } = useSettings()

  const createOrderMutation = useCreateOrder()
  const updateOrderMutation = useUpdateOrder()
  const payOrderMutation = usePayOrder()

  const {
    editingOrderId,
    editingOrderNo,
    orderType,
    tableId,
    tableNo,
    customer,
    lines,
    billDiscountType,
    billDiscountValue,
    discountNote,
    applyServiceCharge,
    parkedCarts,
    addItem,
    incrementQty,
    decrementQty,
    removeLine,
    setLineDiscount,
    setLineNote,
    setOrderType,
    setTableNo,
    setTable,
    setCustomer,
    setBillDiscount,
    setApplyServiceCharge,
    clearCart,
    parkCurrentCart,
    resumeParkedCart,
    deleteParkedCart,
    buildOrderRequest,
  } = useCartStore()

  const serviceChargePercent = Number(settings?.serviceChargePercent ?? 10)
  const maxCashierDiscountPercent = Number(settings?.maxCashierDiscountPercent ?? 20)

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        lines,
        orderType,
        billDiscountType,
        billDiscountValue,
        applyServiceCharge,
        serviceChargePercent,
      }),
    [
      lines,
      orderType,
      billDiscountType,
      billDiscountValue,
      applyServiceCharge,
      serviceChargePercent,
    ]
  )

  const cashierDiscountExceeded =
    !isAdmin && totals.effectiveDiscountPercent > maxCashierDiscountPercent

  const cartQtyById = useMemo(() => {
    const map = {}
    lines.forEach((l) => {
      map[l.menuItemId] = (map[l.menuItemId] || 0) + l.quantity
    })
    return map
  }, [lines])

  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    documentTitle: receiptOrder?.orderNo || 'Receipt',
    onAfterPrint: () => setReceiptOrder(null),
  })

  const handlePrintKot = useReactToPrint({
    contentRef: kotRef,
    documentTitle: kotOrder?.kotNumber || kotOrder?.orderNo || 'KOT',
    onAfterPrint: () => setKotOrder(null),
  })

  useEffect(() => {
    if (receiptOrder) {
      const timer = setTimeout(() => {
        handlePrint()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [receiptOrder, handlePrint])

  useEffect(() => {
    if (kotOrder) {
      const timer = setTimeout(() => {
        handlePrintKot()
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [kotOrder, handlePrintKot])

  const handleTapItem = (item) => {
    const hasActivePortions = (item.portions || []).some((p) => p.active !== false)
    const hasActiveModifiers = (item.modifiers || []).some((m) => m.active !== false)
    if (hasActivePortions || hasActiveModifiers) {
      setCustomizingItem(item)
    } else {
      addItem(item)
    }
  }

  const validateBeforeSubmit = useCallback(() => {
    if (lines.length === 0) {
      toast.error('Add at least one item to the cart.')
      return false
    }
    if (
      orderType === ORDER_TYPES.DELIVERY &&
      (!customer || !customer.phone || !customer.address?.trim())
    ) {
      toast.error('Delivery orders require a customer with phone number and address.')
      return false
    }
    if (cashierDiscountExceeded) {
      toast.error(
        `Discount (${totals.effectiveDiscountPercent}%) exceeds cashier limit (${maxCashierDiscountPercent}%).`
      )
      return false
    }
    return true
  }, [
    lines.length,
    orderType,
    customer,
    cashierDiscountExceeded,
    totals.effectiveDiscountPercent,
    maxCashierDiscountPercent,
  ])

  const handleOpenPayment = useCallback(() => {
    if (!validateBeforeSubmit()) return
    setPaymentOpen(true)
  }, [validateBeforeSubmit])

  // Keyboard shortcuts: '/' focuses search, 'F9' opens payment
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName?.toLowerCase()
      const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select'

      if (e.key === '/' && !isTyping) {
        e.preventDefault()
        searchInputRef.current?.focus()
      } else if (e.key === 'F9') {
        e.preventDefault()
        if (!paymentOpen && lines.length > 0) {
          handleOpenPayment()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [paymentOpen, lines.length, handleOpenPayment])

  const handleParkCart = (label) => {
    const parked = parkCurrentCart(label)
    if (parked) {
      toast.success(`Bill parked as "${parked.label}"`)
    }
  }

  const handleResumeParkedCart = (id) => {
    const hadActive = lines.length > 0
    const resumed = resumeParkedCart(id)
    if (resumed) {
      toast.success(
        hadActive
          ? `Resumed "${resumed.label}" (previous cart was parked)`
          : `Resumed "${resumed.label}"`
      )
    }
  }

  const handleDeleteParkedCart = (id) => {
    deleteParkedCart(id)
    toast.success('Parked bill removed')
  }

  const handleSavePending = async () => {
    if (!validateBeforeSubmit()) return
    const payload = buildOrderRequest()
    try {
      let savedOrder
      if (editingOrderId) {
        savedOrder = await updateOrderMutation.mutateAsync({
          id: editingOrderId,
          payload,
        })
        toast.success(`Pending order ${savedOrder.orderNo} updated`, {
          action: {
            label: 'Print KOT',
            onClick: () => setKotOrder(savedOrder),
          },
        })
      } else {
        savedOrder = await createOrderMutation.mutateAsync(payload)
        toast.success(`Order ${savedOrder.orderNo} saved as pending`, {
          action: {
            label: 'Print KOT',
            onClick: () => setKotOrder(savedOrder),
          },
        })
      }
      setLastOrderForKot(savedOrder)
      clearCart()
    } catch (err) {
      toast.error(err?.message || 'Failed to save pending order')
    }
  }

  const handleConfirmPayment = async (paymentPayload) => {
    if (!validateBeforeSubmit()) return
    try {
      let completedOrder
      if (editingOrderId) {
        const updatePayload = buildOrderRequest()
        await updateOrderMutation.mutateAsync({
          id: editingOrderId,
          payload: updatePayload,
        })
        completedOrder = await payOrderMutation.mutateAsync({
          id: editingOrderId,
          payload: paymentPayload,
        })
      } else {
        const payload = buildOrderRequest(paymentPayload)
        completedOrder = await createOrderMutation.mutateAsync(payload)
      }

      toast.success(`Order ${completedOrder.orderNo} paid! Printing receipt...`, {
        action: {
          label: 'Print KOT',
          onClick: () => setKotOrder(completedOrder),
        },
      })
      setPaymentOpen(false)
      clearCart()
      setLastOrderForKot(completedOrder)
      setReceiptOrder(completedOrder)
    } catch (err) {
      toast.error(err?.message || 'Payment failed')
    }
  }

  const isPaying =
    createOrderMutation.isPending ||
    updateOrderMutation.isPending ||
    payOrderMutation.isPending

  return (
    <div className="grid h-[calc(100vh-5.5rem)] grid-cols-1 gap-4 lg:grid-cols-[1fr_390px] xl:grid-cols-[1fr_420px]">
      {/* Left: Search, Categories & Item Grid */}
      <div className="flex min-h-0 flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchInput
            ref={searchInputRef}
            value={search}
            onChange={setSearch}
            placeholder="Search menu by name or code... (Press /)"
            className="flex-1"
            inputClassName="h-11 text-sm"
          />
        </div>

        <CategoryTabs
          categories={categories}
          selectedCategoryId={selectedCategoryId}
          onSelect={setSelectedCategoryId}
        />

        <div className="min-h-0 flex-1 overflow-y-auto pr-1">
          <ItemGrid
            items={items}
            cartQtyById={cartQtyById}
            isLoading={itemsLoading}
            isError={itemsError}
            error={itemsErr}
            onRetry={refetchItems}
            onAddItem={handleTapItem}
          />
        </div>
      </div>

      {/* Right: Always-visible Cart */}
      <div className="min-h-0">
        <Cart
          editingOrderId={editingOrderId}
          editingOrderNo={editingOrderNo}
          orderType={orderType}
          tableId={tableId}
          tableNo={tableNo}
          customer={customer}
          totals={totals}
          billDiscountType={billDiscountType}
          billDiscountValue={billDiscountValue}
          discountNote={discountNote}
          applyServiceCharge={applyServiceCharge}
          serviceChargePercent={serviceChargePercent}
          canToggleServiceCharge={isAdmin}
          cashierDiscountExceeded={cashierDiscountExceeded}
          maxCashierDiscountPercent={maxCashierDiscountPercent}
          isSavingPending={createOrderMutation.isPending || updateOrderMutation.isPending}
          parkedCarts={parkedCarts}
          lastOrderForKot={lastOrderForKot}
          onPrintLastKot={() => lastOrderForKot && setKotOrder(lastOrderForKot)}
          onDismissLastKot={() => setLastOrderForKot(null)}
          onParkCart={handleParkCart}
          onResumeParkedCart={handleResumeParkedCart}
          onDeleteParkedCart={handleDeleteParkedCart}
          onOrderTypeChange={setOrderType}
          onTableNoChange={setTableNo}
          onSelectTable={setTable}
          onCustomerChange={setCustomer}
          onIncrementQty={incrementQty}
          onDecrementQty={decrementQty}
          onRemoveLine={removeLine}
          onSetLineDiscount={setLineDiscount}
          onSetLineNote={setLineNote}
          onSetBillDiscount={setBillDiscount}
          onToggleServiceCharge={setApplyServiceCharge}
          onClearCart={clearCart}
          onSavePending={handleSavePending}
          onOpenPayment={handleOpenPayment}
        />
      </div>

      <CustomizeItemDialog
        open={Boolean(customizingItem)}
        onOpenChange={(open) => !open && setCustomizingItem(null)}
        item={customizingItem}
        onConfirm={(item, opts) => addItem(item, opts)}
      />

      <PaymentDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        grandTotal={totals.grandTotal}
        isPending={isPaying}
        onConfirmPayment={handleConfirmPayment}
      />

      {/* Hidden Printable 80mm Receipt & KOT */}
      <div className="hidden">
        <Receipt ref={receiptRef} order={receiptOrder} settings={settings} />
        <KotTicket ref={kotRef} order={kotOrder} settings={settings} />
      </div>
    </div>
  )
}
