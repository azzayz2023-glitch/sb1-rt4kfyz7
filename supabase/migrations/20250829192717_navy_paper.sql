/*
  # Depo Yönetim Sistemi Veritabanı Şeması

  1. Yeni Tablolar
    - `products` - Ürün bilgileri
      - `id` (uuid, primary key)
      - `name` (text, ürün adı)
      - `sku` (text, stok kodu, unique)
      - `description` (text, açıklama)
      - `category` (text, kategori)
      - `unit` (text, birim)
      - `min_stock` (integer, minimum stok)
      - `current_stock` (integer, mevcut stok)
      - `unit_price` (decimal, birim fiyat)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

    - `stock_movements` - Stok hareketleri
      - `id` (uuid, primary key)
      - `product_id` (uuid, foreign key)
      - `movement_type` (enum: in/out/adjustment)
      - `quantity` (integer, miktar)
      - `reason` (text, sebep)
      - `reference_number` (text, referans no)
      - `created_at` (timestamp)
      - `created_by` (text, yapan kişi)

    - `shipments` - Sevkiyatlar
      - `id` (uuid, primary key)
      - `shipment_number` (text, sevkiyat no, unique)
      - `customer_name` (text, müşteri adı)
      - `customer_address` (text, müşteri adresi)
      - `status` (enum: pending/preparing/shipped/delivered/cancelled)
      - `total_amount` (decimal, toplam tutar)
      - `created_at` (timestamp)
      - `shipped_at` (timestamp)
      - `delivered_at` (timestamp)
      - `notes` (text, notlar)

    - `shipment_items` - Sevkiyat kalemleri
      - `id` (uuid, primary key)
      - `shipment_id` (uuid, foreign key)
      - `product_id` (uuid, foreign key)
      - `quantity` (integer, miktar)
      - `unit_price` (decimal, birim fiyat)
      - `total_price` (decimal, toplam fiyat)

  2. Güvenlik
    - Tüm tablolar için RLS etkin
    - Authenticated kullanıcılar için okuma/yazma politikaları

  3. Fonksiyonlar
    - `update_product_stock` - Ürün stok güncelleme fonksiyonu
*/

-- Products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  sku text UNIQUE NOT NULL,
  description text,
  category text NOT NULL,
  unit text NOT NULL DEFAULT 'adet',
  min_stock integer NOT NULL DEFAULT 0,
  current_stock integer NOT NULL DEFAULT 0,
  unit_price decimal(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Stock movements table
CREATE TABLE IF NOT EXISTS stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  movement_type text NOT NULL CHECK (movement_type IN ('in', 'out', 'adjustment')),
  quantity integer NOT NULL,
  reason text NOT NULL,
  reference_number text,
  created_at timestamptz DEFAULT now(),
  created_by text NOT NULL DEFAULT 'system'
);

-- Shipments table
CREATE TABLE IF NOT EXISTS shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_number text UNIQUE NOT NULL,
  customer_name text NOT NULL,
  customer_address text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'preparing', 'shipped', 'delivered', 'cancelled')),
  total_amount decimal(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  shipped_at timestamptz,
  delivered_at timestamptz,
  notes text
);

-- Shipment items table
CREATE TABLE IF NOT EXISTS shipment_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES shipments(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity integer NOT NULL,
  unit_price decimal(10,2) NOT NULL,
  total_price decimal(10,2) NOT NULL
);

-- Enable RLS
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipment_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Allow all operations for authenticated users" ON products
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for authenticated users" ON stock_movements
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for authenticated users" ON shipments
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "Allow all operations for authenticated users" ON shipment_items
  FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Function to update product stock
CREATE OR REPLACE FUNCTION update_product_stock(product_id uuid, stock_change integer)
RETURNS void AS $$
BEGIN
  UPDATE products 
  SET 
    current_stock = current_stock + stock_change,
    updated_at = now()
  WHERE id = product_id;
END;
$$ LANGUAGE plpgsql;

-- Indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_created_at ON stock_movements(created_at);
CREATE INDEX IF NOT EXISTS idx_shipments_status ON shipments(status);
CREATE INDEX IF NOT EXISTS idx_shipments_created_at ON shipments(created_at);
CREATE INDEX IF NOT EXISTS idx_shipment_items_shipment_id ON shipment_items(shipment_id);

-- Sample data
INSERT INTO products (name, sku, description, category, unit, min_stock, current_stock, unit_price) VALUES
  ('Laptop Stand', 'LS-001', 'Ayarlanabilir laptop standı', 'Elektronik Aksesuarları', 'adet', 10, 25, 150.00),
  ('Wireless Mouse', 'WM-002', 'Kablosuz optik fare', 'Bilgisayar Aksesuarları', 'adet', 20, 8, 75.50),
  ('USB Kablo', 'UC-003', 'USB-C şarj kablosu', 'Kablolar', 'adet', 50, 120, 25.00),
  ('Bluetooth Kulaklık', 'BK-004', 'Gürültü önleyici kulaklık', 'Ses Sistemleri', 'adet', 15, 32, 299.99),
  ('Tablet Kılıfı', 'TK-005', 'Su geçirmez tablet kılıfı', 'Koruyucu Aksesuarlar', 'adet', 25, 18, 89.90)
ON CONFLICT (sku) DO NOTHING;