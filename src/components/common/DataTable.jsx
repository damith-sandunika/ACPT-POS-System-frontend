import { useState } from 'react'
import { flexRender } from '@tanstack/react-table'
import {
  useLegacyTable,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
} from '@tanstack/react-table/legacy'
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { EmptyState } from './EmptyState'
import { ErrorState } from './ErrorState'
import { cn } from '@/lib/utils'

export function DataTable({
  columns,
  data = [],
  isLoading = false,
  isError = false,
  error,
  onRetry,
  emptyTitle = 'No records found',
  emptyDescription,
  emptyIcon,
  emptyAction,
  manualPagination = false,
  page = 0,
  pageSize = 15,
  totalPages = 1,
  totalElements,
  onPageChange,
  onRowClick,
  className,
}) {
  const [sorting, setSorting] = useState([])
  const [clientPagination, setClientPagination] = useState({
    pageIndex: 0,
    pageSize,
  })

  const table = useLegacyTable({
    data,
    columns,
    state: {
      sorting,
      ...(manualPagination ? {} : { pagination: clientPagination }),
    },
    onSortingChange: setSorting,
    ...(manualPagination ? {} : { onPaginationChange: setClientPagination }),
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    ...(manualPagination ? {} : { getPaginationRowModel: getPaginationRowModel() }),
    manualPagination,
    pageCount: manualPagination ? totalPages : undefined,
  })

  if (isError) {
    return (
      <ErrorState
        message={error?.message || 'Failed to load data.'}
        onRetry={onRetry}
      />
    )
  }

  const currentPage = manualPagination ? page : table.getState().pagination.pageIndex
  const pageCount = manualPagination ? Math.max(totalPages, 1) : Math.max(table.getPageCount(), 1)
  const totalCount = manualPagination ? (totalElements ?? data.length) : data.length
  const canPrev = manualPagination ? currentPage > 0 : table.getCanPreviousPage()
  const canNext = manualPagination ? currentPage + 1 < pageCount : table.getCanNextPage()

  const goPrev = () => {
    if (manualPagination) onPageChange?.(Math.max(0, currentPage - 1))
    else table.previousPage()
  }

  const goNext = () => {
    if (manualPagination) onPageChange?.(Math.min(pageCount - 1, currentPage + 1))
    else table.nextPage()
  }

  const rows = table.getRowModel().rows

  return (
    <div className={cn('space-y-3', className)}>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-muted/40 hover:bg-muted/40">
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort()
                  const sorted = header.column.getIsSorted()
                  const metaClass = header.column.columnDef.meta?.headerClassName
                  return (
                    <TableHead key={header.id} className={cn('whitespace-nowrap', metaClass)}>
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className={cn(
                            'inline-flex items-center gap-1 font-medium text-foreground/80 hover:text-foreground transition-colors',
                            header.column.columnDef.meta?.align === 'right' && 'ml-auto'
                          )}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === 'asc' ? (
                            <ArrowUp className="size-3.5" />
                          ) : sorted === 'desc' ? (
                            <ArrowDown className="size-3.5" />
                          ) : (
                            <ArrowUpDown className="size-3.5 opacity-40" />
                          )}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 6 }).map((_, idx) => (
                <TableRow key={`skeleton-${idx}`}>
                  {columns.map((col, cIdx) => (
                    <TableCell key={col.id || col.accessorKey || cIdx}>
                      <Skeleton className="h-5 w-full max-w-[160px]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="p-6">
                  <EmptyState
                    icon={emptyIcon}
                    title={emptyTitle}
                    description={emptyDescription}
                    action={emptyAction}
                    className="border-0 bg-transparent py-6"
                  />
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  className={cn(onRowClick && 'cursor-pointer')}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell
                      key={cell.id}
                      className={cn(cell.column.columnDef.meta?.cellClassName)}
                    >
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {!isLoading && totalCount > 0 && pageCount > 1 && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground">
          <span>
            Showing page <strong className="text-foreground">{currentPage + 1}</strong> of{' '}
            <strong className="text-foreground">{pageCount}</strong> ({totalCount} total)
          </span>
          <div className="flex items-center gap-1.5">
            <Button
              variant="outline"
              size="sm"
              onClick={goPrev}
              disabled={!canPrev}
              aria-label="Previous page"
            >
              <ChevronLeft className="size-4" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goNext}
              disabled={!canNext}
              aria-label="Next page"
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
