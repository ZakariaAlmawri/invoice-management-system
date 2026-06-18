import { useState, useMemo } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { 
  BarChart3,
  Zap,
  Droplet,
  FileOutput,
  Download
} from 'lucide-react';
import './../../App.css';

// --- بيانات محاكاة (نفس البيانات المستخدمة في الصفحات السابقة) ---
const MOCK_DATA = {
  generators: [
    { id: 1, name: 'المولد الرئيسي A' },
    { id: 2, name: 'المولد الاحتياطي B' },
  ],
  consumptionLogs: [
    { id: 1, generatorId: 1, date: '2025-09-29', quantity: 1200 },
    { id: 2, generatorId: 2, date: '2025-09-29', quantity: 450 },
    { id: 3, generatorId: 1, date: '2025-09-28', quantity: 1150 },
    { id: 4, generatorId: 1, date: '2025-09-27', quantity: 1300 },
    { id: 5, generatorId: 2, date: '2025-09-27', quantity: 500 },
  ],
  productionLogs: [
    { id: 1, generatorId: 1, date: '2025-09-29', output: 4800 },
    { id: 2, generatorId: 2, date: '2025-09-29', output: 1500 },
    { id: 3, generatorId: 1, date: '2025-09-28', output: 4500 },
    { id: 4, generatorId: 1, date: '2025-09-27', output: 5300 },
    { id: 5, generatorId: 2, date: '2025-09-27', output: 1650 },
  ]
};

const OperationalReports = () => {
  const [dateRange, setDateRange] = useState({
    from: '2025-09-01',
    to: '2025-09-30'
  });

  // استخدام useMemo لحساب بيانات التقرير فقط عند تغيير البيانات المصدر أو نطاق التاريخ
  const reportData = useMemo(() => {
    return MOCK_DATA.generators.map(generator => {
      // فلترة السجلات حسب التاريخ
      const relevantConsumption = MOCK_DATA.consumptionLogs.filter(log => 
        log.generatorId === generator.id && log.date >= dateRange.from && log.date <= dateRange.to
      );
      const relevantProduction = MOCK_DATA.productionLogs.filter(log => 
        log.generatorId === generator.id && log.date >= dateRange.from && log.date <= dateRange.to
      );

      // حساب المجاميع
      const totalDiesel = relevantConsumption.reduce((sum, log) => sum + log.quantity, 0);
      const totalKWh = relevantProduction.reduce((sum, log) => sum + log.output, 0);

      // حساب الكفاءة (مع تجنب القسمة على صفر)
      const efficiency = totalDiesel > 0 ? (totalKWh / totalDiesel).toFixed(2) : 0;

      return {
        name: generator.name,
        totalDiesel,
        totalKWh,
        efficiency: parseFloat(efficiency)
      };
    });
  }, [dateRange]);

  const kpi = {
    totalDiesel: reportData.reduce((sum, data) => sum + data.totalDiesel, 0),
    totalKWh: reportData.reduce((sum, data) => sum + data.totalKWh, 0),
  };
  kpi.averageEfficiency = kpi.totalDiesel > 0 ? (kpi.totalKWh / kpi.totalDiesel).toFixed(2) : 0;


  return (
    <Layout userType="admin" currentPage="operational-reports" title="التقارير التشغيلية" userName="مدير النظام">
      <div className="space-y-6">
        {/* فلترة التقارير */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div><Label htmlFor="fromDate">من تاريخ</Label><Input id="fromDate" type="date" value={dateRange.from} onChange={e => setDateRange({...dateRange, from: e.target.value})} /></div>
              <div><Label htmlFor="toDate">إلى تاريخ</Label><Input id="toDate" type="date" value={dateRange.to} onChange={e => setDateRange({...dateRange, to: e.target.value})} /></div>
              <Button><BarChart3 className="h-4 w-4 ml-2" />عرض التقرير</Button>
            </div>
          </CardContent>
        </Card>

        {/* بطاقات مؤشرات الأداء */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card><CardHeader><CardTitle>إجمالي استهلاك الديزل</CardTitle></CardHeader><CardContent><div className="text-3xl font-bold text-blue-600">{kpi.totalDiesel.toLocaleString()} لتر</div></CardContent></Card>
          <Card><CardHeader><CardTitle>إجمالي إنتاج الطاقة</CardTitle></CardHeader><CardContent><div className="text-3xl font-bold text-green-600">{kpi.totalKWh.toLocaleString()} kWh</div></CardContent></Card>
          <Card><CardHeader><CardTitle>متوسط الكفاءة العام</CardTitle></CardHeader><CardContent><div className="text-3xl font-bold text-purple-600">{kpi.averageEfficiency} kWh/L</div></CardContent></Card>
        </div>
        
        {/* جدول تقرير الكفاءة */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>تقرير كفاءة المولدات</span>
              <Button variant="outline"><Download className="h-4 w-4 ml-2" />تصدير</Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4 font-medium">اسم المولد</th>
                    <th className="text-right p-4 font-medium">إجمالي الديزل المستهلك (لتر)</th>
                    <th className="text-right p-4 font-medium">إجمالي الطاقة المنتجة (kWh)</th>
                    <th className="text-right p-4 font-medium">معدل الكفاءة (kWh/L)</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.map((data) => (
                    <tr key={data.name} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-medium">{data.name}</td>
                      <td className="p-4"><div className="flex items-center"><Droplet className="h-4 w-4 text-blue-500 ml-2"/>{data.totalDiesel.toLocaleString()}</div></td>
                      <td className="p-4"><div className="flex items-center"><Zap className="h-4 w-4 text-green-500 ml-2"/>{data.totalKWh.toLocaleString()}</div></td>
                      <td className="p-4 font-bold text-lg text-purple-600">{data.efficiency}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        
        {/* رسم بياني لمقارنة الكفاءة */}
        <Card>
          <CardHeader><CardTitle>مقارنة الكفاءة بين المولدات</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={reportData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => [`${value} kWh/L`, 'الكفاءة']} />
                <Legend />
                <Bar dataKey="efficiency" fill="#8884d8" name="معدل الكفاءة" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default OperationalReports;