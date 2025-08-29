import React, { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { useShipments } from '../hooks/useShipments';
import { useProducts } from '../hooks/useProducts';

interface ShipmentFormProps {
  onClose: () => void;
}

interface ShipmentItemForm {
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export function ShipmentForm({ onClose }: ShipmentFormProps) {
  const { addShipment } = useShipments();
  const { products } = useProducts();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    shipment_number: `SH-${Date.now()}`,
    customer_name: '',
    customer_address: '',
    status: 'pending' as const,
    total_amount: 0,
    notes: ''
  });
  const [items, setItems] = useState<ShipmentItemForm[]>([
    { product_id: '', quantity: 1, unit_price: 0, total_price: 0 }
  ]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const validItems = items.filter(item => item.product_id && item.quantity > 0);
      if (validItems.length === 0) {
        alert('En az bir ürün eklemelisiniz');
        return;
      }

      const totalAmount = validItems.reduce((sum, item) => sum + item.total_price, 0);
      
      await addShipment(
        { ...formData, total_amount: totalAmount },
        validItems
      );
      onClose();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) || 0 : value
    }));
  };

  const handleItemChange = (index: number, field: keyof ShipmentItemForm, value: string | number) => {
    setItems(prev => {
      const newItems = [...prev];
      newItems[index] = { ...newItems[index], [field]: value };
      
      // Update unit price and total when product changes
      if (field === 'product_id') {
        const product = products.find(p => p.id === value);
        if (product) {
          newItems[index].unit_price = product.unit_price;
          newItems[index].total_price = newItems[index].quantity * product.unit_price;
        }
      }
      
      // Update total when quantity changes
      if (field === 'quantity') {
        newItems[index].total_price = Number(value) * newItems[index].unit_price;
      }
      
      return newItems;
    });
  };

  const addItem = () => {
    setItems(prev => [...prev, { product_id: '', quantity: 1, unit_price: 0, total_price: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            Yeni Sevkiyat Oluştur
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Sevkiyat Numarası *
              </label>
              <input
                type="text"
                name="shipment_number"
                value={formData.shipment_number}
                onChange={handleChange}
                className="input"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Müşteri Adı *
              </label>
              <input
                type="text"
                name="customer_name"
                value={formData.customer_name}
                onChange={handleChange}
                className="input"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Müşteri Adresi *
            </label>
            <textarea
              name="customer_address"
              value={formData.customer_address}
              onChange={handleChange}
              rows={3}
              className="input resize-none"
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Ürünler</h3>
              <button
                type="button"
                onClick={addItem}
                className="btn-secondary text-sm"
              >
                <Plus className="w-4 h-4 mr-1" />
                Ürün Ekle
              </button>
            </div>

            <div className="space-y-4">
              {items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-4 items-end p-4 bg-gray-50 rounded-lg">
                  <div className="col-span-12 sm:col-span-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Ürün
                    </label>
                    <select
                      value={item.product_id}
                      onChange={(e) => handleItemChange(index, 'product_id', e.target.value)}
                      className="select"
                      required
                    >
                      <option value="">Ürün seçin...</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} - Stok: {product.current_stock}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="col-span-6 sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Miktar
                    </label>
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value) || 0)}
                      className="input"
                      min="1"
                      required
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Birim Fiyat
                    </label>
                    <input
                      type="number"
                      value={item.unit_price}
                      onChange={(e) => handleItemChange(index, 'unit_price', parseFloat(e.target.value) || 0)}
                      className="input"
                      step="0.01"
                      min="0"
                      required
                    />
                  </div>

                  <div className="col-span-10 sm:col-span-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Toplam
                    </label>
                    <div className="input bg-gray-100 font-semibold">
                      ₺{item.total_price.toLocaleString('tr-TR')}
                    </div>
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="p-2 text-gray-400 hover:text-error-600 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-4 bg-primary-50 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-lg font-medium text-gray-900">Genel Toplam:</span>
                <span className="text-2xl font-bold text-primary-600">
                  ₺{items.reduce((sum, item) => sum + item.total_price, 0).toLocaleString('tr-TR')}
                </span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notlar
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              rows={3}
              className="input resize-none"
              placeholder="Sevkiyat ile ilgili ek notlar..."
            />
          </div>

          <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              disabled={loading}
            >
              İptal
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Oluşturuluyor...' : 'Sevkiyat Oluştur'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}