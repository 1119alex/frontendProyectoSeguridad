import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Icons } from '../../components/Icons';
import { ActionButtons, ActionButtonsMobile } from '../../components/ActionButtons';
import { useAuthStore } from '../../store/authStore';
import { categoriesFullApi } from '../../api/categories-full';
import type { Category, CategoryFormData, CreateCategoryDto, UpdateCategoryDto } from '../../types/category.types';

type ModalMode = 'create' | 'edit' | 'view' | null;

export const CategoriesPage = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuthStore();

  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState<boolean | null>(null);

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const canCreate = hasPermission('productos:create');
  const canUpdate = hasPermission('productos:update');
  const canDelete = hasPermission('productos:delete');

  const [formData, setFormData] = useState<CategoryFormData>({
    name: '',
    description: '',
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof CategoryFormData, string>>>({});

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await categoriesFullApi.getAll();
      setCategories(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar categorías');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    resetForm();
    setModalMode('create');
  };

  const openEditModal = (category: Category) => {
    setSelectedCategory(category);
    setFormData({
      name: category.name,
      description: category.description || '',
    });
    setModalMode('edit');
  };

  const openViewModal = (category: Category) => {
    setSelectedCategory(category);
    setModalMode('view');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedCategory(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ name: '', description: '' });
    setFormErrors({});
    setFormError(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof CategoryFormData]) {
      setFormErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CategoryFormData, string>> = {};
    if (!formData.name.trim()) newErrors.name = 'Nombre es requerido';
    else if (formData.name.length > 50) newErrors.name = 'Máximo 50 caracteres';
    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setFormLoading(true);
      setFormError(null);

      const payload: CreateCategoryDto | UpdateCategoryDto = {
        name: formData.name.trim(),
      };
      if (formData.description.trim()) payload.description = formData.description.trim();

      if (modalMode === 'edit' && selectedCategory) {
        await categoriesFullApi.update(selectedCategory.id, payload);
      } else {
        await categoriesFullApi.create(payload as CreateCategoryDto);
      }

      await loadCategories();
      closeModal();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al guardar categoría');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (category: Category) => {
    if (!window.confirm(`¿Eliminar categoría "${category.name}"?`)) return;

    try {
      await categoriesFullApi.delete(category.id);
      await loadCategories();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar');
    }
  };

  const filteredCategories = categories.filter(cat => {
    const matchesSearch = cat.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesActive = filterActive === null || cat.isActive === filterActive;
    return matchesSearch && matchesActive;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
        <Navbar />
        <div className="flex justify-center items-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6 transition-colors">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">🏷️ Categorías</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Gestión de categorías de productos</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/dashboard')} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors">← Dashboard</button>
              {canCreate && <button onClick={openCreateModal} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors">+ Nueva Categoría</button>}
            </div>
          </div>

          <div className="flex gap-4">
            <input type="text" placeholder="Buscar categoría..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors" />
            <select value={filterActive === null ? '' : filterActive.toString()} onChange={(e) => setFilterActive(e.target.value === '' ? null : e.target.value === 'true')} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors">
              <option value="">Todos</option>
              <option value="true">Activos</option>
              <option value="false">Inactivos</option>
            </select>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">{error}</div>}

        {filteredCategories.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <div className="text-gray-400 text-6xl mb-4">🏷️</div>
            <p className="text-gray-600 dark:text-gray-300">No se encontraron categorías</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-colors">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nombre</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Descripción</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Estado</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredCategories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{cat.name}</td>
                      <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{cat.description || '-'}</td>
                      <td className="px-6 py-4">
                        {cat.isActive ? <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Activo</span> : <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Inactivo</span>}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <ActionButtons
                          onView={() => openViewModal(cat)}
                          onEdit={canUpdate ? () => openEditModal(cat) : undefined}
                          onDelete={canDelete ? () => handleDelete(cat) : undefined}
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

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4">
              {filteredCategories.map((cat) => (
                <div key={cat.id} className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 transition-colors">
                  <div className="font-medium text-gray-900 dark:text-white mb-2">{cat.name}</div>
                  <div className="space-y-1 text-sm">
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Descripción:</span> {cat.description || '-'}</div>
                    <div className="text-gray-700 dark:text-gray-300">
                      <span className="text-gray-500 dark:text-gray-400">Estado:</span>{' '}
                      {cat.isActive ? <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Activo</span> : <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Inactivo</span>}
                    </div>
                  </div>
                  <div className="mt-3">
                    <ActionButtonsMobile
                      onView={() => openViewModal(cat)}
                      onEdit={canUpdate ? () => openEditModal(cat) : undefined}
                      onDelete={canDelete ? () => handleDelete(cat) : undefined}
                      showView={true}
                      showEdit={canUpdate}
                      showDelete={canDelete}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {modalMode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-2xl w-full transition-colors">
            <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {modalMode === 'create' && 'Nueva Categoría'}
                {modalMode === 'edit' && 'Editar Categoría'}
                {modalMode === 'view' && 'Detalle de Categoría'}
              </h2>
              <button onClick={closeModal} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl transition-colors">&times;</button>
            </div>

            {modalMode === 'view' && selectedCategory ? (
              <div className="p-6">
                <div className="space-y-3">
                  <div><strong className="text-gray-900 dark:text-white">Nombre:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCategory.name}</span></div>
                  <div><strong className="text-gray-900 dark:text-white">Descripción:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCategory.description || 'N/A'}</span></div>
                  <div><strong className="text-gray-900 dark:text-white">Estado:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCategory.isActive ? 'Activo' : 'Inactivo'}</span></div>
                </div>
                <div className="mt-6 flex justify-end">
                  <button onClick={closeModal} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors">Cerrar</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6">
                {formError && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">{formError}</div>}

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Nombre <span className="text-red-500">*</span></label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} maxLength={50} className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.name ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                  {formErrors.name && <p className="text-red-500 text-sm mt-1">{formErrors.name}</p>}
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Descripción</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange} rows={3} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors" />
                </div>

                <div className="flex justify-end gap-2">
                  <button type="button" onClick={closeModal} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">Cancelar</button>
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
