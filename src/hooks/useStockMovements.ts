import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { StockMovement } from '../types';

export function useStockMovements() {
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMovements = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('stock_movements')
        .select(`
          *,
          product:products(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setMovements(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const addMovement = async (movement: Omit<StockMovement, 'id' | 'created_at'>) => {
    try {
      const { data, error } = await supabase
        .from('stock_movements')
        .insert([movement])
        .select(`
          *,
          product:products(*)
        `)
        .single();

      if (error) throw error;

      // Update product stock
      const stockChange = movement.movement_type === 'in' 
        ? movement.quantity 
        : movement.movement_type === 'out' 
        ? -movement.quantity 
        : movement.quantity;

      await supabase.rpc('update_product_stock', {
        product_id: movement.product_id,
        stock_change: stockChange
      });

      setMovements(prev => [data, ...prev]);
      return data;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Stok hareketi eklenirken hata oluştu');
    }
  };

  useEffect(() => {
    fetchMovements();
  }, []);

  return {
    movements,
    loading,
    error,
    addMovement,
    refetch: fetchMovements
  };
}