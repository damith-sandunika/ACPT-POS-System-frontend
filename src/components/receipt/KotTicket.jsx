import { forwardRef } from 'react'
import { formatDate } from '@/lib/formatters'
import { ORDER_TYPE_LABELS } from '@/lib/constants'

export const KotTicket = forwardRef(function KotTicket({ order, settings, kotNumber }, ref) {
  if (!order) return null

  const shopName = settings?.shopName || 'RESTAURANT POS'
  const effectiveKotNo = kotNumber || order.kotNumber || 'KOT'
  const orderTypeLabel = ORDER_TYPE_LABELS[order.orderType]?.toUpperCase() || order.orderType
  const totalQty = (order.items || []).reduce((sum, item) => sum + Number(item.quantity ?? 0), 0)

  return (
    <div
      ref={ref}
      className="kot-root mx-auto w-[72mm] bg-white p-2 font-mono text-[11px] leading-snug text-black"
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
          .kot-root {
            width: 72mm !important;
            margin: 0 auto !important;
            padding: 2mm 3mm !important;
          }
        }
      `}</style>

      {/* Header */}
      <div className="text-center">
        <div className="text-[11px] font-bold uppercase">{shopName}</div>
        <div className="mt-1 border-y-2 border-black py-1 text-sm font-extrabold tracking-wider">
          KITCHEN ORDER TICKET
        </div>
        <div className="mt-1 text-base font-extrabold">{effectiveKotNo}</div>
      </div>

      <div className="my-1.5 border-t border-dashed border-black" />

      {/* Order Meta */}
      <div className="space-y-0.5 text-[10px]">
        <div className="flex justify-between">
          <span>Order : {order.orderNo}</span>
          <span className="font-bold">{orderTypeLabel}</span>
        </div>
        <div>
          <span>Time  : {formatDate(order.createdAt)}</span>
        </div>
        {order.tableNo && (
          <div className="text-xs font-extrabold">
            <span>TABLE : {order.tableNo}</span>
          </div>
        )}
        {order.cashier?.fullName && (
          <div>
            <span>Staff : {order.cashier.fullName}</span>
          </div>
        )}
      </div>

      <div className="my-1.5 border-t-2 border-black" />

      {/* Items Header (NO prices on KOT) */}
      <div className="grid grid-cols-[32px_1fr] gap-2 text-[10px] font-bold uppercase">
        <span>Qty</span>
        <span>Item / Preparation</span>
      </div>

      <div className="mt-1.5 space-y-2 text-[11px]">
        {(order.items || []).map((item, idx) => (
          <div
            key={item.id ?? `${item.menuItemId}-${idx}`}
            className="border-b border-dotted border-black pb-1.5 last:border-b-0"
          >
            <div className="grid grid-cols-[32px_1fr] gap-2 items-start">
              <span className="text-sm font-extrabold tabular-nums">{item.quantity}x</span>
              <div>
                <div className="font-bold leading-tight">
                  {item.itemName}
                  {item.portionName ? ` (${item.portionName})` : ''}
                </div>
                {item.modifiersSummary && (
                  <div className="mt-0.5 text-[10px]">+ {item.modifiersSummary}</div>
                )}
                {item.kitchenNote && (
                  <div className="mt-0.5 bg-black/10 px-1 py-0.5 text-[11px] font-extrabold uppercase">
                    *** {item.kitchenNote} ***
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="my-1.5 border-t-2 border-black" />

      <div className="flex justify-between text-[10px] font-bold">
        <span>Total Items: {totalQty}</span>
        <span>{effectiveKotNo}</span>
      </div>
    </div>
  )
})
