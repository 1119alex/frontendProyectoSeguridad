import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Icons } from '../../components/Icons';
import { ActionButtons, ActionButtonsMobile } from '../../components/ActionButtons';
import { useAuthStore } from '../../store/authStore';
import { purchasesApi } from '../../api/purchases';
import { suppliersApi } from '../../api/suppliers';
import { productsApi } from '../../api/products';
import type { Purchase, CreatePurchaseDto, PurchaseStatus } from '../../types/purchase.types';
import type { Supplier } from '../../types/supplier.types';
import type { Product } from '../../types/product.types';

type ModalMode = 'create' | 'view' | null;

export const PurchasesPage = () => {
  const navigate = useNavigate();
  const { hasPermission, user } = useAuthStore();
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedPurchase, setSelectedPurchase] = useState<Purchase | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const canCreate = hasPermission('compras:create');
  const canUpdate = hasPermission('compras:update');
  const canDelete = hasPermission('compras:delete');

  const [formData, setFormData] = useState({
    purchaseNumber: '',
    supplierId: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    status: 'draft' as PurchaseStatus,
    notes: '',
    items: [{ productId: '', quantityOrdered: '1', unitCost: '' }],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [purchasesData, suppliersData, productsData] = await Promise.all([
        purchasesApi.getAll(),
        suppliersApi.getAll(),
        productsApi.getAll(),
      ]);
      setPurchases(purchasesData);
      setSuppliers(suppliersData);
      setProducts(productsData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setFormData({
      purchaseNumber: `C-${Date.now()}`,
      supplierId: '',
      purchaseDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: '',
      status: 'draft',
      notes: '',
      items: [{ productId: '', quantityOrdered: '1', unitCost: '' }],
    });
    setModalMode('create');
  };

  const openViewModal = (purchase: Purchase) => {
    setSelectedPurchase(purchase);
    setModalMode('view');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedPurchase(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const dto: CreatePurchaseDto = {
        purchaseNumber: formData.purchaseNumber,
        supplierId: parseInt(formData.supplierId),
        purchaseDate: formData.purchaseDate,
        expectedDeliveryDate: formData.expectedDeliveryDate || undefined,
        status: formData.status,
        notes: formData.notes || undefined,
        createdBy: user?.id || 1,
        items: formData.items.map(item => ({
          productId: parseInt(item.productId),
          quantity: parseInt(item.quantityOrdered),
          unitCost: parseFloat(item.unitCost),
        })),
      };

      await purchasesApi.create(dto);
      await loadData();
      closeModal();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al crear compra');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta compra?')) return;
    try {
      await purchasesApi.delete(id);
      await loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar compra');
    }
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId: '', quantityOrdered: '1', unitCost: '' }],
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

    if (field === 'productId' && value) {
      const product = products.find(p => p.id === parseInt(value));
      if (product) {
        setFormData(prev => ({
          ...prev,
          items: prev.items.map((item, i) => i === index ? { ...item, unitCost: product.costPrice.toString() } : item),
        }));
      }
    }
  };

  const filteredPurchases = purchases.filter(p =>
    p.purchaseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.supplier.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'received': return 'bg-green-100 text-green-800';
      case 'ordered': return 'bg-blue-100 text-blue-800';
      case 'partial': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6 transition-colors">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">📦 Compras</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Gestión de compras del sistema</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/dashboard')} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition">
                ← Dashboard
              </button>
              {canCreate && (
                <button onClick={openCreateModal} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition">
                  + Nueva Compra
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-4 flex-wrap">
            <input
              type="text"
              placeholder="Buscar por número o proveedor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 min-w-[300px] px-4 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            Mostrando {filteredPurchases.length} de {purchases.length} compras
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">{error}</div>
        )}

        {loading ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <p className="text-gray-600 dark:text-gray-300">Cargando...</p>
          </div>
        ) : filteredPurchases.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <div className="text-gray-400 text-6xl mb-4">📦</div>
            <p className="text-gray-600 dark:text-gray-300 text-lg">No se encontraron compras</p>
            {canCreate && (
              <button onClick={openCreateModal} className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded transition">
                Crear primera compra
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Proveedor</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Total</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Estado</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredPurchases.map((purchase) => (
                      <tr key={purchase.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{purchase.purchaseNumber}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{purchase.supplier.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(purchase.purchaseDate).toLocaleDateString()}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">${purchase.total.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(purchase.status)}`}>
                            {purchase.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <ActionButtons
                            onView={() => openViewModal(purchase)}
                            onDelete={canDelete ? () => handleDelete(purchase.id) : undefined}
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
              {filteredPurchases.map((purchase) => (
                <div key={purchase.id} className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-medium text-gray-900 dark:text-white">{purchase.purchaseNumber}</div>
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(purchase.status)}`}>
                      {purchase.status}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Proveedor:</span> {purchase.supplier.name}</div>
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Fecha:</span> {new Date(purchase.purchaseDate).toLocaleDateString()}</div>
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Total:</span> ${purchase.total.toFixed(2)}</div>
                  </div>
                  <div className="mt-3">
                    <ActionButtonsMobile
                      onView={() => openViewModal(purchase)}
                      onDelete={canDelete ? () => handleDelete(purchase.id) : undefined}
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
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Nueva Compra</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Número de Compra</label>
                    <input type="text" value={formData.purchaseNumber} onChange={(e) => setFormData({ ...formData, purchaseNumber: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Proveedor</label>
                    <select value={formData.supplierId} onChange={(e) => setFormData({ ...formData, supplierId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                      <option value="">Seleccionar...</option>
                      {suppliers.map(s => <option key={s.id} value={s.id}>{s.businessName}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fecha de Compra</label>
                    <input type="date" value={formData.purchaseDate} onChange={(e) => setFormData({ ...formData, purchaseDate: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fecha Entrega Esperada</label>
                    <input type="date" value={formData.expectedDeliveryDate} onChange={(e) => setFormData({ ...formData, expectedDeliveryDate: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Estado</label>
                    <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as PurchaseStatus })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                      <option value="draft">Borrador</option>
                      <option value="ordered">Ordenada</option>
                      <option value="partial">Parcial</option>
                      <option value="received">Recibida</option>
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
                    <div key={idx} className="grid grid-cols-4 gap-2 mb-2">
                      <select value={item.productId} onChange={(e) => updateItem(idx, 'productId', e.target.value)} className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                        <option value="">Producto...</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <input type="number" placeholder="Cantidad" value={item.quantityOrdered} onChange={(e) => updateItem(idx, 'quantityOrdered', e.target.value)} className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                      <input type="number" step="0.01" placeholder="Costo" value={item.unitCost} onChange={(e) => updateItem(idx, 'unitCost', e.target.value)} className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                      <button type="button" onClick={() => removeItem(idx)} className="text-red-600 dark:text-red-400 text-sm">Eliminar</button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <button type="button" onClick={closeModal} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">Cancelar</button>
                  <button type="submit" disabled={formLoading} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                    {formLoading ? 'Guardando...' : 'Crear Compra'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal View */}
        {modalMode === 'view' && selectedPurchase && (
          <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl transition-colors">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Detalle de Compra</h2>
              <div className="space-y-2 text-gray-700 dark:text-gray-300">
                <p><strong className="text-gray-900 dark:text-white">Número:</strong> {selectedPurchase.purchaseNumber}</p>
                <p><strong className="text-gray-900 dark:text-white">Proveedor:</strong> {selectedPurchase.supplier.name}</p>
                <p><strong className="text-gray-900 dark:text-white">Fecha:</strong> {new Date(selectedPurchase.purchaseDate).toLocaleDateString()}</p>
                <p><strong className="text-gray-900 dark:text-white">Estado:</strong> <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(selectedPurchase.status)}`}>{selectedPurchase.status}</span></p>
                <p><strong className="text-gray-900 dark:text-white">Subtotal:</strong> ${selectedPurchase.subtotal.toFixed(2)}</p>
                <p><strong className="text-gray-900 dark:text-white">Total:</strong> ${selectedPurchase.total.toFixed(2)}</p>
                <div>
                  <strong className="text-gray-900 dark:text-white">Productos:</strong>
                  <table className="w-full mt-2 text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr className="border-b dark:border-gray-600">
                        <th className="text-left py-1 text-gray-700 dark:text-gray-300">Producto</th>
                        <th className="text-right py-1 text-gray-700 dark:text-gray-300">Ordenado</th>
                        <th className="text-right py-1 text-gray-700 dark:text-gray-300">Recibido</th>
                        <th className="text-right py-1 text-gray-700 dark:text-gray-300">Costo</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedPurchase.items.map(item => (
                        <tr key={item.id} className="border-b dark:border-gray-600">
                          <td className="py-1">{item.product.name}</td>
                          <td className="text-right">{item.quantityOrdered}</td>
                          <td className="text-right">{item.quantityReceived}</td>
                          <td className="text-right">${item.unitCost.toFixed(2)}</td>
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
