import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { productsApi } from '../../api/products';
import { categoriesApi } from '../../api/categories';
import type { Category, ProductFormData, CreateProductDto, UpdateProductDto } from '../../types/product.types';

export const ProductFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;

  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(isEditing);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);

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

  const [errors, setErrors] = useState<Partial<Record<keyof ProductFormData, string>>>({});

  useEffect(() => {
    loadCategories();
    if (isEditing && id) {
      loadProduct(parseInt(id));
    }
  }, [id, isEditing]);

  const loadCategories = async () => {
    try {
      const data = await categoriesApi.getAll();
      setCategories(data);
    } catch (err: any) {
      console.error('Error cargando categorías:', err);
    }
  };

  const loadProduct = async (productId: number) => {
    try {
      setLoadingData(true);
      const product = await productsApi.getById(productId);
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
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar producto');
      console.error('Error cargando producto:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Limpiar error del campo al modificarlo
    if (errors[name as keyof ProductFormData]) {
      setErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof ProductFormData, string>> = {};

    // Validaciones de campos requeridos
    if (!formData.sku.trim()) {
      newErrors.sku = 'SKU es requerido';
    } else if (formData.sku.length > 50) {
      newErrors.sku = 'SKU no puede exceder 50 caracteres';
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Nombre es requerido';
    } else if (formData.name.length > 200) {
      newErrors.name = 'Nombre no puede exceder 200 caracteres';
    }

    if (!formData.costPrice) {
      newErrors.costPrice = 'Precio de costo es requerido';
    } else if (parseFloat(formData.costPrice) < 0) {
      newErrors.costPrice = 'Precio de costo debe ser mayor o igual a 0';
    }

    if (!formData.salePrice) {
      newErrors.salePrice = 'Precio de venta es requerido';
    } else if (parseFloat(formData.salePrice) < 0) {
      newErrors.salePrice = 'Precio de venta debe ser mayor o igual a 0';
    }

    // Validaciones opcionales
    if (formData.barcode && formData.barcode.length > 100) {
      newErrors.barcode = 'Código de barras no puede exceder 100 caracteres';
    }

    if (formData.dimensionsCm && formData.dimensionsCm.length > 50) {
      newErrors.dimensionsCm = 'Dimensiones no pueden exceder 50 caracteres';
    }

    if (formData.weightKg && parseFloat(formData.weightKg) < 0) {
      newErrors.weightKg = 'Peso debe ser mayor o igual a 0';
    }

    if (formData.minStock && parseInt(formData.minStock) < 0) {
      newErrors.minStock = 'Stock mínimo debe ser mayor o igual a 0';
    }

    if (formData.maxStock && parseInt(formData.maxStock) < 0) {
      newErrors.maxStock = 'Stock máximo debe ser mayor o igual a 0';
    }

    if (formData.reorderPoint && parseInt(formData.reorderPoint) < 0) {
      newErrors.reorderPoint = 'Punto de reorden debe ser mayor o igual a 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const payload: CreateProductDto | UpdateProductDto = {
        sku: formData.sku.trim(),
        name: formData.name.trim(),
        costPrice: parseFloat(formData.costPrice),
        salePrice: parseFloat(formData.salePrice),
      };

      // Agregar campos opcionales solo si tienen valor
      if (formData.barcode.trim()) payload.barcode = formData.barcode.trim();
      if (formData.description.trim()) payload.description = formData.description.trim();
      if (formData.categoryId) payload.categoryId = parseInt(formData.categoryId);
      if (formData.weightKg) payload.weightKg = parseFloat(formData.weightKg);
      if (formData.dimensionsCm.trim()) payload.dimensionsCm = formData.dimensionsCm.trim();
      if (formData.minStock) payload.minStock = parseInt(formData.minStock);
      if (formData.maxStock) payload.maxStock = parseInt(formData.maxStock);
      if (formData.reorderPoint) payload.reorderPoint = parseInt(formData.reorderPoint);

      if (isEditing && id) {
        await productsApi.update(parseInt(id), payload);
      } else {
        await productsApi.create(payload as CreateProductDto);
      }

      navigate('/productos');
    } catch (err: any) {
      const errorMessage = err.response?.data?.message ||
        (isEditing ? 'Error al actualizar producto' : 'Error al crear producto');
      setError(errorMessage);
      console.error('Error en formulario:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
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

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">
                  {isEditing ? '✏️ Editar Producto' : '➕ Nuevo Producto'}
                </h1>
                <p className="text-gray-600 mt-1">
                  {isEditing ? 'Modifica la información del producto' : 'Completa el formulario para crear un producto'}
                </p>
              </div>
              <button
                onClick={() => navigate('/productos')}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition"
              >
                ← Volver
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* SKU */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  SKU <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  maxLength={50}
                  className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
                    errors.sku ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Ej: PROD001"
                />
                {errors.sku && <p className="text-red-500 text-sm mt-1">{errors.sku}</p>}
              </div>

              {/* Código de barras */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Código de Barras
                </label>
                <input
                  type="text"
                  name="barcode"
                  value={formData.barcode}
                  onChange={handleChange}
                  maxLength={100}
                  className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
                    errors.barcode ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Ej: 7501234567890"
                />
                {errors.barcode && <p className="text-red-500 text-sm mt-1">{errors.barcode}</p>}
              </div>

              {/* Nombre */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del Producto <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  maxLength={200}
                  className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
                    errors.name ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Ej: Laptop Dell Inspiron 15"
                />
                {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
              </div>

              {/* Descripción */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Descripción detallada del producto..."
                />
              </div>

              {/* Categoría */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoría
                </label>
                <select
                  name="categoryId"
                  value={formData.categoryId}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sin categoría</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Peso */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Peso (kg)
                </label>
                <input
                  type="number"
                  name="weightKg"
                  value={formData.weightKg}
                  onChange={handleChange}
                  step="0.001"
                  min="0"
                  className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
                    errors.weightKg ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Ej: 2.5"
                />
                {errors.weightKg && <p className="text-red-500 text-sm mt-1">{errors.weightKg}</p>}
              </div>

              {/* Dimensiones */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dimensiones (cm) - Formato: LxWxH
                </label>
                <input
                  type="text"
                  name="dimensionsCm"
                  value={formData.dimensionsCm}
                  onChange={handleChange}
                  maxLength={50}
                  className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
                    errors.dimensionsCm ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Ej: 35x25x2"
                />
                {errors.dimensionsCm && <p className="text-red-500 text-sm mt-1">{errors.dimensionsCm}</p>}
              </div>

              {/* Precio de costo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Precio de Costo <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="costPrice"
                  value={formData.costPrice}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
                    errors.costPrice ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Ej: 500.00"
                />
                {errors.costPrice && <p className="text-red-500 text-sm mt-1">{errors.costPrice}</p>}
              </div>

              {/* Precio de venta */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Precio de Venta <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="salePrice"
                  value={formData.salePrice}
                  onChange={handleChange}
                  step="0.01"
                  min="0"
                  className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
                    errors.salePrice ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Ej: 750.00"
                />
                {errors.salePrice && <p className="text-red-500 text-sm mt-1">{errors.salePrice}</p>}
              </div>

              {/* Stock mínimo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stock Mínimo
                </label>
                <input
                  type="number"
                  name="minStock"
                  value={formData.minStock}
                  onChange={handleChange}
                  min="0"
                  className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
                    errors.minStock ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Ej: 5"
                />
                {errors.minStock && <p className="text-red-500 text-sm mt-1">{errors.minStock}</p>}
              </div>

              {/* Stock máximo */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Stock Máximo
                </label>
                <input
                  type="number"
                  name="maxStock"
                  value={formData.maxStock}
                  onChange={handleChange}
                  min="0"
                  className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
                    errors.maxStock ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Ej: 100"
                />
                {errors.maxStock && <p className="text-red-500 text-sm mt-1">{errors.maxStock}</p>}
              </div>

              {/* Punto de reorden */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Punto de Reorden
                </label>
                <input
                  type="number"
                  name="reorderPoint"
                  value={formData.reorderPoint}
                  onChange={handleChange}
                  min="0"
                  className={`w-full px-4 py-2 border rounded focus:outline-none focus:ring-2 ${
                    errors.reorderPoint ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500'
                  }`}
                  placeholder="Ej: 10"
                />
                {errors.reorderPoint && <p className="text-red-500 text-sm mt-1">{errors.reorderPoint}</p>}
              </div>
            </div>

            {/* Botones */}
            <div className="mt-8 flex justify-end gap-4">
              <button
                type="button"
                onClick={() => navigate('/productos')}
                className="px-6 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 transition"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Producto'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
