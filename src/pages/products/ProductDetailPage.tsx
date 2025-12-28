import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { useAuthStore } from '../../store/authStore';
import { productsApi } from '../../api/products';
import type { Product } from '../../types/product.types';

export const ProductDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { hasPermission } = useAuthStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const canUpdate = hasPermission('productos:update');
  const canDelete = hasPermission('productos:delete');

  useEffect(() => {
    if (id) {
      loadProduct(parseInt(id));
    }
  }, [id]);

  const loadProduct = async (productId: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await productsApi.getById(productId);
      setProduct(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar producto');
      console.error('Error cargando producto:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!product) return;

    if (!window.confirm(`¿Estás seguro de eliminar el producto "${product.name}"?`)) {
      return;
    }

    try {
      await productsApi.delete(product.id);
      navigate('/productos');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar producto');
      console.error('Error eliminando producto:', err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="flex justify-center items-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando producto...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen bg-gray-100">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
            {error || 'Producto no encontrado'}
          </div>
          <button
            onClick={() => navigate('/productos')}
            className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition"
          >
            ← Volver a productos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-3xl font-bold text-gray-800">{product.name}</h1>
                  {product.isActive ? (
                    <span className="px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">
                      Activo
                    </span>
                  ) : (
                    <span className="px-3 py-1 text-sm font-semibold rounded-full bg-red-100 text-red-800">
                      Inactivo
                    </span>
                  )}
                </div>
                <p className="text-gray-600">
                  SKU: <span className="font-semibold">{product.sku}</span>
                </p>
                {product.barcode && (
                  <p className="text-gray-600">
                    Código de barras: <span className="font-semibold">{product.barcode}</span>
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => navigate('/productos')}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition"
                >
                  ← Volver
                </button>
                {canUpdate && (
                  <Link
                    to={`/productos/${product.id}/editar`}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded transition"
                  >
                    ✏️ Editar
                  </Link>
                )}
                {canDelete && (
                  <button
                    onClick={handleDelete}
                    className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition"
                  >
                    🗑️ Eliminar
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Información General */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                📋 Información General
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">Nombre</label>
                  <p className="text-gray-800 font-medium">{product.name}</p>
                </div>
                {product.description && (
                  <div>
                    <label className="text-sm text-gray-600">Descripción</label>
                    <p className="text-gray-800">{product.description}</p>
                  </div>
                )}
                <div>
                  <label className="text-sm text-gray-600">Categoría</label>
                  <p className="text-gray-800">
                    {product.category ? (
                      <span className="px-3 py-1 text-sm font-semibold rounded-full bg-blue-100 text-blue-800">
                        {product.category.name}
                      </span>
                    ) : (
                      <span className="text-gray-400">Sin categoría</span>
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Precios */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                💰 Precios
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">Precio de Costo</label>
                  <p className="text-2xl font-bold text-red-600">
                    ${product.costPrice.toFixed(2)}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Precio de Venta</label>
                  <p className="text-2xl font-bold text-green-600">
                    ${product.salePrice.toFixed(2)}
                  </p>
                </div>
                <div className="pt-3 border-t border-gray-200">
                  <label className="text-sm text-gray-600">Margen de Ganancia</label>
                  <p className="text-xl font-bold text-blue-600">
                    ${(product.salePrice - product.costPrice).toFixed(2)}
                    {' '}
                    <span className="text-sm">
                      ({((product.salePrice - product.costPrice) / product.costPrice * 100).toFixed(1)}%)
                    </span>
                  </p>
                </div>
              </div>
            </div>

            {/* Características Físicas */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                📏 Características Físicas
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">Peso</label>
                  <p className="text-gray-800 font-medium">
                    {product.weightKg !== null ? `${product.weightKg} kg` : <span className="text-gray-400">No especificado</span>}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Dimensiones (LxWxH)</label>
                  <p className="text-gray-800 font-medium">
                    {product.dimensionsCm || <span className="text-gray-400">No especificadas</span>}
                  </p>
                </div>
              </div>
            </div>

            {/* Gestión de Stock */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                📊 Gestión de Stock
              </h2>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">Stock Mínimo</label>
                  <p className="text-gray-800 font-medium">{product.minStock}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Stock Máximo</label>
                  <p className="text-gray-800 font-medium">
                    {product.maxStock !== null ? product.maxStock : <span className="text-gray-400">No especificado</span>}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Punto de Reorden</label>
                  <p className="text-gray-800 font-medium">
                    {product.reorderPoint !== null ? product.reorderPoint : <span className="text-gray-400">No especificado</span>}
                  </p>
                </div>
              </div>
            </div>

            {/* Información del Sistema */}
            <div className="bg-white rounded-lg shadow-md p-6 md:col-span-2">
              <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                🕒 Información del Sistema
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm text-gray-600">ID</label>
                  <p className="text-gray-800 font-medium">{product.id}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Fecha de Creación</label>
                  <p className="text-gray-800 font-medium">
                    {new Date(product.createdAt).toLocaleString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Última Actualización</label>
                  <p className="text-gray-800 font-medium">
                    {new Date(product.updatedAt).toLocaleString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Acciones rápidas */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mt-6">
            <h3 className="text-lg font-bold text-blue-800 mb-3">🔗 Acciones Relacionadas</h3>
            <div className="flex gap-3 flex-wrap">
              <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition">
                Ver Inventario en Tiendas
              </button>
              <button className="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600 transition">
                Ver Inventario en Almacenes
              </button>
              <button className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition">
                Historial de Ventas
              </button>
              <button className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 transition">
                Historial de Compras
              </button>
            </div>
            <p className="text-sm text-gray-600 mt-3">
              Próximamente: integración con módulos de inventario, ventas y compras
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
