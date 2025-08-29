import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { Shipment, ShipmentItem } from '../types';

export function useShipments() {
  const [shipments, setShipments] = useState<Shipment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchShipments = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('shipments')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setShipments(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const addShipment = async (
    shipment: Omit<Shipment, 'id' | 'created_at'>,
    items: Omit<ShipmentItem, 'id' | 'shipment_id'>[]
  ) => {
    try {
      const { data: shipmentData, error: shipmentError } = await supabase
        .from('shipments')
        .insert([shipment])
        .select()
        .single();

      if (shipmentError) throw shipmentError;

      const shipmentItems = items.map(item => ({
        ...item,
        shipment_id: shipmentData.id
      }));

      const { error: itemsError } = await supabase
        .from('shipment_items')
        .insert(shipmentItems);

      if (itemsError) throw itemsError;

      // Update stock for each item
      for (const item of items) {
        await supabase.rpc('update_product_stock', {
          product_id: item.product_id,
          stock_change: -item.quantity
        });
      }

      setShipments(prev => [shipmentData, ...prev]);
      return shipmentData;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Sevkiyat oluşturulurken hata oluştu');
    }
  };

  const updateShipmentStatus = async (id: string, status: Shipment['status']) => {
    try {
      const updates: Partial<Shipment> = { status };
      
      if (status === 'shipped') {
        updates.shipped_at = new Date().toISOString();
      } else if (status === 'delivered') {
        updates.delivered_at = new Date().toISOString();
      }

      const { data, error } = await supabase
        .from('shipments')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setShipments(prev => prev.map(s => s.id === id ? data : s));
      return data;
    } catch (err) {
      throw new Error(err instanceof Error ? err.message : 'Sevkiyat durumu güncellenirken hata oluştu');
    }
  };

  useEffect(() => {
    fetchShipments();
  }, []);

  return {
    shipments,
    loading,
    error,
    addShipment,
    updateShipmentStatus,
    refetch: fetchShipments
  };
}