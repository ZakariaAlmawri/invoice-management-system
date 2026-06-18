import { useState } from 'react';
import { 
  Home, 
  Users, 
  FileText, 
  Settings, 
  BarChart3, 
  Receipt, 
  MapPin,
  UserCheck,
  Calculator,
  CreditCard,
  LogOut,
  Menu,
  X,
  MessageSquare, // أيقونة جديدة لـ SMS
  MessageCircle, // أيقونة جديدة لـ WhatsApp
  Droplet,
  TrendingUp,
  Activity,
  SlidersHorizontal 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import './../../App.css';

const Sidebar = ({ userType = 'admin', currentPage = 'dashboard' }) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  const getMenuItems = () => {
    switch (userType) {
      case 'admin':
        return [
          { id: 'dashboard', label: 'لوحة التحكم', icon: Home, href: '/admin/dashboard' },
          { id: 'subscribers', label: 'إدارة المشتركين', icon: Users, href: '/admin/subscribers' },
          { id: 'meter-readings', label: 'قراءة العدادات', icon: Calculator, href: '/admin/meter-readings' },
          { id: 'invoices', label: 'إصدار الفواتير', icon: FileText, href: '/admin/invoices' },
          { id: 'receipts', label: 'سندات القبض', icon: Receipt, href: '/admin/receipts' },
          { id: 'commissions', label: 'عمولات المحصلين', icon: CreditCard, href: '/admin/commissions' },

          { id: 'operational-control', label: 'التحكم التشغيلي', icon: SlidersHorizontal, href: '/admin/operational-control' },
          { id: 'energy-production', label: 'إنتاج الطاقة', icon: TrendingUp, href: '/admin/energy-production' },
          { id: 'diesel-consumption', label: 'استهلاك الديزل', icon: Droplet, href: '/admin/diesel-consumption' },
          
          { id: 'operational-reports', label: 'التقارير التشغيلية', icon: Activity, href: '/admin/operational-reports' },
          { id: 'daily-reports', label: 'التقارير اليومية', icon: FileText, href: '/admin/daily-reports' },

          { id: 'reports', label: 'التقارير', icon: BarChart3, href: '/admin/reports' },
          { id: 'settings', label: 'الإعدادات العامة', icon: Settings, href: '/admin/settings' },
          { id: 'sms-settings', label: 'إعدادات SMS', icon: MessageSquare, href: '/admin/sms-settings' },
          { id: 'whatsapp-settings', label: 'إعدادات WhatsApp', icon: MessageCircle, href: '/admin/whatsapp-settings' },
        ];
      case 'collector':
        return [
          { id: 'dashboard', label: 'لوحة التحكم', icon: Home, href: '/collector/dashboard' },
          { id: 'subscribers', label: 'المشتركين', icon: Users, href: '/collector/subscribers' },
          { id: 'meter-readings', label: 'قراءة العدادات', icon: Calculator, href: '/collector/meter-readings' },
          { id: 'receipts', label: 'إصدار سند قبض', icon: Receipt, href: '/collector/receipts' },
          { id: 'reports', label: 'تقاريري', icon: BarChart3, href: '/collector/reports' },
        ];
      case 'subscriber':
        return [
          { id: 'dashboard', label: 'الصفحة الرئيسية', icon: Home, href: '/subscriber/dashboard' },
          { id: 'account', label: 'كشف الحساب', icon: FileText, href: '/subscriber/account' },
          { id: 'invoices', label: 'الفواتير', icon: Receipt, href: '/subscriber/invoices' },
          { id: 'payment', label: 'الدفع', icon: CreditCard, href: '/subscriber/payment' },
          { id: 'support', label: 'الدعم الفني', icon: UserCheck, href: '/subscriber/support' },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  const getUserTypeLabel = () => {
    switch (userType) {
      case 'admin': return 'مدير النظام';
      case 'collector': return 'محصل';
      case 'subscriber': return 'مشترك';
      default: return 'مستخدم';
    }
  };

   return (
    // 👇 *** تم تعديل الحاوية هنا لتأخذ ارتفاع الشاشة الكامل *** 👇
    <div className={`bg-white shadow-lg transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'} h-screen flex flex-col`}>
      {/* Header */}
      <div className="p-4 border-b border-gray-200 flex-shrink-0">
        <div className="flex items-center justify-between">
          {!isCollapsed && (
            <div>
              <h2 className="text-lg font-bold text-gray-800">نظام الفواتير</h2>
              <p className="text-sm text-gray-600">{getUserTypeLabel()}</p>
            </div>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-2"
          >
            {isCollapsed ? <Menu className="h-4 w-4" /> : <X className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Navigation Menu */}
      {/* 👇 *** تم تعديل قسم التنقل هنا ليصبح قابلاً للتمرير *** 👇 */}
      <nav className="flex-1 p-2 overflow-y-auto">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            
            return (
              <li key={item.id}>
                <a
                  href={item.href}
                  className={`flex items-center p-3 rounded-lg transition-colors duration-200 ${
                    isActive 
                      ? 'bg-blue-100 text-blue-700' 
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className={`h-5 w-5 ${isCollapsed ? 'mx-auto' : 'ml-3'}`} />
                  {!isCollapsed && (
                    <span className="font-medium">{item.label}</span>
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 flex-shrink-0">
        <a
          href="/login"
          className={`flex items-center p-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors duration-200`}
        >
          <LogOut className={`h-5 w-5 ${isCollapsed ? 'mx-auto' : 'ml-3'}`} />
          {!isCollapsed && (
            <span className="font-medium">تسجيل الخروج</span>
          )}
        </a>
      </div>
    </div>
  );
};

export default Sidebar;
