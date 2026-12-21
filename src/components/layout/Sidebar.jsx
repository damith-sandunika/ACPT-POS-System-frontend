import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingCart,
  Armchair,
  Wallet,
  ReceiptText,
  Users,
  Utensils,
  FolderKanban,
  Package,
  Truck,
  AlertTriangle,
  BarChart3,
  UserCog,
  Settings,
  UtensilsCrossed,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { ROLES } from '@/lib/constants'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const NAV_GROUPS = [
  {
    label: 'Operations',
    items: [
      { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: [ROLES.ADMIN], end: true },
      { to: '/pos', label: 'POS Terminal', icon: ShoppingCart, roles: [ROLES.ADMIN, ROLES.CASHIER] },
      { to: '/tables', label: 'Tables', icon: Armchair, roles: [ROLES.ADMIN, ROLES.CASHIER] },
      { to: '/shifts', label: 'Shifts', icon: Wallet, roles: [ROLES.ADMIN, ROLES.CASHIER] },
      { to: '/orders', label: 'Orders', icon: ReceiptText, roles: [ROLES.ADMIN, ROLES.CASHIER] },
      { to: '/customers', label: 'Customers', icon: Users, roles: [ROLES.ADMIN, ROLES.CASHIER] },
    ],
  },
  {
    label: 'Menu & Stock',
    items: [
      { to: '/items', label: 'Menu Items', icon: Utensils, roles: [ROLES.ADMIN] },
      { to: '/categories', label: 'Categories', icon: FolderKanban, roles: [ROLES.ADMIN] },
      { to: '/ingredients', label: 'Ingredients', icon: Package, roles: [ROLES.ADMIN] },
      { to: '/suppliers', label: 'Suppliers', icon: Truck, roles: [ROLES.ADMIN] },
    ],
  },
  {
    label: 'Reports',
    items: [
      { to: '/reports/revenue', label: 'Revenue & Profit', icon: BarChart3, roles: [ROLES.ADMIN] },
      { to: '/reports/low-stock', label: 'Low Stock', icon: AlertTriangle, roles: [ROLES.ADMIN] },
    ],
  },
  {
    label: 'Administration',
    items: [
      { to: '/users', label: 'Users', icon: UserCog, roles: [ROLES.ADMIN] },
      { to: '/settings', label: 'Settings', icon: Settings, roles: [ROLES.ADMIN] },
    ],
  },
]

export function Sidebar({ collapsed = false, onToggleCollapse, onNavigate }) {
  const { hasRole } = useAuth()

  return (
    <div className="flex h-full flex-col border-r bg-sidebar text-sidebar-foreground">
      <div
        className={cn(
          'flex h-14 items-center border-b px-3',
          collapsed ? 'justify-center' : 'justify-between'
        )}
      >
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <UtensilsCrossed className="size-4" />
          </div>
          {!collapsed && (
            <div className="truncate">
              <p className="truncate text-sm font-bold tracking-tight">Restaurant POS</p>
              <p className="truncate text-[11px] text-muted-foreground">Sri Lanka</p>
            </div>
          )}
        </div>
        {onToggleCollapse && !collapsed && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleCollapse}
            aria-label="Collapse sidebar"
            className="hidden lg:inline-flex"
          >
            <PanelLeftClose className="size-4" />
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1 px-2 py-3">
        <nav aria-label="Main navigation" className="space-y-4">
          {NAV_GROUPS.map((group) => {
            const visibleItems = group.items.filter((item) => hasRole(item.roles))
            if (visibleItems.length === 0) return null

            return (
              <div key={group.label} className="space-y-1">
                {!collapsed && (
                  <p className="px-2.5 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase">
                    {group.label}
                  </p>
                )}
                {visibleItems.map((item) => {
                  const Icon = item.icon
                  const link = (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      end={item.end}
                      onClick={onNavigate}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors duration-200',
                          collapsed && 'justify-center px-2',
                          isActive
                            ? 'bg-primary text-primary-foreground shadow-xs'
                            : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                        )
                      }
                    >
                      <Icon className="size-4 shrink-0" aria-hidden="true" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </NavLink>
                  )

                  if (collapsed) {
                    return (
                      <Tooltip key={item.to}>
                        <TooltipTrigger render={link} />
                        <TooltipContent side="right">{item.label}</TooltipContent>
                      </Tooltip>
                    )
                  }

                  return link
                })}
              </div>
            )
          })}
        </nav>
      </ScrollArea>

      {onToggleCollapse && collapsed && (
        <div className="flex justify-center border-t p-2">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            className="hidden lg:inline-flex"
          >
            <PanelLeftOpen className="size-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
