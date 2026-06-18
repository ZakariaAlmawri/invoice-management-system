// src/components/auth/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('access_token');
  const userType = localStorage.getItem('user_type');

  // الحالة الأولى: المستخدم غير مسجل الدخول
  if (!token) {
    // إعادة توجيه إلى صفحة تسجيل الدخول
    return <Navigate to="/login" replace />;
  }

  // الحالة الثانية: المستخدم مسجل ولكن نوعه لا يتطابق مع الأدوار المسموح بها
  if (!allowedRoles.includes(userType)) {
    // يمكن توجيهه لصفحة "غير مصرح به" أو إعادته لصفحة الدخول
    return <Navigate to="/login" replace />; 
  }

  // الحالة الثالثة: المستخدم مسجل ويملك الصلاحية
  return children; // عرض الصفحة المطلوبة
};

export default ProtectedRoute;