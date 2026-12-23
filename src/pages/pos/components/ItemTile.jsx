import { Ban } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { MoneyText } from '@/components/common/MoneyText'
import { cn } from '@/lib/utils'

export function ItemTile({ item, qtyInCart = 0, onAdd }) {
  const unavailable = !item.available
  const hasOptions =
    (item.portions || []).some((p) => p.active !== false) ||
    (item.modifiers || []).some((m) => m.active !== false)

  return (
    <button
      type="button"
      disabled={unavailable}
      onClick={() => onAdd(item)}
      className={cn(
        'group relative flex min-h-[116px] flex-col justify-between rounded-xl border p-3.5 text-left transition-all duration-150',
        unavailable
          ? 'cursor-not-allowed border-border/60 bg-muted/60 opacity-55'
          : 'cursor-pointer border-border bg-card shadow-2xs hover:border-primary/60 hover:bg-accent/40 active:scale-[0.98]',
        qtyInCart > 0 && !unavailable && 'border-primary ring-1 ring-primary/30'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-[11px] text-muted-foreground">{item.code}</span>
        <div className="flex items-center gap-1">
          {hasOptions && !unavailable && (
            <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
              Options
            </Badge>
          )}
          {qtyInCart > 0 && (
            <Badge className="h-5 min-w-5 justify-center px-1.5 text-[11px] tabular-nums">
              {qtyInCart}
            </Badge>
          )}
          {unavailable && (
            <Badge variant="outline" className="gap-1 text-[10px] text-muted-foreground">
              <Ban className="size-2.5" />
              Out
            </Badge>
          )}
        </div>
      </div>

      <div className="mt-2">
        <p className="line-clamp-2 text-sm font-semibold leading-snug text-foreground">
          {item.name}
        </p>
        <p className="mt-1.5 text-base font-bold text-primary">
          <MoneyText amount={item.sellingPrice} />
        </p>
      </div>
    </button>
  )
}
