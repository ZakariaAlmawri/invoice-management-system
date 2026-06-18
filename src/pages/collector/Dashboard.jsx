import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Receipt, 
  DollarSign, 
  TrendingUp,
  Calendar,
  MapPin,
  Activity,
  CheckCircle,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import './../../App.css';

const CollectorDashboard = () => {
  // Mock data for collector
  const collectorInfo = {
    name: 'أحمد المحصل',
    region: 'المنطقة الشمالية',
    totalSubscribers: 245,
    activeSubscribers: 230,
    monthlyTarget: 10000,
    currentCollected: 8750
  };

  const monthlyData = [
    { month: 'يناير', collected: 7500, target: 10000 },
    { month: 'فبراير', collected: 8200, target: 10000 },
    { month: 'مارس', collected: 7800, target: 10000 },
    { month: 'أبريل', collected: 9100, target: 10000 },
    { month: 'مايو', collected: 8900, target: 10000 },
    { month: 'يونيو', collected: 8750, target: 10000 }
  ];

  const recentCollections = [
    { id: 1, subscriber: 'أحمد محمد', amount: 375.00, date: '2024-06-15', status: 'مؤكد' },
    { id: 2, subscriber: 'فاطمة علي', amount: 280.50, date: '2024-06-15', status: 'مؤكد' },
    { id: 3, subscriber: 'محمد سالم', amount: 420.00, date: '2024-06-14', status: 'مؤكد' },
    { id: 4, subscriber: 'سارة أحمد', amount: 315.75, date: '2024-06-14', status: 'في المراجعة' }
  ];

  const pendingReadings = [
    { id: 1, subscriber: 'خالد عبدالله', serialNumber: 'SUB045', lastReading: 1250, dueDate: '2024-06-20' },
    { id: 2, subscriber: 'نورا محمد', serialNumber: 'SUB067', lastReading: 890, dueDate: '2024-06-20' },
    { id: 3, subscriber: 'عبدالرحمن سالم', serialNumber: 'SUB089', lastReading: 1450, dueDate: '2024-06-21' }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'مؤكد':
        return <Badge className="bg-green-100 text-green-800">مؤكد</Badge>;
      case 'في المراجعة':
        return <Badge className="bg-yellow-100 text-yellow-800">في المراجعة</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const completionPercentage = (collectorInfo.currentCollected / collectorInfo.monthlyTarget * 100).toFixed(1);

  return (
    <Layout userType="collector" currentPage="dashboard" title="لوحة التحكم" userName={collectorInfo.name}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">مرحباً، {collectorInfo.name}</h2>
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="flex items-center">
                    <MapPin className="h-4 w-4 ml-2" />
                    <span>{collectorInfo.region}</span>
                  </div>
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 ml-2" />
                    <span>{new Date().toLocaleDateString('ar-SA')}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-blue-100">الهدف الشهري</p>
                <p className="text-3xl font-bold">{collectorInfo.monthlyTarget.toLocaleString()} ريال</p>
                <p className="text-blue-100">تم تحقيق {completionPercentage}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Key Performance Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">إجمالي المشتركين</CardTitle>
              <Users className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{collectorInfo.totalSubscribers}</div>
              <div className="text-xs text-blue-600">
                {collectorInfo.activeSubscribers} نشط
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">المبلغ المحصل</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{collectorInfo.currentCollected.toLocaleString()}</div>
              <div className="text-xs text-green-600">
                ريال هذا الشهر
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">التحصيلات اليوم</CardTitle>
              <Receipt className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">4</div>
              <div className="text-xs text-purple-600">
                1,391.25 ريال
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">نسبة الإنجاز</CardTitle>
              <TrendingUp className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{completionPercentage}%</div>
              <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                <div 
                  className="bg-orange-600 h-2 rounded-full" 
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Data */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Monthly Performance */}
          <Card>
            <CardHeader>
              <CardTitle>الأداء الشهري</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value} ريال`, '']} />
                  <Bar dataKey="collected" fill="#10b981" name="المحصل" />
                  <Bar dataKey="target" fill="#e5e7eb" name="الهدف" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Recent Collections */}
          <Card>
            <CardHeader>
              <CardTitle>آخر التحصيلات</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentCollections.map((collection) => (
                  <div key={collection.id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                        <Receipt className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="font-medium">{collection.subscriber}</p>
                        <p className="text-sm text-gray-600">{collection.date}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{collection.amount.toFixed(2)} ريال</p>
                      {getStatusBadge(collection.status)}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Pending Tasks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pending Meter Readings */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Activity className="h-5 w-5 ml-2" />
                قراءات العدادات المطلوبة
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingReadings.map((reading) => (
                  <div key={reading.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{reading.subscriber}</p>
                      <p className="text-sm text-gray-600">{reading.serialNumber}</p>
                      <p className="text-xs text-gray-500">آخر قراءة: {reading.lastReading}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-red-600">مطلوب بتاريخ</p>
                      <p className="font-medium">{reading.dueDate}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
                <Activity className="h-4 w-4 ml-2" />
                عرض جميع القراءات المطلوبة
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>إجراءات سريعة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <a 
                  href="/collector/meter-readings" 
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
                >
                  <Activity className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">قراءة العدادات</p>
                </a>
                
                <a 
                  href="/collector/receipts" 
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors text-center"
                >
                  <Receipt className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">إصدار سند قبض</p>
                </a>
                
                <a 
                  href="/collector/subscribers" 
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors text-center"
                >
                  <Users className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">المشتركين</p>
                </a>
                
                <a 
                  href="/collector/reports" 
                  className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors text-center"
                >
                  <TrendingUp className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">تقاريري</p>
                </a>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Today's Summary */}
        <Card>
          <CardHeader>
            <CardTitle>ملخص اليوم</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-green-800">تحصيلات مؤكدة</p>
                  <p className="text-2xl font-bold text-green-600">3</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              
              <div className="flex items-center justify-between p-4 bg-yellow-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-yellow-800">في المراجعة</p>
                  <p className="text-2xl font-bold text-yellow-600">1</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-600" />
              </div>
              
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-blue-800">قراءات مطلوبة</p>
                  <p className="text-2xl font-bold text-blue-600">3</p>
                </div>
                <Activity className="h-8 w-8 text-blue-600" />
              </div>
              
              <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-red-800">متأخرة</p>
                  <p className="text-2xl font-bold text-red-600">0</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default CollectorDashboard;

