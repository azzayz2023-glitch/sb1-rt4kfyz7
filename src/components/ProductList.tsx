import React, { useState } from 'react';
import { Plus, Search, Edit, Trash2, Package } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { ProductForm } from './ProductForm';

export function ProductList() {
  const { products, loading, error, deleteProduct } = useProducts();
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu ürünü silmek istediğinizden emin misiniz?')) {
      try {
        await deleteProduct(id);
      } catch (err) {
        alert('Ürün silinirken hata oluştu');
      }
    }
  };

  const getStockStatus = (current: number, min: number) => {
    if (current === 0) return { label: 'Stokta Yok', class: 'badge-error' };
    if (current <= min) return { label: 'Düşük Stok', class: 'badge-warning' };
    return { label: 'Normal', class: 'badge-success' };
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-gray-900">Ürünler</h1>
        </div>
        <div className="card">
          <div className="animate-pulse space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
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
        <h1 className="text-3xl font-bold text-gray-900">Ürünler</h1>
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
        <h1 className="text-3xl font-bold text-gray-900">Ürünler</h1>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4 mr-2" />
          Yeni Ürün
        </button>
      </div>

      <div className="card">
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Ürün adı, SKU veya kategori ile ara..."
              className="input pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchTerm ? 'Ürün bulunamadı' : 'Henüz ürün yok'}
            </h3>
            <p className="text-gray-500 mb-6">
              {searchTerm 
                ? 'Arama kriterlerinizi değiştirip tekrar deneyin.'
                : 'İlk ürününüzü ekleyerek başlayın.'
              }
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                İlk Ürünü Ekle
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Ürün Adı</th>
                  <th>SKU</th>
                  <th>Kategori</th>
                  <th>Mevcut Stok</th>
                  <th>Min. Stok</th>
                  <th>Birim Fiyat</th>
                  <th>Durum</th>
                  <th>İşlemler</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredProducts.map((product) => {
                  const stockStatus = getStockStatus(product.current_stock, product.min_stock);
                  return (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="font-medium">{product.name}</td>
                      <td className="font-mono text-gray-600">{product.sku}</td>
                      <td>{product.category}</td>
                      <td>
                        <span className="font-semibold">
                          {product.current_stock} {product.unit}
                        </span>
                      </td>
                      <td className="text-gray-600">
                        {product.min_stock} {product.unit}
                      </td>
                      <td>₺{product.unit_price.toLocaleString('tr-TR')}</td>
                      <td>
                        <span className={`badge ${stockStatus.class}`}>
                          {stockStatus.label}
                        </span>
                      </td>
                      <td>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => {
                              setEditingProduct(product);
                              setShowForm(true);
                            }}
                            className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            className="p-2 text-gray-400 hover:text-error-600 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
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
        <ProductForm
          product={editingProduct}
          onClose={() => {
            setShowForm(false);
            setEditingProduct(null);
          }}
        />
      )}
    </div>
  );
}