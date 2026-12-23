import { useState } from 'react'
import { AlertCircle, User, UserPlus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useCustomers } from '@/hooks/queries/useCustomers'
import { useDebounce } from '@/hooks/useDebounce'
import { ORDER_TYPES } from '@/lib/constants'
import { CustomerFormDialog } from '@/pages/customers/components/CustomerFormDialog'

export function CustomerSelector({ customer, orderType, onSelect }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [quickAddOpen, setQuickAddOpen] = useState(false)
  const debouncedSearch = useDebounce(search, 250)

  const { data, isLoading } = useCustomers(
    { search: debouncedSearch || undefined, page: 0, size: 8 },
    open
  )

  const isDelivery = orderType === ORDER_TYPES.DELIVERY
  const missingDeliveryInfo =
    isDelivery && (!customer || !customer.phone || !customer.address?.trim())

  return (
    <div className="space-y-1.5">
      {customer ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border bg-muted/40 px-2.5 py-2 text-xs">
          <div className="min-w-0">
            <p className="truncate font-medium text-foreground">
              {customer.name} <span className="font-mono text-muted-foreground">({customer.phone})</span>
            </p>
            {customer.address && (
              <p className="truncate text-[11px] text-muted-foreground">{customer.address}</p>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Remove customer"
            onClick={() => onSelect(null)}
          >
            <X className="size-3.5" />
          </Button>
        </div>
      ) : (
        <div className="flex gap-1.5">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="flex-1 justify-start text-xs font-normal text-muted-foreground"
                >
                  <User className="size-3.5" />
                  {isDelivery ? 'Select delivery customer (required)' : 'Attach customer (optional)'}
                </Button>
              }
            />
            <PopoverContent align="start" className="w-80 p-2">
              <div className="space-y-2">
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search by name or phone..."
                  autoFocus
                  className="h-8 text-xs"
                />
                <div className="max-h-48 space-y-1 overflow-y-auto">
                  {isLoading ? (
                    <p className="py-3 text-center text-xs text-muted-foreground">Searching...</p>
                  ) : (data?.content ?? []).length === 0 ? (
                    <p className="py-3 text-center text-xs text-muted-foreground">
                      No customers found.
                    </p>
                  ) : (
                    (data?.content ?? []).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          onSelect(c)
                          setOpen(false)
                          setSearch('')
                        }}
                        className="flex w-full flex-col rounded-md px-2 py-1.5 text-left text-xs hover:bg-accent"
                      >
                        <span className="font-medium text-foreground">{c.name}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {c.phone}
                          {c.address ? ` · ${c.address}` : ''}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </PopoverContent>
          </Popover>

          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Quick add customer"
            title="Quick add customer"
            onClick={() => setQuickAddOpen(true)}
          >
            <UserPlus className="size-3.5" />
          </Button>
        </div>
      )}

      {missingDeliveryInfo && (
        <p className="flex items-center gap-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
          <AlertCircle className="size-3 shrink-0" />
          Delivery orders require a customer with phone &amp; address.
        </p>
      )}

      <CustomerFormDialog
        open={quickAddOpen}
        onOpenChange={setQuickAddOpen}
        onSuccess={(saved) => onSelect(saved)}
      />
    </div>
  )
}
