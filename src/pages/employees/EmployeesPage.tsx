import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Icons } from '../../components/Icons';
import { ActionButtons, ActionButtonsMobile } from '../../components/ActionButtons';
import { useAuthStore } from '../../store/authStore';
import { employeesApi } from '../../api/employees';
import type { Employee, CreateEmployeeDto, UpdateEmployeeDto, EmployeeFormData } from '../../types/employee.types';

type ModalMode = 'create' | 'edit' | 'view' | null;

export const EmployeesPage = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuthStore();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterActive, setFilterActive] = useState<boolean | null>(null);

  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const canCreate = hasPermission('empleados:create');
  const canUpdate = hasPermission('empleados:update');
  const canDelete = hasPermission('empleados:delete');

  const [formData, setFormData] = useState<EmployeeFormData>({
    username: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    documentType: 'CI',
    documentNumber: '',
    phone: '',
    address: '',
    hireDate: new Date().toISOString().split('T')[0],
    position: '',
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof EmployeeFormData, string>>>({});

  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await employeesApi.getAll();
      setEmployees(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar empleados');
      console.error('Error cargando empleados:', err);
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    resetForm();
    setModalMode('create');
  };

  const openEditModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setFormData({
      username: employee.user.username,
      email: employee.user.email,
      password: '',
      firstName: employee.firstName,
      lastName: employee.lastName,
      documentType: employee.documentType,
      documentNumber: employee.documentNumber,
      phone: employee.phone || '',
      address: employee.address || '',
      hireDate: employee.hireDate.split('T')[0],
      position: employee.position || '',
    });
    setModalMode('edit');
  };

  const openViewModal = (employee: Employee) => {
    setSelectedEmployee(employee);
    setModalMode('view');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedEmployee(null);
    resetForm();
  };

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      documentType: 'CI',
      documentNumber: '',
      phone: '',
      address: '',
      hireDate: new Date().toISOString().split('T')[0],
      position: '',
    });
    setFormErrors({});
    setFormError(null);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (formErrors[name as keyof EmployeeFormData]) {
      setFormErrors(prev => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof EmployeeFormData, string>> = {};

    if (modalMode === 'create') {
      if (!formData.username.trim() || formData.username.length < 3) newErrors.username = 'Usuario debe tener al menos 3 caracteres';
      if (!formData.email.trim() || !formData.email.includes('@')) newErrors.email = 'Email inválido';
      if (!formData.password || formData.password.length < 12) newErrors.password = 'Contraseña debe tener al menos 12 caracteres';
    }

    if (!formData.firstName.trim()) newErrors.firstName = 'Nombre es requerido';
    if (!formData.lastName.trim()) newErrors.lastName = 'Apellido es requerido';
    if (!formData.documentType.trim()) newErrors.documentType = 'Tipo de documento es requerido';
    if (!formData.documentNumber.trim()) newErrors.documentNumber = 'Número de documento es requerido';
    if (!formData.hireDate) newErrors.hireDate = 'Fecha de contratación es requerida';

    setFormErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setFormLoading(true);
      setFormError(null);

      if (modalMode === 'create') {
        const payload: CreateEmployeeDto = {
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          documentType: formData.documentType,
          documentNumber: formData.documentNumber.trim(),
          hireDate: formData.hireDate,
        };

        if (formData.phone.trim()) payload.phone = formData.phone.trim();
        if (formData.address.trim()) payload.address = formData.address.trim();
        if (formData.position.trim()) payload.position = formData.position.trim();

        await employeesApi.create(payload);
      } else if (modalMode === 'edit' && selectedEmployee) {
        const payload: UpdateEmployeeDto = {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          documentType: formData.documentType,
          documentNumber: formData.documentNumber.trim(),
          hireDate: formData.hireDate,
        };

        if (formData.phone.trim()) payload.phone = formData.phone.trim();
        if (formData.address.trim()) payload.address = formData.address.trim();
        if (formData.position.trim()) payload.position = formData.position.trim();

        await employeesApi.update(selectedEmployee.id, payload);
      }

      await loadEmployees();
      closeModal();
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al guardar empleado');
      console.error('Error en formulario:', err);
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeactivate = async (employee: Employee) => {
    if (!window.confirm(`¿Desactivar a ${employee.firstName} ${employee.lastName}?`)) return;

    try {
      await employeesApi.deactivate(employee.id);
      await loadEmployees();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al desactivar empleado');
    }
  };

  const handleDelete = async (employee: Employee) => {
    if (!window.confirm(`¿ELIMINAR permanentemente a ${employee.firstName} ${employee.lastName}?`)) return;

    try {
      await employeesApi.delete(employee.id);
      await loadEmployees();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar empleado');
    }
  };

  const filteredEmployees = employees.filter(emp => {
    const fullName = `${emp.firstName} ${emp.lastName}`.toLowerCase();
    const matchesSearch =
      fullName.includes(searchTerm.toLowerCase()) ||
      emp.documentNumber.includes(searchTerm) ||
      emp.user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesActive = filterActive === null || emp.isActive === filterActive;

    return matchesSearch && matchesActive;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
        <Navbar />
        <div className="flex justify-center items-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-300">Cargando empleados...</p>
          </div>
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
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">👔 Empleados</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Gestión de empleados del sistema</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/dashboard')} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition">
                ← Dashboard
              </button>
              {canCreate && (
                <button onClick={openCreateModal} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition">
                  + Nuevo Empleado
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-4 flex-wrap">
            <input
              type="text"
              placeholder="Buscar por nombre, documento, usuario o email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 min-w-[300px] px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            />
            <select
              value={filterActive === null ? '' : filterActive.toString()}
              onChange={(e) => setFilterActive(e.target.value === '' ? null : e.target.value === 'true')}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            >
              <option value="">Todos los estados</option>
              <option value="true">Activos</option>
              <option value="false">Inactivos</option>
            </select>
          </div>

          <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
            Mostrando {filteredEmployees.length} de {employees.length} empleados
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">{error}</div>
        )}

        {filteredEmployees.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <div className="text-gray-400 text-6xl mb-4">👔</div>
            <p className="text-gray-600 dark:text-gray-300 text-lg">No se encontraron empleados</p>
            {canCreate && (
              <button onClick={openCreateModal} className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded transition">
                Crear primer empleado
              </button>
            )}
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden transition-colors">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Nombre</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Documento</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Usuario</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cargo</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Contratación</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Estado</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Acciones</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {filteredEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900 dark:text-white">{emp.firstName} {emp.lastName}</div>
                        {emp.phone && <div className="text-xs text-gray-500 dark:text-gray-400">{emp.phone}</div>}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 dark:text-white">{emp.documentType}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{emp.documentNumber}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{emp.user.username}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{emp.user.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{emp.position || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {new Date(emp.hireDate).toLocaleDateString('es-ES')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {emp.isActive ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">Activo</span>
                        ) : (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">Inactivo</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <ActionButtons
                          onView={() => openViewModal(emp)}
                          onEdit={canUpdate ? () => openEditModal(emp) : undefined}
                          onDelete={canDelete ? () => handleDelete(emp) : undefined}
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

      {modalMode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto transition-colors">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {modalMode === 'create' && '➕ Nuevo Empleado'}
                {modalMode === 'edit' && '✏️ Editar Empleado'}
                {modalMode === 'view' && '👁️ Detalle del Empleado'}
              </h2>
              <button onClick={closeModal} className="text-gray-500 hover:text-gray-700 text-2xl">&times;</button>
            </div>

            {modalMode === 'view' && selectedEmployee ? (
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2 bg-blue-50 dark:bg-blue-900/20 p-4 rounded">
                    <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-white">Información Personal</h3>
                  </div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Nombre Completo:</strong> {selectedEmployee.firstName} {selectedEmployee.lastName}</div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Documento:</strong> {selectedEmployee.documentType} - {selectedEmployee.documentNumber}</div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Teléfono:</strong> {selectedEmployee.phone || 'N/A'}</div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Dirección:</strong> {selectedEmployee.address || 'N/A'}</div>
                  <div className="md:col-span-2 bg-green-50 dark:bg-green-900/20 p-4 rounded mt-4">
                    <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-white">Información Laboral</h3>
                  </div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Cargo:</strong> {selectedEmployee.position || 'N/A'}</div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Fecha Contratación:</strong> {new Date(selectedEmployee.hireDate).toLocaleDateString('es-ES')}</div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Fecha Término:</strong> {selectedEmployee.terminationDate ? new Date(selectedEmployee.terminationDate).toLocaleDateString('es-ES') : 'N/A'}</div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Estado:</strong> {selectedEmployee.isActive ? '✅ Activo' : '❌ Inactivo'}</div>
                  <div className="md:col-span-2 bg-purple-50 dark:bg-purple-900/20 p-4 rounded mt-4">
                    <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-white">Información de Usuario</h3>
                  </div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Usuario:</strong> {selectedEmployee.user.username}</div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Email:</strong> {selectedEmployee.user.email}</div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">UUID:</strong> {selectedEmployee.user.uuid}</div>
                  <div className="text-gray-700 dark:text-gray-300"><strong className="text-gray-900 dark:text-white">Usuario Activo:</strong> {selectedEmployee.user.isActive ? '✅ Sí' : '❌ No'}</div>
                </div>
                <div className="mt-6 flex justify-end gap-2">
                  {canUpdate && (
                    <button onClick={() => { closeModal(); openEditModal(selectedEmployee); }} className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded">
                      Editar
                    </button>
                  )}
                  <button onClick={closeModal} className="border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 px-4 py-2 rounded transition-colors">Cerrar</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6">
                {formError && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">{formError}</div>}

                {modalMode === 'create' && (
                  <>
                    <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded mb-4">
                      <h3 className="font-bold mb-3 text-gray-900 dark:text-white">Datos de Usuario</h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Usuario <span className="text-red-500">*</span></label>
                          <input type="text" name="username" value={formData.username} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.username ? 'border-red-500' : ''}`} />
                          {formErrors.username && <p className="text-red-500 text-sm mt-1">{formErrors.username}</p>}
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email <span className="text-red-500">*</span></label>
                          <input type="email" name="email" value={formData.email} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.email ? 'border-red-500' : ''}`} />
                          {formErrors.email && <p className="text-red-500 text-sm mt-1">{formErrors.email}</p>}
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Contraseña <span className="text-red-500">*</span> (min. 12 caracteres)</label>
                          <input type="password" name="password" value={formData.password} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.password ? 'border-red-500' : ''}`} />
                          {formErrors.password && <p className="text-red-500 text-sm mt-1">{formErrors.password}</p>}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded mb-4">
                  <h3 className="font-bold mb-3 text-gray-900 dark:text-white">Datos Personales</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nombre <span className="text-red-500">*</span></label>
                      <input type="text" name="firstName" value={formData.firstName} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.firstName ? 'border-red-500' : ''}`} />
                      {formErrors.firstName && <p className="text-red-500 text-sm mt-1">{formErrors.firstName}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Apellido <span className="text-red-500">*</span></label>
                      <input type="text" name="lastName" value={formData.lastName} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.lastName ? 'border-red-500' : ''}`} />
                      {formErrors.lastName && <p className="text-red-500 text-sm mt-1">{formErrors.lastName}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo Documento <span className="text-red-500">*</span></label>
                      <select name="documentType" value={formData.documentType} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors">
                        <option value="CI">CI</option>
                        <option value="DNI">DNI</option>
                        <option value="Pasaporte">Pasaporte</option>
                        <option value="RUT">RUT</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nro Documento <span className="text-red-500">*</span></label>
                      <input type="text" name="documentNumber" value={formData.documentNumber} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.documentNumber ? 'border-red-500' : ''}`} />
                      {formErrors.documentNumber && <p className="text-red-500 text-sm mt-1">{formErrors.documentNumber}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Teléfono</label>
                      <input type="text" name="phone" value={formData.phone} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Dirección</label>
                      <input type="text" name="address" value={formData.address} onChange={handleInputChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
                    </div>
                  </div>
                </div>

                <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded">
                  <h3 className="font-bold mb-3 text-gray-900 dark:text-white">Datos Laborales</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cargo</label>
                      <input type="text" name="position" value={formData.position} onChange={handleInputChange} placeholder="Ej: Vendedor" className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white rounded transition-colors" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Fecha Contratación <span className="text-red-500">*</span></label>
                      <input type="date" name="hireDate" value={formData.hireDate} onChange={handleInputChange} className={`w-full px-3 py-2 border rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white transition-colors ${formErrors.hireDate ? 'border-red-500' : ''}`} />
                      {formErrors.hireDate && <p className="text-red-500 text-sm mt-1">{formErrors.hireDate}</p>}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <button type="button" onClick={closeModal} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancelar</button>
                  <button type="submit" disabled={formLoading} className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50">
                    {formLoading ? 'Guardando...' : modalMode === 'create' ? 'Crear Empleado' : 'Actualizar'}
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
