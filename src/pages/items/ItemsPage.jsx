import { useMemo, useState } from 'react'
import { MoreHorizontal, Pencil, Plus, Power, Utensils } from 'lucide-react'
import { toast } from 'sonner'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PageHeader } from '@/components/common/PageHeader'
import { DataTable } from '@/components/common/DataTable'
import { SearchInput } from '@/components/common/SearchInput'
import { StatusBadge } from '@/components/common/StatusBadge'
import { MoneyText } from '@/components/common/MoneyText'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { useItems, useUpdateItemStatus } from '@/hooks/queries/useItems'
import { useCategories } from '@/hooks/queries/useCategories'
import { formatPercent } from '@/lib/formatters'
import { ItemFormDialog } from './components/ItemFormDialog'

export function ItemsPage() {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('ALL')
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [toggling, setToggling] = useState(null)

  const queryParams = {
    ...(search ? { search } : {}),
    ...(categoryId !== 'ALL' ? { categoryId } : {}),
    ...(activeFilter !== 'ALL' ? { active: activeFilter === 'ACTIVE' } : {}),
  }

  const { data: items = [], isLoading, isError, error, refetch } = useItems(queryParams)
  const { data: categories = [] } = useCategories()
  const statusMutation = useUpdateItemStatus()

  const selectedCategoryName =
    categoryId === 'ALL'
      ? 'All Categories'
      : categories.find((c) => String(c.id) === String(categoryId))?.name || 'All Categories'

  const handleConfirmToggle = async () => {
    if (!toggling) return
    try {
      await statusMutation.mutateAsync({ id: toggling.id, active: !toggling.active })
      toast.success(
        `"${toggling.name}" ${toggling.active ? 'deactivated' : 'activated'}`
      )
      setToggling(null)
    } catch (err) {
      toast.error(err?.message || 'Failed to update item status')
    }
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'code',
        header: 'Code',
        cell: ({ row }) => (
          <span className="font-mono text-xs font-medium text-muted-foreground">
            {row.original.code}
          </span>
        ),
      },
      {
        accessorKey: 'name',
        header: 'Item',
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">
              {row.original.categoryName} · {row.original.recipe?.length ?? 0} ingredients
            </p>
          </div>
        ),
      },
      {
        accessorKey: 'sellingPrice',
        header: 'Selling Price',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <MoneyText amount={row.original.sellingPrice} className="font-medium" />
        ),
      },
      {
        accessorKey: 'costPrice',
        header: 'Cost Price',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <MoneyText amount={row.original.costPrice} className="text-muted-foreground" />
        ),
      },
      {
        id: 'margin',
        header: 'Margin',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => {
          const sell = Number(row.original.sellingPrice ?? 0)
          const cost = Number(row.original.costPrice ?? 0)
          const margin = sell > 0 ? ((sell - cost) / sell) * 100 : 0
          return <span className="tabular-nums text-xs font-medium">{formatPercent(margin)}</span>
        },
      },
      {
        accessorKey: 'available',
        header: 'Availability',
        cell: ({ row }) =>
          row.original.available ? (
            <Badge variant="outline" className="bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30">
              Available
            </Badge>
          ) : (
            <Badge variant="outline" className="bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30">
              Unavailable
            </Badge>
          ),
      },
      {
        accessorKey: 'active',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.active} />,
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        meta: { cellClassName: 'text-right w-14' },
        cell: ({ row }) => {
          const item = row.original
          return (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${item.name}`}>
                    <MoreHorizontal className="size-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    setEditing(item)
                    setFormOpen(true)
                  }}
                >
                  <Pencil className="size-4" />
                  Edit &amp; Recipe
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant={item.active ? 'destructive' : 'default'}
                  onClick={() => setToggling(item)}
                >
                  <Power className="size-4" />
                  {item.active ? 'Deactivate' : 'Activate'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
      },
    ],
    []
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Menu Items"
        description="Manage menu items, selling prices, cost prices, and portion recipes."
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus className="size-4" />
            Add Menu Item
          </Button>
        }
      />

      <Card className="rounded-xl">
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search by item name or code..."
              className="sm:w-72"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Select value={String(categoryId)} onValueChange={setCategoryId}>
                <SelectTrigger className="w-44">
                  <SelectValue>{selectedCategoryName}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Categories</SelectItem>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={String(cat.id)}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={activeFilter} onValueChange={setActiveFilter}>
                <SelectTrigger className="w-36">
                  <SelectValue>
                    {activeFilter === 'ALL'
                      ? 'All Statuses'
                      : activeFilter === 'ACTIVE'
                        ? 'Active Only'
                        : 'Inactive Only'}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All Statuses</SelectItem>
                  <SelectItem value="ACTIVE">Active Only</SelectItem>
                  <SelectItem value="INACTIVE">Inactive Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DataTable
            columns={columns}
            data={items}
            isLoading={isLoading}
            isError={isError}
            error={error}
            onRetry={refetch}
            emptyIcon={Utensils}
            emptyTitle="No menu items found"
            emptyDescription="Add menu items with recipes so staff can ring up orders on the POS screen."
            emptyAction={
              <Button
                size="sm"
                onClick={() => {
                  setEditing(null)
                  setFormOpen(true)
                }}
              >
                <Plus className="size-4" />
                Add Menu Item
              </Button>
            }
          />
        </CardContent>
      </Card>

      <ItemFormDialog open={formOpen} onOpenChange={setFormOpen} item={editing} />

      <ConfirmDialog
        open={Boolean(toggling)}
        onOpenChange={(open) => !open && setToggling(null)}
        title={toggling?.active ? 'Deactivate Menu Item' : 'Activate Menu Item'}
        description={
          toggling
            ? toggling.active
              ? `Deactivate "${toggling.name}"? It will be hidden from the POS screen while keeping past order history intact.`
              : `Activate "${toggling.name}" so it appears on the POS screen again?`
            : ''
        }
        confirmLabel={toggling?.active ? 'Deactivate' : 'Activate'}
        variant={toggling?.active ? 'destructive' : 'default'}
        loading={statusMutation.isPending}
        onConfirm={handleConfirmToggle}
      />
    </div>
  )
}
