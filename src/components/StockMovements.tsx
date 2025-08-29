import React, { useState } from 'react';
import { Plus, TrendingUp, TrendingDown, RotateCcw } from 'lucide-react';
import { useStockMovements } from '../hooks/useStockMovements';
import { StockMovementForm } from './StockMovementForm';

export function StockMovements() {
  const { movements, loading, error } = useStockMovements();
  const [showForm, setShowForm] = useState(false);

  const getMovementIcon = (type: string) => {
    switch (type) {
      case 'in':
        return <TrendingUp className="w-4 h-4 text-success-600" />;
      case 'out':
        return <TrendingDown className="w-4 h-4 text-error-600" />;
      case 'adjustment':
        return <RotateCcw className="w-4 h-4 text-warning-600" />;
      default:
        return null;
    }
  };

  const getMovementTypeLabel = (type: string) => {
    switch (type) {
      case 'in':
        return 'Giriş';
      case 'out':
        return 'Çıkış';
      case 'adjustment':
        return 'Düzeltme';
      default:
        return type;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Stok Hareketleri</h1>
        </div>
        <div className="card">
          <div className="animate-pulse space-y-4">
            {Array.from({ length: 8 }).map((_, i) => (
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
        <h1 className="text-3xl font-bold text-gray-900">Stok Hareketleri</h1>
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
        <h1 className="text-3xl font-bold text-gray-900">Stok Hareketleri</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          Yeni Hareket
        </button>
      </div>

      <div className="card">
        {movements.length === 0 ? (
          <div className="text-center py-12">
            <TrendingUp className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Henüz stok hareketi yok
            </h3>
            <p className="text-gray-500 mb-6">
              İlk stok hareketinizi ekleyerek başlayın.
            </p>
            <button
              onClick={() => setShowForm(true)}
              className="btn-primary"
            >
              <Plus className="w-4 h-4 mr-2" />
              İlk Hareketi Ekle
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Tarih</th>
                  <th>Ürün</th>
                  <th>Hareket Tipi</th>
                  <th>Miktar</th>
                  <th>Sebep</th>
                  <th>Referans No</th>
                  <th>Yapan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {movements.map((movement) => (
                  <tr key={movement.id} className="hover:bg-gray-50">
                    <td>
                      {new Date(movement.created_at).toLocaleDateString('tr-TR', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="font-medium">
                      {movement.product?.name || 'Bilinmeyen Ürün'}
                    </td>
                    <td>
                      <div className="flex items-center space-x-2">
                        {getMovementIcon(movement.movement_type)}
                        <span>{getMovementTypeLabel(movement.movement_type)}</span>
                      </div>
                    </td>
                    <td className="font-semibold">
                      {movement.movement_type === 'out' ? '-' : '+'}
                      {movement.quantity} {movement.product?.unit}
                    </td>
                    <td>{movement.reason}</td>
                    <td className="font-mono text-gray-600">
                      {movement.reference_number || '-'}
                    </td>
                    <td>{movement.created_by}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <StockMovementForm onClose={() => setShowForm(false)} />
      )}
    </div>
  );
}