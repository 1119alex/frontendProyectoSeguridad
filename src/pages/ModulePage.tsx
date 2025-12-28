import { useParams, Link } from 'react-router-dom';
import { Navbar } from '../components/Navbar';

const moduleInfo: Record<string, { title: string; icon: string; description: string }> = {
  productos: { title: 'Gestión de Productos', icon: '📦', description: 'Administra el catálogo de productos' },
  categorias: { title: 'Gestión de Categorías', icon: '🏷️', description: 'Organiza productos por categorías' },
  'inventario-tienda': { title: 'Inventario de Tiendas', icon: '🏪', description: 'Control de stock en tiendas' },
  'inventario-almacen': { title: 'Inventario de Almacenes', icon: '🏭', description: 'Control de stock en almacenes' },
  ventas: { title: 'Gestión de Ventas', icon: '💰', description: 'Registro y consulta de ventas' },
  compras: { title: 'Gestión de Compras', icon: '🛒', description: 'Órdenes de compra a proveedores' },
  transferencias: { title: 'Gestión de Transferencias', icon: '🔄', description: 'Movimientos entre ubicaciones' },
  movimientos: { title: 'Movimientos de Inventario', icon: '📊', description: 'Historial de movimientos' },
  clientes: { title: 'Gestión de Clientes', icon: '👥', description: 'Base de datos de clientes' },
  proveedores: { title: 'Gestión de Proveedores', icon: '🏢', description: 'Base de datos de proveedores' },
  empleados: { title: 'Gestión de Empleados', icon: '👔', description: 'Administración de empleados' },
  tiendas: { title: 'Gestión de Tiendas', icon: '🏬', description: 'Configuración de tiendas' },
  almacenes: { title: 'Gestión de Almacenes', icon: '📍', description: 'Configuración de almacenes' },
  usuarios: { title: 'Gestión de Usuarios', icon: '🔐', description: 'Administración de usuarios del sistema' },
  roles: { title: 'Gestión de Roles', icon: '🎭', description: 'Configuración de roles y permisos' },
};

export const ModulePage = () => {
  const { module } = useParams<{ module: string }>();
  const info = module ? moduleInfo[module] : null;

  if (!info) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Módulo no encontrado</h2>
            <Link to="/dashboard" className="text-blue-500 hover:underline">
              Volver al Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-8">
          <div className="flex items-center mb-6">
            <div className="text-6xl mr-4">{info.icon}</div>
            <div>
              <h1 className="text-3xl font-bold text-gray-800">{info.title}</h1>
              <p className="text-gray-600 mt-1">{info.description}</p>
            </div>
          </div>

          <div className="border-t pt-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-blue-800 mb-2">✅ Módulo Protegido</h3>
              <p className="text-sm text-gray-700">
                Has accedido exitosamente a este módulo porque tu usuario tiene los permisos necesarios.
                Esto demuestra el funcionamiento del <strong>Control de Acceso Basado en Roles (RBAC)</strong>.
              </p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-green-800 mb-2">🔒 Características de Seguridad</h3>
              <ul className="text-sm text-gray-700 space-y-2">
                <li><strong>Confidencialidad:</strong> Solo usuarios autenticados con permisos pueden acceder</li>
                <li><strong>Integridad:</strong> Todas las operaciones son validadas y auditadas</li>
                <li><strong>Disponibilidad:</strong> Sistema protegido contra ataques de fuerza bruta</li>
              </ul>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-gray-800 mb-3">Funcionalidades Disponibles</h3>
              <div className="grid md:grid-cols-2 gap-3">
                <div className="flex items-center space-x-2 text-gray-600">
                  <span className="text-green-500">✓</span>
                  <span>Consultar registros</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <span className="text-green-500">✓</span>
                  <span>Crear nuevos registros</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <span className="text-green-500">✓</span>
                  <span>Modificar información</span>
                </div>
                <div className="flex items-center space-x-2 text-gray-600">
                  <span className="text-green-500">✓</span>
                  <span>Generar reportes</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-between">
            <Link
              to="/dashboard"
              className="bg-gray-500 text-white px-6 py-2 rounded hover:bg-gray-600 transition"
            >
              ← Volver al Dashboard
            </Link>
            <button
              className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600 transition"
              onClick={() => alert('Funcionalidad CRUD no implementada en esta demo')}
            >
              Ver Lista
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
