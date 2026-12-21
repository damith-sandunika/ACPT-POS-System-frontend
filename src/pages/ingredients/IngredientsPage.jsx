import { useMemo, useState } from 'react'
import { History, MoreHorizontal, Package, Pencil, Plus, SlidersHorizontal } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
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
import { useIngredients } from '@/hooks/queries/useIngredients'
import { formatQty } from '@/lib/formatters'
import { IngredientFormDialog } from './components/IngredientFormDialog'
import { StockAdjustmentDialog } from './components/StockAdjustmentDialog'
import { MovementLogSheet } from './components/MovementLogSheet'

export function IngredientsPage() {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [adjusting, setAdjusting] = useState(null)
  const [viewingLog, setViewingLog] = useState(null)

  const queryParams = {
    ...(search ? { search } : {}),
    ...(activeFilter !== 'ALL' ? { active: activeFilter === 'ACTIVE' } : {}),
  }

  const { data: ingredients = [], isLoading, isError, error, refetch } = useIngredients(queryParams)

  const columns = useMemo(
    () => [
      {
        accessorKey: 'name',
        header: 'Ingredient',
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.name}</p>
            <p className="text-xs text-muted-foreground">Unit: {row.original.unit}</p>
          </div>
        ),
      },
      {
        accessorKey: 'currentStock',
        header: 'Current Stock',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <span className="font-mono font-medium tabular-nums">
            {formatQty(row.original.currentStock, row.original.unit)}
          </span>
        ),
      },
      {
        accessorKey: 'reorderLevel',
        header: 'Reorder Level',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => (
          <span className="font-mono text-muted-foreground tabular-nums">
            {formatQty(row.original.reorderLevel, row.original.unit)}
          </span>
        ),
      },
      {
        accessorKey: 'unitCost',
        header: 'Unit Cost',
        meta: { align: 'right', headerClassName: 'text-right', cellClassName: 'text-right' },
        cell: ({ row }) => <MoneyText amount={row.original.unitCost} />,
      },
      {
        id: 'stockStatus',
        header: 'Stock Health',
        cell: ({ row }) => {
          const stock = Number(row.original.currentStock ?? 0)
          if (stock <= 0) return <StatusBadge status="OUT_OF_STOCK" />
          if (row.original.lowStock) return <StatusBadge status="LOW" />
          return <StatusBadge status="IN_STOCK" />
        },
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
          const ing = row.original
          return (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${ing.name}`}>
                    <MoreHorizontal className="size-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setAdjusting(ing)}>
                  <SlidersHorizontal className="size-4" />
                  Adjust Stock
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setViewingLog(ing)}>
                  <History className="size-4" />
                  Movement Log
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    setEditing(ing)
                    setFormOpen(true)
                  }}
                >
                  <Pencil className="size-4" />
                  Edit Details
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
        title="Ingredients & Stock"
        description="Manage kitchen ingredients, stock levels, adjustments, and movement history."
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus className="size-4" />
            Add Ingredient
          </Button>
        }
      />

      <Card className="rounded-xl">
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search ingredients..."
              className="sm:w-72"
            />
            <Select value={activeFilter} onValueChange={setActiveFilter}>
              <SelectTrigger className="w-40">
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

          <DataTable
            columns={columns}
            data={ingredients}
            isLoading={isLoading}
            isError={isError}
            error={error}
            onRetry={refetch}
            emptyIcon={Package}
            emptyTitle="No ingredients found"
            emptyDescription="Add ingredients to build menu item recipes and track stock automatically."
            emptyAction={
              <Button
                size="sm"
                onClick={() => {
                  setEditing(null)
                  setFormOpen(true)
                }}
              >
                <Plus className="size-4" />
                Add Ingredient
              </Button>
            }
          />
        </CardContent>
      </Card>

      <IngredientFormDialog open={formOpen} onOpenChange={setFormOpen} ingredient={editing} />
      <StockAdjustmentDialog
        open={Boolean(adjusting)}
        onOpenChange={(open) => !open && setAdjusting(null)}
        ingredient={adjusting}
      />
      <MovementLogSheet
        open={Boolean(viewingLog)}
        onOpenChange={(open) => !open && setViewingLog(null)}
        ingredient={viewingLog}
      />
    </div>
  )
}
