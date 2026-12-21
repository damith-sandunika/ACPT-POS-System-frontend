import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '@/routes/ProtectedRoute'
import { RoleRoute } from '@/routes/RoleRoute'
import { AppLayout } from '@/components/layout/AppLayout'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { LoginPage } from '@/pages/auth/LoginPage'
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
  return <PlaceholderPage title="Dashboard" description="Overview of today's restaurant performance" />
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
          <Route
            path="/pos"
            element={<PlaceholderPage title="POS Terminal" description="Create and pay orders" />}
          />
          <Route
            path="/orders"
            element={<PlaceholderPage title="Orders" description="View and manage orders" />}
          />
          <Route
            path="/orders/:id"
            element={<PlaceholderPage title="Order Details" description="Inspect order and receipt" />}
          />
          <Route
            path="/customers"
            element={<PlaceholderPage title="Customers" description="Manage restaurant customers" />}
          />
          <Route
            path="/customers/:id"
            element={<PlaceholderPage title="Customer Profile" description="Customer details and history" />}
          />

          <Route element={<RoleRoute roles={[ROLES.ADMIN]} />}>
            <Route
              path="/items"
              element={<PlaceholderPage title="Menu Items" description="Manage menu items and recipes" />}
            />
            <Route
              path="/categories"
              element={<PlaceholderPage title="Categories" description="Organize menu categories" />}
            />
            <Route
              path="/ingredients"
              element={<PlaceholderPage title="Ingredients & Stock" description="Track inventory levels" />}
            />
            <Route
              path="/reports/low-stock"
              element={<PlaceholderPage title="Low Stock Report" description="Ingredients below reorder level" />}
            />
            <Route
              path="/reports/revenue"
              element={<PlaceholderPage title="Revenue & Profit Reports" description="Daily, weekly, and monthly analysis" />}
            />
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
