export interface Product {
  id: string;
  name: string;
  sku: string;
  description?: string;
  category: string;
  unit: string;
  min_stock: number;
  current_stock: number;
  unit_price: number;
  created_at: string;
  updated_at: string;
}

export interface StockMovement {
  id: string;
  product_id: string;
  movement_type: 'in' | 'out' | 'adjustment';
  quantity: number;
  reason: string;
  reference_number?: string;
  created_at: string;
  created_by: string;
  product?: Product;
}

export interface Shipment {
  id: string;
  shipment_number: string;
  customer_name: string;
  customer_address: string;
  status: 'pending' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';
  total_amount: number;
  created_at: string;
  shipped_at?: string;
  delivered_at?: string;
  notes?: string;
}

export interface ShipmentItem {
  id: string;
  shipment_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  product?: Product;
}

export interface StockAlert {
  id: string;
  product_id: string;
  alert_type: 'low_stock' | 'out_of_stock';
  threshold: number;
  current_stock: number;
  created_at: string;
  resolved: boolean;
  product?: Product;
}

export interface DashboardStats {
  total_products: number;
  low_stock_alerts: number;
  pending_shipments: number;
  total_inventory_value: number;
  monthly_shipments: number;
  monthly_revenue: number;
}