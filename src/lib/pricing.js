import { DISCOUNT_TYPES, ORDER_TYPES } from './constants'

export function roundMoney(value) {
  const num = Number(value ?? 0)
  if (!Number.isFinite(num)) return 0
  return Math.round((num + Number.EPSILON) * 100) / 100
}

export function computeEffectiveUnitPrice(basePrice, modifiersPrice = 0) {
  return roundMoney(Number(basePrice ?? 0) + Number(modifiersPrice ?? 0))
}

export function calculateOrderTotals({
  lines = [],
  orderType = ORDER_TYPES.DINE_IN,
  billDiscountType = null,
  billDiscountValue = 0,
  applyServiceCharge = true,
  serviceChargePercent = 10,
}) {
  const calculatedLines = lines.map((line) => {
    const unitPrice = Number(line.unitPrice ?? 0)
    const quantity = Math.max(0, Number(line.quantity ?? 0))
    const lineSubtotal = roundMoney(unitPrice * quantity)

    let discountAmount = 0
    const dVal = Number(line.discountValue ?? 0)
    if (line.discountType === DISCOUNT_TYPES.PERCENTAGE && dVal > 0) {
      const pct = Math.min(Math.max(dVal, 0), 100)
      discountAmount = roundMoney((lineSubtotal * pct) / 100)
    } else if (line.discountType === DISCOUNT_TYPES.FIXED && dVal > 0) {
      discountAmount = Math.min(roundMoney(dVal), lineSubtotal)
    }

    const lineTotal = roundMoney(Math.max(0, lineSubtotal - discountAmount))
    return {
      ...line,
      lineSubtotal,
      discountAmount,
      lineTotal,
    }
  })

  const grossTotal = roundMoney(calculatedLines.reduce((sum, l) => sum + l.lineSubtotal, 0))
  const itemDiscountTotal = roundMoney(
    calculatedLines.reduce((sum, l) => sum + l.discountAmount, 0)
  )
  const subTotal = roundMoney(calculatedLines.reduce((sum, l) => sum + l.lineTotal, 0))

  let billDiscountAmount = 0
  const bdVal = Number(billDiscountValue ?? 0)
  if (billDiscountType === DISCOUNT_TYPES.PERCENTAGE && bdVal > 0) {
    const pct = Math.min(Math.max(bdVal, 0), 100)
    billDiscountAmount = roundMoney((subTotal * pct) / 100)
  } else if (billDiscountType === DISCOUNT_TYPES.FIXED && bdVal > 0) {
    billDiscountAmount = Math.min(roundMoney(bdVal), subTotal)
  }

  const netAmount = roundMoney(Math.max(0, subTotal - billDiscountAmount))

  const effectiveScPercent =
    orderType === ORDER_TYPES.DINE_IN && applyServiceCharge
      ? Number(serviceChargePercent ?? 0)
      : 0
  const serviceChargeAmount =
    effectiveScPercent > 0 ? roundMoney((netAmount * effectiveScPercent) / 100) : 0

  const grandTotal = roundMoney(netAmount + serviceChargeAmount)

  const totalDiscount = roundMoney(itemDiscountTotal + billDiscountAmount)
  const effectiveDiscountPercent =
    grossTotal > 0 ? roundMoney((totalDiscount / grossTotal) * 100) : 0

  const totalItems = calculatedLines.reduce((sum, l) => sum + Number(l.quantity ?? 0), 0)

  return {
    lines: calculatedLines,
    grossTotal,
    itemDiscountTotal,
    subTotal,
    billDiscountAmount,
    netAmount,
    serviceChargePercent: effectiveScPercent,
    serviceChargeAmount,
    grandTotal,
    totalDiscount,
    effectiveDiscountPercent,
    totalItems,
  }
}
