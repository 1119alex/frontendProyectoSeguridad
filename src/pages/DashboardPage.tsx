import { Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { useAuthStore } from '../store/authStore';

interface Module {
  name: string;
  path: string;
  icon: string;
  requiredPermissions: string[];
  color: string;
}

const modules: Module[] = [
  { name: 'Productos', path: '/productos', icon: '📦', requiredPermissions: ['productos:list', 'productos:read'], color: 'bg-blue-500' },
  { name: 'Categorías', path: '/categorias', icon: '🏷️', requiredPermissions: ['productos:list'], color: 'bg-green-500' },
  { name: 'Inventario Tienda', path: '/inventario-tienda', icon: '🏪', requiredPermissions: ['inventario:list', 'inventario:read'], color: 'bg-purple-500' },
  { name: 'Inventario Almacén', path: '/inventario-almacen', icon: '🏭', requiredPermissions: ['inventario:list', 'inventario:read'], color: 'bg-indigo-500' },
  { name: 'Ventas', path: '/ventas', icon: '💰', requiredPermissions: ['ventas:list', 'ventas:read'], color: 'bg-yellow-500' },
  { name: 'Compras', path: '/compras', icon: '🛒', requiredPermissions: ['compras:list', 'compras:read'], color: 'bg-orange-500' },
  { name: 'Transferencias', path: '/transferencias', icon: '🔄', requiredPermissions: ['transferencias:list', 'transferencias:read'], color: 'bg-teal-500' },
  { name: 'Movimientos', path: '/movimientos', icon: '📊', requiredPermissions: ['movimientos:list', 'movimientos:read'], color: 'bg-pink-500' },
  { name: 'Clientes', path: '/clientes', icon: '👥', requiredPermissions: ['ventas:read'], color: 'bg-cyan-500' },
  { name: 'Proveedores', path: '/proveedores', icon: '🏢', requiredPermissions: ['compras:read'], color: 'bg-red-500' },
  { name: 'Empleados', path: '/empleados', icon: '👔', requiredPermissions: ['usuarios:list', 'usuarios:read'], color: 'bg-gray-500' },
  { name: 'Tiendas', path: '/tiendas', icon: '🏬', requiredPermissions: ['tiendas:list', 'tiendas:read'], color: 'bg-blue-600' },
  { name: 'Almacenes', path: '/almacenes', icon: '📍', requiredPermissions: ['almacenes:list', 'almacenes:read'], color: 'bg-green-600' },
  { name: 'Usuarios', path: '/usuarios', icon: '🔐', requiredPermissions: ['usuarios:list', 'usuarios:read'], color: 'bg-purple-600' },
  { name: 'Roles', path: '/roles', icon: '🎭', requiredPermissions: ['usuarios:list'], color: 'bg-indigo-600' },
];

export const DashboardPage = () => {
  const { hasAnyPermission, user } = useAuthStore();

  const availableModules = modules.filter(module =>
    hasAnyPermission(...module.requiredPermissions)
  );

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            Bienvenido, {user?.username}
          </h2>
          <p className="text-gray-600">
            Tienes acceso a {availableModules.length} módulos
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {availableModules.map((module) => (
            <Link
              key={module.path}
              to={module.path}
              className="group"
            >
              <div className={`${module.color} hover:opacity-90 transition rounded-lg shadow-lg p-6 text-white transform hover:scale-105 duration-200`}>
                <div className="text-5xl mb-3">{module.icon}</div>
                <h3 className="text-xl font-bold mb-2">{module.name}</h3>
                <p className="text-sm opacity-90">
                  Click para acceder →
                </p>
              </div>
            </Link>
          ))}
        </div>

        {availableModules.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-6 py-4 rounded-lg text-center">
            <p className="font-semibold">No tienes permisos para acceder a ningún módulo</p>
            <p className="text-sm mt-2">Contacta al administrador para solicitar acceso</p>
          </div>
        )}

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-bold text-blue-800 mb-3">🔒 Tríada CIA Implementada</h3>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="font-semibold text-blue-700">Confidencialidad</p>
              <ul className="text-gray-700 mt-1 space-y-1">
                <li>✅ JWT Authentication</li>
                <li>✅ MFA (TOTP)</li>
                <li>✅ RBAC con permisos</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-blue-700">Integridad</p>
              <ul className="text-gray-700 mt-1 space-y-1">
                <li>✅ Validación de datos</li>
                <li>✅ Transacciones atómicas</li>
                <li>✅ Auditoría completa</li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-blue-700">Disponibilidad</p>
              <ul className="text-gray-700 mt-1 space-y-1">
                <li>✅ Rate limiting</li>
                <li>✅ Error handling</li>
                <li>✅ Account lockout</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
