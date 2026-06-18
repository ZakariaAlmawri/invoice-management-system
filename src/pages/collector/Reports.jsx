import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  BarChart3, 
  Download, 
  Calendar,
  DollarSign,
  Receipt,
  Users,
  CreditCard,
  AlertTriangle
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import './../../App.css';

const CollectorReports = () => {
  const [dateRange, setDateRange] = useState({
    from: '2025-09-01',
    to: new Date().toISOString().split('T')[0]
  });

  // بيانات تجريبية للتقارير
  const dailyCollections = [
    { day: '20', collections: 2500 },
    { day: '21', collections: 1800 },
    { day: '22', collections: 3200 },
    { day: '23', collections: 2800 },
    { day: '24', collections: 4100 },
    { day: '25', collections: 3500 }
  ];

  const unpaidSubscribers = [
    { id: 1, name: 'خالد الغامدي', serialNumber: 'SUB007', amountDue: 375.00, dueDate: '2025-09-15', address: 'حي الياسمين' },
    { id: 2, name: 'نورة عبدالله', serialNumber: 'SUB012', amountDue: 550.00, dueDate: '2025-09-15', address: 'حي الربيع' },
    { id: 3, name: 'يوسف الأحمدي', serialNumber: 'SUB015', amountDue: 280.50, dueDate: '2025-09-15', address: 'حي النرجس' }
  ];
  
  const stats = {
    totalCollected: 17900.00,
    receiptsCount: 42,
    commissionRate: 5, // 5%
    unpaidCount: unpaidSubscribers.length
  };
  
  const commissionEarned = (stats.totalCollected * stats.commissionRate) / 100;

  return (
    <Layout userType="collector" currentPage="reports" title="تقاريري" userName="أحمد المحصل">
      <div className="space-y-6">
        {/* فلترة التقارير */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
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
              <Button className="w-full bg-blue-600 hover:bg-blue-700">
                <BarChart3 className="h-4 w-4 ml-2" />
                عرض التقرير
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* بطاقات الأداء الرئيسية */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي المبلغ المحصل</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.totalCollected.toLocaleString()}</div>
              <p className="text-xs text-gray-500">ريال</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">عدد سندات القبض</CardTitle>
              <Receipt className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.receiptsCount}</div>
              <p className="text-xs text-gray-500">سند</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">العمولة المستحقة</CardTitle>
              <CreditCard className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">{commissionEarned.toLocaleString()}</div>
              <p className="text-xs text-gray-500">بناءً على نسبة {stats.commissionRate}%</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">مشتركون متأخرون</CardTitle>
              <Users className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">{stats.unpaidCount}</div>
              <p className="text-xs text-gray-500">في منطقتك</p>
            </CardContent>
          </Card>
        </div>

        {/* رسم بياني للتحصيل */}
        <Card>
          <CardHeader>
            <CardTitle>ملخص التحصيل اليومي (سبتمبر)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={dailyCollections}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" name="يوم" />
                <YAxis />
                <Tooltip formatter={(value) => [`${value.toLocaleString()} ريال`, 'المبلغ المحصل']} />
                <Bar dataKey="collections" fill="#3b82f6" radius={[4, 4, 0, 0]} name="المبلغ" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* قائمة المشتركين المتأخرين */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <AlertTriangle className="h-5 w-5 ml-2 text-red-500" />
                قائمة المشتركين المتأخرين في منطقتك
              </div>
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 ml-2" />
                تصدير القائمة
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4 font-medium">الرقم التسلسلي</th>
                    <th className="text-right p-4 font-medium">اسم المشترك</th>
                    <th className="text-right p-4 font-medium">العنوان</th>
                    <th className="text-right p-4 font-medium">المبلغ المستحق</th>
                    <th className="text-right p-4 font-medium">تاريخ الاستحقاق</th>
                  </tr>
                </thead>
                <tbody>
                  {unpaidSubscribers.map((subscriber) => (
                    <tr key={subscriber.id} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-mono text-sm">{subscriber.serialNumber}</td>
                      <td className="p-4 font-medium">{subscriber.name}</td>
                      <td className="p-4 text-sm">{subscriber.address}</td>
                      <td className="p-4 font-bold text-red-600">
                        {subscriber.amountDue.toFixed(2)} ريال
                      </td>
                      <td className="p-4 text-sm">{subscriber.dueDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      </div>
    </Layout>
  );
};

export default CollectorReports;