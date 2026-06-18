import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart3, 
  Download, 
  Calendar,
  FileText,
  Users,
  MapPin,
  DollarSign,
  TrendingUp,
  Eye,
  Search
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import './../../App.css';

const Reports = () => {
  const [dateRange, setDateRange] = useState({
    from: '2024-01-01',
    to: '2024-06-30'
  });
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [selectedCollector, setSelectedCollector] = useState('');
  const [subscriberSerial, setSubscriberSerial] = useState('');

  // Mock data for reports
  const regionData = [
    { name: 'المنطقة الشمالية', subscribers: 245, revenue: 67500, collections: 89 },
    { name: 'المنطقة الجنوبية', subscribers: 189, revenue: 52300, collections: 76 },
    { name: 'المنطقة الشرقية', subscribers: 312, revenue: 89200, collections: 94 },
    { name: 'المنطقة الغربية', subscribers: 156, revenue: 43800, collections: 82 }
  ];

  const collectorData = [
    { name: 'أحمد المحصل', region: 'المنطقة الشمالية', collections: 25, amount: 8750, commission: 437.50 },
    { name: 'محمد المحصل', region: 'المنطقة الجنوبية', collections: 18, amount: 6200, commission: 310.00 },
    { name: 'سالم المحصل', region: 'المنطقة الشرقية', collections: 32, amount: 11200, commission: 560.00 },
    { name: 'عبدالله المحصل', region: 'المنطقة الغربية', collections: 22, amount: 7800, commission: 390.00 }
  ];

  const monthlyRevenue = [
    { month: 'يناير', revenue: 45000, collections: 120 },
    { month: 'فبراير', revenue: 52000, collections: 135 },
    { month: 'مارس', revenue: 48000, collections: 128 },
    { month: 'أبريل', revenue: 61000, collections: 142 },
    { month: 'مايو', revenue: 55000, collections: 138 },
    { month: 'يونيو', revenue: 67000, collections: 155 }
  ];

  const paymentMethods = [
    { name: 'نقدي', value: 45, color: '#10b981' },
    { name: 'تحويل بنكي', value: 30, color: '#3b82f6' },
    { name: 'شيك', value: 20, color: '#f59e0b' },
    { name: 'بطاقة ائتمان', value: 5, color: '#ef4444' }
  ];

  const subscriberAccount = {
    serialNumber: 'SUB001',
    name: 'أحمد محمد علي',
    region: 'المنطقة الشمالية',
    subscriptionType: 'منزلي',
    joinDate: '2024-01-15',
    currentBalance: -150.50,
    transactions: [
      { date: '2024-06-01', type: 'فاتورة', description: 'فاتورة يونيو 2024', amount: -375.00, balance: -150.50 },
      { date: '2024-06-10', type: 'دفع', description: 'دفع جزئي', amount: 224.50, balance: 224.50 },
      { date: '2024-05-01', type: 'فاتورة', description: 'فاتورة مايو 2024', amount: -350.00, balance: -350.00 },
      { date: '2024-05-15', type: 'دفع', description: 'دفع كامل', amount: 350.00, balance: 0 }
    ]
  };

  const handleExportReport = (reportType) => {
    console.log(`Exporting ${reportType} report`);
    alert(`سيتم تصدير تقرير ${reportType} قريباً`);
  };

  const regions = ['المنطقة الشمالية', 'المنطقة الجنوبية', 'المنطقة الشرقية', 'المنطقة الغربية'];
  const collectors = ['أحمد المحصل', 'محمد المحصل', 'سالم المحصل', 'عبدالله المحصل'];

  return (
    <Layout userType="admin" currentPage="reports" title="التقارير والإحصائيات" userName="مدير النظام">
      <div className="space-y-6">
        {/* Date Range Filter */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="fromDate">من تاريخ</Label>
                <Input
                  id="fromDate"
                  type="date"
                  value={dateRange.from}
                  onChange={(e) => setDateRange({...dateRange, from: e.target.value})}
                />
              </div>
              <div>
                <Label htmlFor="toDate">إلى تاريخ</Label>
                <Input
                  id="toDate"
                  type="date"
                  value={dateRange.to}
                  onChange={(e) => setDateRange({...dateRange, to: e.target.value})}
                />
              </div>
              <div>
                <Label>المنطقة</Label>
                <Select value={selectedRegion} onValueChange={setSelectedRegion}>
                  <SelectTrigger>
                    <SelectValue placeholder="جميع المناطق" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع المناطق</SelectItem>
                    {regions.map((region) => (
                      <SelectItem key={region} value={region}>{region}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button className="w-full bg-blue-600 hover:bg-blue-700">
                  <BarChart3 className="h-4 w-4 ml-2" />
                  تحديث التقارير
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="financial" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="financial">التقارير المالية</TabsTrigger>
            <TabsTrigger value="regions">تقارير المناطق</TabsTrigger>
            <TabsTrigger value="collectors">تقارير المحصلين</TabsTrigger>
            <TabsTrigger value="customers">تقارير العملاء</TabsTrigger>
            <TabsTrigger value="account">كشف حساب مشترك</TabsTrigger>
          </TabsList>

          {/* Financial Reports */}
          <TabsContent value="financial" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">التقارير المالية</h2>
              <Button onClick={() => handleExportReport('المالي')} variant="outline">
                <Download className="h-4 w-4 ml-2" />
                تصدير التقرير
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>الإيرادات الشهرية</CardTitle>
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

              {/* Payment Methods */}
              <Card>
                <CardHeader>
                  <CardTitle>توزيع طرق الدفع</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={paymentMethods}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {paymentMethods.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value}%`, 'النسبة']} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center space-x-4 space-x-reverse mt-4">
                    {paymentMethods.map((method, index) => (
                      <div key={index} className="flex items-center">
                        <div 
                          className="w-3 h-3 rounded-full ml-2" 
                          style={{ backgroundColor: method.color }}
                        ></div>
                        <span className="text-sm text-gray-600">{method.name} ({method.value}%)</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Financial Summary */}
            <Card>
              <CardHeader>
                <CardTitle>الملخص المالي</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-green-800">إجمالي الإيرادات</p>
                        <p className="text-2xl font-bold text-green-600">328,000 ريال</p>
                      </div>
                      <DollarSign className="h-8 w-8 text-green-600" />
                    </div>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-blue-800">المبلغ المحصل</p>
                        <p className="text-2xl font-bold text-blue-600">295,400 ريال</p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-blue-600" />
                    </div>
                  </div>
                  <div className="p-4 bg-red-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-red-800">المبلغ المتبقي</p>
                        <p className="text-2xl font-bold text-red-600">32,600 ريال</p>
                      </div>
                      <Calendar className="h-8 w-8 text-red-600" />
                    </div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-purple-800">نسبة التحصيل</p>
                        <p className="text-2xl font-bold text-purple-600">90.1%</p>
                      </div>
                      <BarChart3 className="h-8 w-8 text-purple-600" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Regions Reports */}
          <TabsContent value="regions" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">تقارير المناطق</h2>
              <Button onClick={() => handleExportReport('المناطق')} variant="outline">
                <Download className="h-4 w-4 ml-2" />
                تصدير التقرير
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>أداء المناطق</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right p-4 font-medium">المنطقة</th>
                        <th className="text-right p-4 font-medium">عدد المشتركين</th>
                        <th className="text-right p-4 font-medium">إجمالي الإيرادات</th>
                        <th className="text-right p-4 font-medium">نسبة التحصيل</th>
                        <th className="text-center p-4 font-medium">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {regionData.map((region, index) => (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="p-4">
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 text-gray-400 ml-2" />
                              {region.name}
                            </div>
                          </td>
                          <td className="p-4 font-medium">{region.subscribers}</td>
                          <td className="p-4 font-medium text-green-600">
                            {region.revenue.toLocaleString()} ريال
                          </td>
                          <td className="p-4">
                            <div className="flex items-center">
                              <div className="w-full bg-gray-200 rounded-full h-2 ml-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full" 
                                  style={{ width: `${region.collections}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium">{region.collections}%</span>
                            </div>
                          </td>
                          <td className="p-4 text-center">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Collectors Reports */}
          <TabsContent value="collectors" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">تقارير المحصلين</h2>
              <Button onClick={() => handleExportReport('المحصلين')} variant="outline">
                <Download className="h-4 w-4 ml-2" />
                تصدير التقرير
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>أداء المحصلين</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right p-4 font-medium">اسم المحصل</th>
                        <th className="text-right p-4 font-medium">المنطقة</th>
                        <th className="text-right p-4 font-medium">عدد التحصيلات</th>
                        <th className="text-right p-4 font-medium">المبلغ المحصل</th>
                        <th className="text-right p-4 font-medium">العمولة</th>
                        <th className="text-center p-4 font-medium">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {collectorData.map((collector, index) => (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="p-4">
                            <div className="flex items-center">
                              <Users className="h-4 w-4 text-gray-400 ml-2" />
                              {collector.name}
                            </div>
                          </td>
                          <td className="p-4">{collector.region}</td>
                          <td className="p-4 font-medium text-center">{collector.collections}</td>
                          <td className="p-4 font-medium text-green-600">
                            {collector.amount.toLocaleString()} ريال
                          </td>
                          <td className="p-4 font-medium text-blue-600">
                            {collector.commission.toFixed(2)} ريال
                          </td>
                          <td className="p-4 text-center">
                            <Button variant="ghost" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Customers Reports */}
          <TabsContent value="customers" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">تقارير العملاء</h2>
              <Button onClick={() => handleExportReport('العملاء')} variant="outline">
                <Download className="h-4 w-4 ml-2" />
                تصدير التقرير
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>إحصائيات العملاء</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="p-6 bg-blue-50 rounded-lg text-center">
                    <Users className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-blue-600">902</h3>
                    <p className="text-blue-800">إجمالي المشتركين</p>
                  </div>
                  <div className="p-6 bg-green-50 rounded-lg text-center">
                    <TrendingUp className="h-12 w-12 text-green-600 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-green-600">847</h3>
                    <p className="text-green-800">مشتركين نشطين</p>
                  </div>
                  <div className="p-6 bg-red-50 rounded-lg text-center">
                    <Calendar className="h-12 w-12 text-red-600 mx-auto mb-4" />
                    <h3 className="text-2xl font-bold text-red-600">55</h3>
                    <p className="text-red-800">حسابات متأخرة</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subscriber Account Statement */}
          <TabsContent value="account" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">كشف حساب مشترك</h2>
              <Button onClick={() => handleExportReport('كشف الحساب')} variant="outline">
                <Download className="h-4 w-4 ml-2" />
                تصدير كشف الحساب
              </Button>
            </div>

            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center space-x-4 space-x-reverse">
                  <div className="relative flex-1">
                    <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="أدخل الرقم التسلسلي للمشترك..."
                      value={subscriberSerial}
                      onChange={(e) => setSubscriberSerial(e.target.value)}
                      className="pr-10 text-right"
                    />
                  </div>
                  <Button className="bg-blue-600 hover:bg-blue-700">
                    <Search className="h-4 w-4 ml-2" />
                    بحث
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Subscriber Details */}
            <Card>
              <CardHeader>
                <CardTitle>بيانات المشترك</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-600">الرقم التسلسلي</Label>
                      <p className="font-mono text-lg">{subscriberAccount.serialNumber}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">اسم المشترك</Label>
                      <p className="text-lg">{subscriberAccount.name}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">المنطقة</Label>
                      <p className="text-lg">{subscriberAccount.region}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-600">نوع الاشتراك</Label>
                      <p className="text-lg">{subscriberAccount.subscriptionType}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">تاريخ الانضمام</Label>
                      <p className="text-lg">{subscriberAccount.joinDate}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">الرصيد الحالي</Label>
                      <p className={`text-lg font-bold ${subscriberAccount.currentBalance < 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {subscriberAccount.currentBalance > 0 ? '+' : ''}{subscriberAccount.currentBalance.toFixed(2)} ريال
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Transaction History */}
            <Card>
              <CardHeader>
                <CardTitle>سجل المعاملات</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right p-4 font-medium">التاريخ</th>
                        <th className="text-right p-4 font-medium">النوع</th>
                        <th className="text-right p-4 font-medium">الوصف</th>
                        <th className="text-right p-4 font-medium">المبلغ</th>
                        <th className="text-right p-4 font-medium">الرصيد</th>
                      </tr>
                    </thead>
                    <tbody>
                      {subscriberAccount.transactions.map((transaction, index) => (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          <td className="p-4 text-sm">{transaction.date}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              transaction.type === 'فاتورة' 
                                ? 'bg-red-100 text-red-800' 
                                : 'bg-green-100 text-green-800'
                            }`}>
                              {transaction.type}
                            </span>
                          </td>
                          <td className="p-4">{transaction.description}</td>
                          <td className={`p-4 font-medium ${
                            transaction.amount < 0 ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {transaction.amount > 0 ? '+' : ''}{transaction.amount.toFixed(2)} ريال
                          </td>
                          <td className={`p-4 font-medium ${
                            transaction.balance < 0 ? 'text-red-600' : 'text-green-600'
                          }`}>
                            {transaction.balance > 0 ? '+' : ''}{transaction.balance.toFixed(2)} ريال
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default Reports;

