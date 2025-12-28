import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Icons } from '../../components/Icons';
import { ActionButtons, ActionButtonsMobile } from '../../components/ActionButtons';
import { useAuthStore } from '../../store/authStore';
import { customersApi } from '../../api/customers';
import type { Customer, CustomerFormData, CreateCustomerDto, UpdateCustomerDto } from '../../types/customer.types';

type ModalMode = 'create' | 'edit' | 'view' | null;

export const CustomersPage = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuthStore();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState<boolean | null>(null);
  const [filterType, setFilterType] = useState<'individual' | 'business' | ''>('');

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const canCreate = hasPermission('ventas:create');
  const canUpdate = hasPermission('ventas:update');
  const canDelete = hasPermission('ventas:delete');

  const [formData, setFormData] = useState<CustomerFormData>({
    code: '',
    firstName: '',
    lastName: '',
    documentType: 'CI',
    documentNumber: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    customerType: 'individual',
    taxId: '',
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof CustomerFormData, string>>>({});

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await customersApi.getAll();
      setCustomers(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    resetForm();
    setModalMode('create');
  };

  const openEditModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setFormData({
      code: customer.code,
      firstName: customer.firstName,
      lastName: customer.lastName,
      documentType: customer.documentType,
      documentNumber: customer.documentNumber,
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
      city: customer.city || '',
      customerType: customer.customerType,
      taxId: customer.taxId || '',
    });
    setModalMode('edit');
  };

  const openViewModal = (customer: Customer) => {
    setSelectedCustomer(customer);
    setModalMode('view');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedCustomer(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      code: '',
      firstName: '',
      lastName: '',
      documentType: 'CI',
      documentNumber: '',
      email: '',
      phone: '',
      address: '',
      city: '',
      customerType: 'individual',
      taxId: '',
    });
    setFormErrors({});
    setFormError(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof CustomerFormData]) {
      setFormErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CustomerFormData, string>> = {};
    if (!formData.code.trim()) newErrors.code = 'Código es requerido';
    if (!formData.firstName.trim()) newErrors.firstName = 'Nombre es requerido';
    if (!formData.lastName.trim()) newErrors.lastName = 'Apellido es requerido';
    if (!formData.documentType) newErrors.documentType = 'Tipo de documento es requerido';
    if (!formData.documentNumber.trim()) newErrors.documentNumber = 'Número de documento es requerido';
    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      setFormLoading(true);
      setFormError(null);

      const payload: CreateCustomerDto | UpdateCustomerDto = {
        code: formData.code.trim(),
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        documentType: formData.documentType,
        documentNumber: formData.documentNumber.trim(),
        customerType: formData.customerType,
      };

      if (formData.email.trim()) payload.email = formData.email.trim();
      if (formData.phone.trim()) payload.phone = formData.phone.trim();
      if (formData.address.trim()) payload.address = formData.address.trim();
      if (formData.city.trim()) payload.city = formData.city.trim();
      if (formData.taxId.trim()) payload.taxId = formData.taxId.trim();

      if (modalMode === 'edit' && selectedCustomer) {
        await customersApi.update(selectedCustomer.id, payload);
      } else {
        await customersApi.create(payload as CreateCustomerDto);
      }

      await loadCustomers();
      closeModal();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al guardar cliente');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (customer: Customer) => {
    if (!window.confirm(`¿Eliminar cliente "${customer.firstName} ${customer.lastName}"?`)) return;

    try {
      await customersApi.delete(customer.id);
      await loadCustomers();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar');
    }
  };

  const filteredCustomers = customers.filter(c => {
    const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
    const matchesSearch =
      fullName.includes(searchTerm.toLowerCase()) ||
      c.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.documentNumber.includes(searchTerm) ||
      (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesActive = filterActive === null || c.isActive === filterActive;
    const matchesType = !filterType || c.customerType === filterType;

    return matchesSearch && matchesActive && matchesType;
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
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">👥 Clientes</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Gestión de clientes</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/dashboard')} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors">← Dashboard</button>
              {canCreate && <button onClick={openCreateModal} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors">+ Nuevo Cliente</button>}
            </div>
          </div>

          <div className="flex gap-4 flex-wrap">
            <input type="text" placeholder="Buscar por nombre, código, documento o email..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="flex-1 min-w-[300px] px-4 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors" />
            <select value={filterActive === null ? '' : filterActive.toString()} onChange={(e) => setFilterActive(e.target.value === '' ? null : e.target.value === 'true')} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors">
              <option value="">Todos</option>
              <option value="true">Activos</option>
              <option value="false">Inactivos</option>
            </select>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value as any)} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors">
              <option value="">Todos los tipos</option>
              <option value="individual">Individual</option>
              <option value="business">Empresa</option>
            </select>
          </div>

          <div className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            Mostrando {filteredCustomers.length} de {customers.length} clientes
          </div>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">{error}</div>}

        {filteredCustomers.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <div className="text-gray-400 text-6xl mb-4">👥</div>
            <p className="text-gray-600 dark:text-gray-300">No se encontraron clientes</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-colors">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Código</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nombre</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Documento</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Contacto</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Tipo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Estado</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredCustomers.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{c.code}</td>
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900 dark:text-white">{c.firstName} {c.lastName}</div>
                        {c.city && <div className="text-xs text-gray-500 dark:text-gray-400">{c.city}</div>}
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-900 dark:text-white">{c.documentType}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{c.documentNumber}</div>
                      </td>
                      <td className="px-6 py-4">
                        {c.email && <div className="text-sm text-gray-900 dark:text-white">{c.email}</div>}
                        {c.phone && <div className="text-xs text-gray-500 dark:text-gray-400">{c.phone}</div>}
                        {!c.email && !c.phone && <span className="text-gray-400">-</span>}
                      </td>
                      <td className="px-6 py-4">
                        {c.customerType === 'individual' ? (
                          <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">Individual</span>
                        ) : (
                          <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-800">Empresa</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {c.isActive ? <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Activo</span> : <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Inactivo</span>}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <ActionButtons
                          onView={() => openViewModal(c)}
                          onEdit={canUpdate ? () => openEditModal(c) : undefined}
                          onDelete={canDelete ? () => handleDelete(c) : undefined}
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
              {filteredCustomers.map((c) => (
                <div key={c.id} className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 transition-colors">
                  <div className="font-medium text-gray-900 dark:text-white mb-2">{c.firstName} {c.lastName}</div>
                  <div className="space-y-1 text-sm">
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Código:</span> {c.code}</div>
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Documento:</span> {c.documentType} - {c.documentNumber}</div>
                    {c.email && <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Email:</span> {c.email}</div>}
                    {c.phone && <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Teléfono:</span> {c.phone}</div>}
                    <div className="text-gray-700 dark:text-gray-300">
                      <span className="text-gray-500 dark:text-gray-400">Tipo:</span>{' '}
                      {c.customerType === 'individual' ? (
                        <span className="px-2 py-1 text-xs rounded-full bg-blue-100 text-blue-800">Individual</span>
                      ) : (
                        <span className="px-2 py-1 text-xs rounded-full bg-purple-100 text-purple-800">Empresa</span>
                      )}
                    </div>
                    <div className="text-gray-700 dark:text-gray-300">
                      <span className="text-gray-500 dark:text-gray-400">Estado:</span>{' '}
                      {c.isActive ? <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Activo</span> : <span className="px-2 py-1 text-xs rounded-full bg-red-100 text-red-800">Inactivo</span>}
                    </div>
                  </div>
                  <div className="mt-3">
                    <ActionButtonsMobile
                      onView={() => openViewModal(c)}
                      onEdit={canUpdate ? () => openEditModal(c) : undefined}
                      onDelete={canDelete ? () => handleDelete(c) : undefined}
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
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto transition-colors">
            <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {modalMode === 'create' && 'Nuevo Cliente'}
                {modalMode === 'edit' && 'Editar Cliente'}
                {modalMode === 'view' && 'Detalle del Cliente'}
              </h2>
              <button onClick={closeModal} className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-2xl transition-colors">&times;</button>
            </div>

            {modalMode === 'view' && selectedCustomer ? (
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div><strong className="text-gray-900 dark:text-white">Código:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCustomer.code}</span></div>
                  <div><strong className="text-gray-900 dark:text-white">Tipo:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCustomer.customerType === 'individual' ? 'Individual' : 'Empresa'}</span></div>
                  <div><strong className="text-gray-900 dark:text-white">Nombre:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCustomer.firstName} {selectedCustomer.lastName}</span></div>
                  <div><strong className="text-gray-900 dark:text-white">Documento:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCustomer.documentType} - {selectedCustomer.documentNumber}</span></div>
                  <div><strong className="text-gray-900 dark:text-white">Email:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCustomer.email || 'N/A'}</span></div>
                  <div><strong className="text-gray-900 dark:text-white">Teléfono:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCustomer.phone || 'N/A'}</span></div>
                  <div className="md:col-span-2"><strong className="text-gray-900 dark:text-white">Dirección:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCustomer.address || 'N/A'}</span></div>
                  <div><strong className="text-gray-900 dark:text-white">Ciudad:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCustomer.city || 'N/A'}</span></div>
                  <div><strong className="text-gray-900 dark:text-white">NIT/RUC:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCustomer.taxId || 'N/A'}</span></div>
                  <div><strong className="text-gray-900 dark:text-white">Estado:</strong> <span className="text-gray-700 dark:text-gray-300">{selectedCustomer.isActive ? 'Activo' : 'Inactivo'}</span></div>
                </div>
                <div className="mt-6 flex justify-end">
                  <button onClick={closeModal} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition-colors">Cerrar</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6">
                {formError && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">{formError}</div>}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Código <span className="text-red-500">*</span></label>
                    <input type="text" name="code" value={formData.code} onChange={handleInputChange} maxLength={20} className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.code ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.code && <p className="text-red-500 text-sm mt-1">{formErrors.code}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Tipo de Cliente</label>
                    <select name="customerType" value={formData.customerType} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors">
                      <option value="individual">Individual</option>
                      <option value="business">Empresa</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Nombre <span className="text-red-500">*</span></label>
                    <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.firstName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.firstName && <p className="text-red-500 text-sm mt-1">{formErrors.firstName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Apellido <span className="text-red-500">*</span></label>
                    <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.lastName ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.lastName && <p className="text-red-500 text-sm mt-1">{formErrors.lastName}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Tipo Documento <span className="text-red-500">*</span></label>
                    <select name="documentType" value={formData.documentType} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors">
                      <option value="CI">CI</option>
                      <option value="DNI">DNI</option>
                      <option value="Pasaporte">Pasaporte</option>
                      <option value="RUT">RUT</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Nro Documento <span className="text-red-500">*</span></label>
                    <input type="text" name="documentNumber" value={formData.documentNumber} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.documentNumber ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}`} />
                    {formErrors.documentNumber && <p className="text-red-500 text-sm mt-1">{formErrors.documentNumber}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Email</label>
                    <input type="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Teléfono</label>
                    <input type="text" name="phone" value={formData.phone} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Dirección</label>
                    <input type="text" name="address" value={formData.address} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Ciudad</label>
                    <input type="text" name="city" value={formData.city} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">NIT/RUC</label>
                    <input type="text" name="taxId" value={formData.taxId} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors" />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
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
