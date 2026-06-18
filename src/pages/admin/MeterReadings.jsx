import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Calculator,
  Search,
  Save,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Activity,
  Calendar,
  MapPin,
  Camera,
  QrCode
} from 'lucide-react';
import api from '../../api'; // تأكد أن لديك هذا الملف لتعامل axios
import { toast } from 'sonner';
import './../../App.css';

const MeterReadings = () => {
  const [subscribers, setSubscribers] = useState([]);
  const [regions, setRegions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [regionFilter, setRegionFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [bulkSaveMessage, setBulkSaveMessage] = useState('');

  // 🟢 تحميل المشتركين والمناطق عند الفتح
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [subsRes, regionsRes] = await Promise.all([
          api.get('/subscribers/'),
          api.get('/operations/regions/')

        ]);

        const subscribersData = await Promise.all(
          subsRes.data.map(async (sub) => {
            const activeMeter = sub.active_meter;

            let lastReading = null;
            if (activeMeter) {
              const lastReadingRes = await api.get(`/billing/meter-readings/?meter=${activeMeter.id}&latest=true`);
              lastReading = lastReadingRes.data[0];
            }

            return {
              id: sub.id,
              serialNumber: activeMeter?.meter_number || 'غير محدد',
              name: sub.full_name,
              region: sub.route?.name || '-',
              subscriptionType: sub.subscription_type?.name || '-',
              lastReading: lastReading?.reading_value || activeMeter?.initial_reading || 0,
              lastReadingDate: lastReading?.reading_date || '-',
              currentReading: '',
              consumption: 0,
              status: 'pending',
              meterId: activeMeter?.id || null
            };

          })
        );

        setSubscribers(subscribersData);
        setRegions(regionsRes.data);
      } catch (error) {
        console.error(error);
        toast.error('فشل تحميل البيانات من الخادم');
      }
    };
    fetchData();
  }, []);

  // 🟠 فلترة المشتركين
  const filteredSubscribers = subscribers.filter(subscriber => {
    const matchesSearch =
      subscriber.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      subscriber.serialNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = regionFilter === 'all' || subscriber.region === regionFilter;
    const matchesStatus = statusFilter === 'all' || subscriber.status === statusFilter;
    return matchesSearch && matchesRegion && matchesStatus;
  });

  // 🟡 عند تغيير القراءة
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

  // 🟢 حفظ قراءة فردية
  const handleSaveReading = async (id) => {
    const subscriber = subscribers.find(s => s.id === id);
    if (!subscriber || !subscriber.currentReading) {
      toast.error('أدخل القراءة أولاً');
      return;
    }

    try {
      await api.post('/billing/meter-readings/', {
        meter: subscriber.meterId,
        reading_date: new Date().toISOString().slice(0, 10),
        reading_value: subscriber.currentReading,
        consumption_value: subscriber.consumption
      });
      toast.success(`تم حفظ القراءة لـ ${subscriber.name}`);
    } catch (error) {
      console.error(error);
      toast.error('فشل حفظ القراءة');
    }
  };

  // 🟢 حفظ جماعي
  const handleBulkSave = async () => {
    const completedReadings = subscribers.filter(s => s.status === 'completed' && s.currentReading);
    if (completedReadings.length === 0) {
      setBulkSaveMessage('لا توجد قراءات جديدة للحفظ');
      setTimeout(() => setBulkSaveMessage(''), 3000);
      return;
    }

    try {
      await Promise.all(
        completedReadings.map(s =>
          api.post('/billing/meter-readings/',  {
            meter: s.meterId,
            reading_date: new Date().toISOString().slice(0, 10),
            reading_value: s.currentReading,
            consumption_value: s.consumption
          })
        )
      );
      setBulkSaveMessage(`تم حفظ ${completedReadings.length} قراءة بنجاح`);
      setTimeout(() => setBulkSaveMessage(''), 3000);
      toast.success('تم حفظ جميع القراءات بنجاح');
    } catch (error) {
      toast.error('حدث خطأ أثناء الحفظ الجماعي');
    }
  };

  // 🧮 الإحصائيات
  const stats = {
    total: subscribers.length,
    completed: subscribers.filter(s => s.status === 'completed').length,
    pending: subscribers.filter(s => s.status === 'pending').length,
    totalConsumption: subscribers.reduce((sum, s) => sum + s.consumption, 0)
  };

  // 🏷️ حالة القراءة
  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">مكتملة</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">في الانتظار</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // 📈 الاتجاه (مرتفع / منخفض / طبيعي)
  const getConsumptionTrend = (consumption, subscriptionType) => {
    const thresholds = { 'منزلي': 150, 'تجاري': 300, 'صناعي': 500 };
    const threshold = thresholds[subscriptionType] || 150;

    if (consumption > threshold * 1.2)
      return { icon: TrendingUp, color: 'text-red-600', label: 'مرتفع' };
    if (consumption < threshold * 0.8)
      return { icon: TrendingDown, color: 'text-blue-600', label: 'منخفض' };
    return { icon: Activity, color: 'text-green-600', label: 'طبيعي' };
  };

  return (
    <Layout userType="admin" currentPage="meter-readings" title="مراجعة قراءات العدادات" userName="مدير النظام">
      <div className="space-y-6">
        {/* 🟢 بطاقات الإحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { title: 'إجمالي المشتركين', value: stats.total, icon: Calculator, color: 'text-blue-600' },
            { title: 'القراءات المكتملة', value: stats.completed, icon: CheckCircle, color: 'text-green-600' },
            { title: 'في الانتظار', value: stats.pending, icon: AlertTriangle, color: 'text-yellow-600' },
            { title: 'إجمالي الاستهلاك', value: stats.totalConsumption.toLocaleString(), icon: Activity, color: 'text-purple-600' },
          ].map((item, i) => (
            <Card key={i} className="hover:shadow-lg transition-shadow">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-gray-600">{item.title}</CardTitle>
                <item.icon className={`h-4 w-4 ${item.color}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${item.color}`}>{item.value}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* 🟢 أزرار عامة */}
        {bulkSaveMessage && (
          <Alert className="border-green-500">
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>{bulkSaveMessage}</AlertDescription>
          </Alert>
        )}

        <div className="flex justify-between items-center">
          <div className="flex items-center space-x-2 space-x-reverse">
            <Calendar className="h-5 w-5 text-gray-600" />
            <span className="text-sm text-gray-600">آخر قراءة محدثة من قاعدة البيانات</span>
          </div>
          <Button onClick={handleBulkSave} className="bg-green-600 hover:bg-green-700">
            <Save className="h-4 w-4 ml-2" />
            حفظ جميع القراءات
          </Button>
        </div>

        {/* 🟢 البحث والفلاتر */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="relative md:col-span-2">
                <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="البحث بالاسم أو الرقم التسلسلي..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pr-10 text-right"
                />
              </div>

              <Select value={regionFilter} onValueChange={setRegionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="جميع المناطق" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع المناطق</SelectItem>
                  {regions.map((r) => (
                    <SelectItem key={r.id} value={r.name}>{r.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="جميع الحالات" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الحالات</SelectItem>
                  <SelectItem value="completed">مكتملة</SelectItem>
                  <SelectItem value="pending">في الانتظار</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" className="md:col-span-4">
                <QrCode className="h-4 w-4 ml-2" /> مسح QR Code للبحث
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 🟢 جدول القراءات */}
        <Card>
          <CardHeader>
            <CardTitle>قراءات العدادات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4 font-medium">الرقم التسلسلي</th>
                    <th className="text-right p-4 font-medium">اسم المشترك</th>
                    <th className="text-right p-4 font-medium">المنطقة</th>
                    <th className="text-right p-4 font-medium">القراءة السابقة</th>
                    <th className="text-right p-4 font-medium">القراءة الحالية</th>
                    <th className="text-right p-4 font-medium">الاستهلاك</th>
                    <th className="text-center p-4 font-medium">الحالة</th>
                    <th className="text-center p-4 font-medium">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSubscribers.map((subscriber) => {
                    const trend = getConsumptionTrend(subscriber.consumption, subscriber.subscriptionType);
                    const TrendIcon = trend.icon;
                    return (
                      <tr key={subscriber.id} className="border-b hover:bg-gray-50">
                        <td className="p-4 font-mono text-sm">{subscriber.serialNumber}</td>
                        <td className="p-4 font-medium">{subscriber.name}</td>
                        <td className="p-4">
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 text-gray-400 ml-1" />
                            {subscriber.region}
                          </div>
                        </td>
                        <td className="p-4 font-mono text-sm">
                          <div>
                            <div className="font-medium">{subscriber.lastReading}</div>
                            <div className="text-xs text-gray-500">{subscriber.lastReadingDate}</div>
                          </div>
                        </td>
                        <td className="p-4">
                          <Input
                            type="number"
                            value={subscriber.currentReading}
                            onChange={(e) => handleReadingChange(subscriber.id, e.target.value)}
                            className="w-24 text-center"
                            placeholder="0"
                            min={subscriber.lastReading}
                          />
                        </td>
                        <td className="p-4">
                          {subscriber.consumption > 0 && (
                            <div className="flex items-center">
                              <TrendIcon className={`h-4 w-4 ml-1 ${trend.color}`} />
                              <span className={`font-medium ${trend.color}`}>{subscriber.consumption}</span>
                              <span className="text-xs text-gray-500 mr-1">وحدة</span>
                            </div>
                          )}
                        </td>
                        <td className="p-4 text-center">{getStatusBadge(subscriber.status)}</td>
                        <td className="p-4 text-center">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleSaveReading(subscriber.id)}
                            disabled={!subscriber.currentReading}
                          >
                            <Save className="h-4 w-4" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default MeterReadings;
