import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import SalesLayout from './layouts/SalesLayout';

// Public pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import Contact from './pages/public/Contact';
import Products from './pages/public/Products';
import Pricing from './pages/public/Pricing';
import Login from './pages/auth/Login';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminLeads from './pages/admin/Leads';
import AdminLeadDetail from './pages/admin/LeadDetail';
import AdminActivity from './pages/admin/Activity';
import AdminCalls from './pages/admin/Calls';
import AdminMeetings from './pages/admin/Meetings';
import AdminSalespeople from './pages/admin/Salespeople';
import AdminQuoteGenerator from './pages/admin/QuoteGenerator';

// Sales pages
import SalesDashboard from './pages/sales/Dashboard';
import SalesLeads from './pages/sales/Leads';
import SalesLeadDetail from './pages/sales/LeadDetail';
import SalesCalls from './pages/sales/Calls';
import SalesMeetings from './pages/sales/Meetings';

const PrivateRoute = ({ children, allowedRole }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  const userEmail = user.email;
  const isAdmin = userEmail === 'satindersandhu138@gmail.com';
  
  if (allowedRole === 'admin' && !isAdmin) {
    return <Navigate to="/sales/dashboard" />;
  }
  
  if (allowedRole === 'sales' && isAdmin) {
    return <Navigate to="/admin/dashboard" />;
  }
  
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="products" element={<Products />} />
            <Route path="pricing" element={<Pricing />} />
            <Route path="login" element={<Login />} />
          </Route>
          
          {/* Admin routes */}
          <Route
            path="/admin/*"
            element={
              <PrivateRoute allowedRole="admin">
                <AdminLayout />
              </PrivateRoute>
            }
          >
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="leads" element={<AdminLeads />} />
            <Route path="leads/:id" element={<AdminLeadDetail />} />
            <Route path="activity" element={<AdminActivity />} />
            <Route path="calls" element={<AdminCalls />} />
            <Route path="meetings" element={<AdminMeetings />} />
            <Route path="salespeople" element={<AdminSalespeople />} />
            <Route path="quote-generator" element={<AdminQuoteGenerator />} />
          </Route>
          
          {/* Sales routes */}
          <Route
            path="/sales/*"
            element={
              <PrivateRoute allowedRole="sales">
                <SalesLayout />
              </PrivateRoute>
            }
          >
            <Route path="dashboard" element={<SalesDashboard />} />
            <Route path="leads" element={<SalesLeads />} />
            <Route path="leads/:id" element={<SalesLeadDetail />} />
            <Route path="calls" element={<SalesCalls />} />
            <Route path="meetings" element={<SalesMeetings />} />
          </Route>
          
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

