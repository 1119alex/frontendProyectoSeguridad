import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Icons } from '../../components/Icons';
import { ActionButtons, ActionButtonsMobile } from '../../components/ActionButtons';
import { useAuthStore } from '../../store/authStore';
import { productsApi } from '../../api/products';
import { categoriesApi } from '../../api/categories';
import type { Product, Category, CreateProductDto, UpdateProductDto, ProductFormData } from '../../types/product.types';

type ModalMode = 'create' | 'edit' | 'view' | null;

export const ProductsPage = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuthStore();

  // Estados principales
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados de filtrado
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState<boolean | null>(null);

  // Estados del modal
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Permisos
  const canCreate = hasPermission('productos:create');
  const canUpdate = hasPermission('productos:update');
  const canDelete = hasPermission('productos:delete');

  // Formulario
  const [formData, setFormData] = useState<ProductFormData>({
    sku: '',
    barcode: '',
    name: '',
    description: '',
    categoryId: '',
    costPrice: '',
    salePrice: '',
    weightKg: '',
    dimensionsCm: '',
    minStock: '0',
    maxStock: '',
    reorderPoint: '',
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ProductFormData, string>>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [productsData, categoriesData] = await Promise.all([
        productsApi.getAll(),
        categoriesApi.getAll(),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar datos');
      console.error('Error cargando datos:', err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    resetForm();
    setModalMode('create');
  };

  const openEditModal = (product: Product) => {
    setSelectedProduct(product);
    setFormData({
      sku: product.sku,
      barcode: product.barcode || '',
      name: product.name,
      description: product.description || '',
      categoryId: product.category?.id.toString() || '',
      costPrice: product.costPrice.toString(),
      salePrice: product.salePrice.toString(),
      weightKg: product.weightKg?.toString() || '',
      dimensionsCm: product.dimensionsCm || '',
      minStock: product.minStock.toString(),
      maxStock: product.maxStock?.toString() || '',
      reorderPoint: product.reorderPoint?.toString() || '',
    });
    setModalMode('edit');
  };

  const openViewModal = (product: Product) => {
    setSelectedProduct(product);
    setModalMode('view');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedProduct(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      sku: '',
      barcode: '',
      name: '',
      description: '',
      categoryId: '',
      costPrice: '',
      salePrice: '',
      weightKg: '',
      dimensionsCm: '',
      minStock: '0',
      maxStock: '',
      reorderPoint: '',
    });
    setFormErrors({});
    setFormError(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof ProductFormData]) {
      setFormErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ProductFormData, string>> = {};

    if (!formData.sku.trim()) newErrors.sku = 'SKU es requerido';
    else if (formData.sku.length > 50) newErrors.sku = 'SKU no puede exceder 50 caracteres';

    if (!formData.name.trim()) newErrors.name = 'Nombre es requerido';
    else if (formData.name.length > 200) newErrors.name = 'Nombre no puede exceder 200 caracteres';

    if (!formData.costPrice) newErrors.costPrice = 'Precio de costo es requerido';
    else if (parseFloat(formData.costPrice) < 0) newErrors.costPrice = 'Debe ser mayor o igual a 0';

    if (!formData.salePrice) newErrors.salePrice = 'Precio de venta es requerido';
    else if (parseFloat(formData.salePrice) < 0) newErrors.salePrice = 'Debe ser mayor o igual a 0';

    if (formData.barcode && formData.barcode.length > 100) newErrors.barcode = 'Máximo 100 caracteres';
    if (formData.dimensionsCm && formData.dimensionsCm.length > 50) newErrors.dimensionsCm = 'Máximo 50 caracteres';
    if (formData.weightKg && parseFloat(formData.weightKg) < 0) newErrors.weightKg = 'Debe ser mayor o igual a 0';
    if (formData.minStock && parseInt(formData.minStock) < 0) newErrors.minStock = 'Debe ser mayor o igual a 0';
    if (formData.maxStock && parseInt(formData.maxStock) < 0) newErrors.maxStock = 'Debe ser mayor o igual a 0';
    if (formData.reorderPoint && parseInt(formData.reorderPoint) < 0) newErrors.reorderPoint = 'Debe ser mayor o igual a 0';

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setFormLoading(true);
      setFormError(null);

      const payload: CreateProductDto | UpdateProductDto = {
        sku: formData.sku.trim(),
        name: formData.name.trim(),
        costPrice: parseFloat(formData.costPrice),
        salePrice: parseFloat(formData.salePrice),
      };

      if (formData.barcode.trim()) payload.barcode = formData.barcode.trim();
      if (formData.description.trim()) payload.description = formData.description.trim();
      if (formData.categoryId) payload.categoryId = parseInt(formData.categoryId);
      if (formData.weightKg) payload.weightKg = parseFloat(formData.weightKg);
      if (formData.dimensionsCm.trim()) payload.dimensionsCm = formData.dimensionsCm.trim();
      if (formData.minStock) payload.minStock = parseInt(formData.minStock);
      if (formData.maxStock) payload.maxStock = parseInt(formData.maxStock);
      if (formData.reorderPoint) payload.reorderPoint = parseInt(formData.reorderPoint);

      if (modalMode === 'edit' && selectedProduct) {
        await productsApi.update(selectedProduct.id, payload);
      } else {
        await productsApi.create(payload as CreateProductDto);
      }

      await loadData();
      closeModal();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al guardar producto');
      console.error('Error en formulario:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`¿Estás seguro de eliminar "${product.name}"?`)) return;

    try {
      await productsApi.delete(product.id);
      await loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar producto');
      console.error('Error eliminando:', err);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (product.barcode && product.barcode.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesActive = filterActive === null || product.isActive === filterActive;

    return matchesSearch && matchesActive;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
        <Navbar />
        <div className="flex justify-center items-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-300">Cargando productos...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6 transition-colors">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">📦 Productos</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Gestión completa de productos del inventario</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="bg-gray-500 hover:bg-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 text-white px-4 py-2 rounded transition"
              >
                ← Dashboard
              </button>
              {canCreate && (
                <button
                  onClick={openCreateModal}
                  className="bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-4 py-2 rounded transition"
                >
                  + Nuevo Producto
                </button>
              )}
            </div>
          </div>

          {/* Filtros */}
          <div className="flex gap-4 flex-wrap">
            <input
              type="text"
              placeholder="Buscar por nombre, SKU o código de barras..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 min-w-[300px] px-4 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <select
              value={filterActive === null ? '' : filterActive.toString()}
              onChange={(e) => setFilterActive(e.target.value === '' ? null : e.target.value === 'true')}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">Todos los estados</option>
              <option value="true">Activos</option>
              <option value="false">Inactivos</option>
            </select>
          </div>

          <div className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            Mostrando {filteredProducts.length} de {products.length} productos
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        {/* Tabla */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <div className="text-gray-400 text-6xl mb-4">📦</div>
            <p className="text-gray-600 dark:text-gray-300 text-lg">No se encontraron productos</p>
            {canCreate && (
              <button
                onClick={openCreateModal}
                className="mt-4 bg-blue-500 hover:bg-blue-600 dark:bg-blue-600 dark:hover:bg-blue-700 text-white px-6 py-2 rounded transition"
              >
                Crear primer producto
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-colors">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">SKU</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Producto</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Categoría</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Precio Costo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Precio Venta</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Stock Min</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Estado</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{product.sku}</div>
                        {product.barcode && <div className="text-xs text-gray-500 dark:text-gray-400">{product.barcode}</div>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{product.name}</div>
                        {product.description && <div className="text-xs text-gray-500 dark:text-gray-400 line-clamp-1">{product.description}</div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {product.category ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                            {product.category.name}
                          </span>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-500 text-sm">Sin categoría</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">${Number(product.costPrice).toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600 dark:text-green-400">${Number(product.salePrice).toFixed(2)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{product.minStock}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {product.isActive ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400">Activo</span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400">Inactivo</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <ActionButtons
                          onView={() => openViewModal(product)}
                          onEdit={canUpdate ? () => openEditModal(product) : undefined}
                          onDelete={canDelete ? () => handleDelete(product) : undefined}
                          showView={true}
                          showEdit={canUpdate}
                          showDelete={canDelete}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {modalMode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto transition-colors">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                {modalMode === 'create' && 'Nuevo Producto'}
                {modalMode === 'edit' && 'Editar Producto'}
                {modalMode === 'view' && 'Detalle del Producto'}
              </h2>
              <button onClick={closeModal} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl">&times;</button>
            </div>

            {modalMode === 'view' && selectedProduct ? (
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-gray-900 dark:text-white">
                  <div><strong className="text-gray-700 dark:text-gray-300">SKU:</strong> {selectedProduct.sku}</div>
                  <div><strong className="text-gray-700 dark:text-gray-300">Código Barras:</strong> {selectedProduct.barcode || 'N/A'}</div>
                  <div className="md:col-span-2"><strong className="text-gray-700 dark:text-gray-300">Nombre:</strong> {selectedProduct.name}</div>
                  <div className="md:col-span-2"><strong className="text-gray-700 dark:text-gray-300">Descripción:</strong> {selectedProduct.description || 'N/A'}</div>
                  <div><strong className="text-gray-700 dark:text-gray-300">Categoría:</strong> {selectedProduct.category?.name || 'Sin categoría'}</div>
                  <div><strong className="text-gray-700 dark:text-gray-300">Estado:</strong> {selectedProduct.isActive ? '✅ Activo' : '❌ Inactivo'}</div>
                  <div><strong className="text-gray-700 dark:text-gray-300">Precio Costo:</strong> ${Number(selectedProduct.costPrice).toFixed(2)}</div>
                  <div><strong className="text-gray-700 dark:text-gray-300">Precio Venta:</strong> ${Number(selectedProduct.salePrice).toFixed(2)}</div>
                  <div><strong className="text-gray-700 dark:text-gray-300">Peso:</strong> {selectedProduct.weightKg ? `${selectedProduct.weightKg} kg` : 'N/A'}</div>
                  <div><strong className="text-gray-700 dark:text-gray-300">Dimensiones:</strong> {selectedProduct.dimensionsCm || 'N/A'}</div>
                  <div><strong className="text-gray-700 dark:text-gray-300">Stock Mínimo:</strong> {selectedProduct.minStock}</div>
                  <div><strong className="text-gray-700 dark:text-gray-300">Stock Máximo:</strong> {selectedProduct.maxStock || 'N/A'}</div>
                  <div><strong className="text-gray-700 dark:text-gray-300">Punto Reorden:</strong> {selectedProduct.reorderPoint || 'N/A'}</div>
                </div>
                <div className="mt-6 flex justify-end gap-2">
                  {canUpdate && (
                    <button onClick={() => { closeModal(); openEditModal(selectedProduct); }} className="bg-green-500 hover:bg-green-600 dark:bg-green-600 dark:hover:bg-green-700 text-white px-4 py-2 rounded transition">
                      Editar
                    </button>
                  )}
                  <button onClick={closeModal} className="bg-gray-500 hover:bg-gray-600 dark:bg-gray-700 dark:hover:bg-gray-600 text-white px-4 py-2 rounded transition">Cerrar</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6">
                {formError && <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded mb-4">{formError}</div>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">SKU <span className="text-red-500">*</span></label>
                    <input type="text" name="sku" value={formData.sku} onChange={handleInputChange} maxLength={50} className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${formErrors.sku ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.sku && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{formErrors.sku}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Código de Barras</label>
                    <input type="text" name="barcode" value={formData.barcode} onChange={handleInputChange} maxLength={100} className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${formErrors.barcode ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.barcode && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{formErrors.barcode}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre <span className="text-red-500">*</span></label>
                    <input type="text" name="name" value={formData.name} onChange={handleInputChange} maxLength={200} className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${formErrors.name ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.name && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{formErrors.name}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descripción</label>
                    <textarea name="description" value={formData.description} onChange={handleInputChange} rows={2} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Categoría</label>
                    <select name="categoryId" value={formData.categoryId} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                      <option value="">Sin categoría</option>
                      {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Peso (kg)</label>
                    <input type="number" name="weightKg" value={formData.weightKg} onChange={handleInputChange} step="0.001" min="0" className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${formErrors.weightKg ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.weightKg && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{formErrors.weightKg}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dimensiones (LxWxH cm)</label>
                    <input type="text" name="dimensionsCm" value={formData.dimensionsCm} onChange={handleInputChange} maxLength={50} className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${formErrors.dimensionsCm ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} placeholder="Ej: 35x25x2" />
                    {formErrors.dimensionsCm && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{formErrors.dimensionsCm}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Precio Costo <span className="text-red-500">*</span></label>
                    <input type="number" name="costPrice" value={formData.costPrice} onChange={handleInputChange} step="0.01" min="0" className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${formErrors.costPrice ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.costPrice && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{formErrors.costPrice}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Precio Venta <span className="text-red-500">*</span></label>
                    <input type="number" name="salePrice" value={formData.salePrice} onChange={handleInputChange} step="0.01" min="0" className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${formErrors.salePrice ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.salePrice && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{formErrors.salePrice}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock Mínimo</label>
                    <input type="number" name="minStock" value={formData.minStock} onChange={handleInputChange} min="0" className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${formErrors.minStock ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.minStock && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{formErrors.minStock}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Stock Máximo</label>
                    <input type="number" name="maxStock" value={formData.maxStock} onChange={handleInputChange} min="0" className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${formErrors.maxStock ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.maxStock && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{formErrors.maxStock}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Punto de Reorden</label>
                    <input type="number" name="reorderPoint" value={formData.reorderPoint} onChange={handleInputChange} min="0" className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white ${formErrors.reorderPoint ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.reorderPoint && <p className="text-red-500 dark:text-red-400 text-sm mt-1">{formErrors.reorderPoint}</p>}
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <button type="button" onClick={closeModal} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancelar</button>
                  <button type="submit" disabled={formLoading} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50 transition-colors">
                    {formLoading ? 'Guardando...' : modalMode === 'create' ? 'Crear' : 'Actualizar'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
