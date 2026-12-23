import { useState } from 'react'
import { Pencil, Plus, Power, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { StatusBadge } from '@/components/common/StatusBadge'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Skeleton } from '@/components/ui/skeleton'
import { useDeleteTable, useTables, useUpdateTable } from '@/hooks/queries/useTables'
import { TableFormDialog } from './TableFormDialog'

export function ManageTablesDialog({ open, onOpenChange }) {
  const { data: tables = [], isLoading } = useTables()
  const updateMutation = useUpdateTable()
  const deleteMutation = useDeleteTable()

  const [formOpen, setFormOpen] = useState(false)
  const [editingTable, setEditingTable] = useState(null)
  const [deletingTable, setDeletingTable] = useState(null)

  const handleOpenCreate = () => {
    setEditingTable(null)
    setFormOpen(true)
  }

  const handleOpenEdit = (table) => {
    setEditingTable(table)
    setFormOpen(true)
  }

  const handleToggleActive = async (table) => {
    try {
      await updateMutation.mutateAsync({
        id: table.id,
        payload: {
          name: table.name,
          capacity: table.capacity,
          area: table.area || null,
          displayOrder: table.displayOrder ?? 0,
          active: !table.active,
        },
      })
      toast.success(
        `Table "${table.name}" ${!table.active ? 'activated' : 'deactivated'}`
      )
    } catch (err) {
      toast.error(err?.message || 'Failed to update table status')
    }
  }

  const handleConfirmDelete = async () => {
    if (!deletingTable) return
    try {
      await deleteMutation.mutateAsync(deletingTable.id)
      toast.success(`Table "${deletingTable.name}" deleted`)
      setDeletingTable(null)
    } catch (err) {
      toast.error(err?.message || 'Cannot delete table (it may be in use)')
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl max-h-[88vh] flex flex-col">
          <DialogHeader className="flex flex-row items-start justify-between gap-4 pr-6">
            <div>
              <DialogTitle>Manage Tables</DialogTitle>
              <DialogDescription>
                Add, edit, deactivate, or delete restaurant tables. Tables linked to orders
                cannot be deleted—deactivate them instead.
              </DialogDescription>
            </div>
            <Button size="sm" onClick={handleOpenCreate} className="shrink-0">
              <Plus className="size-4" />
              Add Table
            </Button>
          </DialogHeader>

          <ScrollArea className="max-h-[60vh] rounded-lg border">
            {isLoading ? (
              <div className="space-y-2 p-4">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : tables.length === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No tables configured yet. Click &ldquo;Add Table&rdquo; to create your first
                table.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40">
                    <TableHead>Name</TableHead>
                    <TableHead>Area</TableHead>
                    <TableHead className="text-right">Capacity</TableHead>
                    <TableHead className="text-right">Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tables.map((t) => (
                    <TableRow key={t.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <span>{t.name}</span>
                          {t.occupied && (
                            <Badge
                              variant="outline"
                              className="bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30 text-[10px]"
                            >
                              Occupied
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{t.area || 'General'}</Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Users className="size-3 text-muted-foreground" />
                          {t.capacity}
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums text-muted-foreground">
                        {t.displayOrder}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={t.active} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`Edit ${t.name}`}
                            onClick={() => handleOpenEdit(t)}
                          >
                            <Pencil className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            aria-label={`${t.active ? 'Deactivate' : 'Activate'} ${t.name}`}
                            onClick={() => handleToggleActive(t)}
                            disabled={updateMutation.isPending}
                          >
                            <Power className="size-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            className="text-muted-foreground hover:text-destructive"
                            aria-label={`Delete ${t.name}`}
                            onClick={() => setDeletingTable(t)}
                            disabled={t.occupied}
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      <TableFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        table={editingTable}
      />

      <ConfirmDialog
        open={Boolean(deletingTable)}
        onOpenChange={(isOpen) => !isOpen && setDeletingTable(null)}
        title={`Delete table "${deletingTable?.name}"?`}
        description="This action cannot be undone. Tables that have existing orders cannot be deleted—deactivate them instead."
        confirmLabel="Delete Table"
        variant="destructive"
        isPending={deleteMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  )
}
