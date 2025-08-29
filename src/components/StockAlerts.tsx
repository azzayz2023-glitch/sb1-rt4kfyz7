import React, { useState, useEffect } from 'react';
import { AlertTriangle, Package, RefreshCw } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { Product } from '../types';

export function StockAlerts() {
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLowStockProducts = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .or('current_stock.lte.min_stock,current_stock.eq.0')
        .order('current_stock');

      if (error) throw error;
      setLowStockProducts(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLowStockProducts();
  }, []);

  const getAlertLevel = (current: number, min: number) => {
    if (current === 0) {
      return { level: 'critical', label: 'Kritik - Stokta Yok', class: 'bg-error-50 border-error-200' };
    }
    if (current <= min) {
      return { level: 'warning', label: 'Uyarı - Düşük Stok', class: 'bg-warning-50 border-warning-200' };
    }
    return { level: 'normal', label: 'Normal', class: 'bg-success-50 border-success-200' };
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Stok Uyarıları</h1>
        </div>
        <div className="card">
          <div className="animate-pulse space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Stok Uyarıları</h1>
        <div className="card">
          <div className="text-center py-8">
            <AlertTriangle className="w-12 h-12 text-error-500 mx-auto mb-4" />
            <p className="text-error-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Stok Uyarıları</h1>
        <button
          onClick={fetchLowStockProducts}
          className="btn-secondary"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Yenile
        </button>
      </div>

      {lowStockProducts.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-success-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Harika! Stok uyarısı yok
            </h3>
            <p className="text-gray-500">
              Tüm ürünlerinizin stok seviyeleri normal durumda.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {lowStockProducts.map((product) => {
            const alert = getAlertLevel(product.current_stock, product.min_stock);
            return (
              <div
                key={product.id}
                className={`border rounded-lg p-6 ${alert.class}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="p-2 bg-white rounded-lg">
                      <AlertTriangle className={`w-6 h-6 ${
                        alert.level === 'critical' ? 'text-error-600' : 'text-warning-600'
                      }`} />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {product.name}
                      </h3>
                      <p className="text-sm text-gray-600 mb-2">
                        SKU: {product.sku} | Kategori: {product.category}
                      </p>
                      <div className="flex items-center space-x-4 text-sm">
                        <span className={`font-semibold ${
                          alert.level === 'critical' ? 'text-error-700' : 'text-warning-700'
                        }`}>
                          Mevcut: {product.current_stock} {product.unit}
                        </span>
                        <span className="text-gray-600">
                          Minimum: {product.min_stock} {product.unit}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      alert.level === 'critical' 
                        ? 'bg-error-100 text-error-800' 
                        : 'bg-warning-100 text-warning-800'
                    }`}>
                      {alert.label}
                    </span>
                    <div className="mt-2 text-sm text-gray-600">
                      Değer: ₺{(product.current_stock * product.unit_price).toLocaleString('tr-TR')}
                    </div>
                  </div>
                </div>

                {alert.level === 'critical' && (
                  <div className="mt-4 p-3 bg-error-100 rounded-lg">
                    <p className="text-sm text-error-700 font-medium">
                      ⚠️ Bu ürün stokta yok! Acil tedarik gerekiyor.
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}