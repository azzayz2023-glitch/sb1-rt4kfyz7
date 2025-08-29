import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      products: {
        Row: {
          id: string;
          name: string;
          sku: string;
          description: string | null;
          category: string;
          unit: string;
          min_stock: number;
          current_stock: number;
          unit_price: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          sku: string;
          description?: string | null;
          category: string;
          unit: string;
          min_stock: number;
          current_stock: number;
          unit_price: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          sku?: string;
          description?: string | null;
          category?: string;
          unit?: string;
          min_stock?: number;
          current_stock?: number;
          unit_price?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      stock_movements: {
        Row: {
          id: string;
          product_id: string;
          movement_type: 'in' | 'out' | 'adjustment';
          quantity: number;
          reason: string;
          reference_number: string | null;
          created_at: string;
          created_by: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          movement_type: 'in' | 'out' | 'adjustment';
          quantity: number;
          reason: string;
          reference_number?: string | null;
          created_at?: string;
          created_by: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          movement_type?: 'in' | 'out' | 'adjustment';
          quantity?: number;
          reason?: string;
          reference_number?: string | null;
          created_at?: string;
          created_by?: string;
        };
      };
      shipments: {
        Row: {
          id: string;
          shipment_number: string;
          customer_name: string;
          customer_address: string;
          status: 'pending' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';
          total_amount: number;
          created_at: string;
          shipped_at: string | null;
          delivered_at: string | null;
          notes: string | null;
        };
        Insert: {
          id?: string;
          shipment_number: string;
          customer_name: string;
          customer_address: string;
          status?: 'pending' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';
          total_amount: number;
          created_at?: string;
          shipped_at?: string | null;
          delivered_at?: string | null;
          notes?: string | null;
        };
        Update: {
          id?: string;
          shipment_number?: string;
          customer_name?: string;
          customer_address?: string;
          status?: 'pending' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';
          total_amount?: number;
          created_at?: string;
          shipped_at?: string | null;
          delivered_at?: string | null;
          notes?: string | null;
        };
      };
      shipment_items: {
        Row: {
          id: string;
          shipment_id: string;
          product_id: string;
          quantity: number;
          unit_price: number;
          total_price: number;
        };
        Insert: {
          id?: string;
          shipment_id: string;
          product_id: string;
          quantity: number;
          unit_price: number;
          total_price: number;
        };
        Update: {
          id?: string;
          shipment_id?: string;
          product_id?: string;
          quantity?: number;
          unit_price?: number;
          total_price?: number;
        };
      };
    };
  };
};