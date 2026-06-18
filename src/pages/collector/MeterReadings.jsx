import { useState, useMemo } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Calculator, 
  Search, 
  Save,
  CheckCircle,
  Clock,
  Camera,      // NEW: أيقونة الكاميرا
  QrCode,      // NEW: أيقونة QR Code
} from 'lucide-react';
import './../../App.css';

// --- بيانات محاكاة ---
const MOCK_ASSIGNED_ROUTES = [
  { id: 1, name: 'خط سير حي النخيل' },
  { id: 2, name: 'خط سير حي التجارة' },
];

const MOCK_SUBSCRIBERS_FOR_READING = [
  { id: 1, serialNumber: 'SUB001', name: 'أحمد محمد علي', routeId: 1, routeOrder: 1, lastReading: 1250, currentReading: '', consumption: 0, status: 'pending' },
  { id: 4, serialNumber: 'SUB004', name: 'سارة عبدالله', routeId: 1, routeOrder: 2, lastReading: 1450, currentReading: '1620', consumption: 170, status: 'completed' },
  { id: 5, serialNumber: 'SUB005', name: 'خالد الغامدي', routeId: 1, routeOrder: 3, lastReading: 900, currentReading: '', consumption: 0, status: 'pending' },
  { id: 2, serialNumber: 'SUB002', name: 'فاطمة أحمد', routeId: 2, routeOrder: 1, lastReading: 2100, currentReading: '', consumption: 0, status: 'pending' },
  { id: 6, serialNumber: 'SUB006', name: 'يوسف الأحمدي', routeId: 2, routeOrder: 2, lastReading: 1150, currentReading: '', consumption: 0, status: 'pending' },
  { id: 3, serialNumber: 'SUB003', name: 'محمد سالم', routeId: 3, routeOrder: 1, lastReading: 890, currentReading: '', consumption: 0, status: 'pending' },
];

const CollectorMeterReadings = () => {
  const [subscribers, setSubscribers] = useState(MOCK_SUBSCRIBERS_FOR_READING);
  const [selectedRouteId, setSelectedRouteId] = useState(MOCK_ASSIGNED_ROUTES[0]?.id.toString() || '');
  const [searchTerm, setSearchTerm] = useState('');

  const displayedSubscribers = useMemo(() => {
    if (!selectedRouteId) return [];
    return subscribers
      .filter(s => s.routeId === parseInt(selectedRouteId))
      .filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => a.routeOrder - b.routeOrder);
  }, [subscribers, selectedRouteId, searchTerm]);
  
  const handleReadingChange = (id, value) => {
    setSubscribers(subscribers.map(subscriber => {
      if (subscriber.id === id) {
        const currentReading = parseFloat(value) || 0;
        const consumption = Math.max(0, currentReading - subscriber.lastReading);
        return { ...subscriber, currentReading: value, consumption, status: value ? 'completed' : 'pending' };
      }
      return subscriber;
    }));
  };

  // NEW: دوال وهمية لمحاكاة الوظائف الجديدة
  const handleOcrScan = (subscriberId) => {
    // في التطبيق الحقيقي: تفتح الكاميرا، ترسل الصورة للخادم، وتستقبل القراءة
    const simulatedOcrReading = (Math.random() * 200 + subscribers.find(s=>s.id === subscriberId).lastReading).toFixed(0);
    alert(`تمت محاكاة قراءة العداد بالصورة. القراءة هي: ${simulatedOcrReading}`);
    handleReadingChange(subscriberId, simulatedOcrReading);
  };

  const handleQrScan = () => {
    // في التطبيق الحقيقي: تفتح الكاميرا للمسح
    const simulatedQrData = 'SUB005'; // محاكاة لنتيجة مسح الكود
    alert(`تمت محاكاة مسح QR Code. جار البحث عن المشترك: ${simulatedQrData}`);
    const foundSubscriber = subscribers.find(s => s.serialNumber === simulatedQrData);
    if(foundSubscriber) {
        setSearchTerm(foundSubscriber.name); // للتركيز على المشترك في الجدول
    } else {
        alert('المشترك غير موجود!');
    }
  };
  
  const handleBulkSave = () => {
    const completedReadings = displayedSubscribers.filter(s => s.status === 'completed' && s.currentReading);
    alert(`تم حفظ ${completedReadings.length} قراءة بنجاح!`);
  };

  const getStatusBadge = (status) => {
    if (status === 'completed') return <Badge className="bg-green-100 text-green-800">مكتملة</Badge>;
    return <Badge className="bg-yellow-100 text-yellow-800">في الانتظار</Badge>;
  };

  return (
    <Layout userType="collector" currentPage="meter-readings" title="إدخال قراءات العدادات" userName="أحمد المحصل">
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1 w-full">
                <Label htmlFor="routeSelect" className="font-medium">اختر خط السير:</Label>
                <Select value={selectedRouteId} onValueChange={setSelectedRouteId}>
                  <SelectTrigger id="routeSelect"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {MOCK_ASSIGNED_ROUTES.map(route => (
                      <SelectItem key={route.id} value={route.id.toString()}>{route.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="relative flex-1 w-full">
                <Search className="absolute right-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input id="search" placeholder="بحث سريع عن مشترك..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="pr-10 text-right"/>
              </div>
              <div className="flex w-full md:w-auto gap-2">
                 <Button onClick={handleQrScan} className="w-full" variant="outline">
                    <QrCode className="h-4 w-4 ml-2" /> مسح QR للبحث
                 </Button>
                 <Button onClick={handleBulkSave} className="w-full bg-green-600 hover:bg-green-700">
                    <Save className="h-4 w-4 ml-2" /> حفظ الكل
                 </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>
              قائمة القراءات لـ: {MOCK_ASSIGNED_ROUTES.find(r => r.id === parseInt(selectedRouteId))?.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-center p-4 font-medium">الترتيب</th>
                    <th className="text-right p-4 font-medium">اسم المشترك</th>
                    <th className="text-right p-4 font-medium">القراءة السابقة</th>
                    <th className="text-right p-4 font-medium">القراءة الحالية</th>
                    <th className="text-right p-4 font-medium">الاستهلاك</th>
                    <th className="text-center p-4 font-medium">الحالة</th>
                  </tr>
                </thead>
                <tbody>
                  {displayedSubscribers.map((s) => (
                    <tr key={s.id} className="border-b hover:bg-gray-50">
                      <td className="p-4 text-center font-bold text-lg text-blue-600">{s.routeOrder}</td>
                      <td className="p-4 font-medium">{s.name}</td>
                      <td className="p-4 font-mono">{s.lastReading}</td>
                      {/* NEW: تعديل حقل الإدخال ليحتوي على أزرار المسح */}
                      <td className="p-4">
                        <div className="flex items-center gap-1">
                           <Input 
                             type="number" 
                             placeholder="إدخال القراءة" 
                             value={s.currentReading} 
                             onChange={(e) => handleReadingChange(s.id, e.target.value)} 
                             min={s.lastReading}
                             className="text-center"
                           />
                           <Button variant="outline" size="icon" title="قراءة بالصورة" onClick={() => handleOcrScan(s.id)}>
                             <Camera className="h-4 w-4" />
                           </Button>
                        </div>
                      </td>
                      <td className="p-4 font-medium">{s.consumption > 0 ? `${s.consumption} وحدة` : '-'}</td>
                      <td className="p-4 text-center">{getStatusBadge(s.status)}</td>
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

export default CollectorMeterReadings;