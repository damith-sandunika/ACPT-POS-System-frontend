import { cn } from '@/lib/utils'

export function CategoryTabs({ categories = [], selectedCategoryId, onSelect }) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1">
      <button
        type="button"
        onClick={() => onSelect('ALL')}
        className={cn(
          'h-11 shrink-0 rounded-xl border px-4 text-sm font-medium transition-colors duration-200',
          selectedCategoryId === 'ALL'
            ? 'border-primary bg-primary text-primary-foreground shadow-xs'
            : 'border-border bg-card text-foreground hover:bg-muted'
        )}
      >
        All Items
      </button>
      {categories.map((cat) => {
        const active = String(selectedCategoryId) === String(cat.id)
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelect(cat.id)}
            className={cn(
              'h-11 shrink-0 rounded-xl border px-4 text-sm font-medium transition-colors duration-200',
              active
                ? 'border-primary bg-primary text-primary-foreground shadow-xs'
                : 'border-border bg-card text-foreground hover:bg-muted'
            )}
          >
            {cat.name}
          </button>
        )
      })}
    </div>
  )
}
