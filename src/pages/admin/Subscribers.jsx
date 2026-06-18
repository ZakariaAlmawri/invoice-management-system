import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import api from '../../api';
import { toast } from "sonner";

// --- UI Components & Icons ---
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader,DialogDescription, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Users, Plus, Search, FileDown, Eye, Pencil, Replace, Route as RouteIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import './../../App.css';

// --- ✨ Initial state matching the new detailed backend ---
const initialSubscriberState = {
    // Tab 1
    full_name: '',
    phone_number: '',
    id_type: 'id_card',
    id_number: '',
    secondary_phone: '',
    email: '',
    // Tab 2
    subscription_type_id: '',
    route_id: '',
    route_order: '',
    address: '',
    landmark: '',
    coordinates: '',
    // Tab 3
    meter_number: '',
    meter_type: 'digital',
    initial_reading: '',
    installation_date: '',
    meter_digits: 6,
    seal_number: '',
    seal_type: 'plastic',
    notes: '',
    // Tab 4
    username: '',
    password: '',
    subscription_start_date: '',
    insurance_amount: '',
    status: 'active',
};

const AdminSubscribers = () => {
  // Data States
  const [subscribers, setSubscribers] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [subscriptionTypes, setSubscriptionTypes] = useState([]);
  const [loading, setLoading] = useState(true);

  // UI Control States
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ status: 'all', routeId: 'all' });
  const [isNewSubscriberOpen, setIsNewSubscriberOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isReplaceMeterOpen, setIsReplaceMeterOpen] = useState(false);
  
  // Form & Action States
  const [newSubscriber, setNewSubscriber] = useState(initialSubscriberState);
  const [editingSubscriber, setEditingSubscriber] = useState(null);
  const [replacingSubscriber, setReplacingSubscriber] = useState(null);

  // Meter replacement specific states
  const [replaceMeterStep, setReplaceMeterStep] = useState(1);
  const [finalReadingData, setFinalReadingData] = useState({ final_reading: '', removal_date: '' });
  const [newMeterData, setNewMeterData] = useState({ new_meter_number: '', new_initial_reading: 0, new_installation_date: '' });

  // --- Data Fetching ---
  useEffect(() => {
    const fetchSubscribers = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (searchTerm) params.append('search', searchTerm);
        if (filters.routeId !== 'all') params.append('route', filters.routeId);
        if (filters.status !== 'all') params.append('status', filters.status);
        const response = await api.get('/subscribers/', { params });
        setSubscribers(response.data.results || response.data);
      } catch (error) {
        toast.error("فشل في جلب بيانات المشتركين.");
      } finally {
        setLoading(false);
      }
    };
    const timerId = setTimeout(() => fetchSubscribers(), 500);
    return () => clearTimeout(timerId);
  }, [searchTerm, filters]);

  useEffect(() => {
    const fetchInitialData = async () => {
        try {
            const [routesRes, subTypesRes] = await Promise.all([
                api.get('/operations/routes/'),
                api.get('/subscribers/subscription-types/')
            ]);
            setRoutes(routesRes.data);
            setSubscriptionTypes(subTypesRes.data);
        } catch (error) { toast.error("فشل جلب البيانات الأولية."); }
    };
    fetchInitialData();
  }, []);

  const refreshSubscribers = async () => {
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (filters.routeId !== 'all') params.append('route', filters.routeId);
    if (filters.status !== 'all') params.append('status', filters.status);
    const response = await api.get('/subscribers/', { params });
    setSubscribers(response.data.results || response.data);
  };
  
  // --- ✨ Handle Add Subscriber with ALL new fields ---
  const handleAddSubscriber = async () => {
    if (!newSubscriber.full_name || !newSubscriber.phone_number || !newSubscriber.subscription_type_id || !newSubscriber.route_id || !newSubscriber.meter_number || !newSubscriber.username || !newSubscriber.password) {
        toast.error("يرجى ملء الحقول الأساسية على الأقل في كل تبويب.");
        return;
    }
    try {
      await api.post('/subscribers/', newSubscriber);
      toast.success("تمت إضافة المشترك بنجاح!");
      setIsNewSubscriberOpen(false);
      setNewSubscriber(initialSubscriberState);
      refreshSubscribers();
    } catch (error) {
      const errorMessages = Object.entries(error.response?.data || {}).map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(', ') : value}`).join('\n');
      toast.error("فشلت الإضافة", { description: errorMessages || "حدث خطأ ما.", style: { whiteSpace: 'pre-line' } });
    }
  };

  // --- ✨ Handlers for Edit, Replace Meter ---
  const handleEditClick = (subscriber) => {
    setEditingSubscriber({
        ...subscriber,
        route: subscriber.route.id,
        subscription_type: subscriber.subscription_type.id,
    });
    setIsEditDialogOpen(true);
  };

  const handleUpdateSubscriber = async () => {
    if (!editingSubscriber) return;
    try {
      const payload = {
        full_name: editingSubscriber.full_name,
        status: editingSubscriber.status,
        route: editingSubscriber.route,
        subscription_type: editingSubscriber.subscription_type,
        route_order: editingSubscriber.route_order,
      };
      await api.patch(`/subscribers/${editingSubscriber.id}/`, payload);
      toast.success("تم تحديث بيانات المشترك.");
      setIsEditDialogOpen(false);
      setEditingSubscriber(null);
      refreshSubscribers();
    } catch (error) {
       const errorMessages = Object.values(error.response?.data || {}).flat().join('\n');
       toast.error("فشل تحديث المشترك.", { description: errorMessages || "حدث خطأ ما." });
    }
  };

  const handleReplaceMeterClick = (subscriber) => {
    setReplacingSubscriber(subscriber);
    setReplaceMeterStep(1);
    setFinalReadingData({ final_reading: '', removal_date: '' });
    setNewMeterData({ new_meter_number: '', new_initial_reading: 0, new_installation_date: '' });
    setIsReplaceMeterOpen(true);
  };
  
  const handleConfirmReplacement = async () => {
    if (!replacingSubscriber) return;
    try {
        const payload = { ...finalReadingData, ...newMeterData };
        await api.post(`/subscribers/${replacingSubscriber.id}/replace-meter/`, payload);
        toast.success("تم استبدال العداد بنجاح.");
        setIsReplaceMeterOpen(false);
        setReplacingSubscriber(null);
        refreshSubscribers();
    } catch (error) {
        const errorMessages = Object.values(error.response?.data || {}).flat().join('\n');
        toast.error("فشل استبدال العداد.", { description: errorMessages || "تأكد من صحة البيانات المدخلة." });
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'active') return <Badge className="bg-green-100 text-green-800">نشط</Badge>;
    if (status === 'suspended') return <Badge className="bg-yellow-100 text-yellow-800">معلق</Badge>;
    return <Badge variant="secondary">{status}</Badge>;
  };

  return (
    <Layout userType="admin" currentPage="subscribers" title="إدارة المشتركين" userName="مدير النظام">
      <div className="space-y-6">
        {/* Filter and Action Bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="relative w-full md:w-1/3"><Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" /><Input placeholder="البحث بالاسم، الرقم التسلسلي..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pr-10 text-right" /></div>
            <div className="flex w-full md:w-auto gap-4"><Select value={filters.routeId} onValueChange={(value) => setFilters({...filters, routeId: value})}><SelectTrigger><SelectValue placeholder="فلترة بالخط" /></SelectTrigger><SelectContent><SelectItem value="all">كل الخطوط</SelectItem>{routes.map(route => <SelectItem key={route.id} value={route.id.toString()}>{route.name}</SelectItem>)}</SelectContent></Select><Select value={filters.status} onValueChange={(value) => setFilters({...filters, status: value})}><SelectTrigger><SelectValue placeholder="فلترة بالحالة" /></SelectTrigger><SelectContent><SelectItem value="all">الكل</SelectItem><SelectItem value="active">نشط</SelectItem><SelectItem value="suspended">معلق</SelectItem></SelectContent></Select></div>
            <div className="flex w-full md:w-auto gap-2">
                <Button variant="outline"><FileDown className="h-4 w-4 ml-2" />تصدير</Button>
                <Dialog open={isNewSubscriberOpen} onOpenChange={setIsNewSubscriberOpen}>
                    <DialogTrigger asChild><Button><Plus className="h-4 w-4 ml-2" />إضافة مشترك</Button></DialogTrigger>
                    <DialogContent className="max-w-5xl">
                        <DialogHeader>
                            <DialogTitle>إضافة مشترك جديد</DialogTitle>
                           
                            <DialogDescription>
                                قم بملء جميع البيانات في التبويبات التالية لإنشاء حساب مشترك جديد.
                            </DialogDescription>
                        </DialogHeader>
                        <Tabs defaultValue="basic-info" className="w-full">
                            <TabsList className="grid w-full grid-cols-4">
                                <TabsTrigger value="basic-info">البيانات الأساسية</TabsTrigger>
                                <TabsTrigger value="subscription-location">الاشتراك والموقع</TabsTrigger>
                                <TabsTrigger value="meter-data">بيانات العداد</TabsTrigger>
                                <TabsTrigger value="account-attachments">الحساب والمرفقات</TabsTrigger>
                            </TabsList>
                            <div className="py-4 max-h-[65vh] overflow-y-auto pr-4 space-y-6">
                                {/* Tab 1: Basic Info */}
                                <TabsContent value="basic-info" className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2"><Label htmlFor="full_name">اسم المشترك الكامل</Label><Input id="full_name" value={newSubscriber.full_name} onChange={e => setNewSubscriber({...newSubscriber, full_name: e.target.value})} /></div>
                                    <div><Label htmlFor="phone_number">رقم الجوال الأساسي</Label><Input id="phone_number" value={newSubscriber.phone_number} onChange={e => setNewSubscriber({...newSubscriber, phone_number: e.target.value})} /></div>
                                    <div><Label htmlFor="secondary_phone">هاتف إضافي (اختياري)</Label><Input id="secondary_phone" value={newSubscriber.secondary_phone} onChange={e => setNewSubscriber({...newSubscriber, secondary_phone: e.target.value})} /></div>
                                    <div><Label htmlFor="id_type">نوع الهوية</Label><Select value={newSubscriber.id_type} onValueChange={val => setNewSubscriber({...newSubscriber, id_type: val})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="id_card">بطاقة شخصية</SelectItem><SelectItem value="passport">جواز سفر</SelectItem><SelectItem value="other">أخرى</SelectItem></SelectContent></Select></div>
                                    <div><Label htmlFor="id_number">رقم الهوية</Label><Input id="id_number" value={newSubscriber.id_number} onChange={e => setNewSubscriber({...newSubscriber, id_number: e.target.value})} /></div>
                                    <div className="col-span-2"><Label htmlFor="email">البريد الإلكتروني (اختياري)</Label><Input id="email" type="email" value={newSubscriber.email} onChange={e => setNewSubscriber({...newSubscriber, email: e.target.value})} /></div>
                                </TabsContent>
                                {/* Tab 2: Subscription & Location */}
                                <TabsContent value="subscription-location" className="grid grid-cols-2 gap-4">
                                    <div><Label htmlFor="subscription_type_id">نوع الاشتراك</Label><Select value={newSubscriber.subscription_type_id} onValueChange={val => setNewSubscriber({...newSubscriber, subscription_type_id: val})}><SelectTrigger><SelectValue placeholder="اختر..." /></SelectTrigger><SelectContent>{subscriptionTypes.map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}</SelectContent></Select></div>
                                    <div><Label htmlFor="route_id">خط السير</Label><Select value={newSubscriber.route_id} onValueChange={val => setNewSubscriber({...newSubscriber, route_id: val})}><SelectTrigger><SelectValue placeholder="اختر..." /></SelectTrigger><SelectContent>{routes.map(r => <SelectItem key={r.id} value={r.id.toString()}>{r.name}</SelectItem>)}</SelectContent></Select></div>
                                    <div><Label htmlFor="route_order">ترتيب المشترك في المسار</Label><Input id="route_order" type="number" value={newSubscriber.route_order} onChange={e => setNewSubscriber({...newSubscriber, route_order: e.target.value})} /></div>
                                    <div><Label htmlFor="coordinates">إحداثيات الموقع (اختياري)</Label><Input id="coordinates" placeholder="e.g., 15.3694, 44.1910" value={newSubscriber.coordinates} onChange={e => setNewSubscriber({...newSubscriber, coordinates: e.target.value})} /></div>
                                    <div className="col-span-2"><Label htmlFor="address">العنوان التفصيلي</Label><Textarea id="address" value={newSubscriber.address} onChange={e => setNewSubscriber({...newSubscriber, address: e.target.value})} /></div>
                                    <div className="col-span-2"><Label htmlFor="landmark">أقرب نقطة دالة</Label><Input id="landmark" value={newSubscriber.landmark} onChange={e => setNewSubscriber({...newSubscriber, landmark: e.target.value})} /></div>
                                </TabsContent>
                                {/* Tab 3: Meter Data */}
                                <TabsContent value="meter-data" className="grid grid-cols-2 gap-4">
                                    <div><Label htmlFor="meter_number">رقم العداد</Label><Input id="meter_number" value={newSubscriber.meter_number} onChange={e => setNewSubscriber({...newSubscriber, meter_number: e.target.value})} /></div>
                                    <div><Label htmlFor="meter_type">نوع العداد</Label><Select value={newSubscriber.meter_type} onValueChange={val => setNewSubscriber({...newSubscriber, meter_type: val})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="digital">رقمي</SelectItem><SelectItem value="analog">عادي</SelectItem></SelectContent></Select></div>
                                    <div><Label htmlFor="initial_reading">القراءة الأولية</Label><Input id="initial_reading" type="number" value={newSubscriber.initial_reading} onChange={e => setNewSubscriber({...newSubscriber, initial_reading: e.target.value})} /></div>
                                    <div><Label htmlFor="installation_date">تاريخ تركيب العداد</Label><Input id="installation_date" type="date" value={newSubscriber.installation_date} onChange={e => setNewSubscriber({...newSubscriber, installation_date: e.target.value})} /></div>
                                    <div><Label htmlFor="meter_digits">عدد خانات العداد</Label><Input id="meter_digits" type="number" value={newSubscriber.meter_digits} onChange={e => setNewSubscriber({...newSubscriber, meter_digits: e.target.value})} /></div>
                                    <div><Label htmlFor="seal_number">رقم الختم</Label><Input id="seal_number" value={newSubscriber.seal_number} onChange={e => setNewSubscriber({...newSubscriber, seal_number: e.target.value})} /></div>
                                    <div className="col-span-2"><Label htmlFor="notes">ملاحظات على العداد</Label><Textarea id="notes" value={newSubscriber.notes} onChange={e => setNewSubscriber({...newSubscriber, notes: e.target.value})} /></div>
                                </TabsContent>
                                {/* Tab 4: Account & Attachments */}
                                <TabsContent value="account-attachments" className="grid grid-cols-2 gap-4">
                                    <div><Label htmlFor="username">اسم المستخدم</Label><Input id="username" value={newSubscriber.username} onChange={e => setNewSubscriber({...newSubscriber, username: e.target.value})} /></div>
                                    <div><Label htmlFor="password">كلمة المرور</Label><Input id="password" type="password" value={newSubscriber.password} onChange={e => setNewSubscriber({...newSubscriber, password: e.target.value})} /></div>
                                    <div><Label htmlFor="subscription_start_date">تاريخ بدء الاشتراك</Label><Input id="subscription_start_date" type="date" value={newSubscriber.subscription_start_date} onChange={e => setNewSubscriber({...newSubscriber, subscription_start_date: e.target.value})} /></div>
                                    <div><Label htmlFor="insurance_amount">مبلغ التأمين (اختياري)</Label><Input id="insurance_amount" type="number" value={newSubscriber.insurance_amount} onChange={e => setNewSubscriber({...newSubscriber, insurance_amount: e.target.value})} /></div>
                                    <div><Label htmlFor="status">حالة الحساب</Label><Select value={newSubscriber.status} onValueChange={val => setNewSubscriber({...newSubscriber, status: val})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="active">نشط</SelectItem><SelectItem value="suspended">معلق</SelectItem></SelectContent></Select></div>
                                    <div className="col-span-2"><Label>إضافة مرفقات (قيد التطوير)</Label><Input type="file" disabled /></div>
                                </TabsContent>
                            </div>
                        </Tabs>
                        <DialogFooter><Button variant="secondary" onClick={() => setIsNewSubscriberOpen(false)}>إلغاء</Button><Button onClick={handleAddSubscriber}>إنشاء المشترك</Button></DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </div>

        {/* --- Subscribers Table --- */}
        <Card>
          <CardHeader><CardTitle>قائمة المشتركين</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="border-b"><th className="text-right p-4 font-medium">الرقم التسلسلي</th><th className="text-right p-4 font-medium">اسم المشترك</th><th className="text-right p-4 font-medium">رقم العداد النشط</th><th className="text-right p-4 font-medium">خط السير</th><th className="text-center p-4 font-medium">الحالة</th><th className="text-center p-4 font-medium">الإجراءات</th></tr></thead>
                <tbody>
                  {loading ? (<tr><td colSpan="6" className="text-center p-8">جاري تحميل البيانات...</td></tr>) : 
                  subscribers.map(s => (
                    <tr key={s.id} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-mono">{s.serial_number}</td>
                      <td className="p-4 font-medium">{s.full_name}</td>
                      <td className="p-4 font-mono">{s.active_meter?.meter_number || 'لا يوجد'}</td>
                      <td className="p-4"><div className="flex items-center"><RouteIcon className="h-4 w-4 ml-2 text-gray-400" />{s.route?.name || 'غير محدد'}</div></td>
                      <td className="p-4 text-center">{getStatusBadge(s.status)}</td>
                      <td className="p-4 text-center"><div className="flex justify-center gap-1">
                          <Button variant="ghost" size="icon" title="عرض التفاصيل"><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" title="تعديل البيانات الأساسية" onClick={() => handleEditClick(s)}><Pencil className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" title="استبدال العداد" onClick={() => handleReplaceMeterClick(s)}><Replace className="h-4 w-4 text-blue-600" /></Button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between mt-6"><div className="text-sm text-gray-600">عرض {subscribers.length} من {subscribers.length} مشترك</div><div className="flex space-x-2 space-x-reverse"><Button variant="outline" size="sm" disabled><ChevronRight className="h-4 w-4"/>السابق</Button><Button variant="outline" size="sm" disabled>التالي<ChevronLeft className="h-4 w-4"/></Button></div></div>
          </CardContent>
        </Card>

        {/* --- Edit Subscriber Dialog --- */}
         <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-2xl">
                <DialogHeader><DialogTitle>تعديل بيانات المشترك: {editingSubscriber?.full_name}</DialogTitle></DialogHeader>
                {editingSubscriber && <div className="py-4 space-y-4 max-h-[65vh] overflow-y-auto">
                  <div><Label>الاسم الكامل</Label><Input value={editingSubscriber.full_name} onChange={e => setEditingSubscriber({...editingSubscriber, full_name: e.target.value})} /></div>
                  <div><Label>خط السير</Label><Select value={editingSubscriber.route?.toString()} onValueChange={val => setEditingSubscriber({...editingSubscriber, route: parseInt(val)})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{routes.map(r => <SelectItem key={r.id} value={r.id.toString()}>{r.name}</SelectItem>)}</SelectContent></Select></div>
                  <div><Label>نوع الاشتراك</Label><Select value={editingSubscriber.subscription_type?.toString()} onValueChange={val => setEditingSubscriber({...editingSubscriber, subscription_type: parseInt(val)})}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>{subscriptionTypes.map(t => <SelectItem key={t.id} value={t.id.toString()}>{t.name}</SelectItem>)}</SelectContent></Select></div>
                  <div><Label>ترتيب المشترك في المسار</Label><Input type="number" value={editingSubscriber.route_order} onChange={e => setEditingSubscriber({...editingSubscriber, route_order: e.target.value})} /></div>
                  <div><Label>الحالة</Label><Select value={editingSubscriber.status} onValueChange={val => setEditingSubscriber({...editingSubscriber, status: val})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="active">نشط</SelectItem><SelectItem value="suspended">معلق</SelectItem></SelectContent></Select></div>
                </div>}
                <DialogFooter><Button variant="secondary" onClick={() => setIsEditDialogOpen(false)}>إلغاء</Button><Button onClick={handleUpdateSubscriber}>حفظ التعديلات</Button></DialogFooter>
            </DialogContent>
        </Dialog>

        {/* --- Replace Meter Dialog --- */}
        <Dialog open={isReplaceMeterOpen} onOpenChange={setIsReplaceMeterOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader><DialogTitle>استبدال عداد للمشترك: {replacingSubscriber?.full_name}</DialogTitle></DialogHeader>
            {replaceMeterStep === 1 && (<div className="py-4 space-y-4">
                <h3 className="font-semibold text-center mb-4">الخطوة 1: بيانات العداد القديم</h3>
                <div><Label htmlFor="finalReading">القراءة النهائية</Label><Input id="finalReading" type="number" value={finalReadingData.final_reading} onChange={(e) => setFinalReadingData({...finalReadingData, final_reading: e.target.value})} /></div>
                <div><Label htmlFor="removalDate">تاريخ الفك</Label><Input id="removalDate" type="date" value={finalReadingData.removal_date} onChange={(e) => setFinalReadingData({...finalReadingData, removal_date: e.target.value})} /></div>
            </div>)}
            {replaceMeterStep === 2 && (<div className="py-4 space-y-4">
                <h3 className="font-semibold text-center mb-4">الخطوة 2: بيانات العداد الجديد</h3>
                <div><Label htmlFor="newMeterNumber">رقم العداد الجديد</Label><Input id="newMeterNumber" value={newMeterData.new_meter_number} onChange={(e) => setNewMeterData({...newMeterData, new_meter_number: e.target.value})} /></div>
                <div><Label htmlFor="newMeterInitialReading">القراءة الأولية</Label><Input id="newMeterInitialReading" type="number" value={newMeterData.new_initial_reading} onChange={(e) => setNewMeterData({...newMeterData, new_initial_reading: e.target.value})} /></div>
                <div><Label htmlFor="newMeterInstallationDate">تاريخ التركيب</Label><Input id="newMeterInstallationDate" type="date" value={newMeterData.new_installation_date} onChange={(e) => setNewMeterData({...newMeterData, new_installation_date: e.target.value})} /></div>
            </div>)}
            <DialogFooter className="flex justify-between w-full">
              {replaceMeterStep === 1 && (<><Button variant="secondary" onClick={() => setIsReplaceMeterOpen(false)}>إلغاء</Button><Button onClick={() => setReplaceMeterStep(2)}>التالي</Button></>)}
              {replaceMeterStep === 2 && (<><Button variant="outline" onClick={() => setReplaceMeterStep(1)}>السابق</Button><Button onClick={handleConfirmReplacement}>تأكيد الاستبدال</Button></>)}
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </Layout>
  );
};

export default AdminSubscribers;