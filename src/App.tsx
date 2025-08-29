import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { ProductList } from './components/ProductList';
import { StockMovements } from './components/StockMovements';
import { ShipmentList } from './components/ShipmentList';
import { StockAlerts } from './components/StockAlerts';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/products" element={<ProductList />} />
          <Route path="/stock-movements" element={<StockMovements />} />
          <Route path="/shipments" element={<ShipmentList />} />
          <Route path="/alerts" element={<StockAlerts />} />
          <Route path="/settings" element={
            <div className="card">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Ayarlar</h1>
              <p className="text-gray-600">Sistem ayarları yakında eklenecek.</p>
            </div>
          } />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;