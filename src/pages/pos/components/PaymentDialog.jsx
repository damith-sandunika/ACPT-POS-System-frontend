import { useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Banknote,
  Building2,
  CreditCard,
  Loader2,
  Plus,
  Printer,
  QrCode,
  Split,
  Trash2,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { NumberField, TextField } from '@/components/common/FormFields'
import { MoneyText } from '@/components/common/MoneyText'
import { createPaymentSchema } from '@/schemas/orderSchemas'
import { PAYMENT_METHODS, PAYMENT_METHOD_LABELS } from '@/lib/constants'
import { roundMoney } from '@/lib/pricing'
import { cn } from '@/lib/utils'

const QUICK_CASH_AMOUNTS = [1000, 2000, 5000, 10000]

const METHOD_OPTIONS = [
  { value: PAYMENT_METHODS.CASH, label: 'Cash', icon: Banknote },
  { value: PAYMENT_METHODS.CARD, label: 'Card', icon: CreditCard },
  { value: PAYMENT_METHODS.LANKA_QR, label: 'LankaQR', icon: QrCode },
  { value: PAYMENT_METHODS.BANK_TRANSFER, label: 'Bank Transfer', icon: Building2 },
]

const REFERENCE_PLACEHOLDERS = {
  [PAYMENT_METHODS.CARD]: 'e.g. VISA 4242 / REF-1234',
  [PAYMENT_METHODS.LANKA_QR]: 'e.g. LQR-987654 / Frimi / Solo',
  [PAYMENT_METHODS.BANK_TRANSFER]: 'e.g. BOC / Sampath Ref #',
}

function createLeg(method, amount = '') {
  return {
    id: `leg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    method,
    amount,
    amountTendered: method === PAYMENT_METHODS.CASH ? amount : '',
    reference: '',
  }
}

export function PaymentDialog({
  open,
  onOpenChange,
  grandTotal = 0,
  isPending = false,
  onConfirmPayment,
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && (
        <PaymentDialogBody
          key={grandTotal}
          grandTotal={grandTotal}
          isPending={isPending}
          onConfirmPayment={onConfirmPayment}
          onClose={() => onOpenChange(false)}
        />
      )}
    </Dialog>
  )
}

function PaymentDialogBody({ grandTotal, isPending, onConfirmPayment, onClose }) {
  const [mode, setMode] = useState('SINGLE') // 'SINGLE' | 'SPLIT'
  const [splitError, setSplitError] = useState('')
  const [legs, setLegs] = useState(() => [
    createLeg(PAYMENT_METHODS.CASH, ''),
    createLeg(PAYMENT_METHODS.LANKA_QR, ''),
  ])

  const schema = useMemo(() => createPaymentSchema(grandTotal), [grandTotal])

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      method: PAYMENT_METHODS.CASH,
      amountTendered: grandTotal,
      cardReference: '',
    },
  })

  const method = useWatch({ control: form.control, name: 'method' })
  const amountTendered = useWatch({ control: form.control, name: 'amountTendered' })

  const changeAmount = useMemo(() => {
    if (method !== PAYMENT_METHODS.CASH) return 0
    const tendered = Number(amountTendered ?? 0)
    if (!Number.isFinite(tendered)) return 0
    return roundMoney(Math.max(0, tendered - grandTotal))
  }, [method, amountTendered, grandTotal])

  const onSubmitSingle = (values) => {
    const ref = values.cardReference?.trim() || null
    const payload =
      values.method === PAYMENT_METHODS.CASH
        ? {
            method: PAYMENT_METHODS.CASH,
            amount: grandTotal,
            amountTendered: Number(values.amountTendered),
          }
        : {
            method: values.method,
            amount: grandTotal,
            cardReference: ref,
            reference: ref,
          }
    onConfirmPayment(payload)
  }

  // Split payment calculations
  const allocatedTotal = useMemo(
    () =>
      roundMoney(
        legs.reduce((sum, leg) => {
          const amt = Number(leg.amount)
          return sum + (Number.isFinite(amt) && amt > 0 ? amt : 0)
        }, 0)
      ),
    [legs]
  )

  const remaining = roundMoney(grandTotal - allocatedTotal)

  const updateLeg = (id, patch) => {
    setSplitError('')
    setLegs((prev) =>
      prev.map((leg) => {
        if (leg.id !== id) return leg
        const next = { ...leg, ...patch }
        // Keep tendered synced with amount if switching to CASH or editing amount while tendered matched previous amount
        if (
          patch.method === PAYMENT_METHODS.CASH &&
          (next.amountTendered === '' || Number(next.amountTendered) < Number(next.amount || 0))
        ) {
          next.amountTendered = next.amount
        }
        if (
          patch.amount !== undefined &&
          next.method === PAYMENT_METHODS.CASH &&
          (leg.amountTendered === '' || Number(leg.amountTendered) === Number(leg.amount || 0))
        ) {
          next.amountTendered = patch.amount
        }
        return next
      })
    )
  }

  const handleAddLeg = () => {
    const used = new Set(legs.map((l) => l.method))
    const nextMethod =
      METHOD_OPTIONS.find((o) => !used.has(o.value))?.value || PAYMENT_METHODS.CARD
    setLegs((prev) => [...prev, createLeg(nextMethod, remaining > 0 ? remaining : '')])
  }

  const handleRemoveLeg = (id) => {
    if (legs.length <= 2) return
    setSplitError('')
    setLegs((prev) => prev.filter((l) => l.id !== id))
  }

  const handleFillRemaining = (id) => {
    const target = legs.find((l) => l.id === id)
    if (!target) return
    const currentAmt = Number(target.amount) || 0
    const nextAmt = roundMoney(Math.max(0, currentAmt + remaining))
    updateLeg(id, {
      amount: nextAmt,
      ...(target.method === PAYMENT_METHODS.CASH ? { amountTendered: nextAmt } : {}),
    })
  }

  const handleSubmitSplit = (e) => {
    e.preventDefault()
    setSplitError('')

    const validLegs = legs.filter((l) => Number(l.amount) > 0)
    if (validLegs.length === 0) {
      setSplitError('Enter at least one payment amount.')
      return
    }

    if (Math.abs(remaining) > 0.009) {
      setSplitError(
        remaining > 0
          ? `Remaining balance of Rs. ${remaining.toFixed(2)} must be allocated.`
          : `Split payments exceed grand total by Rs. ${Math.abs(remaining).toFixed(2)}.`
      )
      return
    }

    for (const leg of validLegs) {
      const amt = roundMoney(Number(leg.amount))
      if (leg.method === PAYMENT_METHODS.CASH) {
        const tendered = Number(leg.amountTendered)
        if (!Number.isFinite(tendered) || tendered < amt) {
          setSplitError('Cash payment tendered amount must be at least the leg amount.')
          return
        }
      }
    }

    const payments = validLegs.map((leg) => {
      const amt = roundMoney(Number(leg.amount))
      if (leg.method === PAYMENT_METHODS.CASH) {
        return {
          method: PAYMENT_METHODS.CASH,
          amount: amt,
          amountTendered: roundMoney(Number(leg.amountTendered)),
        }
      }
      const ref = leg.reference?.trim() || null
      return {
        method: leg.method,
        amount: amt,
        cardReference: ref,
        reference: ref,
      }
    })

    onConfirmPayment({ payments })
  }

  return (
    <DialogContent className="sm:max-w-lg max-h-[92vh] flex flex-col">
      <DialogHeader>
        <DialogTitle>Collect Payment</DialogTitle>
        <DialogDescription>
          Complete single or split payment to finalize the order and print the 80mm receipt.
        </DialogDescription>
      </DialogHeader>

      <div className="rounded-xl bg-primary/10 p-3.5 text-center">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          Amount Due
        </p>
        <p className="mt-0.5 text-3xl font-bold text-primary">
          <MoneyText amount={grandTotal} />
        </p>
      </div>

      {/* Mode Switch: Single vs Split */}
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-muted p-1">
        <button
          type="button"
          onClick={() => setMode('SINGLE')}
          className={cn(
            'flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all',
            mode === 'SINGLE'
              ? 'bg-background text-primary shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <CreditCard className="size-3.5" />
          Single Payment
        </button>
        <button
          type="button"
          onClick={() => setMode('SPLIT')}
          className={cn(
            'flex h-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all',
            mode === 'SPLIT'
              ? 'bg-background text-primary shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Split className="size-3.5" />
          Split Payment
        </button>
      </div>

      {mode === 'SINGLE' ? (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmitSingle)} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {METHOD_OPTIONS.map((opt) => {
                const Icon = opt.icon
                const active = method === opt.value
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => form.setValue('method', opt.value)}
                    className={cn(
                      'flex h-12 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors',
                      active
                        ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                        : 'border-border bg-card text-foreground hover:bg-muted'
                    )}
                  >
                    <Icon className="size-4" />
                    {opt.label}
                  </button>
                )
              })}
            </div>

            {method === PAYMENT_METHODS.CASH ? (
              <div className="space-y-3">
                <NumberField
                  control={form.control}
                  name="amountTendered"
                  label="Amount Tendered (Rs.)"
                  prefix="Rs."
                  min={0}
                  step="0.01"
                  autoFocus
                />

                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    className="h-9"
                    onClick={() =>
                      form.setValue('amountTendered', grandTotal, { shouldValidate: true })
                    }
                  >
                    Exact
                  </Button>
                  {QUICK_CASH_AMOUNTS.map((amt) => (
                    <Button
                      key={amt}
                      type="button"
                      variant="outline"
                      size="sm"
                      className="h-9 tabular-nums"
                      onClick={() =>
                        form.setValue('amountTendered', amt, { shouldValidate: true })
                      }
                    >
                      Rs. {amt.toLocaleString()}
                    </Button>
                  ))}
                </div>

                <div className="flex items-center justify-between rounded-xl border bg-muted/50 px-4 py-3">
                  <span className="text-sm font-medium text-muted-foreground">Change</span>
                  <MoneyText
                    amount={changeAmount}
                    className="text-2xl font-bold text-emerald-600 dark:text-emerald-400"
                  />
                </div>
              </div>
            ) : (
              <TextField
                control={form.control}
                name="cardReference"
                label={`${PAYMENT_METHOD_LABELS[method]} Reference (optional)`}
                placeholder={REFERENCE_PLACEHOLDERS[method] || 'Reference number'}
                autoFocus
              />
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" size="lg" className="h-11" disabled={isPending}>
                {isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Printer className="size-4" />
                )}
                Pay &amp; Print Receipt
              </Button>
            </DialogFooter>
          </form>
        </Form>
      ) : (
        <form onSubmit={handleSubmitSplit} className="flex min-h-0 flex-1 flex-col gap-3">
          {/* Live Remaining Balance */}
          <div
            className={cn(
              'flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm',
              Math.abs(remaining) < 0.01
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                : remaining > 0
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-400'
                  : 'border-destructive/40 bg-destructive/10 text-destructive'
            )}
          >
            <span className="font-medium">
              {Math.abs(remaining) < 0.01
                ? 'Fully Allocated'
                : remaining > 0
                  ? 'Remaining Balance'
                  : 'Over-allocated'}
            </span>
            <MoneyText amount={Math.abs(remaining)} className="text-base font-bold" />
          </div>

          <ScrollArea className="max-h-[42vh] pr-2">
            <div className="space-y-2.5 pb-1">
              {legs.map((leg, idx) => {
                const legAmt = Number(leg.amount) || 0
                const legTendered = Number(leg.amountTendered) || 0
                const legChange =
                  leg.method === PAYMENT_METHODS.CASH
                    ? roundMoney(Math.max(0, legTendered - legAmt))
                    : 0

                return (
                  <div
                    key={leg.id}
                    className="space-y-2 rounded-xl border bg-muted/25 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-muted-foreground">
                        Payment #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        {remaining > 0 && (
                          <Button
                            type="button"
                            variant="secondary"
                            size="xs"
                            className="h-6 text-[11px]"
                            onClick={() => handleFillRemaining(leg.id)}
                          >
                            Fill Remaining
                          </Button>
                        )}
                        {legs.length > 2 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`Remove payment ${idx + 1}`}
                            onClick={() => handleRemoveLeg(leg.id)}
                            className="text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <Label className="text-[11px] text-muted-foreground">Method</Label>
                        <Select
                          value={leg.method}
                          onValueChange={(val) => updateLeg(leg.id, { method: val })}
                        >
                          <SelectTrigger className="h-9 text-xs">
                            <SelectValue>
                              {PAYMENT_METHOD_LABELS[leg.method] || leg.method}
                            </SelectValue>
                          </SelectTrigger>
                          <SelectContent>
                            {METHOD_OPTIONS.map((opt) => (
                              <SelectItem key={opt.value} value={opt.value}>
                                {opt.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-[11px] text-muted-foreground">Amount (Rs.)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={leg.amount}
                          onChange={(e) =>
                            updateLeg(leg.id, {
                              amount: e.target.value === '' ? '' : Number(e.target.value),
                            })
                          }
                          className="h-9 text-xs"
                        />
                      </div>
                    </div>

                    {leg.method === PAYMENT_METHODS.CASH ? (
                      <div className="grid grid-cols-2 gap-2 items-end">
                        <div className="space-y-1">
                          <Label className="text-[11px] text-muted-foreground">
                            Tendered (Rs.)
                          </Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            placeholder="0.00"
                            value={leg.amountTendered}
                            onChange={(e) =>
                              updateLeg(leg.id, {
                                amountTendered:
                                  e.target.value === '' ? '' : Number(e.target.value),
                              })
                            }
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="flex h-8 items-center justify-between rounded-lg border bg-background px-2.5 text-xs">
                          <span className="text-muted-foreground">Change</span>
                          <MoneyText
                            amount={legChange}
                            className="font-semibold text-emerald-600 dark:text-emerald-400"
                          />
                        </div>
                      </div>
                    ) : (
                      <Input
                        value={leg.reference}
                        onChange={(e) => updateLeg(leg.id, { reference: e.target.value })}
                        placeholder={REFERENCE_PLACEHOLDERS[leg.method] || 'Reference (optional)'}
                        maxLength={50}
                        className="h-8 text-xs"
                      />
                    )}
                  </div>
                )
              })}
            </div>
          </ScrollArea>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddLeg}
            className="w-full"
          >
            <Plus className="size-3.5" />
            Add Payment Method
          </Button>

          {splitError && (
            <p className="text-xs font-medium text-destructive">{splitError}</p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>
              Cancel
            </Button>
            <Button
              type="submit"
              size="lg"
              className="h-11"
              disabled={isPending || Math.abs(remaining) > 0.009}
            >
              {isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Printer className="size-4" />
              )}
              Pay Split &amp; Print
            </Button>
          </DialogFooter>
        </form>
      )}
    </DialogContent>
  )
}
