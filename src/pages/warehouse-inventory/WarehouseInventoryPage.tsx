import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Navbar } from '../../components/Navbar';
import { Icons } from '../../components/Icons';
import { ActionButtons, ActionButtonsMobile } from '../../components/ActionButtons';
import { useAuthStore } from '../../store/authStore';
import { warehouseInventoryApi } from '../../api/warehouse-inventory';
import { warehousesApi } from '../../api/warehouses';
import { productsApi } from '../../api/products';
import type { WarehouseInventory, CreateWarehouseInventoryDto, UpdateWarehouseInventoryDto } from '../../types/inventory.types';
import type { Warehouse } from '../../types/warehouse.types';
import type { Product } from '../../types/product.types';

type ModalMode = 'create' | 'edit' | null;

export const WarehouseInventoryPage = () => {
  const navigate = useNavigate();
  const { hasPermission } = useAuthStore();
  const [inventory, setInventory] = useState<WarehouseInventory[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterWarehouseId, setFilterWarehouseId] = useState<number | undefined>();
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedInventory, setSelectedInventory] = useState<WarehouseInventory | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const canCreate = hasPermission('inventario:create');
  const canUpdate = hasPermission('inventario:update');
  const canDelete = hasPermission('inventario:delete');

  const [formData, setFormData] = useState({
    productId: '',
    warehouseId: '',
    quantity: '0',
    reservedQuantity: '0',
  });

  useEffect(() => {
    loadData();
  }, [filterWarehouseId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [inventoryData, warehousesData, productsData] = await Promise.all([
        warehouseInventoryApi.getAll(filterWarehouseId),
        warehousesApi.getAll(),
        productsApi.getAll(),
      ]);
      setInventory(inventoryData);
      setWarehouses(warehousesData);
      setProducts(productsData);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const openCreateModal = () => {
    setFormData({ productId: '', warehouseId: '', quantity: '0', reservedQuantity: '0' });
    setModalMode('create');
  };

  const openEditModal = (item: WarehouseInventory) => {
    setSelectedInventory(item);
    setFormData({
      productId: item.productId.toString(),
      warehouseId: item.warehouseId.toString(),
      quantity: item.quantity.toString(),
      reservedQuantity: item.reservedQuantity.toString(),
    });
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
    setSelectedInventory(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      if (modalMode === 'create') {
        const dto: CreateWarehouseInventoryDto = {
          productId: parseInt(formData.productId),
          warehouseId: parseInt(formData.warehouseId),
          quantity: parseInt(formData.quantity),
          reservedQuantity: parseInt(formData.reservedQuantity),
        };
        await warehouseInventoryApi.create(dto);
      } else if (modalMode === 'edit' && selectedInventory) {
        const dto: UpdateWarehouseInventoryDto = {
          quantity: parseInt(formData.quantity),
          reservedQuantity: parseInt(formData.reservedQuantity),
        };
        await warehouseInventoryApi.update(selectedInventory.id, dto);
      }
      await loadData();
      closeModal();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al guardar');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este registro?')) return;
    try {
      await warehouseInventoryApi.delete(id);
      await loadData();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al eliminar');
    }
  };

  const filteredInventory = inventory.filter(item =>
    item.product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.warehouse.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 mb-6 transition-colors">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">🏭 Inventario de Almacenes</h1>
              <p className="text-gray-600 dark:text-gray-300 mt-1">Gestión de inventario de almacenes del sistema</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => navigate('/dashboard')} className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded transition">
                ← Dashboard
              </button>
              {canCreate && (
                <button onClick={openCreateModal} className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition">
                  + Nuevo Registro
                </button>
              )}
            </div>
          </div>

          <div className="flex gap-4 flex-wrap">
            <input
              type="text"
              placeholder="Buscar por producto o almacén..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 min-w-[300px] px-4 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            />
            <select
              value={filterWarehouseId || ''}
              onChange={(e) => setFilterWarehouseId(e.target.value ? parseInt(e.target.value) : undefined)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="">Todos los almacenes</option>
              {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
            </select>
          </div>

          <div className="mt-4 text-sm text-gray-600 dark:text-gray-300">
            Mostrando {filteredInventory.length} de {inventory.length} registros
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-6">{error}</div>
        )}

        {loading ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <p className="text-gray-600 dark:text-gray-300">Cargando...</p>
          </div>
        ) : filteredInventory.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8 text-center transition-colors">
            <div className="text-gray-400 text-6xl mb-4">🏭</div>
            <p className="text-gray-600 dark:text-gray-300 text-lg">No se encontraron registros</p>
            {canCreate && (
              <button onClick={openCreateModal} className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded transition">
                Crear primer registro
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Producto</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">SKU</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Almacén</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Cantidad</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Reservado</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Disponible</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {filteredInventory.map((item) => (
                      <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{item.product.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{item.product.sku}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{item.warehouse.name}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{item.quantity}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{item.reservedQuantity}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">{item.quantity - item.reservedQuantity}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <ActionButtons
                            onEdit={canUpdate ? () => openEditModal(item) : undefined}
                            onDelete={canDelete ? () => handleDelete(item.id) : undefined}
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

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4">
              {filteredInventory.map((item) => (
                <div key={item.id} className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 transition-colors">
                  <div className="font-medium text-gray-900 dark:text-white mb-2">{item.product.name}</div>
                  <div className="space-y-1 text-sm">
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">SKU:</span> {item.product.sku}</div>
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Almacén:</span> {item.warehouse.name}</div>
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Cantidad:</span> {item.quantity}</div>
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Reservado:</span> {item.reservedQuantity}</div>
                    <div className="text-gray-700 dark:text-gray-300"><span className="text-gray-500 dark:text-gray-400">Disponible:</span> <span className="text-green-600 font-medium">{item.quantity - item.reservedQuantity}</span></div>
                  </div>
                  <div className="mt-3">
                    <ActionButtonsMobile
                      onEdit={canUpdate ? () => openEditModal(item) : undefined}
                      onDelete={canDelete ? () => handleDelete(item.id) : undefined}
                      showEdit={canUpdate}
                      showDelete={canDelete}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Modal Create/Edit */}
        {modalMode && (
          <div className="fixed inset-0 bg-black bg-opacity-50 dark:bg-opacity-70 flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 w-full max-w-md transition-colors">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">{modalMode === 'create' ? 'Nuevo Registro' : 'Editar Registro'}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Producto</label>
                  <select value={formData.productId} onChange={(e) => setFormData({ ...formData, productId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required disabled={modalMode === 'edit'}>
                    <option value="">Seleccionar...</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Almacén</label>
                  <select value={formData.warehouseId} onChange={(e) => setFormData({ ...formData, warehouseId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required disabled={modalMode === 'edit'}>
                    <option value="">Seleccionar...</option>
                    {warehouses.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Cantidad</label>
                  <input type="number" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Cantidad Reservada</label>
                  <input type="number" value={formData.reservedQuantity} onChange={(e) => setFormData({ ...formData, reservedQuantity: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-white" required />
                </div>
                <div className="flex justify-end space-x-2 pt-4">
                  <button type="button" onClick={closeModal} className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors">Cancelar</button>
                  <button type="submit" disabled={formLoading} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                    {formLoading ? 'Guardando...' : 'Guardar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
