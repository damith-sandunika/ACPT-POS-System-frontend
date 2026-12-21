import { useMemo, useState } from 'react'
import { FolderKanban, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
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
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { useCategories, useDeleteCategory } from '@/hooks/queries/useCategories'
import { CategoryFormDialog } from './components/CategoryFormDialog'

export function CategoriesPage() {
  const [search, setSearch] = useState('')
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [deleting, setDeleting] = useState(null)

  const queryParams = activeFilter === 'ALL' ? {} : { active: activeFilter === 'ACTIVE' }
  const { data: categories = [], isLoading, isError, error, refetch } = useCategories(queryParams)
  const deleteMutation = useDeleteCategory()

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return categories
    return categories.filter((c) => c.name.toLowerCase().includes(q))
  }, [categories, search])

  const handleOpenCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (cat) => {
    setEditing(cat)
    setFormOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!deleting) return
    try {
      await deleteMutation.mutateAsync(deleting.id)
      toast.success(`Category "${deleting.name}" deleted`)
      setDeleting(null)
    } catch (err) {
      toast.error(err?.message || 'Unable to delete category')
    }
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'displayOrder',
        header: 'Order',
        cell: ({ row }) => (
          <span className="font-mono text-xs text-muted-foreground">
            #{row.original.displayOrder}
          </span>
        ),
      },
      {
        accessorKey: 'name',
        header: 'Category Name',
        cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
      },
      {
        accessorKey: 'itemCount',
        header: 'Menu Items',
        cell: ({ row }) => (
          <Badge variant="secondary" className="tabular-nums">
            {row.original.itemCount ?? 0} items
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
          const cat = row.original
          return (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${cat.name}`}>
                    <MoreHorizontal className="size-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => handleOpenEdit(cat)}>
                  <Pencil className="size-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  disabled={(cat.itemCount ?? 0) > 0}
                  onClick={() => setDeleting(cat)}
                >
                  <Trash2 className="size-4" />
                  {(cat.itemCount ?? 0) > 0 ? 'In use (deactivate instead)' : 'Delete'}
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
        title="Categories"
        description="Manage menu categories and their display order on the POS screen."
        actions={
          <Button onClick={handleOpenCreate}>
            <Plus className="size-4" />
            Add Category
          </Button>
        }
      />

      <Card className="rounded-xl">
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search categories..."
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
            data={filtered}
            isLoading={isLoading}
            isError={isError}
            error={error}
            onRetry={refetch}
            emptyIcon={FolderKanban}
            emptyTitle="No categories found"
            emptyDescription="Create your first menu category to start adding items."
            emptyAction={
              <Button size="sm" onClick={handleOpenCreate}>
                <Plus className="size-4" />
                Add Category
              </Button>
            }
          />
        </CardContent>
      </Card>

      <CategoryFormDialog open={formOpen} onOpenChange={setFormOpen} category={editing} />

      <ConfirmDialog
        open={Boolean(deleting)}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete Category"
        description={
          deleting
            ? `Are you sure you want to delete "${deleting.name}"? Categories with menu items cannot be deleted.`
            : ''
        }
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
