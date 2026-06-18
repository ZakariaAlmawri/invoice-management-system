import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Receipt, 
  DollarSign, 
  Activity,
  Calendar,
  Download,
  Eye,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Zap
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import './../../App.css';

const SubscriberDashboard = () => {
  // Mock data for subscriber
  const subscriberInfo = {
    serialNumber: 'SUB001',
    name: 'أحمد محمد علي',
    subscriptionType: 'منزلي',
    region: 'المنطقة الشمالية',
    currentBalance: -150.50,
    currentReading: 1380,
    previousReading: 1250,
    consumption: 130
  };

  const consumptionData = [
    { month: 'يناير', consumption: 120, cost: 300 },
    { month: 'فبراير', consumption: 135, cost: 337.5 },
    { month: 'مارس', consumption: 110, cost: 275 },
    { month: 'أبريل', consumption: 145, cost: 362.5 },
    { month: 'مايو', consumption: 125, cost: 312.5 },
    { month: 'يونيو', consumption: 130, cost: 325 }
  ];

  const recentInvoices = [
    { 
      id: 1, 
      invoiceNumber: 'INV-2024-001', 
      issueDate: '2024-06-01', 
      dueDate: '2024-06-15',
      amount: 375.00, 
      status: 'مدفوعة جزئياً',
      paidAmount: 224.50,
      consumption: 130
    },
    { 
      id: 2, 
      invoiceNumber: 'INV-2024-002', 
      issueDate: '2024-05-01', 
      dueDate: '2024-05-15',
      amount: 350.00, 
      status: 'مدفوعة',
      paidAmount: 350.00,
      consumption: 125
    },
    { 
      id: 3, 
      invoiceNumber: 'INV-2024-003', 
      issueDate: '2024-04-01', 
      dueDate: '2024-04-15',
      amount: 362.50, 
      status: 'مدفوعة',
      paidAmount: 362.50,
      consumption: 145
    }
  ];

  const paymentHistory = [
    { date: '2024-06-10', amount: 224.50, method: 'نقدي', collector: 'أحمد المحصل' },
    { date: '2024-05-15', amount: 350.00, method: 'تحويل بنكي', collector: 'أحمد المحصل' },
    { date: '2024-04-12', amount: 362.50, method: 'نقدي', collector: 'أحمد المحصل' }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'مدفوعة':
        return <Badge className="bg-green-100 text-green-800">مدفوعة</Badge>;
      case 'مدفوعة جزئياً':
        return <Badge className="bg-yellow-100 text-yellow-800">مدفوعة جزئياً</Badge>;
      case 'غير مدفوعة':
        return <Badge className="bg-red-100 text-red-800">غير مدفوعة</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getBalanceColor = (balance) => {
    if (balance > 0) return 'text-green-600';
    if (balance < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <Layout userType="subscriber" currentPage="dashboard" title="لوحة التحكم" userName={subscriberInfo.name}>
      <div className="space-y-6">
        {/* Welcome Section */}
        <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">مرحباً، {subscriberInfo.name}</h2>
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="flex items-center">
                    <span className="text-blue-100">الرقم التسلسلي: </span>
                    <span className="font-mono mr-2">{subscriberInfo.serialNumber}</span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-blue-100">نوع الاشتراك: </span>
                    <span className="mr-2">{subscriberInfo.subscriptionType}</span>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <p className="text-blue-100">الرصيد الحالي</p>
                <p className={`text-3xl font-bold ${subscriberInfo.currentBalance < 0 ? 'text-red-200' : 'text-green-200'}`}>
                  {subscriberInfo.currentBalance > 0 ? '+' : ''}{subscriberInfo.currentBalance.toFixed(2)} ريال
                </p>
                {subscriberInfo.currentBalance < 0 && (
                  <p className="text-red-200 text-sm">مطلوب السداد</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Alert for Outstanding Balance */}
        {subscriberInfo.currentBalance < 0 && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <div className="flex items-center">
                <AlertTriangle className="h-5 w-5 text-red-600 ml-3" />
                <div>
                  <h3 className="font-medium text-red-800">تنبيه: يوجد مبلغ مستحق</h3>
                  <p className="text-red-700">
                    لديك مبلغ مستحق قدره {Math.abs(subscriberInfo.currentBalance).toFixed(2)} ريال. 
                    يرجى التواصل مع المحصل أو السداد في أقرب وقت.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Key Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">القراءة الحالية</CardTitle>
              <Activity className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{subscriberInfo.currentReading}</div>
              <div className="text-xs text-blue-600">
                وحدة
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">الاستهلاك الشهري</CardTitle>
              <Zap className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">{subscriberInfo.consumption}</div>
              <div className="text-xs text-orange-600">
                وحدة هذا الشهر
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">آخر فاتورة</CardTitle>
              <Receipt className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{recentInvoices[0].amount.toFixed(2)}</div>
              <div className="text-xs text-purple-600">
                ريال
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">متوسط الاستهلاك</CardTitle>
              <TrendingUp className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {(consumptionData.reduce((sum, item) => sum + item.consumption, 0) / consumptionData.length).toFixed(0)}
              </div>
              <div className="text-xs text-green-600">
                وحدة شهرياً
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Consumption Chart */}
          <Card>
            <CardHeader>
              <CardTitle>الاستهلاك الشهري</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={consumptionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value} وحدة`, 'الاستهلاك']} />
                  <Line type="monotone" dataKey="consumption" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Cost Chart */}
          <Card>
            <CardHeader>
              <CardTitle>تكلفة الاستهلاك الشهري</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={consumptionData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => [`${value} ريال`, 'التكلفة']} />
                  <Bar dataKey="cost" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Invoices */}
        <Card>
          <CardHeader>
            <CardTitle>الفواتير الأخيرة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4 font-medium">رقم الفاتورة</th>
                    <th className="text-right p-4 font-medium">تاريخ الإصدار</th>
                    <th className="text-right p-4 font-medium">تاريخ الاستحقاق</th>
                    <th className="text-right p-4 font-medium">الاستهلاك</th>
                    <th className="text-right p-4 font-medium">المبلغ الإجمالي</th>
                    <th className="text-right p-4 font-medium">المبلغ المدفوع</th>
                    <th className="text-right p-4 font-medium">الحالة</th>
                    <th className="text-center p-4 font-medium">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-mono text-sm">{invoice.invoiceNumber}</td>
                      <td className="p-4 text-sm">{invoice.issueDate}</td>
                      <td className="p-4 text-sm">{invoice.dueDate}</td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center">
                          <Zap className="h-4 w-4 text-orange-500 ml-1" />
                          {invoice.consumption} وحدة
                        </div>
                      </td>
                      <td className="p-4 font-medium">
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 text-gray-600 ml-1" />
                          {invoice.amount.toFixed(2)} ريال
                        </div>
                      </td>
                      <td className="p-4 font-medium text-green-600">
                        {invoice.paidAmount.toFixed(2)} ريال
                      </td>
                      <td className="p-4">{getStatusBadge(invoice.status)}</td>
                      <td className="p-4">
                        <div className="flex justify-center space-x-1 space-x-reverse">
                          <Button variant="ghost" size="sm" title="عرض">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" title="تحميل">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Payment History */}
        <Card>
          <CardHeader>
            <CardTitle>سجل المدفوعات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {paymentHistory.map((payment, index) => (
                <div key={index} className="flex items-center justify-between p-4 rounded-lg bg-gray-50">
                  <div className="flex items-center space-x-3 space-x-reverse">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">دفع مؤكد</p>
                      <p className="text-sm text-gray-600">المحصل: {payment.collector}</p>
                      <p className="text-xs text-gray-500">طريقة الدفع: {payment.method}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{payment.amount.toFixed(2)} ريال</p>
                    <p className="text-sm text-gray-600">{payment.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>إجراءات سريعة</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <a 
                href="/subscriber/invoices" 
                className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors text-center"
              >
                <Receipt className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-700">عرض الفواتير</p>
                <p className="text-xs text-gray-500">جميع الفواتير والمدفوعات</p>
              </a>
              
              <a 
                href="/subscriber/consumption" 
                className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors text-center"
              >
                <TrendingUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-700">تقارير الاستهلاك</p>
                <p className="text-xs text-gray-500">تحليل الاستهلاك الشهري</p>
              </a>
              
              <a 
                href="/subscriber/profile" 
                className="p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors text-center"
              >
                <Activity className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-700">الملف الشخصي</p>
                <p className="text-xs text-gray-500">تحديث البيانات الشخصية</p>
              </a>
            </div>
          </CardContent>
        </Card>

        {/* Account Summary */}
        <Card>
          <CardHeader>
            <CardTitle>ملخص الحساب</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-800">إجمالي الفواتير</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {recentInvoices.reduce((sum, inv) => sum + inv.amount, 0).toFixed(2)} ريال
                    </p>
                  </div>
                  <Receipt className="h-8 w-8 text-blue-600" />
                </div>
              </div>
              
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-800">إجمالي المدفوعات</p>
                    <p className="text-2xl font-bold text-green-600">
                      {paymentHistory.reduce((sum, pay) => sum + pay.amount, 0).toFixed(2)} ريال
                    </p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>
              
              <div className={`p-4 rounded-lg ${subscriberInfo.currentBalance < 0 ? 'bg-red-50' : 'bg-gray-50'}`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className={`text-sm font-medium ${subscriberInfo.currentBalance < 0 ? 'text-red-800' : 'text-gray-800'}`}>
                      الرصيد الحالي
                    </p>
                    <p className={`text-2xl font-bold ${getBalanceColor(subscriberInfo.currentBalance)}`}>
                      {subscriberInfo.currentBalance > 0 ? '+' : ''}{subscriberInfo.currentBalance.toFixed(2)} ريال
                    </p>
                  </div>
                  <DollarSign className={`h-8 w-8 ${subscriberInfo.currentBalance < 0 ? 'text-red-600' : 'text-gray-600'}`} />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default SubscriberDashboard;

