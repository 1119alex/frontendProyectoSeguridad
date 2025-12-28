import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ModulePage } from './pages/ModulePage';
import { MfaSetupPage } from './pages/MfaSetupPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { useAuthStore } from './store/authStore';
import { ProductsPage } from './pages/products/ProductsPage';
import { EmployeesPage } from './pages/employees/EmployeesPage';
import { CategoriesPage } from './pages/categories/CategoriesPage';
import { CustomersPage } from './pages/customers/CustomersPage';
import { SuppliersPage } from './pages/suppliers/SuppliersPage';
import { StoresPage } from './pages/stores/StoresPage';
import { WarehousesPage } from './pages/warehouses/WarehousesPage';
import { UsersPage } from './pages/users/UsersPage';
import { RolesPage } from './pages/roles/RolesPage';
import { SalesPage } from './pages/sales/SalesPage';
import { PurchasesPage } from './pages/purchases/PurchasesPage';
import { TransfersPage } from './pages/transfers/TransfersPage';
import { StoreInventoryPage } from './pages/store-inventory/StoreInventoryPage';
import { WarehouseInventoryPage } from './pages/warehouse-inventory/WarehouseInventoryPage';

function App() {
  const { isAuthenticated } = useAuthStore();

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/dashboard" /> : <LoginPage />}
        />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/productos"
          element={
            <ProtectedRoute requiredPermissions={['productos:list', 'productos:read']}>
              <ProductsPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/categorias"
          element={
            <ProtectedRoute requiredPermissions={['productos:list', 'productos:read']}>
              <CategoriesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/inventario-tienda"
          element={
            <ProtectedRoute requiredPermissions={['inventario:list', 'inventario:read']}>
              <StoreInventoryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/inventario-almacen"
          element={
            <ProtectedRoute requiredPermissions={['inventario:list', 'inventario:read']}>
              <WarehouseInventoryPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/ventas"
          element={
            <ProtectedRoute requiredPermissions={['ventas:list', 'ventas:read']}>
              <SalesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/compras"
          element={
            <ProtectedRoute requiredPermissions={['compras:list', 'compras:read']}>
              <PurchasesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/transferencias"
          element={
            <ProtectedRoute requiredPermissions={['transferencias:list', 'transferencias:read']}>
              <TransfersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/movimientos"
          element={
            <ProtectedRoute requiredPermissions={['movimientos:list', 'movimientos:read']}>
              <ModulePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/clientes"
          element={
            <ProtectedRoute requiredPermissions={['ventas:read']}>
              <CustomersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/proveedores"
          element={
            <ProtectedRoute requiredPermissions={['compras:read']}>
              <SuppliersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/empleados"
          element={
            <ProtectedRoute requiredPermissions={['empleados:list', 'empleados:read']}>
              <EmployeesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/tiendas"
          element={
            <ProtectedRoute requiredPermissions={['ventas:read']}>
              <StoresPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/almacenes"
          element={
            <ProtectedRoute requiredPermissions={['inventario:read']}>
              <WarehousesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/usuarios"
          element={
            <ProtectedRoute requiredPermissions={['usuarios:list', 'usuarios:read']}>
              <UsersPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/roles"
          element={
            <ProtectedRoute requiredPermissions={['usuarios:list']}>
              <RolesPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mfa"
          element={
            <ProtectedRoute>
              <MfaSetupPage />
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
