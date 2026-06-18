
import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from "sonner";
import api from '../../api';
import { Badge } from '@/components/ui/badge'; 

import { 
  MapPin, Users, Package, Settings as SettingsIcon, Plus, Edit, Trash2, Save,
  Zap, Percent,GitBranch, Route as RouteIcon, ChevronDown
} from 'lucide-react';
import './../../App.css';


const Settings = () => {
  // --- حالات لتخزين البيانات القادمة من الـ API ---
  const [generators, setGenerators] = useState([]);
  const [feeders, setFeeders] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [regions, setRegions] = useState([]);
  const [collectors, setCollectors] = useState([]);
  const [subscriptionTypes, setSubscriptionTypes] = useState([]);
  const [automationSettings, setAutomationSettings] = useState({ invoice_day: 25, auto_invoicing: true, reminder_days: 7, auto_reminders: true });
  const [commissionRules, setCommissionRules] = useState([]);
  const [newCommissionRule, setNewCommissionRule] = useState({
        name: '', commission_type: 'percentage', value: '',
        target_amount: '', target_readings_count: ''
    });
  
  const [loading, setLoading] = useState(true);

  // --- حالات لنماذج الإضافة ---
  const [newGenerator, setNewGenerator] = useState({ name: '', capacity: '', location: '' });
  const [newFeeder, setNewFeeder] = useState({ name: '', regions: [] });
  const [newRoute, setNewRoute] = useState({ name: '', feeders: [] });
  const [newRegion, setNewRegion] = useState({ name: '' });
  const [newCollector, setNewCollector] = useState({ username: '', password: '', phone_number: '' });
  const [newSubscriptionType, setNewSubscriptionType] = useState({ name: '', subscription_price: '', unit_price: '' });

  // --- حالات خاصة بنوافذ التعديل (لكل قسم على حدة) ---
  const [editingGenerator, setEditingGenerator] = useState(null);
  const [isGeneratorEditDialogOpen, setIsGeneratorEditDialogOpen] = useState(false);
  const [editingRegion, setEditingRegion] = useState(null);
  const [isRegionEditDialogOpen, setIsRegionEditDialogOpen] = useState(false);
  const [editingFeeder, setEditingFeeder] = useState(null);
  const [isFeederEditDialogOpen, setIsFeederEditDialogOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState(null);
  const [isRouteEditDialogOpen, setIsRouteEditDialogOpen] = useState(false);
  const [editingSubscriptionType, setEditingSubscriptionType] = useState(null);
  const [isSubscriptionTypeEditDialogOpen, setIsSubscriptionTypeEditDialogOpen] = useState(false);
  const [editingCollector, setEditingCollector] = useState(null);
  const [isCollectorEditDialogOpen, setIsCollectorEditDialogOpen] = useState(false);

  // --- جلب كل البيانات عند تحميل الصفحة ---
  useEffect(() => {
    const fetchAllSettings = async () => {
      try {
        setLoading(true);
        const res = await Promise.all([
          api.get('/operations/generators/'), api.get('/operations/feeders/'),
          api.get('/operations/routes/'), api.get('/operations/regions/'),
          api.get('/users/collectors/'), api.get('/subscribers/subscription-types/'),
          api.get('/configuration/automation/'),
        ]);
        const commissionRes = await api.get('/billing/commission-rules/');
                setCommissionRules(commissionRes.data);
        setGenerators(res[0].data); setFeeders(res[1].data);
        setRoutes(res[2].data); setRegions(res[3].data);
        setCollectors(res[4].data); setSubscriptionTypes(res[5].data);
        setAutomationSettings(res[6].data);
      } catch (error) { toast.error("فشل جلب البيانات"); } 
      finally { setLoading(false); }
    };
    fetchAllSettings();
  }, []);

  // --- دوال الإضافة والحذف العامة ---
  const handleAdd = async (endpoint, data, setData, resetter, successMessage) => {
    try {
      const response = await api.post(endpoint, data);
      setData(prev => [...prev, response.data]);
      if(resetter) resetter();
      toast.success(successMessage);
      fetchData();
    } catch (error) {
      const errorMessages = Object.values(error.response?.data || {}).join('\n');
      toast.error("فشلت الإضافة", { description: errorMessages || "حدث خطأ ما." });
    }
  };

  const handleDelete = async (endpoint, id, setData, successMessage) => {
    if (window.confirm("هل أنت متأكد من أنك تريد حذف هذا العنصر؟")) {
      try {
        await api.delete(`${endpoint}/${id}/`);
        setData(prev => prev.filter(item => item.id !== id));
        toast.success(successMessage);
        fetchData();
      } catch (error) {
        toast.error("فشل الحذف", { description: "قد يكون هذا العنصر مرتبطًا ببيانات أخرى." });
      }
    }
  };
  // --- دوال خاصة بتعديل المولدات ---
  const handleGeneratorEditClick = (item) => { setEditingGenerator(item); setIsGeneratorEditDialogOpen(true); };
  const handleUpdateGenerator = async () => {
    if (!editingGenerator) return;
    try {
      const res = await api.patch(`/operations/generators/${editingGenerator.id}/`, editingGenerator);
      setGenerators(p => p.map(i => i.id === editingGenerator.id ? res.data : i));
      setIsGeneratorEditDialogOpen(false); toast.success("تم تحديث المولد.");
    } catch (e) { toast.error("فشل تحديث المولد."); }
  };

  // --- دوال خاصة بتعديل المناطق ---
  const handleRegionEditClick = (item) => { setEditingRegion(item); setIsRegionEditDialogOpen(true); };
  const handleUpdateRegion = async () => {
    if (!editingRegion) return;
    try {
      const res = await api.patch(`/operations/regions/${editingRegion.id}/`, { name: editingRegion.name });
      setRegions(p => p.map(i => i.id === editingRegion.id ? res.data : i));
      setIsRegionEditDialogOpen(false); toast.success("تم تحديث المنطقة.");
    } catch (e) { toast.error("فشل تحديث المنطقة."); }
  };
  
  // --- دوال خاصة بتعديل الفيدرات ---
  const handleFeederEditClick = (item) => {
    // تم تصحيح اسم الحقل إلى regions_display
    const regionIds = feeders.find(f => f.id === item.id)?.regions_display.map(r_name => regions.find(r => r.name === r_name)?.id).filter(Boolean) || [];
    setEditingFeeder({ ...item, regions: regionIds });
    setIsFeederEditDialogOpen(true);
  };
  const handleUpdateFeeder = async () => {
    if (!editingFeeder) return;
    try {
      const res = await api.patch(`/operations/feeders/${editingFeeder.id}/`, { name: editingFeeder.name, regions: editingFeeder.regions });
      // يجب تحديث القائمة بالكامل لأن أسماء المناطق قد تتغير
      const feedersRes = await api.get('/operations/feeders/');
      setFeeders(feedersRes.data);
      setIsFeederEditDialogOpen(false); toast.success("تم تحديث الفيدر.");
    } catch (e) { toast.error("فشل تحديث الفيدر."); }
  };

  // --- دوال خاصة بتعديل خطوط السير ---
  const handleRouteEditClick = (item) => {
    // تم تصحيح اسم الحقل إلى feeders_display
    const feederIds = routes.find(r => r.id === item.id)?.feeders_display.map(f_name => feeders.find(f => f.name === f_name)?.id).filter(Boolean) || [];
    setEditingRoute({ ...item, feeders: feederIds });
    setIsRouteEditDialogOpen(true);
  };
  const handleUpdateRoute = async () => {
    if (!editingRoute) return;
    try {
      const res = await api.patch(`/operations/routes/${editingRoute.id}/`, { name: editingRoute.name, feeders: editingRoute.feeders });
      const routesRes = await api.get('/operations/routes/');
      setRoutes(routesRes.data);
      setIsRouteEditDialogOpen(false); toast.success("تم تحديث خط السير.");
    } catch (e) { toast.error("فشل تحديث خط السير."); }
  };

  // --- دوال خاصة بتعديل أنواع الاشتراكات ---
  const handleSubscriptionTypeEditClick = (item) => { setEditingSubscriptionType(item); setIsSubscriptionTypeEditDialogOpen(true); };
  const handleUpdateSubscriptionType = async () => {
    if (!editingSubscriptionType) return;
    try {
      const res = await api.patch(`/subscribers/subscription-types/${editingSubscriptionType.id}/`, editingSubscriptionType);
      setSubscriptionTypes(p => p.map(i => i.id === editingSubscriptionType.id ? res.data : i));
      setIsSubscriptionTypeEditDialogOpen(false); toast.success("تم تحديث نوع الاشتراك.");
    } catch (e) { toast.error("فشل تحديث نوع الاشتراك."); }
  };

  // --- دوال خاصة بالمحصلين ---
  const handleCollectorEditClick = (collector) => {
    const routeIds = collector.assigned_routes_details.map(r => r.id);
    setEditingCollector({ ...collector, assigned_routes: routeIds });
    setIsCollectorEditDialogOpen(true);
  };
  const handleAssignedRoutesChange = (routeId, isChecked) => {
    if (!editingCollector) return;
    const current = editingCollector.assigned_routes;
    const newAssigned = isChecked ? [...current, routeId] : current.filter(id => id !== routeId);
    setEditingCollector({ ...editingCollector, assigned_routes: newAssigned });
  };
  const handleUpdateCollector = async () => {
    if (!editingCollector) return;
    try {
        const payload = { assigned_routes: editingCollector.assigned_routes };
        const response = await api.patch(`/users/collectors/${editingCollector.id}/`, payload);
        setCollectors(collectors.map(c => (c.id === editingCollector.id ? response.data : c)));
        setIsCollectorEditDialogOpen(false);
        toast.success("تم تحديث بيانات المحصل.");
    } catch (error) { toast.error("فشل تحديث بيانات المحصل."); }
  };

  // --- دالة حفظ الأتمتة ---
  const handleSaveAutomationSettings = async () => {
    try {
      const response = await api.put('/configuration/automation/', automationSettings);
      setAutomationSettings(response.data);
      toast.success("تم حفظ إعدادات الأتمتة بنجاح.");
    } catch (error) {
      toast.error("فشل الحفظ", { description: "لم يتم حفظ إعدادات الأتمتة." });
    }
  };

  if (loading) {
    return (
      <Layout userType="admin" currentPage="settings" title="الإعدادات..." userName="مدير النظام">
        <div className="flex justify-center items-center h-64"><p>جاري تحميل الإعدادات...</p></div>
      </Layout>
    );
  }
  return (
    <Layout userType="admin" currentPage="settings" title="الإعدادات العامة والتشغيلية" userName="مدير النظام">
      <div className="space-y-6">
        <Tabs defaultValue="generators" className="w-full">
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="generators"><Zap className="h-4 w-4 ml-2" />المولدات</TabsTrigger>
            <TabsTrigger value="feeders"><GitBranch className="h-4 w-4 ml-2" />الفيدرات</TabsTrigger>
            <TabsTrigger value="routes"><RouteIcon className="h-4 w-4 ml-2" />خطوط السير</TabsTrigger>
            <TabsTrigger value="regions"><MapPin className="h-4 w-4 ml-2" />المناطق</TabsTrigger>
            <TabsTrigger value="collectors"><Users className="h-4 w-4 ml-2" />المحصلين</TabsTrigger>
            <TabsTrigger value="subscriptions"><Package className="h-4 w-4 ml-2" />الاشتراكات</TabsTrigger>
            <TabsTrigger value="automation"><SettingsIcon className="h-4 w-4 ml-2" />الأتمتة</TabsTrigger>
            <TabsTrigger value="commission-rules"><Percent className="h-4 w-4 ml-2"/>قواعد العمولات</TabsTrigger>
          </TabsList>

          <TabsContent value="commission-rules">
                    <Card>
                        <CardHeader><CardTitle>إدارة قواعد العمولات</CardTitle></CardHeader>
                        <CardContent className="space-y-4">
                            <div className="p-4 border rounded-lg space-y-4">
                                <h3 className="font-medium">إضافة قاعدة جديدة</h3>
                                <Input placeholder="اسم القاعدة" value={newCommissionRule.name} onChange={(e) => setNewCommissionRule({...newCommissionRule, name: e.target.value})} />
                                <div className="grid grid-cols-2 gap-4">
                                    <Select value={newCommissionRule.commission_type} onValueChange={(v) => setNewCommissionRule({...newCommissionRule, commission_type: v})}>
                                        <SelectTrigger><SelectValue/></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="percentage">نسبة مئوية (%)</SelectItem>
                                            <SelectItem value="fixed">مبلغ ثابت</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <Input type="number" placeholder="قيمة العمولة" value={newCommissionRule.value} onChange={(e) => setNewCommissionRule({...newCommissionRule, value: e.target.value})} />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <Input type="number" placeholder="هدف المبلغ المحصل (اختياري)" value={newCommissionRule.target_amount} onChange={(e) => setNewCommissionRule({...newCommissionRule, target_amount: e.target.value})} />
                                    <Input type="number" placeholder="هدف عدد القراءات (اختياري)" value={newCommissionRule.target_readings_count} onChange={(e) => setNewCommissionRule({...newCommissionRule, target_readings_count: e.target.value})} />
                                </div>
                                <Button onClick={() => handleAdd('/billing/commission-rules/', newCommissionRule, setCommissionRules, () => setNewCommissionRule({name: '', commission_type: 'percentage', value: '', target_amount: '', target_readings_count: ''}), "تم إضافة القاعدة")}>إضافة القاعدة</Button>
                            </div>
                            {commissionRules.map(rule => (
                                <div key={rule.id} className="p-4 border rounded-lg">
                                    <h3 className="font-bold">{rule.name}</h3>
                                    {/* ... عرض تفاصيل القاعدة + أزرار تعديل وحذف */}
                                </div>
                            ))}
                        </CardContent>
                    </Card>
                </TabsContent>

          <TabsContent value="generators">
            <Card>
              <CardHeader><CardTitle>إدارة المولدات</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center p-4 border rounded-lg">
                  <Input placeholder="اسم المولد" value={newGenerator.name} onChange={(e) => setNewGenerator({...newGenerator, name: e.target.value})} />
                  <Input placeholder="القدرة (kWh)" type="number" value={newGenerator.capacity} onChange={(e) => setNewGenerator({...newGenerator, capacity: e.target.value})} />
                  <Input placeholder="الموقع" value={newGenerator.location} onChange={(e) => setNewGenerator({...newGenerator, location: e.target.value})} />
                  <Button onClick={() => handleAdd('/operations/generators/', newGenerator, setGenerators, () => setNewGenerator({ name: '', capacity: '', location: '' }), "تم إضافة المولد بنجاح")}>إضافة</Button>
                </div>
                {generators.map(gen => (
                  <div key={gen.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div><h3 className="font-medium">{gen.name}</h3><p className="text-sm text-gray-600">القدرة: {gen.capacity} kWh</p></div>
                    <Button variant="outline" size="sm" onClick={() => handleGeneratorEditClick(gen)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete('/operations/generators', gen.id, setGenerators, "تم حذف المولد بنجاح")}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Regions Tab (الكيان الأعلى في الهرم) */}
          <TabsContent value="regions">
            <Card>
              <CardHeader><CardTitle>إدارة المناطق</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                 <div className="flex space-x-2 space-x-reverse p-4 border rounded-lg">
                    <Input placeholder="اسم المنطقة الجديدة" value={newRegion.name} onChange={(e) => setNewRegion({ name: e.target.value })} />
                    <Button onClick={() => handleAdd('/operations/regions/', newRegion, setRegions, () => setNewRegion({ name: '' }), "تم إضافة المنطقة بنجاح")}>إضافة</Button>
                  </div>
                  {regions.map((region) => (
                    <div key={region.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <h3 className="font-medium">{region.name}</h3>
                      <Button variant="outline" size="sm" onClick={() => handleRegionEditClick(region)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete('/operations/regions', region.id, setRegions, "تم حذف المنطقة بنجاح")}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Feeders Tab (تتبع المنطقة) */}
          <TabsContent value="feeders">
            <Card>
              <CardHeader><CardTitle>إدارة الفيدرات</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center p-4 border rounded-lg">
                  <Input placeholder="اسم الفيدر" value={newFeeder.name} onChange={(e) => setNewFeeder({...newFeeder, name: e.target.value})} />
                  {/* --- تعديل: استخدام مربعات اختيار لاختيار مناطق متعددة --- */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-full justify-between">
                        <span>{newFeeder.regions.length > 0 ? `تم تحديد ${newFeeder.regions.length} مناطق` : "اختر المناطق..."}</span>
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      <DropdownMenuLabel>المناطق المتاحة</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {regions.map(region => (
                        <DropdownMenuCheckboxItem key={region.id}
                          checked={newFeeder.regions.includes(region.id)}
                          onCheckedChange={() => {
                            const newRegions = newFeeder.regions.includes(region.id)
                              ? newFeeder.regions.filter(id => id !== region.id)
                              : [...newFeeder.regions, region.id];
                            setNewFeeder({ ...newFeeder, regions: newRegions });
                          }}
                        >{region.name}</DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <Button onClick={() => handleAdd('/operations/feeders/', newFeeder, setFeeders, () => setNewFeeder({ name: '', regions: [] }), "تم إضافة الفيدر بنجاح")}>إضافة</Button>
                </div>
                {feeders.map(f => (
                  <div key={f.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div><h3>{f.name}</h3><div className="flex gap-1 mt-1">{f.regions_display.map(r_name => <Badge key={r_name}>{r_name}</Badge>)}</div></div>
                    <div className="flex space-x-2 space-x-reverse">
                      <Button variant="outline" size="sm" onClick={() => handleFeederEditClick(f)}><Edit className="h-4 w-4"/></Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete('/operations/feeders', f.id, setFeeders, "تم حذف الفيدر")}><Trash2 className="h-4 w-4"/></Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Routes Tab (تتبع الفيدر) */}
          <TabsContent value="routes">
             <Card>
              <CardHeader><CardTitle>إدارة خطوط السير</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center p-4 border rounded-lg">
                   <Input placeholder="اسم خط السير" value={newRoute.name} onChange={(e) => setNewRoute({...newRoute, name: e.target.value})} />
                   <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="outline" className="w-full justify-between">
                        <span>{newRoute.feeders.length > 0 ? `تم تحديد ${newRoute.feeders.length} فيدرات` : "اختر الفيدرات..."}</span>
                        <ChevronDown className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56">
                      <DropdownMenuLabel>الفيدرات المتاحة</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      {feeders.map(feeder => (
                        <DropdownMenuCheckboxItem key={feeder.id}
                          checked={newRoute.feeders.includes(feeder.id)}
                          onCheckedChange={() => {
                            const newFeeders = newRoute.feeders.includes(feeder.id)
                              ? newRoute.feeders.filter(id => id !== feeder.id)
                              : [...newRoute.feeders, feeder.id];
                            setNewRoute({ ...newRoute, feeders: newFeeders });
                          }}
                        >{feeder.name}</DropdownMenuCheckboxItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                   <Button onClick={() => handleAdd('/operations/routes/', newRoute, setRoutes, () => setNewRoute({ name: '', feeders: [] }), "تم إضافة خط السير")}>إضافة</Button>
                </div>
                {routes.map(r => (
                  <div key={r.id} className="flex items-center justify-between p-4 border rounded-lg">
                     <div><h3>{r.name}</h3><div className="flex gap-1 mt-1">{r.feeders_display.map(f_name => <Badge key={f_name}>{f_name}</Badge>)}</div></div>
                    <div className="flex space-x-2 space-x-reverse">
                      <Button variant="outline" size="sm" onClick={() => handleRouteEditClick(r)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete('/operations/routes', r.id, setRoutes, "تم حذف خط السير")}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Collectors Tab */}
          <TabsContent value="collectors">
            <Card>
              <CardHeader><CardTitle>إدارة المحصلين</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg">
                  <Input placeholder="اسم المستخدم" value={newCollector.username} onChange={(e) => setNewCollector({...newCollector, username: e.target.value})} />
                  <Input placeholder="رقم الجوال" value={newCollector.phone_number} onChange={(e) => setNewCollector({...newCollector, phone_number: e.target.value})} />
                  <Input placeholder="كلمة المرور" type="password" value={newCollector.password} onChange={(e) => setNewCollector({...newCollector, password: e.target.value})} />
                  <Button onClick={() => handleAdd('/users/collectors/', newCollector, setCollectors, () => setNewCollector({ username: '', password: '', phone_number: '' }), "تم إضافة المحصل بنجاح")}>إضافة</Button>
                </div>
                {collectors.map((collector) => (
                  <div key={collector.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">{collector.username}</h3>
                      <p className="text-sm text-gray-600">{collector.phone_number}</p>
                       <div className="flex flex-wrap gap-1 mt-1">
                        {collector.assigned_routes_details.map(route => <Badge key={route.id} variant="secondary">{route.name}</Badge>)}
                        </div>
                    </div>
                    <div className="flex items-center space-x-2 space-x-reverse">
                      <Button variant="outline" size="sm" onClick={() => handleCollectorEditClick(collector)}><Edit className="h-4 w-4" /></Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete('/users/collectors', collector.id, setCollectors, "تم حذف المحصل بنجاح")}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subscription Types Tab */}
          <TabsContent value="subscriptions">
            <Card>
              <CardHeader><CardTitle>أنواع الاشتراكات</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg items-center">
                  <Input placeholder="نوع الاشتراك" value={newSubscriptionType.name} onChange={(e) => setNewSubscriptionType({...newSubscriptionType, name: e.target.value})} />
                  <Input placeholder="سعر الاشتراك (ريال)" type="number" value={newSubscriptionType.subscription_price} onChange={(e) => setNewSubscriptionType({...newSubscriptionType, subscription_price: e.target.value})} />
                  <Input placeholder="سعر الوحدة (ريال)" type="number" value={newSubscriptionType.unit_price} onChange={(e) => setNewSubscriptionType({...newSubscriptionType, unit_price: e.target.value})} />
                  <Button onClick={() => handleAdd('/subscribers/subscription-types/', newSubscriptionType, setSubscriptionTypes, () => setNewSubscriptionType({ name: '', subscription_price: '', unit_price: '' }), "تم إضافة النوع بنجاح")}>إضافة</Button>
                </div>
                {subscriptionTypes.map((type) => (
                  <div key={type.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div>
                      <h3 className="font-medium">{type.name}</h3>
                      <p className="text-sm text-gray-600">سعر الاشتراك: {type.subscription_price} ريال • سعر الوحدة: {type.unit_price} ريال</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleSubscriptionTypeEditClick(type)}><Edit className="h-4 w-4" /></Button>
                    <Button variant="destructive" size="sm" onClick={() => handleDelete('/subscribers/subscription-types', type.id, setSubscriptionTypes, "تم حذف النوع بنجاح")}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Automation Tab */}
          <TabsContent value="automation">
            <Card>
              <CardHeader><CardTitle>إعدادات الأتمتة</CardTitle></CardHeader>
              <CardContent className="space-y-6 pt-6">
                 <div className="flex items-center justify-between p-4 border rounded-lg">
                    <Label htmlFor="autoInvoicing">تفعيل إصدار الفواتير التلقائي</Label>
                    <Switch id="autoInvoicing" checked={automationSettings.auto_invoicing} onCheckedChange={(checked) => setAutomationSettings({...automationSettings, auto_invoicing: checked})} />
                 </div>
                 <div className="p-4 border rounded-lg space-y-2">
                    <Label htmlFor="invoiceDay">يوم إصدار الفواتير الشهري</Label>
                    <Input id="invoiceDay" type="number" min="1" max="28" value={automationSettings.invoice_day} onChange={(e) => setAutomationSettings({...automationSettings, invoice_day: e.target.value})} />
                 </div>
                 <div className="flex items-center justify-between p-4 border rounded-lg">
                    <Label htmlFor="autoReminders">تفعيل إرسال تذكيرات الدفع التلقائية</Label>
                    <Switch id="autoReminders" checked={automationSettings.auto_reminders} onCheckedChange={(checked) => setAutomationSettings({...automationSettings, auto_reminders: checked})} />
                 </div>
                 <div className="flex justify-end"><Button onClick={handleSaveAutomationSettings} className="bg-green-600 hover:bg-green-700"><Save className="h-4 w-4 ml-2" />حفظ الإعدادات</Button></div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      {/* --- نوافذ التعديل --- */}
      {/* --- نوافذ التعديل --- */}

      {/* Generator Edit Dialog */}
      <Dialog open={isGeneratorEditDialogOpen} onOpenChange={setIsGeneratorEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل بيانات المولد</DialogTitle>
            <DialogDescription>
              يمكنك تعديل معلومات المولد من هنا.
            </DialogDescription>
          </DialogHeader>
          {editingGenerator && (
            <div className="py-4 space-y-4">
              <div>
                <Label htmlFor="edit-gen-name">اسم المولد</Label>
                <Input id="edit-gen-name" value={editingGenerator.name} onChange={(e) => setEditingGenerator({...editingGenerator, name: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="edit-gen-capacity">القدرة (kWh)</Label>
                <Input id="edit-gen-capacity" type="number" value={editingGenerator.capacity} onChange={(e) => setEditingGenerator({...editingGenerator, capacity: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="edit-gen-location">الموقع</Label>
                <Input id="edit-gen-location" value={editingGenerator.location} onChange={(e) => setEditingGenerator({...editingGenerator, location: e.target.value})} />
              </div>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="secondary">إلغاء</Button></DialogClose>
            <Button type="button" onClick={handleUpdateGenerator}>حفظ التغييرات</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Region Edit Dialog */}
      <Dialog open={isRegionEditDialogOpen} onOpenChange={setIsRegionEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل المنطقة</DialogTitle>
          </DialogHeader>
          {editingRegion && (
            <div className="py-4">
              <Label htmlFor="edit-region-name">اسم المنطقة</Label>
              <Input 
                id="edit-region-name" 
                value={editingRegion.name}
                onChange={(e) => setEditingRegion({...editingRegion, name: e.target.value})}
              />
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="secondary">إلغاء</Button></DialogClose>
            <Button type="button" onClick={handleUpdateRegion}>حفظ التغييرات</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

     {/* --- نوافذ التعديل --- */}

      {/* Generator Edit Dialog */}
      <Dialog open={isGeneratorEditDialogOpen} onOpenChange={setIsGeneratorEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تعديل بيانات المولد</DialogTitle>
            <DialogDescription>
              يمكنك تعديل معلومات المولد من هنا.
            </DialogDescription>
          </DialogHeader>
          {editingGenerator && (
            <div className="py-4 space-y-4">
              <div>
                <Label htmlFor="edit-gen-name">اسم المولد</Label>
                <Input id="edit-gen-name" value={editingGenerator.name} onChange={(e) => setEditingGenerator({...editingGenerator, name: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="edit-gen-capacity">القدرة (kWh)</Label>
                <Input id="edit-gen-capacity" type="number" value={editingGenerator.capacity} onChange={(e) => setEditingGenerator({...editingGenerator, capacity: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="edit-gen-location">الموقع</Label>
                <Input id="edit-gen-location" value={editingGenerator.location} onChange={(e) => setEditingGenerator({...editingGenerator, location: e.target.value})} />
              </div>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="secondary">إلغاء</Button></DialogClose>
            <Button type="button" onClick={handleUpdateGenerator}>حفظ التغييرات</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Region Edit Dialog */}
      <Dialog open={isRegionEditDialogOpen} onOpenChange={setIsRegionEditDialogOpen}>
        <DialogContent>
          {/* --- تعديل: إضافة DialogDescription --- */}
          <DialogHeader>
            <DialogTitle>تعديل المنطقة</DialogTitle>
            <DialogDescription>
              قم بتعديل اسم المنطقة هنا.
            </DialogDescription>
          </DialogHeader>
          {editingRegion && (
            <div className="py-4">
              <Label htmlFor="edit-region-name">اسم المنطقة</Label>
              <Input id="edit-region-name" value={editingRegion.name} onChange={(e) => setEditingRegion({...editingRegion, name: e.target.value})} />
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="secondary">إلغاء</Button></DialogClose>
            <Button type="button" onClick={handleUpdateRegion}>حفظ التغييرات</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Feeder Edit Dialog */}
      <Dialog open={isFeederEditDialogOpen} onOpenChange={setIsFeederEditDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>تعديل الفيدر</DialogTitle></DialogHeader>
          {editingFeeder && <div className="py-4 space-y-4">
            <div><Label>اسم الفيدر</Label><Input value={editingFeeder.name} onChange={(e) => setEditingFeeder({...editingFeeder, name: e.target.value})} /></div>
            <div>
              <Label>المناطق المرتبطة</Label>
              <div className="p-4 border rounded-lg grid grid-cols-2 gap-2 max-h-48 overflow-y-auto">
                {regions.map(region => (
                  <div key={region.id} className="flex items-center space-x-2 space-x-reverse">
                    <Checkbox id={`edit-region-${region.id}`}
                      // --- تعديل: استخدام مصفوفة الأرقام مباشرة ---
                      checked={editingFeeder.regions.includes(region.id)}
                      onCheckedChange={() => {
                        const newRegions = editingFeeder.regions.includes(region.id)
                          ? editingFeeder.regions.filter(id => id !== region.id)
                          : [...editingFeeder.regions, region.id];
                        setEditingFeeder({...editingFeeder, regions: newRegions});
                      }}
                    />
                    <Label htmlFor={`edit-region-${region.id}`}>{region.name}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>}
          <DialogFooter><DialogClose asChild><Button variant="secondary">إلغاء</Button></DialogClose><Button onClick={handleUpdateFeeder}>حفظ</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Route Edit Dialog */}
      <Dialog open={isRouteEditDialogOpen} onOpenChange={setIsRouteEditDialogOpen}>
         <DialogContent>
          <DialogHeader><DialogTitle>تعديل خط السير</DialogTitle></DialogHeader>
          {editingRoute && <div className="py-4 space-y-4">
            <div><Label>اسم خط السير</Label><Input value={editingRoute.name} onChange={(e) => setEditingRoute({...editingRoute, name: e.target.value})} /></div>
            <div>
              <Label>الفيدرات المرتبطة</Label>
              <div className="p-4 border rounded-lg grid grid-cols-2 gap-2">
                {feeders.map(feeder => (
                  <div key={feeder.id} className="flex items-center space-x-2 space-x-reverse">
                    <Checkbox id={`edit-feeder-${feeder.id}`}
                      checked={editingRoute.feeders.includes(feeder.id)}
                      onCheckedChange={() => {
                        const newFeeders = editingRoute.feeders.includes(feeder.id)
                          ? editingRoute.feeders.filter(id => id !== feeder.id)
                          : [...editingRoute.feeders, feeder.id];
                        setEditingRoute({...editingRoute, feeders: newFeeders});
                      }}
                    />
                    <Label htmlFor={`edit-feeder-${feeder.id}`}>{feeder.name}</Label>
                  </div>
                ))}
              </div>
            </div>
          </div>}
          <DialogFooter><DialogClose asChild><Button variant="secondary">إلغاء</Button></DialogClose><Button onClick={handleUpdateRoute}>حفظ</Button></DialogFooter>
        </DialogContent>
      </Dialog>
      {/* Subscription Type Edit Dialog */}
      <Dialog open={isSubscriptionTypeEditDialogOpen} onOpenChange={setIsSubscriptionTypeEditDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>تعديل نوع الاشتراك</DialogTitle></DialogHeader>
          {editingSubscriptionType && (
            <div className="py-4 space-y-4">
              <div>
                <Label>الاسم</Label>
                <Input value={editingSubscriptionType.name} onChange={(e) => setEditingSubscriptionType({...editingSubscriptionType, name: e.target.value})} />
              </div>
              <div>
                <Label>سعر الاشتراك (ريال)</Label>
                <Input type="number" value={editingSubscriptionType.subscription_price} onChange={(e) => setEditingSubscriptionType({...editingSubscriptionType, subscription_price: e.target.value})} />
              </div>
              <div>
                <Label>سعر الوحدة (ريال)</Label>
                <Input type="number" value={editingSubscriptionType.unit_price} onChange={(e) => setEditingSubscriptionType({...editingSubscriptionType, unit_price: e.target.value})} />
              </div>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild><Button variant="secondary">إلغاء</Button></DialogClose>
            <Button onClick={handleUpdateSubscriptionType}>حفظ</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Collector Edit Dialog */}
      {/* Collector Edit Dialog */}
      <Dialog open={isCollectorEditDialogOpen} onOpenChange={setIsCollectorEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>تعديل بيانات المحصل: {editingCollector?.username}</DialogTitle>
            <DialogDescription>
              يمكنك تعديل البيانات وإعادة إسناد خطوط السير وقاعدة العمولة للمحصل من هنا.
            </DialogDescription>
          </DialogHeader>
          {editingCollector && (
            <div className="py-4 space-y-6">
              {/* --- قسم إسناد خطوط السير --- */}
              <div>
                <Label>إسناد خطوط السير</Label>
                <div className="grid grid-cols-2 gap-4 p-4 border rounded-lg max-h-60 overflow-y-auto">
                  {routes.map(route => (
                    <div key={route.id} className="flex items-center space-x-2 space-x-reverse">
                      <Checkbox 
                        id={`route-${route.id}`} 
                        checked={editingCollector.assigned_routes.includes(route.id)} 
                        onCheckedChange={(checked) => handleAssignedRoutesChange(route.id, checked)} 
                      />
                      <Label htmlFor={`route-${route.id}`} className="font-normal w-full cursor-pointer">
                        {route.name}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
              
              {/* --- إضافة جديدة: قسم قاعدة العمولة --- */}
              <div>
                <Label>قاعدة العمولة المسندة</Label>
                <Select
                  value={editingCollector.commission_rule_id?.toString() || ""}
                  onValueChange={(value) => setEditingCollector({...editingCollector, commission_rule_id: value === "null" ? null : value})}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="اختر قاعدة..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="null">بدون قاعدة</SelectItem>
                    {commissionRules.map(rule => (
                      <SelectItem key={rule.id} value={rule.id.toString()}>{rule.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <DialogClose asChild><Button type="button" variant="secondary">إلغاء</Button></DialogClose>
            <Button type="button" onClick={handleUpdateCollector}>حفظ التغييرات</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Settings;







