import { useMemo, useState } from 'react'
import { Check, Minus, Plus, ShoppingCart } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MoneyText } from '@/components/common/MoneyText'
import { computeEffectiveUnitPrice, roundMoney } from '@/lib/pricing'
import { cn } from '@/lib/utils'

const QUICK_NOTES = ['Less spicy', 'Extra spicy', 'No onion', 'No garlic', 'Less oil']

export function CustomizeItemDialog({ open, onOpenChange, item, onConfirm }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {open && item && (
        <CustomizeItemBody
          key={item.id}
          item={item}
          onConfirm={onConfirm}
          onClose={() => onOpenChange(false)}
        />
      )}
    </Dialog>
  )
}

function CustomizeItemBody({ item, onConfirm, onClose }) {
  const activePortions = useMemo(
    () =>
      (item?.portions || [])
        .filter((p) => p.active !== false)
        .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)),
    [item]
  )

  const activeModifiers = useMemo(
    () => (item?.modifiers || []).filter((m) => m.active !== false),
    [item]
  )

  const [selectedPortionId, setSelectedPortionId] = useState(
    () => (activePortions.length > 0 ? activePortions[0].id : null)
  )
  const [selectedModifierIds, setSelectedModifierIds] = useState([])
  const [kitchenNote, setKitchenNote] = useState('')
  const [quantity, setQuantity] = useState(1)

  const selectedPortion = useMemo(
    () => activePortions.find((p) => p.id === selectedPortionId) || null,
    [activePortions, selectedPortionId]
  )

  const selectedModifiers = useMemo(
    () => activeModifiers.filter((m) => selectedModifierIds.includes(m.id)),
    [activeModifiers, selectedModifierIds]
  )

  const unitPrice = useMemo(() => {
    const base = selectedPortion
      ? Number(selectedPortion.sellingPrice)
      : Number(item?.sellingPrice ?? 0)
    const modsTotal = selectedModifiers.reduce((sum, m) => sum + Number(m.price ?? 0), 0)
    return computeEffectiveUnitPrice(base, modsTotal)
  }, [item, selectedPortion, selectedModifiers])

  const lineTotal = roundMoney(unitPrice * quantity)

  const toggleModifier = (modId) => {
    setSelectedModifierIds((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    )
  }

  const appendQuickNote = (chip) => {
    setKitchenNote((prev) => {
      const trimmed = prev.trim()
      if (!trimmed) return chip
      if (trimmed.toLowerCase().includes(chip.toLowerCase())) return prev
      return `${trimmed}, ${chip}`
    })
  }

  const handleConfirm = () => {
    onConfirm?.(item, {
      portion: selectedPortion,
      modifiers: selectedModifiers,
      kitchenNote: kitchenNote.trim(),
      quantity,
    })
    onClose()
  }

  return (
    <DialogContent className="sm:max-w-md max-h-[90vh] flex flex-col">
      <DialogHeader>
        <DialogTitle>{item.name}</DialogTitle>
        <DialogDescription>
          Select portion size, add-ons, and any cooking instructions for the kitchen.
        </DialogDescription>
      </DialogHeader>

      <ScrollArea className="max-h-[58vh] pr-2">
        <div className="space-y-5 pb-2">
          {/* Portions */}
          {activePortions.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Portion Size
              </Label>
              <div className="grid grid-cols-2 gap-2">
                {activePortions.map((portion) => {
                  const active = selectedPortionId === portion.id
                  return (
                    <button
                      key={portion.id}
                      type="button"
                      onClick={() => setSelectedPortionId(portion.id)}
                      className={cn(
                        'flex min-h-[60px] flex-col justify-between rounded-xl border-2 p-3 text-left transition-all',
                        active
                          ? 'border-primary bg-primary/5 shadow-2xs'
                          : 'border-border bg-card hover:border-primary/40'
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-semibold">{portion.name}</span>
                        {active && (
                          <span className="flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <Check className="size-3" />
                          </span>
                        )}
                      </div>
                      <MoneyText
                        amount={portion.sellingPrice}
                        className="text-sm font-bold text-primary"
                      />
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Add-on Modifiers */}
          {activeModifiers.length > 0 && (
            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Add-ons (optional)
              </Label>
              <div className="space-y-1.5">
                {activeModifiers.map((mod) => {
                  const checked = selectedModifierIds.includes(mod.id)
                  return (
                    <label
                      key={mod.id}
                      className={cn(
                        'flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl border px-3 py-2 transition-colors',
                        checked
                          ? 'border-primary/60 bg-primary/5'
                          : 'border-border bg-card hover:bg-muted/40'
                      )}
                    >
                      <div className="flex items-center gap-2.5">
                        <Checkbox
                          checked={checked}
                          onCheckedChange={() => toggleModifier(mod.id)}
                        />
                        <span className="text-sm font-medium">{mod.name}</span>
                      </div>
                      <span className="text-xs font-semibold text-primary">
                        +<MoneyText amount={mod.price} />
                      </span>
                    </label>
                  )
                })}
              </div>
            </div>
          )}

          {/* Cooking Note */}
          <div className="space-y-2">
            <Label
              htmlFor="customize-kitchen-note"
              className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Cooking Note (optional)
            </Label>
            <Input
              id="customize-kitchen-note"
              value={kitchenNote}
              onChange={(e) => setKitchenNote(e.target.value)}
              placeholder="e.g. Less spicy, No onion..."
              maxLength={150}
            />
            <div className="flex flex-wrap gap-1.5">
              {QUICK_NOTES.map((chip) => (
                <Button
                  key={chip}
                  type="button"
                  variant="outline"
                  size="xs"
                  className="h-7 text-[11px]"
                  onClick={() => appendQuickNote(chip)}
                >
                  + {chip}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>

      <DialogFooter className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t pt-3">
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-11 w-11"
            aria-label="Decrease quantity"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus className="size-4" />
          </Button>
          <span className="w-8 text-center text-base font-bold tabular-nums">{quantity}</span>
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="h-11 w-11"
            aria-label="Increase quantity"
            onClick={() => setQuantity((q) => q + 1)}
          >
            <Plus className="size-4" />
          </Button>
        </div>

        <Button
          type="button"
          size="lg"
          className="h-12 flex-1 text-sm font-semibold"
          onClick={handleConfirm}
        >
          <ShoppingCart className="size-4" />
          Add · <MoneyText amount={lineTotal} />
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
