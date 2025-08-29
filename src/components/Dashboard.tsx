import React, { useState, useEffect } from 'react';
import { 
  Package, 
  TruckIcon, 
  AlertTriangle, 
  TrendingUp,
  DollarSign,
  ShoppingCart
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { DashboardStats } from '../types';

export function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    total_products: 0,
    low_stock_alerts: 0,
    pending_shipments: 0,
    total_inventory_value: 0,
    monthly_shipments: 0,
    monthly_revenue: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        
        // Fetch products count and total value
        const { data: products } = await supabase
          .from('products')
          .select('current_stock, unit_price, min_stock');
        
        const totalProducts = products?.length || 0;
        const lowStockAlerts = products?.filter(p => p.current_stock <= p.min_stock).length || 0;
        const totalInventoryValue = products?.reduce((sum, p) => sum + (p.current_stock * p.unit_price), 0) || 0;

        // Fetch pending shipments
        const { data: pendingShipments } = await supabase
          .from('shipments')
          .select('id')
          .in('status', ['pending', 'preparing']);

        // Fetch monthly data
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const { data: monthlyShipments } = await supabase
          .from('shipments')
          .select('total_amount')
          .gte('created_at', startOfMonth.toISOString());

        const monthlyShipmentsCount = monthlyShipments?.length || 0;
        const monthlyRevenue = monthlyShipments?.reduce((sum, s) => sum + s.total_amount, 0) || 0;

        setStats({
          total_products: totalProducts,
          low_stock_alerts: lowStockAlerts,
          pending_shipments: pendingShipments?.length || 0,
          total_inventory_value: totalInventoryValue,
          monthly_shipments: monthlyShipmentsCount,
          monthly_revenue: monthlyRevenue
        });
      } catch (error) {
        console.error('İstatistikler yüklenirken hata:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    {
      title: 'Toplam Ürün',
      value: stats.total_products.toString(),
      icon: Package,
      color: 'text-primary-600',
      bgColor: 'bg-primary-50'
    },
    {
      title: 'Düşük Stok Uyarısı',
      value: stats.low_stock_alerts.toString(),
      icon: AlertTriangle,
      color: 'text-warning-600',
      bgColor: 'bg-warning-50'
    },
    {
      title: 'Bekleyen Sevkiyat',
      value: stats.pending_shipments.toString(),
      icon: TruckIcon,
      color: 'text-error-600',
      bgColor: 'bg-error-50'
    },
    {
      title: 'Envanter Değeri',
      value: `₺${stats.total_inventory_value.toLocaleString('tr-TR')}`,
      icon: DollarSign,
      color: 'text-success-600',
      bgColor: 'bg-success-50'
    },
    {
      title: 'Aylık Sevkiyat',
      value: stats.monthly_shipments.toString(),
      icon: ShoppingCart,
      color: 'text-primary-600',
      bgColor: 'bg-primary-50'
    },
    {
      title: 'Aylık Ciro',
      value: `₺${stats.monthly_revenue.toLocaleString('tr-TR')}`,
      icon: TrendingUp,
      color: 'text-success-600',
      bgColor: 'bg-success-50'
    }
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold text-gray-900">Ana Sayfa</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Ana Sayfa</h1>
        <div className="text-sm text-gray-500">
          Son güncelleme: {new Date().toLocaleTimeString('tr-TR')}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="card hover:shadow-md transition-shadow">
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Hızlı İşlemler</h3>
          <div className="space-y-3">
            <button className="btn-primary w-full justify-start">
              <Package className="w-4 h-4 mr-2" />
              Yeni Ürün Ekle
            </button>
            <button className="btn-secondary w-full justify-start">
              <TruckIcon className="w-4 h-4 mr-2" />
              Yeni Sevkiyat Oluştur
            </button>
            <button className="btn-secondary w-full justify-start">
              <BarChart3 className="w-4 h-4 mr-2" />
              Stok Hareketi Ekle
            </button>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Son Aktiviteler</h3>
          <div className="space-y-3">
            <div className="flex items-center text-sm">
              <div className="w-2 h-2 bg-success-500 rounded-full mr-3"></div>
              <span className="text-gray-600">Yeni ürün eklendi: Laptop Stand</span>
            </div>
            <div className="flex items-center text-sm">
              <div className="w-2 h-2 bg-warning-500 rounded-full mr-3"></div>
              <span className="text-gray-600">Düşük stok uyarısı: Wireless Mouse</span>
            </div>
            <div className="flex items-center text-sm">
              <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
              <span className="text-gray-600">Sevkiyat tamamlandı: #SH-2024-001</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}