import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import InventoryPage from './modules/inventory/InventoryPage';
import CustomersPage from './modules/customers/CustomersPage';
import CustomerDetails from './modules/customers/CustomerDetails';
import SalesPage from './modules/sales/SalesPage';
import NewSalePage from './modules/sales/NewSalePage';
import ServicePage from './modules/service/ServicePage';

function App() {
  const { user } = useAuth();

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/inventari" element={<InventoryPage />} />
        <Route path="/klientet" element={<CustomersPage />} />
        <Route path="/klientet/:id" element={<CustomerDetails />} />
        <Route path="/shitjet" element={<SalesPage />} />
        <Route path="/shitjet/e-re" element={<NewSalePage />} />
        <Route path="/servisi" element={<ServicePage />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  );
}

export default App;
