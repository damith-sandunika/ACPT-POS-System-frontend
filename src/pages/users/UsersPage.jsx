import { useMemo, useState } from 'react'
import { KeyRound, MoreHorizontal, Pencil, Plus, Power, UserCog } from 'lucide-react'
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
import { useUsers, useUpdateUserStatus } from '@/hooks/queries/useUsers'
import { useAuth } from '@/hooks/useAuth'
import { formatDate } from '@/lib/formatters'
import { ROLES } from '@/lib/constants'
import { UserFormDialog } from './components/UserFormDialog'
import { ResetPasswordDialog } from './components/ResetPasswordDialog'

export function UsersPage() {
  const { user: currentUser } = useAuth()
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [resetting, setResetting] = useState(null)
  const [toggling, setToggling] = useState(null)

  const { data: users = [], isLoading, isError, error, refetch } = useUsers()
  const statusMutation = useUpdateUserStatus()

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      if (roleFilter !== 'ALL' && u.role !== roleFilter) return false
      if (!q) return true
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
      )
    })
  }, [users, search, roleFilter])

  const handleConfirmToggle = async () => {
    if (!toggling) return
    try {
      await statusMutation.mutateAsync({ id: toggling.id, active: !toggling.active })
      toast.success(
        `User @${toggling.username} ${toggling.active ? 'deactivated' : 'activated'}`
      )
      setToggling(null)
    } catch (err) {
      toast.error(err?.message || 'Failed to update user status')
    }
  }

  const columns = useMemo(
    () => [
      {
        accessorKey: 'fullName',
        header: 'Staff Member',
        cell: ({ row }) => (
          <div>
            <p className="font-medium">
              {row.original.fullName}
              {row.original.id === currentUser?.id && (
                <Badge variant="outline" className="ml-2 text-[10px]">
                  You
                </Badge>
              )}
            </p>
            <p className="font-mono text-xs text-muted-foreground">@{row.original.username}</p>
          </div>
        ),
      },
      {
        accessorKey: 'role',
        header: 'Role',
        cell: ({ row }) => (
          <Badge variant={row.original.role === ROLES.ADMIN ? 'default' : 'secondary'}>
            {row.original.role}
          </Badge>
        ),
      },
      {
        accessorKey: 'active',
        header: 'Status',
        cell: ({ row }) => <StatusBadge status={row.original.active} />,
      },
      {
        accessorKey: 'createdAt',
        header: 'Created',
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {formatDate(row.original.createdAt)}
          </span>
        ),
      },
      {
        id: 'actions',
        header: '',
        enableSorting: false,
        meta: { cellClassName: 'text-right w-14' },
        cell: ({ row }) => {
          const u = row.original
          const isSelf = u.id === currentUser?.id
          return (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${u.fullName}`}>
                    <MoreHorizontal className="size-4" />
                  </Button>
                }
              />
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  onClick={() => {
                    setEditing(u)
                    setFormOpen(true)
                  }}
                >
                  <Pencil className="size-4" />
                  Edit User
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setResetting(u)}>
                  <KeyRound className="size-4" />
                  Reset Password
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant={u.active ? 'destructive' : 'default'}
                  disabled={isSelf}
                  onClick={() => setToggling(u)}
                >
                  <Power className="size-4" />
                  {isSelf ? 'Cannot deactivate self' : u.active ? 'Deactivate' : 'Activate'}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )
        },
      },
    ],
    [currentUser?.id]
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage admin and cashier accounts, roles, and password resets."
        actions={
          <Button
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <Plus className="size-4" />
            Add User
          </Button>
        }
      />

      <Card className="rounded-xl">
        <CardContent className="space-y-4 pt-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search by name or username..."
              className="sm:w-72"
            />
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-40">
                <SelectValue>
                  {roleFilter === 'ALL'
                    ? 'All Roles'
                    : roleFilter === ROLES.ADMIN
                      ? 'Admin'
                      : 'Cashier'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Roles</SelectItem>
                <SelectItem value={ROLES.ADMIN}>Admin</SelectItem>
                <SelectItem value={ROLES.CASHIER}>Cashier</SelectItem>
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
            emptyIcon={UserCog}
            emptyTitle="No users found"
            emptyDescription="Add cashier or admin accounts for your team."
            emptyAction={
              <Button
                size="sm"
                onClick={() => {
                  setEditing(null)
                  setFormOpen(true)
                }}
              >
                <Plus className="size-4" />
                Add User
              </Button>
            }
          />
        </CardContent>
      </Card>

      <UserFormDialog open={formOpen} onOpenChange={setFormOpen} user={editing} />
      <ResetPasswordDialog
        open={Boolean(resetting)}
        onOpenChange={(open) => !open && setResetting(null)}
        user={resetting}
      />
      <ConfirmDialog
        open={Boolean(toggling)}
        onOpenChange={(open) => !open && setToggling(null)}
        title={toggling?.active ? 'Deactivate User' : 'Activate User'}
        description={
          toggling
            ? toggling.active
              ? `Deactivate @${toggling.username}? They will no longer be able to log in, while past orders remain intact.`
              : `Re-activate @${toggling.username} so they can log in again?`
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
