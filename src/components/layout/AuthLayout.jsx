import { Outlet } from 'react-router-dom'
import { Moon, Sun, UtensilsCrossed } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { Button } from '@/components/ui/button'

export function AuthLayout() {
  const { theme, toggleTheme } = useTheme()

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-background via-background to-accent/40 p-4">
      <div className="absolute top-4 right-4">
        <Button
          variant="outline"
          size="icon"
          onClick={toggleTheme}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="size-4" /> : <Moon className="size-4" />}
        </Button>
      </div>

      <div className="mb-6 flex items-center gap-3">
        <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
          <UtensilsCrossed className="size-6" />
        </div>
        <div>
          <p className="text-xl font-bold tracking-tight text-foreground">Restaurant POS</p>
          <p className="text-xs text-muted-foreground">Point of Sale &amp; Kitchen Inventory</p>
        </div>
      </div>

      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </div>
  )
}
