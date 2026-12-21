import { forwardRef, useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useDebounce } from '@/hooks/useDebounce'
import { cn } from '@/lib/utils'

export const SearchInput = forwardRef(function SearchInput(
  {
    value = '',
    onChange,
    placeholder = 'Search...',
    delay = 300,
    className,
    inputClassName,
    autoFocus = false,
  },
  ref
) {
  const [local, setLocal] = useState(value)
  const debounced = useDebounce(local, delay)

  useEffect(() => {
    setLocal(value)
  }, [value])

  useEffect(() => {
    if (debounced !== value) {
      onChange?.(debounced)
    }
  }, [debounced, onChange, value])

  return (
    <div className={cn('relative flex items-center', className)}>
      <Search
        className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        ref={ref}
        type="text"
        value={local}
        autoFocus={autoFocus}
        onChange={(e) => setLocal(e.target.value)}
        placeholder={placeholder}
        className={cn('pl-8 pr-8', inputClassName)}
      />
      {local && (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label="Clear search"
          onClick={() => {
            setLocal('')
            onChange?.('')
          }}
          className="absolute right-1.5 text-muted-foreground hover:text-foreground"
        >
          <X className="size-3.5" />
        </Button>
      )}
    </div>
  )
})
