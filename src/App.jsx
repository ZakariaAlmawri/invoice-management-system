import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from "@/components/ui/sonner"; // <-- تعديل: 1. تغيير مسار الاستيراد
import ProtectedRoute from './components/auth/ProtectedRoute'; // <-- تعديل: 2. استيراد الحارس
// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminSubscribers from './pages/admin/Subscribers';
import AdminMeterReadings from './pages/admin/MeterReadings';
import AdminOperationalControl from './pages/admin/OperationalControl'; // --- إضافة جديدة: استيراد الصفحة ---
import AdminInvoices from './pages/admin/Invoices';
import AdminReceipts from './pages/admin/Receipts';
import AdminCommissions from './pages/admin/Commissions';
import AdminReports from './pages/admin/Reports';
import AdminSettings from './pages/admin/Settings';
import AdminSmsSettings from './pages/admin/SmsSettings'; // <-- إضافة جديدة
import AdminWhatsappSettings from './pages/admin/WhatsappSettings'; // <-- إضافة جديدة
import AdminDailyReports from './pages/admin/DailyReports';

import AdminDieselConsumption from './pages/admin/DieselConsumption';
import AdminEnergyProduction from './pages/admin/EnergyProduction';
import AdminOperationalReports from './pages/admin/OperationalReports';

// Collector Pages
import CollectorDashboard from './pages/collector/Dashboard';
import CollectorSubscribers from './pages/collector/Subscribers';
import CollectorMeterReadings from './pages/collector/MeterReadings';
import CollectorReceipts from './pages/collector/Receipts';
import CollectorReports from './pages/collector/Reports';

// Subscriber Pages
import SubscriberDashboard from './pages/subscriber/Dashboard';
import SubscriberAccount from './pages/subscriber/Account';
import SubscriberInvoices from './pages/subscriber/Invoices';
import SubscriberPayment from './pages/subscriber/Payment';
import SubscriberSupport from './pages/subscriber/Support';

import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Routes>
          {/* Default Route */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Auth Routes (Public) */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Admin Routes (Protected) */}
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/subscribers" element={<ProtectedRoute allowedRoles={['admin']}><AdminSubscribers /></ProtectedRoute>} />
          <Route path="/admin/meter-readings" element={<ProtectedRoute allowedRoles={['admin']}><AdminMeterReadings /></ProtectedRoute>} />
          <Route path="/admin/invoices" element={<ProtectedRoute allowedRoles={['admin']}><AdminInvoices /></ProtectedRoute>} />
          <Route path="/admin/receipts" element={<ProtectedRoute allowedRoles={['admin']}><AdminReceipts /></ProtectedRoute>} />
          <Route path="/admin/commissions" element={<ProtectedRoute allowedRoles={['admin']}><AdminCommissions /></ProtectedRoute>} />
          <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminReports /></ProtectedRoute>} />
          <Route path="/admin/settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminSettings /></ProtectedRoute>} />
          <Route path="/admin/sms-settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminSmsSettings /></ProtectedRoute>} /> 
          <Route path="/admin/whatsapp-settings" element={<ProtectedRoute allowedRoles={['admin']}><AdminWhatsappSettings /></ProtectedRoute>} /> 
          <Route path="/admin/operational-control" element={<ProtectedRoute allowedRoles={['admin']}><AdminOperationalControl /></ProtectedRoute>} />
          <Route path="/admin/diesel-consumption" element={<ProtectedRoute allowedRoles={['admin']}><AdminDieselConsumption /></ProtectedRoute>} />
          <Route path="/admin/energy-production" element={<ProtectedRoute allowedRoles={['admin']}><AdminEnergyProduction /></ProtectedRoute>} />
          <Route path="/admin/operational-reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminOperationalReports /></ProtectedRoute>} />
          <Route path="/admin/daily-reports" element={<ProtectedRoute allowedRoles={['admin']}><AdminDailyReports /></ProtectedRoute>} />

          {/* Collector Routes (Protected) */}
          <Route path="/collector/dashboard" element={<ProtectedRoute allowedRoles={['collector']}><CollectorDashboard /></ProtectedRoute>} />
          <Route path="/collector/subscribers" element={<ProtectedRoute allowedRoles={['collector']}><CollectorSubscribers /></ProtectedRoute>} />
          <Route path="/collector/meter-readings" element={<ProtectedRoute allowedRoles={['collector']}><CollectorMeterReadings /></ProtectedRoute>} />
          <Route path="/collector/receipts" element={<ProtectedRoute allowedRoles={['collector']}><CollectorReceipts /></ProtectedRoute>} />
          <Route path="/collector/reports" element={<ProtectedRoute allowedRoles={['collector']}><CollectorReports /></ProtectedRoute>} />
          
          {/* Subscriber Routes (Protected) */}
          <Route path="/subscriber/dashboard" element={<ProtectedRoute allowedRoles={['subscriber']}><SubscriberDashboard /></ProtectedRoute>} />
          <Route path="/subscriber/account" element={<ProtectedRoute allowedRoles={['subscriber']}><SubscriberAccount /></ProtectedRoute>} />
          <Route path="/subscriber/invoices" element={<ProtectedRoute allowedRoles={['subscriber']}><SubscriberInvoices /></ProtectedRoute>} />
          <Route path="/subscriber/payment" element={<ProtectedRoute allowedRoles={['subscriber']}><SubscriberPayment /></ProtectedRoute>} />
          <Route path="/subscriber/support" element={<ProtectedRoute allowedRoles={['subscriber']}><SubscriberSupport /></ProtectedRoute>} />
          
          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
        <Toaster /> {/* <-- تعديل: 3. إضافة حاوية الإشعارات */}
      </div>
    </Router>
  );
}

export default App;