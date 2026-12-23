import { forwardRef } from 'react'
import { formatAmount, formatDate } from '@/lib/formatters'
import { CASH_MOVEMENT_LABELS } from '@/lib/constants'

export const ZReport = forwardRef(function ZReport({ shift, settings }, ref) {
  if (!shift) return null

  const shopName = settings?.shopName || 'RESTAURANT POS'
  const shopAddress = settings?.shopAddress || ''
  const shopPhone = settings?.shopPhone || ''

  const totalNonCash =
    Number(shift.cardSalesTotal ?? 0) +
    Number(shift.lankaQrSalesTotal ?? 0) +
    Number(shift.bankTransferSalesTotal ?? 0)
  const totalSales = Number(shift.cashSalesTotal ?? 0) + totalNonCash
  const variance = Number(shift.variance ?? 0)

  return (
    <div
      ref={ref}
      className="zreport-root mx-auto w-[72mm] bg-white p-2 font-mono text-[11px] leading-snug text-black"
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
          .zreport-root {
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
        <div className="mt-1 border-y-2 border-black py-1 text-xs font-extrabold tracking-widest">
          Z-REPORT (SHIFT CLOSE)
        </div>
      </div>

      {/* Shift Meta */}
      <div className="mt-1.5 space-y-0.5 text-[10px]">
        <div className="flex justify-between">
          <span>Shift ID</span>
          <span className="font-bold">#{shift.id}</span>
        </div>
        <div className="flex justify-between">
          <span>Cashier</span>
          <span className="font-bold">{shift.userName || '—'}</span>
        </div>
        <div className="flex justify-between">
          <span>Status</span>
          <span>{shift.status}</span>
        </div>
        <div className="flex justify-between">
          <span>Opened</span>
          <span>{formatDate(shift.openedAt)}</span>
        </div>
        {shift.closedAt && (
          <div className="flex justify-between">
            <span>Closed</span>
            <span>{formatDate(shift.closedAt)}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span>Orders</span>
          <span className="font-bold tabular-nums">{shift.totalOrders ?? 0}</span>
        </div>
      </div>

      <div className="my-1.5 border-t border-dashed border-black" />

      {/* Sales by Payment Method */}
      <div className="text-[10px] font-bold uppercase mb-1">Sales Summary (Rs.)</div>
      <div className="space-y-0.5 text-[10px]">
        <div className="flex justify-between">
          <span>Cash Sales</span>
          <span className="tabular-nums">{formatAmount(shift.cashSalesTotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Card Sales</span>
          <span className="tabular-nums">{formatAmount(shift.cardSalesTotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>LankaQR Sales</span>
          <span className="tabular-nums">{formatAmount(shift.lankaQrSalesTotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>Bank Transfer</span>
          <span className="tabular-nums">{formatAmount(shift.bankTransferSalesTotal)}</span>
        </div>
        <div className="mt-1 flex justify-between border-t border-dotted border-black pt-1 font-bold">
          <span>Total Sales (Rs.)</span>
          <span className="tabular-nums">{formatAmount(totalSales)}</span>
        </div>
      </div>

      <div className="my-1.5 border-t border-dashed border-black" />

      {/* Cash Drawer Reconciliation */}
      <div className="text-[10px] font-bold uppercase mb-1">Cash Reconciliation (Rs.)</div>
      <div className="space-y-0.5 text-[10px]">
        <div className="flex justify-between">
          <span>Opening Float</span>
          <span className="tabular-nums">{formatAmount(shift.openingFloat)}</span>
        </div>
        <div className="flex justify-between">
          <span>+ Cash Sales</span>
          <span className="tabular-nums">{formatAmount(shift.cashSalesTotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>- Cash Refunds</span>
          <span className="tabular-nums">-{formatAmount(shift.cashRefundsTotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>+ Cash In</span>
          <span className="tabular-nums">{formatAmount(shift.cashInTotal)}</span>
        </div>
        <div className="flex justify-between">
          <span>- Cash Out</span>
          <span className="tabular-nums">-{formatAmount(shift.cashOutTotal)}</span>
        </div>
      </div>

      <div className="my-1.5 border-y-2 border-double border-black py-1 text-[11px] space-y-0.5">
        <div className="flex justify-between font-bold">
          <span>Expected Cash</span>
          <span className="tabular-nums">{formatAmount(shift.expectedCash)}</span>
        </div>
        {shift.countedCash != null && (
          <>
            <div className="flex justify-between font-bold">
              <span>Counted Cash</span>
              <span className="tabular-nums">{formatAmount(shift.countedCash)}</span>
            </div>
            <div className="flex justify-between font-extrabold">
              <span>Variance</span>
              <span className="tabular-nums">
                {variance > 0 ? '+' : variance < 0 ? '-' : ''}
                {formatAmount(Math.abs(variance))}
              </span>
            </div>
          </>
        )}
      </div>

      {/* Cash Movements */}
      {shift.movements && shift.movements.length > 0 && (
        <>
          <div className="text-[10px] font-bold uppercase mb-1">Cash Movements</div>
          <div className="space-y-1 text-[9px]">
            {shift.movements.map((m) => (
              <div key={m.id}>
                <div className="flex justify-between">
                  <span>
                    {CASH_MOVEMENT_LABELS[m.type] || m.type} ({formatDate(m.createdAt, 'HH:mm')})
                  </span>
                  <span className="tabular-nums font-bold">
                    {m.type === 'CASH_OUT' ? '-' : '+'}
                    {formatAmount(m.amount)}
                  </span>
                </div>
                {m.reason && <div className="pl-2">{m.reason}</div>}
              </div>
            ))}
          </div>
          <div className="my-1.5 border-t border-dashed border-black" />
        </>
      )}

      {shift.notes && (
        <div className="text-[9px] mb-1.5">
          <span className="font-bold">Notes: </span>
          {shift.notes}
        </div>
      )}

      <div className="mt-2 text-center text-[9px]">
        Printed: {formatDate(new Date())}
      </div>
    </div>
  )
})
