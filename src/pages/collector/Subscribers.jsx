import { useState, useMemo } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button'; // --- هذا هو السطر الذي تمت إضافته ---

import { 
  Users, 
  Search, 
  Eye,
  Route as RouteIcon
} from 'lucide-react';
import './../../App.css';

// --- بيانات محاكاة ---
// 1. خطوط السير المسندة لهذا المحصل
const MOCK_ASSIGNED_ROUTES = [
  { id: 1, name: 'خط سير حي النخيل' },
  { id: 2, name: 'خط سير حي التجارة' },
];

// 2. كل المشتركين في النظام (سنقوم بفلترتهم)
const MOCK_ALL_SUBSCRIBERS = [
  { id: 1, serialNumber: 'SUB001', name: 'أحمد محمد علي', routeId: 1, routeOrder: 1, phone: '0501234567', status: 'نشط', balance: -150.50 },
  { id: 4, serialNumber: 'SUB004', name: 'سارة عبدالله', routeId: 1, routeOrder: 2, phone: '0502345678', status: 'نشط', balance: 50.25 },
  { id: 5, serialNumber: 'SUB005', name: 'خالد الغامدي', routeId: 1, routeOrder: 3, phone: '0503334444', status: 'معلق', balance: -320.00 },
  { id: 2, serialNumber: 'SUB002', name: 'فاطمة أحمد', routeId: 2, routeOrder: 1, phone: '0507654321', status: 'نشط', balance: 0 },
  { id: 6, serialNumber: 'SUB006', name: 'يوسف الأحمدي', routeId: 2, routeOrder: 2, phone: '0505556666', status: 'نشط', balance: -280.50 },
  // مشترك في خط سير آخر لن يظهر
  { id: 3, serialNumber: 'SUB003', name: 'محمد سالم', routeId: 3, routeOrder: 1, phone: '0509876543', status: 'معلق', balance: -320.75 },
];

const CollectorSubscribers = () => {
  // حالة لتخزين خط السير المختار حالياً
  const [selectedRouteId, setSelectedRouteId] = useState(MOCK_ASSIGNED_ROUTES[0]?.id.toString() || '');
  const [searchTerm, setSearchTerm] = useState('');
  
  // استخدام useMemo لفلترة وترتيب المشتركين بكفاءة
  const displayedSubscribers = useMemo(() => {
    if (!selectedRouteId) return [];

    return MOCK_ALL_SUBSCRIBERS
      .filter(s => s.routeId === parseInt(selectedRouteId)) // فلترة حسب خط السير
      .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.serialNumber.toLowerCase().includes(searchTerm.toLowerCase())) // فلترة حسب البحث
      .sort((a, b) => a.routeOrder - b.routeOrder); // ترتيب حسب تسلسل المسار
  }, [selectedRouteId, searchTerm]);

  const getStatusBadge = (status) => {
    if (status === 'نشط') return <Badge className="bg-green-100 text-green-800">نشط</Badge>;
    if (status === 'معلق') return <Badge className="bg-red-100 text-red-800">معلق</Badge>;
    return <Badge variant="secondary">{status}</Badge>;
  };
  
  const getBalanceColor = (balance) => {
    if (balance < 0) return 'text-red-600 font-bold';
    if (balance > 0) return 'text-green-600';
    return 'text-gray-600';
  };

  return (
    <Layout userType="collector" currentPage="subscribers" title="مشتركي خطوط السير" userName="أحمد المحصل">
      <div className="space-y-6">
        {/* Route Selector */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
              <div>
                <Label htmlFor="routeSelect" className="text-lg font-medium">خط السير الحالي:</Label>
                <Select value={selectedRouteId} onValueChange={setSelectedRouteId}>
                  <SelectTrigger id="routeSelect">
                    <SelectValue placeholder="اختر خط السير..." />
                  </SelectTrigger>
                  <SelectContent>
                    {MOCK_ASSIGNED_ROUTES.map(route => (
                      <SelectItem key={route.id} value={route.id.toString()}>{route.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="relative">
                <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                <Input placeholder="بحث سريع في المشتركين..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pr-10 text-right"/>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscribers Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Users className="h-5 w-5 ml-2" />
              قائمة المشتركين في: {MOCK_ASSIGNED_ROUTES.find(r => r.id === parseInt(selectedRouteId))?.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-center p-4 font-medium">الترتيب</th>
                    <th className="text-right p-4 font-medium">الرقم التسلسلي</th>
                    <th className="text-right p-4 font-medium">اسم المشترك</th>
                    <th className="text-right p-4 font-medium">الرصيد (ريال)</th>
                    <th className="text-center p-4 font-medium">الحالة</th>
                    <th className="text-center p-4 font-medium">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedSubscribers.map((s) => (
                    <tr key={s.id} className="border-b hover:bg-gray-50">
                      <td className="p-4 text-center font-bold text-lg text-blue-600">{s.routeOrder}</td>
                      <td className="p-4 font-mono">{s.serialNumber}</td>
                      <td className="p-4 font-medium">{s.name}</td>
                      <td className={`p-4 ${getBalanceColor(s.balance)}`}>{s.balance.toFixed(2)}</td>
                      <td className="p-4 text-center">{getStatusBadge(s.status)}</td>
                      <td className="p-4 text-center">
                        <Button variant="ghost" size="sm"><Eye className="h-4 w-4" /></Button>
                      </td>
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

export default CollectorSubscribers;