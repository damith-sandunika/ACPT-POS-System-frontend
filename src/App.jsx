import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { RoleRoute } from '@/routes/RoleRoute'
import { AppLayout } from '@/components/layout/AppLayout'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { LoginPage } from '@/pages/auth/LoginPage'
import { DashboardPage } from '@/pages/dashboard/DashboardPage'
import { PosPage } from '@/pages/pos/PosPage'
import { OrdersPage } from '@/pages/orders/OrdersPage'
import { OrderDetailsPage } from '@/pages/orders/OrderDetailsPage'
import { CustomersPage } from '@/pages/customers/CustomersPage'
import { CustomerDetailsPage } from '@/pages/customers/CustomerDetailsPage'
import { CategoriesPage } from '@/pages/categories/CategoriesPage'
import { ItemsPage } from '@/pages/items/ItemsPage'
import { IngredientsPage } from '@/pages/ingredients/IngredientsPage'
import { LowStockReportPage } from '@/pages/reports/LowStockReportPage'
import { RevenueReportPage } from '@/pages/reports/RevenueReportPage'
import { NotFoundPage } from '@/pages/errors/NotFoundPage'
import { ForbiddenPage } from '@/pages/errors/ForbiddenPage'
import { PageHeader } from '@/components/common/PageHeader'
import { useAuth } from '@/hooks/useAuth'
import { ROLES } from '@/lib/constants'

function HomeRoute() {
  const { user } = useAuth()
  if (user?.role === ROLES.CASHIER) {
    return <Navigate to="/pos" replace />
  }
  return <DashboardPage />
}

function PlaceholderPage({ title, description }) {
  return (
    <div className="space-y-6">
      <PageHeader title={title} description={description} />
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomeRoute />} />
          <Route path="/pos" element={<PosPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/:id" element={<OrderDetailsPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customers/:id" element={<CustomerDetailsPage />} />

          <Route element={<RoleRoute roles={[ROLES.ADMIN]} />}>
            <Route path="/items" element={<ItemsPage />} />
            <Route path="/categories" element={<CategoriesPage />} />
            <Route path="/ingredients" element={<IngredientsPage />} />
            <Route path="/reports/low-stock" element={<LowStockReportPage />} />
            <Route path="/reports/revenue" element={<RevenueReportPage />} />
            <Route
              path="/users"
              element={<PlaceholderPage title="Users" description="Manage staff accounts" />}
            />
            <Route
              path="/settings"
              element={<PlaceholderPage title="Settings" description="Shop, receipt, and POS preferences" />}
            />
          </Route>

          <Route path="/403" element={<ForbiddenPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
    </Routes>
  )
}
