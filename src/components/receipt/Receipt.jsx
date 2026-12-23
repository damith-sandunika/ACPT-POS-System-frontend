import { forwardRef } from 'react'
import { formatAmount, formatDate } from '@/lib/formatters'
import {
  DISCOUNT_TYPES,
  ORDER_TYPE_LABELS,
  PAYMENT_METHODS,
  PAYMENT_METHOD_LABELS,
} from '@/lib/constants'

export const Receipt = forwardRef(function Receipt({ order, settings, isReprint = false }, ref) {
  if (!order) return null

  const shopName = settings?.shopName || 'RESTAURANT POS'
  const shopAddress = settings?.shopAddress || ''
  const shopPhone = settings?.shopPhone || ''
  const receiptFooter = settings?.receiptFooter || 'Thank you! Come again.'

  const totalItems = (order.items || []).reduce((sum, item) => sum + Number(item.quantity ?? 0), 0)
  const orderTypeLabel = ORDER_TYPE_LABELS[order.orderType]?.toUpperCase() || order.orderType

  return (
    <div
      ref={ref}
      className="receipt-root mx-auto w-[72mm] bg-white p-2 font-mono text-[11px] leading-snug text-black"
    >
      <style>{`
        @media print {
          @page {
            size: 80mm auto;
            margin: 0;
          }
          body {
            margin: 0;
            background: #fff !important;
            color: #000 !important;
          }
          .receipt-root {
            width: 72mm !important;
            margin: 0 auto !important;
            padding: 2mm 3mm !important;
          }
        }
      `}</style>

      {/* Shop Header */}
      <div className="text-center">
        <div className="text-sm font-bold uppercase tracking-wide">{shopName}</div>
        {shopAddress && <div className="mt-0.5 text-[10px]">{shopAddress}</div>}
        {shopPhone && <div className="text-[10px]">Tel: {shopPhone}</div>}
        {isReprint && (
          <div className="mt-1 border border-black py-0.5 text-[10px] font-bold tracking-widest">
            *** REPRINT ***
          </div>
        )}
      </div>

      <div className="my-1.5 border-t border-dashed border-black" />

      {/* Order Meta */}
      <div className="space-y-0.5 text-[10px]">
        <div className="flex justify-between">
          <span>Bill No : {order.orderNo}</span>
        </div>
        <div className="flex justify-between">
          <span>Date    : {formatDate(order.paidAt || order.createdAt)}</span>
        </div>
        <div className="flex justify-between">
          <span>Cashier : {order.cashier?.fullName || '—'}</span>
          <span>Type: {orderTypeLabel}</span>
        </div>
        {order.tableNo && (
          <div>
            <span>Table   : {order.tableNo}</span>
          </div>
        )}
        {order.customer && (
          <div>
            <span>
              Customer: {order.customer.name} ({order.customer.phone})
            </span>
          </div>
        )}
      </div>

      <div className="my-1.5 border-t border-dashed border-black" />

      {/* Items Header */}
      <div className="grid grid-cols-[1fr_24px_50px_54px] gap-1 text-[10px] font-bold">
        <span>Item</span>
        <span className="text-right">Qty</span>
        <span className="text-right">Price</span>
        <span className="text-right">Amount</span>
      </div>

      <div className="mt-1 space-y-1 text-[10px]">
        {(order.items || []).map((item, idx) => (
          <div key={item.id ?? `${item.menuItemId}-${idx}`}>
            <div className="grid grid-cols-[1fr_24px_50px_54px] gap-1">
              <span className="truncate">
                {item.itemName}
                {item.portionName ? ` (${item.portionName})` : ''}
              </span>
              <span className="text-right tabular-nums">{item.quantity}</span>
              <span className="text-right tabular-nums">{formatAmount(item.unitPrice)}</span>
              <span className="text-right tabular-nums">{formatAmount(item.lineSubtotal)}</span>
            </div>
            {item.modifiersSummary && (
              <div className="pl-2 text-[9px]">+ {item.modifiersSummary}</div>
            )}
            {item.kitchenNote && (
              <div className="pl-2 text-[9px] italic">Note: {item.kitchenNote}</div>
            )}
            {Number(item.discountAmount ?? 0) > 0 && (
              <div className="flex justify-between pl-2 text-[9px]">
                <span>
                  Disc (
                  {item.discountType === DISCOUNT_TYPES.PERCENTAGE
                    ? `${item.discountValue}%`
                    : 'Rs.'}
                  )
                </span>
                <span className="tabular-nums">-{formatAmount(item.discountAmount)}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="my-1.5 border-t border-dashed border-black" />

      {/* Totals */}
      <div className="space-y-0.5 text-[10px]">
        <div className="flex justify-between">
          <span>Sub Total</span>
          <span className="tabular-nums">{formatAmount(order.subTotal)}</span>
        </div>
        {Number(order.billDiscountAmount ?? 0) > 0 && (
          <div className="flex justify-between">
            <span>
              Bill Discount (
              {order.billDiscountType === DISCOUNT_TYPES.PERCENTAGE
                ? `${order.billDiscountValue}%`
                : 'Rs.'}
              )
            </span>
            <span className="tabular-nums">-{formatAmount(order.billDiscountAmount)}</span>
          </div>
        )}
        {Number(order.serviceChargeAmount ?? 0) > 0 && (
          <div className="flex justify-between">
            <span>Service Charge ({order.serviceChargePercent}%)</span>
            <span className="tabular-nums">{formatAmount(order.serviceChargeAmount)}</span>
          </div>
        )}
      </div>

      <div className="my-1.5 border-y-2 border-double border-black py-1 text-xs font-bold">
        <div className="flex justify-between">
          <span>TOTAL (Rs.)</span>
          <span className="tabular-nums">{formatAmount(order.grandTotal)}</span>
        </div>
      </div>

      {/* Payments */}
      {(() => {
        const paymentList =
          order.payments && order.payments.length > 0
            ? order.payments
            : order.payment
              ? [order.payment]
              : []
        if (paymentList.length === 0) return null
        return (
          <div className="space-y-1 text-[10px]">
            {paymentList.length > 1 && (
              <div className="font-bold uppercase">Split Payment</div>
            )}
            {paymentList.map((p, idx) => {
              const label = PAYMENT_METHOD_LABELS[p.method] || p.method
              const refText = p.reference || p.cardReference
              return (
                <div key={p.id ?? idx} className="space-y-0.5">
                  {p.method === PAYMENT_METHODS.CASH ? (
                    <>
                      <div className="flex justify-between">
                        <span>
                          {label}
                          {paymentList.length > 1 ? ` (${formatAmount(p.amount)})` : ''}
                        </span>
                        <span className="tabular-nums">
                          {formatAmount(p.amountTendered ?? p.amount)}
                        </span>
                      </div>
                      {Number(p.changeAmount ?? 0) > 0 && (
                        <div className="flex justify-between font-bold">
                          <span>Change</span>
                          <span className="tabular-nums">{formatAmount(p.changeAmount)}</span>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between">
                        <span>{label}</span>
                        <span className="tabular-nums">{formatAmount(p.amount)}</span>
                      </div>
                      {refText && (
                        <div className="flex justify-between text-[9px]">
                          <span>Ref</span>
                          <span>{refText}</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        )
      })()}

      <div className="my-1.5 border-t border-dashed border-black" />

      {/* Footer */}
      <div className="text-[10px]">
        <div>Items: {totalItems}</div>
        <div className="mt-2 whitespace-pre-line text-center">{receiptFooter}</div>
      </div>
    </div>
  )
})
