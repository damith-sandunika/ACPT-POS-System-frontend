import { useEffect, useMemo } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Banknote, CreditCard, Loader2, Printer } from 'lucide-react'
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
import { NumberField, TextField } from '@/components/common/FormFields'
import { MoneyText } from '@/components/common/MoneyText'
import { createPaymentSchema } from '@/schemas/orderSchemas'
import { PAYMENT_METHODS } from '@/lib/constants'
import { roundMoney } from '@/lib/pricing'
import { cn } from '@/lib/utils'

const QUICK_CASH_AMOUNTS = [1000, 2000, 5000, 10000]

export function PaymentDialog({
  open,
  onOpenChange,
  grandTotal = 0,
  isPending = false,
  onConfirmPayment,
}) {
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

  useEffect(() => {
    if (open) {
      form.reset({
        method: PAYMENT_METHODS.CASH,
        amountTendered: grandTotal,
        cardReference: '',
      })
    }
  }, [open, grandTotal, form])

  const changeAmount = useMemo(() => {
    if (method !== PAYMENT_METHODS.CASH) return 0
    const tendered = Number(amountTendered ?? 0)
    if (!Number.isFinite(tendered)) return 0
    return roundMoney(Math.max(0, tendered - grandTotal))
  }, [method, amountTendered, grandTotal])

  const onSubmit = (values) => {
    const payload =
      values.method === PAYMENT_METHODS.CASH
        ? {
            method: PAYMENT_METHODS.CASH,
            amountTendered: Number(values.amountTendered),
          }
        : {
            method: PAYMENT_METHODS.CARD,
            cardReference: values.cardReference?.trim() || null,
          }
    onConfirmPayment(payload)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Collect Payment</DialogTitle>
          <DialogDescription>
            Complete payment to finalize the order and print the 80mm receipt.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl bg-primary/10 p-4 text-center">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Amount Due
          </p>
          <p className="mt-1 text-3xl font-bold text-primary">
            <MoneyText amount={grandTotal} />
          </p>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              {[
                { value: PAYMENT_METHODS.CASH, label: 'Cash', icon: Banknote },
                { value: PAYMENT_METHODS.CARD, label: 'Card', icon: CreditCard },
              ].map((opt) => {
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
                label="Card Reference / Last 4 Digits (optional)"
                placeholder="e.g. VISA 4242 / REF-1234"
                autoFocus
              />
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isPending}
              >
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
      </DialogContent>
    </Dialog>
  )
}
