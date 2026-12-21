import { useState } from 'react'
import { MessageSquare, Minus, Percent, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { MoneyText } from '@/components/common/MoneyText'
import { DISCOUNT_TYPES } from '@/lib/constants'

export function CartLine({
  line,
  onIncrement,
  onDecrement,
  onRemove,
  onOpenDiscount,
  onSetNote,
}) {
  const lineId = line.lineKey || String(line.menuItemId)
  const [noteOpen, setNoteOpen] = useState(false)
  const [noteDraft, setNoteDraft] = useState(line.kitchenNote || '')

  const handleOpenNote = (open) => {
    if (open) setNoteDraft(line.kitchenNote || '')
    setNoteOpen(open)
  }

  const handleSaveNote = (e) => {
    e?.preventDefault()
    onSetNote?.(lineId, noteDraft)
    setNoteOpen(false)
  }

  return (
    <div className="rounded-xl border bg-background p-2.5 space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="truncate text-sm font-medium leading-tight">{line.name}</p>
            {line.portionName && (
              <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
                {line.portionName}
              </Badge>
            )}
          </div>
          {line.modifiersSummary && (
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              + {line.modifiersSummary}
            </p>
          )}
          {line.kitchenNote && (
            <p className="mt-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
              Note: {line.kitchenNote}
            </p>
          )}
          <p className="text-xs text-muted-foreground">
            <MoneyText amount={line.unitPrice} /> each
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-sm font-semibold">
            <MoneyText amount={line.lineTotal} />
          </p>
          {line.discountAmount > 0 && (
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400">
              -<MoneyText amount={line.discountAmount} />
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`Decrease quantity of ${line.name}`}
            onClick={() => onDecrement(lineId)}
          >
            <Minus className="size-3.5" />
          </Button>
          <span className="w-8 text-center text-sm font-semibold tabular-nums">
            {line.quantity}
          </span>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={`Increase quantity of ${line.name}`}
            onClick={() => onIncrement(lineId)}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>

        <div className="flex items-center gap-1">
          <Popover open={noteOpen} onOpenChange={handleOpenNote}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant={line.kitchenNote ? 'secondary' : 'ghost'}
                  size="icon-xs"
                  aria-label={`Kitchen note for ${line.name}`}
                  title={line.kitchenNote ? `Note: ${line.kitchenNote}` : 'Add kitchen note'}
                >
                  <MessageSquare className="size-3.5" />
                </Button>
              }
            />
            <PopoverContent align="end" className="w-64 p-3">
              <form onSubmit={handleSaveNote} className="space-y-2">
                <p className="text-xs font-semibold">Cooking Note</p>
                <Input
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  placeholder="e.g. Less spicy, No onion"
                  maxLength={150}
                  className="h-8 text-xs"
                  autoFocus
                />
                <div className="flex justify-end gap-1.5">
                  {line.kitchenNote && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        onSetNote?.(lineId, '')
                        setNoteOpen(false)
                      }}
                    >
                      Clear
                    </Button>
                  )}
                  <Button type="submit" size="xs">
                    Save
                  </Button>
                </div>
              </form>
            </PopoverContent>
          </Popover>

          <Button
            type="button"
            variant={line.discountAmount > 0 ? 'secondary' : 'ghost'}
            size="xs"
            onClick={() => onOpenDiscount(line)}
            className="gap-1"
          >
            <Percent className="size-3" />
            {line.discountAmount > 0 ? (
              <Badge variant="outline" className="border-0 p-0 text-[11px]">
                {line.discountType === DISCOUNT_TYPES.PERCENTAGE
                  ? `${line.discountValue}%`
                  : 'Rs.'}
              </Badge>
            ) : (
              'Disc'
            )}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={`Remove ${line.name}`}
            onClick={() => onRemove(lineId)}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  )
}
