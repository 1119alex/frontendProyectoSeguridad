import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Icons } from '../../components/Icons';
import { ActionButtons, ActionButtonsMobile } from '../../components/ActionButtons';
import { useAuthStore } from '../../store/authStore';
import { suppliersApi } from '../../api/suppliers';
import type { Supplier, SupplierFormData, CreateSupplierDto, UpdateSupplierDto } from '../../types/supplier.types';

type ModalMode = 'create' | 'edit' | 'view' | null;

export const SuppliersPage = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuthStore();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState<boolean | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const canCreate = hasPermission('compras:create');
  const canUpdate = hasPermission('compras:update');
  const canDelete = hasPermission('compras:delete');

  const [formData, setFormData] = useState<SupplierFormData>({
    code: '',
    businessName: '',
    taxId: '',
    contactName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    country: '',
    paymentTerms: '',
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof SupplierFormData, string>>>({});

  useEffect(() => {
    loadSuppliers();
  }, []);

  const loadSuppliers = async () => {
    try {
      setLoading(true);
      const data = await suppliersApi.getAll();
      setSuppliers(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar proveedores');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setFormData({ code: '', businessName: '', taxId: '', contactName: '', email: '', phone: '', address: '', city: '', country: '', paymentTerms: '' });
    setFormErrors({});
    setFormError(null);
    setModalMode('create');
  };

  const openEditModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setFormData({
      code: supplier.code,
      businessName: supplier.businessName,
      taxId: supplier.taxId,
      contactName: supplier.contactName || '',
      email: supplier.email || '',
      phone: supplier.phone || '',
      address: supplier.address || '',
      city: supplier.city || '',
      country: supplier.country || '',
      paymentTerms: supplier.paymentTerms || '',
    });
    setModalMode('edit');
  };

  const openViewModal = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setModalMode('view');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedSupplier(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof SupplierFormData]) {
      setFormErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof SupplierFormData, string>> = {};
    if (!formData.code.trim()) newErrors.code = 'Código es requerido';
    if (!formData.businessName.trim()) newErrors.businessName = 'Razón social es requerida';
    if (!formData.taxId.trim()) newErrors.taxId = 'NIT/RUC es requerido';
    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setFormLoading(true);
      setFormError(null);

      const payload: CreateSupplierDto | UpdateSupplierDto = {
        code: formData.code.trim(),
        businessName: formData.businessName.trim(),
        taxId: formData.taxId.trim(),
      };

      if (formData.contactName.trim()) payload.contactName = formData.contactName.trim();
      if (formData.email.trim()) payload.email = formData.email.trim();
      if (formData.phone.trim()) payload.phone = formData.phone.trim();
      if (formData.address.trim()) payload.address = formData.address.trim();
      if (formData.city.trim()) payload.city = formData.city.trim();
      if (formData.country.trim()) payload.country = formData.country.trim();
      if (formData.paymentTerms.trim()) payload.paymentTerms = formData.paymentTerms.trim();

      if (modalMode === 'edit' && selectedSupplier) {
        await suppliersApi.update(selectedSupplier.id, payload);
      } else {
        await suppliersApi.create(payload as CreateSupplierDto);
      }

      await loadSuppliers();
      closeModal();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al guardar proveedor');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (supplier: Supplier) => {
    if (!window.confirm(`¿Eliminar proveedor "${supplier.businessName}"?`)) return;
    try {
      await suppliersApi.delete(supplier.id);
      await loadSuppliers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar');
    }
  };

  const filteredSuppliers = suppliers.filter(s => {
    const matchesSearch =
      s.businessName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.taxId.includes(searchTerm) ||
      (s.contactName && s.contactName.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesActive = filterActive === null || s.isActive === filterActive;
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
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">🏢 Proveedores</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Gestión de proveedores</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/dashboard')} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded">← Dashboard</button>
              {canCreate && <button onClick={openCreateModal} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded">+ Nuevo Proveedor</button>}
            </div>
          </div>

          <div className="flex gap-4">
            <input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
            <select value={filterActive === null ? '' : filterActive.toString()} onChange={(e) => setFilterActive(e.target.value === '' ? null : e.target.value === 'true')} className="px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors">
              <option value="">Todos</option>
              <option value="true">Activos</option>
              <option value="false">Inactivos</option>
            </select>
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">{error}</div>}

        {filteredSuppliers.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <div className="text-gray-400 text-6xl mb-4">🏢</div>
            <p className="text-gray-600 dark:text-gray-300">No se encontraron proveedores</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-colors">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-700">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Código</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Razón Social</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">NIT/RUC</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Contacto</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Estado</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                {filteredSuppliers.map((s) => (
                  <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{s.code}</td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-gray-900 dark:text-white">{s.businessName}</div>
                      {s.city && <div className="text-xs text-gray-500 dark:text-gray-400">{s.city}</div>}
                    </td>
                    <td className="px-6 py-4 text-gray-900 dark:text-white">{s.taxId}</td>
                    <td className="px-6 py-4">
                      {s.contactName && <div className="text-sm text-gray-900 dark:text-white">{s.contactName}</div>}
                      {s.phone && <div className="text-xs text-gray-500 dark:text-gray-400">{s.phone}</div>}
                      {!s.contactName && !s.phone && <span className="text-gray-400">-</span>}
                    </td>
                    <td className="px-6 py-4">
                      {s.isActive ? <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Activo</span> : <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Inactivo</span>}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <ActionButtons
                        onView={() => openViewModal(s)}
                        onEdit={canUpdate ? () => openEditModal(s) : undefined}
                        onDelete={canDelete ? () => handleDelete(s) : undefined}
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
        )}
      </div>

      {modalMode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto transition-colors">
            <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {modalMode === 'create' && '➕ Nuevo Proveedor'}
                {modalMode === 'edit' && '✏️ Editar Proveedor'}
                {modalMode === 'view' && '👁️ Detalle del Proveedor'}
              </h2>
              <button onClick={closeModal} className="text-2xl">&times;</button>
            </div>

            {modalMode === 'view' && selectedSupplier ? (
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700 dark:text-gray-300">
                  <div><strong className="text-gray-900 dark:text-white">Código:</strong> {selectedSupplier.code}</div>
                  <div><strong className="text-gray-900 dark:text-white">Razón Social:</strong> {selectedSupplier.businessName}</div>
                  <div><strong className="text-gray-900 dark:text-white">NIT/RUC:</strong> {selectedSupplier.taxId}</div>
                  <div><strong className="text-gray-900 dark:text-white">Contacto:</strong> {selectedSupplier.contactName || 'N/A'}</div>
                  <div><strong className="text-gray-900 dark:text-white">Email:</strong> {selectedSupplier.email || 'N/A'}</div>
                  <div><strong className="text-gray-900 dark:text-white">Teléfono:</strong> {selectedSupplier.phone || 'N/A'}</div>
                  <div className="md:col-span-2"><strong className="text-gray-900 dark:text-white">Dirección:</strong> {selectedSupplier.address || 'N/A'}</div>
                  <div><strong className="text-gray-900 dark:text-white">Ciudad:</strong> {selectedSupplier.city || 'N/A'}</div>
                  <div><strong className="text-gray-900 dark:text-white">País:</strong> {selectedSupplier.country || 'N/A'}</div>
                  <div className="md:col-span-2"><strong className="text-gray-900 dark:text-white">Términos de Pago:</strong> {selectedSupplier.paymentTerms || 'N/A'}</div>
                  <div><strong className="text-gray-900 dark:text-white">Estado:</strong> {selectedSupplier.isActive ? '✅ Activo' : '❌ Inactivo'}</div>
                </div>
                <div className="mt-6 flex justify-end">
                  <button onClick={closeModal} className="border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded transition-colors">Cerrar</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6">
                {formError && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">{formError}</div>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Código <span className="text-red-500">*</span></label>
                    <input type="text" name="code" value={formData.code} onChange={handleInputChange} className={`w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors ${formErrors.code ? 'border-red-500' : ''}`} />
                    {formErrors.code && <p className="text-red-500 text-sm mt-1">{formErrors.code}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">NIT/RUC <span className="text-red-500">*</span></label>
                    <input type="text" name="taxId" value={formData.taxId} onChange={handleInputChange} className={`w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors ${formErrors.taxId ? 'border-red-500' : ''}`} />
                    {formErrors.taxId && <p className="text-red-500 text-sm mt-1">{formErrors.taxId}</p>}
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Razón Social <span className="text-red-500">*</span></label>
                    <input type="text" name="businessName" value={formData.businessName} onChange={handleInputChange} className={`w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors ${formErrors.businessName ? 'border-red-500' : ''}`} />
                    {formErrors.businessName && <p className="text-red-500 text-sm mt-1">{formErrors.businessName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre de Contacto</label>
                    <input type="text" name="contactName" value={formData.contactName} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Teléfono</label>
                    <input type="text" name="phone" value={formData.phone} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Ciudad</label>
                    <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">País</label>
                    <input type="text" name="country" value={formData.country} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dirección</label>
                    <input type="text" name="address" value={formData.address} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Términos de Pago</label>
                    <input type="text" name="paymentTerms" value={formData.paymentTerms} onChange={handleInputChange} placeholder="Ej: 30 días" className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <button type="button" onClick={closeModal} className="px-4 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded transition-colors">Cancelar</button>
                  <button type="submit" disabled={formLoading} className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50">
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
