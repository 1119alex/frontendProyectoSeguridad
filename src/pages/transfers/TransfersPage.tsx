import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Icons } from '../../components/Icons';
import { ActionButtons, ActionButtonsMobile } from '../../components/ActionButtons';
import { useAuthStore } from '../../store/authStore';
import { transfersApi } from '../../api/transfers';
import { storesApi } from '../../api/stores';
import { warehousesApi } from '../../api/warehouses';
import { productsApi } from '../../api/products';
import type { Transfer, CreateTransferDto, LocationType, TransferStatus } from '../../types/transfer.types';
import type { Store } from '../../types/store.types';
import type { Warehouse } from '../../types/warehouse.types';
import type { Product } from '../../types/product.types';

type ModalMode = 'create' | 'view' | null;

export const TransfersPage = () => {
  const navigate = useNavigate();
  const { hasPermission, user } = useAuthStore();
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedTransfer, setSelectedTransfer] = useState<Transfer | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const canCreate = hasPermission('transferencias:create');
  const canDelete = hasPermission('transferencias:delete');

  const [formData, setFormData] = useState({
    transferNumber: '',
    fromType: 'warehouse' as LocationType,
    fromId: '',
    toType: 'store' as LocationType,
    toId: '',
    transferDate: new Date().toISOString().split('T')[0],
    expectedArrivalDate: '',
    status: 'pending' as TransferStatus,
    notes: '',
    items: [{ productId: '', quantityRequested: '1' }],
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [transfersData, storesData, warehousesData, productsData] = await Promise.all([
        transfersApi.getAll(),
        storesApi.getAll(),
        warehousesApi.getAll(),
        productsApi.getAll(),
      ]);
      setTransfers(transfersData);
      setStores(storesData);
      setWarehouses(warehousesData);
      setProducts(productsData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setFormData({
      transferNumber: `T-${Date.now()}`,
      fromType: 'warehouse',
      fromId: '',
      toType: 'store',
      toId: '',
      transferDate: new Date().toISOString().split('T')[0],
      expectedArrivalDate: '',
      status: 'pending',
      notes: '',
      items: [{ productId: '', quantityRequested: '1' }],
    });
    setModalMode('create');
  };

  const openViewModal = (transfer: Transfer) => {
    setSelectedTransfer(transfer);
    setModalMode('view');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedTransfer(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const dto: CreateTransferDto = {
        transferNumber: formData.transferNumber,
        fromType: formData.fromType,
        fromId: parseInt(formData.fromId),
        toType: formData.toType,
        toId: parseInt(formData.toId),
        transferDate: formData.transferDate,
        expectedArrivalDate: formData.expectedArrivalDate || undefined,
        status: formData.status,
        notes: formData.notes || undefined,
        requestedBy: user?.id || 1,
        items: formData.items.map(item => ({
          productId: parseInt(item.productId),
          quantityRequested: parseInt(item.quantityRequested),
        })),
      };

      await transfersApi.create(dto);
      await loadData();
      closeModal();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al crear transferencia');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar esta transferencia?')) return;
    try {
      await transfersApi.delete(id);
      await loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar transferencia');
    }
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [...prev.items, { productId: '', quantityRequested: '1' }],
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
  };

  const filteredTransfers = transfers.filter(t =>
    t.transferNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'received': return 'bg-green-100 text-green-800';
      case 'in_transit': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getFromLocations = () => formData.fromType === 'store' ? stores : warehouses;
  const getToLocations = () => formData.toType === 'store' ? stores : warehouses;

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6 transition-colors">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">🚚 Transferencias</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Gestión de transferencias del sistema</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/dashboard')} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition">
                ← Dashboard
              </button>
              {canCreate && (
                <button onClick={openCreateModal} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition">
                  + Nueva Transferencia
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-4 flex-wrap">
            <input
              type="text"
              placeholder="Buscar por número..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 min-w-[300px] px-4 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
          </div>

          <div className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            Mostrando {filteredTransfers.length} de {transfers.length} transferencias
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">{error}</div>
        )}

        {loading ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <p className="text-gray-600 dark:text-gray-300">Cargando...</p>
          </div>
        ) : filteredTransfers.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <div className="text-gray-400 text-6xl mb-4">🚚</div>
            <p className="text-gray-600 dark:text-gray-300 text-lg">No se encontraron transferencias</p>
            {canCreate && (
              <button onClick={openCreateModal} className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded transition">
                Crear primera transferencia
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Desde</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Hacia</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Fecha</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Estado</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredTransfers.map((transfer) => (
                      <tr key={transfer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{transfer.transferNumber}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{transfer.fromType} ({transfer.fromId})</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{transfer.toType} ({transfer.toId})</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{new Date(transfer.transferDate).toLocaleDateString()}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(transfer.status)}`}>
                            {transfer.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <ActionButtons
                            onView={() => openViewModal(transfer)}
                            onDelete={canDelete ? () => handleDelete(transfer.id) : undefined}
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
              {filteredTransfers.map((transfer) => (
                <div key={transfer.id} className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <div className="font-medium text-gray-900 dark:text-white">{transfer.transferNumber}</div>
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(transfer.status)}`}>
                      {transfer.status}
                    </span>
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Desde:</span> {transfer.fromType} ({transfer.fromId})</div>
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Hacia:</span> {transfer.toType} ({transfer.toId})</div>
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Fecha:</span> {new Date(transfer.transferDate).toLocaleDateString()}</div>
                  </div>
                  <div className="mt-3">
                    <ActionButtonsMobile
                      onView={() => openViewModal(transfer)}
                      onDelete={canDelete ? () => handleDelete(transfer.id) : undefined}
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
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Nueva Transferencia</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Número de Transferencia</label>
                    <input type="text" value={formData.transferNumber} onChange={(e) => setFormData({ ...formData, transferNumber: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fecha</label>
                    <input type="date" value={formData.transferDate} onChange={(e) => setFormData({ ...formData, transferDate: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Desde - Tipo</label>
                    <select value={formData.fromType} onChange={(e) => setFormData({ ...formData, fromType: e.target.value as LocationType, fromId: '' })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                      <option value="store">Tienda</option>
                      <option value="warehouse">Almacén</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Desde - Ubicación</label>
                    <select value={formData.fromId} onChange={(e) => setFormData({ ...formData, fromId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                      <option value="">Seleccionar...</option>
                      {getFromLocations().map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Hacia - Tipo</label>
                    <select value={formData.toType} onChange={(e) => setFormData({ ...formData, toType: e.target.value as LocationType, toId: '' })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                      <option value="store">Tienda</option>
                      <option value="warehouse">Almacén</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Hacia - Ubicación</label>
                    <select value={formData.toId} onChange={(e) => setFormData({ ...formData, toId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                      <option value="">Seleccionar...</option>
                      {getToLocations().map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Estado</label>
                    <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as TransferStatus })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                      <option value="pending">Pendiente</option>
                      <option value="in_transit">En Tránsito</option>
                      <option value="received">Recibida</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Fecha Llegada Esperada</label>
                    <input type="date" value={formData.expectedArrivalDate} onChange={(e) => setFormData({ ...formData, expectedArrivalDate: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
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
                    <div key={idx} className="grid grid-cols-3 gap-2 mb-2">
                      <select value={item.productId} onChange={(e) => updateItem(idx, 'productId', e.target.value)} className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required>
                        <option value="">Producto...</option>
                        {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                      </select>
                      <input type="number" placeholder="Cantidad" value={item.quantityRequested} onChange={(e) => updateItem(idx, 'quantityRequested', e.target.value)} className="px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                      <button type="button" onClick={() => removeItem(idx)} className="text-red-600 dark:text-red-400 text-sm">Eliminar</button>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end space-x-2 pt-4">
                  <button type="button" onClick={closeModal} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">Cancelar</button>
                  <button type="submit" disabled={formLoading} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                    {formLoading ? 'Guardando...' : 'Crear Transferencia'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal View */}
        {modalMode === 'view' && selectedTransfer && (
          <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-2xl transition-colors">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">Detalle de Transferencia</h2>
              <div className="space-y-2 text-gray-700 dark:text-gray-300">
                <p><strong className="text-gray-900 dark:text-white">Número:</strong> {selectedTransfer.transferNumber}</p>
                <p><strong className="text-gray-900 dark:text-white">Desde:</strong> {selectedTransfer.fromType} ({selectedTransfer.fromId})</p>
                <p><strong className="text-gray-900 dark:text-white">Hacia:</strong> {selectedTransfer.toType} ({selectedTransfer.toId})</p>
                <p><strong className="text-gray-900 dark:text-white">Fecha:</strong> {new Date(selectedTransfer.transferDate).toLocaleDateString()}</p>
                <p><strong className="text-gray-900 dark:text-white">Estado:</strong> <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(selectedTransfer.status)}`}>{selectedTransfer.status}</span></p>
                <div>
                  <strong className="text-gray-900 dark:text-white">Productos:</strong>
                  <table className="w-full mt-2 text-sm">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                      <tr className="border-b dark:border-gray-600">
                        <th className="text-left py-1 text-gray-700 dark:text-gray-300">Producto</th>
                        <th className="text-right py-1 text-gray-700 dark:text-gray-300">Solicitado</th>
                        <th className="text-right py-1 text-gray-700 dark:text-gray-300">Enviado</th>
                        <th className="text-right py-1 text-gray-700 dark:text-gray-300">Recibido</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedTransfer.items.map(item => (
                        <tr key={item.id} className="border-b dark:border-gray-600">
                          <td className="py-1">{item.product.name}</td>
                          <td className="text-right">{item.quantityRequested}</td>
                          <td className="text-right">{item.quantitySent}</td>
                          <td className="text-right">{item.quantityReceived}</td>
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
