import { Utensils } from 'lucide-react'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from '@/components/common/EmptyState'
import { ErrorState } from '@/components/common/ErrorState'
import { ItemTile } from './ItemTile'

export function ItemGrid({
  items = [],
  cartQtyById = {},
  isLoading,
  isError,
  error,
  onRetry,
  onAddItem,
}) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 12 }).map((_, i) => (
          <Skeleton key={i} className="h-28 rounded-xl" />
        ))}
      </div>
    )
  }

  if (isError) {
    return <ErrorState message={error?.message || 'Failed to load menu items'} onRetry={onRetry} />
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={Utensils}
        title="No matching menu items"
        description="Try another category or clear your search query."
      />
    )
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
      {items.map((item) => (
        <ItemTile
          key={item.id}
          item={item}
          qtyInCart={cartQtyById[item.id] || 0}
          onAdd={onAddItem}
        />
      ))}
    </div>
  )
}
