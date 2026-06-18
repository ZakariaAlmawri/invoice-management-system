import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  FileText, 
  DollarSign, 
  AlertTriangle,
  Calendar,
  Activity
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import './../../App.css';

const Dashboard = () => {
  // بيانات تجريبية للرسوم البيانية
  const monthlyRevenue = [
    { month: 'يناير', revenue: 45000, invoices: 120 },
    { month: 'فبراير', revenue: 52000, invoices: 135 },
    { month: 'مارس', revenue: 48000, invoices: 128 },
    { month: 'أبريل', revenue: 61000, invoices: 142 },
    { month: 'مايو', revenue: 55000, invoices: 138 },
    { month: 'يونيو', revenue: 67000, invoices: 155 },
  ];

  const subscriptionTypes = [
    { name: 'منزلي', value: 65, color: '#3b82f6' },
    { name: 'تجاري', value: 25, color: '#10b981' },
    { name: 'صناعي', value: 10, color: '#f59e0b' },
  ];

  const recentActivities = [
    { id: 1, action: 'إصدار فاتورة جديدة', user: 'أحمد محمد', time: 'منذ 5 دقائق', type: 'invoice' },
    { id: 2, action: 'دفع فاتورة', user: 'سارة أحمد', time: 'منذ 15 دقيقة', type: 'payment' },
    { id: 3, action: 'تسجيل مشترك جديد', user: 'محمد علي', time: 'منذ 30 دقيقة', type: 'registration' },
    { id: 4, action: 'قراءة عداد', user: 'المحصل أحمد', time: 'منذ ساعة', type: 'reading' },
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'invoice': return <FileText className="h-4 w-4 text-blue-600" />;
      case 'payment': return <DollarSign className="h-4 w-4 text-green-600" />;
      case 'registration': return <Users className="h-4 w-4 text-purple-600" />;
      case 'reading': return <Activity className="h-4 w-4 text-orange-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <Layout userType="admin" currentPage="dashboard" title="لوحة التحكم الرئيسية" userName="مدير النظام">
      <div className="space-y-6">
        {/* Key Performance Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">إجمالي الإيرادات الشهرية</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">67,000 ريال</div>
              <div className="flex items-center text-xs text-green-600">
                <TrendingUp className="h-3 w-3 ml-1" />
                +12.5% من الشهر الماضي
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">الفواتير الصادرة</CardTitle>
              <FileText className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">155</div>
              <div className="flex items-center text-xs text-blue-600">
                <TrendingUp className="h-3 w-3 ml-1" />
                +8.2% من الشهر الماضي
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">المشتركين النشطين</CardTitle>
              <Users className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">1,247</div>
              <div className="flex items-center text-xs text-purple-600">
                <TrendingUp className="h-3 w-3 ml-1" />
                +3.1% من الشهر الماضي
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">المبالغ غير المحصلة</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">23,400 ريال</div>
              <div className="flex items-center text-xs text-red-600">
                <TrendingDown className="h-3 w-3 ml-1" />
                -5.3% من الشهر الماضي
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">الإيرادات الشهرية</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value} ريال`, 'الإيرادات']} />
                  <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Subscription Types Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">توزيع أنواع الاشتراكات</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={subscriptionTypes}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {subscriptionTypes.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value}%`, 'النسبة']} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex justify-center space-x-4 space-x-reverse mt-4">
                {subscriptionTypes.map((type, index) => (
                  <div key={index} className="flex items-center">
                    <div 
                      className="w-3 h-3 rounded-full ml-2" 
                      style={{ backgroundColor: type.color }}
                    ></div>
                    <span className="text-sm text-gray-600">{type.name} ({type.value}%)</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activities and Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Activities */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">النشاطات الأخيرة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-center space-x-3 space-x-reverse p-3 rounded-lg bg-gray-50">
                    <div className="flex-shrink-0">
                      {getActivityIcon(activity.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                      <p className="text-sm text-gray-500">{activity.user}</p>
                    </div>
                    <div className="flex-shrink-0 text-xs text-gray-400">
                      {activity.time}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold">إجراءات سريعة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <a 
                  href="/admin/subscribers" 
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
                >
                  <Users className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">إضافة مشترك</p>
                </a>
                
                <a 
                  href="/admin/meter-readings" 
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors text-center"
                >
                  <Activity className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">قراءة العدادات</p>
                </a>
                
                <a 
                  href="/admin/invoices" 
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors text-center"
                >
                  <FileText className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">إصدار فاتورة</p>
                </a>
                
                <a 
                  href="/admin/reports" 
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors text-center"
                >
                  <Calendar className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">عرض التقارير</p>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">حالة النظام</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-green-800">الخادم</p>
                  <p className="text-xs text-green-600">يعمل بشكل طبيعي</p>
                </div>
                <Badge className="bg-green-100 text-green-800">متصل</Badge>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-blue-800">قاعدة البيانات</p>
                  <p className="text-xs text-blue-600">آخر نسخة احتياطية: اليوم</p>
                </div>
                <Badge className="bg-blue-100 text-blue-800">نشط</Badge>
              </div>
              
              <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-yellow-800">المهام المجدولة</p>
                  <p className="text-xs text-yellow-600">المهمة التالية: غداً 2:00 ص</p>
                </div>
                <Badge className="bg-yellow-100 text-yellow-800">مجدولة</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Dashboard;

