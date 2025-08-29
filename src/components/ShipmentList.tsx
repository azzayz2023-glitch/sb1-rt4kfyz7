import React, { useState } from 'react';
import { Plus, Search, Eye, Edit, Package } from 'lucide-react';
import { useShipments } from '../hooks/useShipments';
import { ShipmentForm } from './ShipmentForm';

export function ShipmentList() {
  const { shipments, loading, error, updateShipmentStatus } = useShipments();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredShipments = shipments.filter(shipment => {
    const matchesSearch = 
      shipment.shipment_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipment.customer_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || shipment.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return { label: 'Bekliyor', class: 'badge-warning' };
      case 'preparing':
        return { label: 'Hazırlanıyor', class: 'badge-gray' };
      case 'shipped':
        return { label: 'Sevk Edildi', class: 'badge-success' };
      case 'delivered':
        return { label: 'Teslim Edildi', class: 'badge-success' };
      case 'cancelled':
        return { label: 'İptal Edildi', class: 'badge-error' };
      default:
        return { label: status, class: 'badge-gray' };
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      await updateShipmentStatus(id, newStatus as any);
    } catch (err) {
      alert('Durum güncellenirken hata oluştu');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Sevkiyatlar</h1>
        </div>
        <div className="card">
          <div className="animate-pulse space-y-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Sevkiyatlar</h1>
        <div className="card">
          <div className="text-center py-8">
            <p className="text-error-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Sevkiyatlar</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          Yeni Sevkiyat
        </button>
      </div>

      <div className="card">
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Sevkiyat numarası veya müşteri adı ile ara..."
              className="input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="select w-full sm:w-48"
          >
            <option value="all">Tüm Durumlar</option>
            <option value="pending">Bekliyor</option>
            <option value="preparing">Hazırlanıyor</option>
            <option value="shipped">Sevk Edildi</option>
            <option value="delivered">Teslim Edildi</option>
            <option value="cancelled">İptal Edildi</option>
          </select>
        </div>

        {filteredShipments.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm || statusFilter !== 'all' ? 'Sevkiyat bulunamadı' : 'Henüz sevkiyat yok'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm || statusFilter !== 'all'
                ? 'Arama kriterlerinizi değiştirip tekrar deneyin.'
                : 'İlk sevkiyatınızı oluşturarak başlayın.'
              }
            </p>
            {!searchTerm && statusFilter === 'all' && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                İlk Sevkiyatı Oluştur
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Sevkiyat No</th>
                  <th>Müşteri</th>
                  <th>Durum</th>
                  <th>Toplam Tutar</th>
                  <th>Oluşturma Tarihi</th>
                  <th>İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredShipments.map((shipment) => {
                  const statusBadge = getStatusBadge(shipment.status);
                  return (
                    <tr key={shipment.id} className="hover:bg-gray-50">
                      <td className="font-mono font-medium">
                        {shipment.shipment_number}
                      </td>
                      <td>
                        <div>
                          <div className="font-medium">{shipment.customer_name}</div>
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {shipment.customer_address}
                          </div>
                        </div>
                      </td>
                      <td>
                        <select
                          value={shipment.status}
                          onChange={(e) => handleStatusChange(shipment.id, e.target.value)}
                          className="text-xs border-0 bg-transparent focus:ring-0 p-0"
                        >
                          <option value="pending">Bekliyor</option>
                          <option value="preparing">Hazırlanıyor</option>
                          <option value="shipped">Sevk Edildi</option>
                          <option value="delivered">Teslim Edildi</option>
                          <option value="cancelled">İptal Edildi</option>
                        </select>
                      </td>
                      <td className="font-semibold">
                        ₺{shipment.total_amount.toLocaleString('tr-TR')}
                      </td>
                      <td>
                        {new Date(shipment.created_at).toLocaleDateString('tr-TR')}
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <button className="p-2 text-gray-400 hover:text-primary-600 transition-colors">
                            <Eye className="w-4 h-4" />
                          </button>
                          <button className="p-2 text-gray-400 hover:text-primary-600 transition-colors">
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <ShipmentForm onClose={() => setShowForm(false)} />
      )}
    </div>
  );
}