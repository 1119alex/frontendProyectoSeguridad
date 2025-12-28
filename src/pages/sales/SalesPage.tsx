import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Icons } from '../../components/Icons';
import { ActionButtons, ActionButtonsMobile } from '../../components/ActionButtons';
import { useAuthStore } from '../../store/authStore';
import { salesApi } from '../../api/sales';
import { storesApi } from '../../api/stores';
import { customersApi } from '../../api/customers';
import { employeesApi } from '../../api/employees';
import { productsApi } from '../../api/products';
import type { Sale, CreateSaleDto, SaleFormData } from '../../types/sale.types';
import type { Store } from '../../types/store.types';
import type { Customer } from '../../types/customer.types';
import type { Employee } from '../../types/employee.types';
import type { Product } from '../../types/product.types';

type ModalMode = 'create' | 'view' | null;

export const SalesPage = () => {
  const navigate = useNavigate();
  const { hasPermission, user } = useAuthStore();

  const [sales, setSales] = useState<Sale[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const canCreate = hasPermission('ventas:create');
  const canDelete = hasPermission('ventas:delete');

  const [formData, setFormData] = useState<SaleFormData>({
    saleNumber: '',
    storeId: '',
    customerId: '',
    saleDate: new Date().toISOString().split('T')[0],
    paymentMethod: 'cash',
    paymentStatus: 'paid',
    notes: '',
    soldBy: user?.id.toString() || '',
    items: [],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [salesData, storesData, customersData, employeesData, productsData] = await Promise.all([
        salesApi.getAll(),
        storesApi.getAll(),
        customersApi.getAll(),
        employeesApi.getAll(),
        productsApi.getAll(),
      ]);
      setSales(salesData);
      setStores(storesData);
      setCustomers(customersData);
      setEmployees(employeesData);
      setProducts(productsData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setFormData({
      saleNumber: `V-${Date.now()}`,
      storeId: '',
      customerId: '',
      saleDate: new Date().toISOString().split('T')[0],
      paymentMethod: 'cash',
      paymentStatus: 'paid',
      notes: '',
      soldBy: user?.id.toString() || '',
      items: [{ productId: '', quantity: '1', unitPrice: '', discount: '0' }],
    });
    setModalMode('create');
  };

  const openViewModal = (sale: Sale) => {
    setSelectedSale(sale);
    setModalMode('view');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedSale(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const dto: CreateSaleDto = {
        saleNumber: formData.saleNumber,
        storeId: parseInt(formData.storeId),
        customerId: formData.customerId ? parseInt(formData.customerId) : undefined,
        saleDate: formData.saleDate,
        paymentMethod: formData.paymentMethod as any,
        paymentStatus: formData.paymentStatus as any,
        notes: formData.notes || undefined,
        soldBy: parseInt(formData.soldBy),
        items: formData.items.map(item => ({
          productId: parseInt(item.productId),
          quantity: parseInt(item.quantity),
          unitPrice: parseFloat(item.unitPrice),
          discount: parseFloat(item.discount) || 0,
        })),
      };

      await salesApi.create(dto);
      await loadData();
      closeModal();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al crear venta');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta venta?')) return;

    try {
      await salesApi.delete(id);
      await loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar venta');
    }
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId: '', quantity: '1', unitPrice: '', discount: '0' }],
    }));
  };

  const removeItem = (index: number) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItem = (index: number, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => i === index ? { ...item, [field]: value } : item),
    }));

    // Auto-fill unit price when product is selected
    if (field === 'productId' && value) {
      const product = products.find(p => p.id === parseInt(value));
      if (product) {
        setFormData(prev => ({
          ...prev,
          items: prev.items.map((item, i) => i === index ? { ...item, unitPrice: product.salePrice.toString() } : item),
        }));
      }
    }
  };

  const filteredSales = sales.filter(sale =>
    sale.saleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    `${sale.customer?.firstName || ''} ${sale.customer?.lastName || ''}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sale.store.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6 transition-colors">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">💰 Ventas</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Gestión de ventas del sistema</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/dashboard')} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition">
                ← Dashboard
              </button>
              {canCreate && (
                <button onClick={openCreateModal} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition">
                  + Nueva Venta
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-4 flex-wrap">
            <input
              type="text"
              placeholder="Buscar por número, cliente o tienda..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 min-w-[300px] px-4 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            Mostrando {filteredSales.length} de {sales.length} ventas
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">{error}</div>
        )}

        {loading ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <p className="text-gray-600 dark:text-gray-300">Cargando...</p>
          </div>
        ) : filteredSales.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <div className="text-gray-400 text-6xl mb-4">💰</div>
            <p className="text-gray-600 dark:text-gray-300 text-lg">No se encontraron ventas</p>
            {canCreate && (
              <button onClick={openCreateModal} className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded transition">
                Crear primera venta
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-hidden transition-colors">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Número</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Tienda</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cliente</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Total</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Estado</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredSales.map((sale) => (
                      <tr key={sale.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{sale.saleNumber}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(sale.saleDate).toLocaleDateString()}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{sale.store.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{sale.customer ? `${sale.customer.firstName} ${sale.customer.lastName}` : 'N/A'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">${sale.total.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            sale.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                            sale.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                            sale.paymentStatus === 'pending' ? 'bg-orange-100 text-orange-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {sale.paymentStatus}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <ActionButtons
                            onView={() => openViewModal(sale)}
                            onDelete={canDelete ? () => handleDelete(sale.id) : undefined}
                            showView={true}
                            showDelete={canDelete}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4">
              {filteredSales.map((sale) => (
                <div key={sale.id} className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 transition-colors">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{sale.saleNumber}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{new Date(sale.saleDate).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      sale.paymentStatus === 'paid' ? 'bg-green-100 text-green-800' :
                      sale.paymentStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
                      sale.paymentStatus === 'pending' ? 'bg-orange-100 text-orange-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {sale.paymentStatus}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm mb-3">
                    <p className="text-gray-700 dark:text-gray-300"><span className="font-medium">Tienda:</span> {sale.store.name}</p>
                    <p className="text-gray-700 dark:text-gray-300"><span className="font-medium">Cliente:</span> {sale.customer ? `${sale.customer.firstName} ${sale.customer.lastName}` : 'N/A'}</p>
                    <p className="text-gray-700 dark:text-gray-300"><span className="font-medium">Total:</span> <span className="text-green-600 font-semibold">${sale.total.toFixed(2)}</span></p>
                  </div>
                  <div className="mt-3">
                    <ActionButtonsMobile
                      onView={() => openViewModal(sale)}
                      onDelete={canDelete ? () => handleDelete(sale.id) : undefined}
                      showView={true}
                      showDelete={canDelete}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Modal Create */}
        {modalMode === 'create' && (
          <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-4xl my-8 transition-colors">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Nueva Venta</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Número de Venta</label>
                    <input type="text" value={formData.saleNumber} onChange={(e) => setFormData({ ...formData, saleNumber: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Tienda</label>
                    <select value={formData.storeId} onChange={(e) => setFormData({ ...formData, storeId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                      <option value="">Seleccionar...</option>
                      {stores.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Cliente (Opcional)</label>
                    <select value={formData.customerId} onChange={(e) => setFormData({ ...formData, customerId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                      <option value="">Sin cliente</option>
                      {customers.map(c => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fecha</label>
                    <input type="date" value={formData.saleDate} onChange={(e) => setFormData({ ...formData, saleDate: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Método de Pago</label>
                    <select value={formData.paymentMethod} onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                      <option value="cash">Efectivo</option>
                      <option value="card">Tarjeta</option>
                      <option value="transfer">Transferencia</option>
                      <option value="credit">Crédito</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Estado de Pago</label>
                    <select value={formData.paymentStatus} onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                      <option value="paid">Pagado</option>
                      <option value="pending">Pendiente</option>
                      <option value="partial">Parcial</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Notas</label>
                  <textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" rows={2}></textarea>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Productos</label>
                    <button type="button" onClick={addItem} className="text-sm text-blue-600 dark:text-blue-400">+ Agregar Producto</button>
                  </div>
                  {formData.items.map((item, idx) => (
                    <div key={idx} className="grid grid-cols-5 gap-2 mb-2">
                      <select value={item.productId} onChange={(e) => updateItem(idx, 'productId', e.target.value)} className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                        <option value="">Producto...</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <input type="number" placeholder="Cant." value={item.quantity} onChange={(e) => updateItem(idx, 'quantity', e.target.value)} className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                      <input type="number" step="0.01" placeholder="Precio" value={item.unitPrice} onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)} className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                      <input type="number" step="0.01" placeholder="Desc." value={item.discount} onChange={(e) => updateItem(idx, 'discount', e.target.value)} className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                      <button type="button" onClick={() => removeItem(idx)} className="text-red-600 dark:text-red-400 text-sm">Eliminar</button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <button type="button" onClick={closeModal} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">Cancelar</button>
                  <button type="submit" disabled={formLoading} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                    {formLoading ? 'Guardando...' : 'Crear Venta'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal View */}
        {modalMode === 'view' && selectedSale && (
          <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl transition-colors">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Detalle de Venta</h2>
              <div className="space-y-2 text-gray-700 dark:text-gray-300">
                <p><strong className="text-gray-900 dark:text-white">Número:</strong> {selectedSale.saleNumber}</p>
                <p><strong className="text-gray-900 dark:text-white">Tienda:</strong> {selectedSale.store.name}</p>
                <p><strong className="text-gray-900 dark:text-white">Cliente:</strong> {selectedSale.customer ? `${selectedSale.customer.firstName} ${selectedSale.customer.lastName}` : 'N/A'}</p>
                <p><strong className="text-gray-900 dark:text-white">Fecha:</strong> {new Date(selectedSale.saleDate).toLocaleDateString()}</p>
                <p><strong className="text-gray-900 dark:text-white">Vendedor:</strong> {selectedSale.employee.firstName} {selectedSale.employee.lastName}</p>
                <p><strong className="text-gray-900 dark:text-white">Subtotal:</strong> ${selectedSale.subtotal.toFixed(2)}</p>
                <p><strong className="text-gray-900 dark:text-white">Impuesto:</strong> ${selectedSale.tax.toFixed(2)}</p>
                <p><strong className="text-gray-900 dark:text-white">Descuento:</strong> ${selectedSale.discount.toFixed(2)}</p>
                <p><strong className="text-gray-900 dark:text-white">Total:</strong> ${selectedSale.total.toFixed(2)}</p>
                <p><strong className="text-gray-900 dark:text-white">Método de Pago:</strong> {selectedSale.paymentMethod}</p>
                <p><strong className="text-gray-900 dark:text-white">Estado:</strong> {selectedSale.paymentStatus}</p>
                <div>
                  <strong className="text-gray-900 dark:text-white">Productos:</strong>
                  <table className="w-full mt-2 text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr className="border-b dark:border-gray-600">
                        <th className="text-left py-1 text-gray-700 dark:text-gray-300">Producto</th>
                        <th className="text-right py-1 text-gray-700 dark:text-gray-300">Cant.</th>
                        <th className="text-right py-1 text-gray-700 dark:text-gray-300">Precio</th>
                        <th className="text-right py-1 text-gray-700 dark:text-gray-300">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedSale.items.map(item => (
                        <tr key={item.id} className="border-b dark:border-gray-600">
                          <td className="py-1">{item.product.name}</td>
                          <td className="text-right">{item.quantity}</td>
                          <td className="text-right">${item.unitPrice.toFixed(2)}</td>
                          <td className="text-right">${item.subtotal.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              <div className="flex justify-end mt-4">
                <button onClick={closeModal} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">Cerrar</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
