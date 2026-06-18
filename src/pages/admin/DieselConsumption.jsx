import { useState, useEffect } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from "sonner";
import api from '../../api';
import { 
  Droplet,
  Plus,
  Calendar,
  Zap,
  Trash2,
  Save
} from 'lucide-react';
import './../../App.css';

const DieselConsumption = () => {
  // --- ✨ حالات ديناميكية للبيانات ---
  const [consumptionLogs, setConsumptionLogs] = useState([]);
  const [availableGenerators, setAvailableGenerators] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newLog, setNewLog] = useState({
    generator: '', // سيحتوي على ID المولد
    date: new Date().toISOString().split('T')[0],
    quantity: ''
  });

  // --- ✨ جلب البيانات عند تحميل الصفحة ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [logsRes, generatorsRes] = await Promise.all([
          api.get('/operations/diesel-consumption/'),
          api.get('/operations/generators/')
        ]);
        setConsumptionLogs(logsRes.data);
        setAvailableGenerators(generatorsRes.data);
      } catch (error) {
        toast.error("فشل في جلب البيانات من الخادم.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- ✨ دالة إضافة سجل جديد عبر الـ API ---
  const handleAddLog = async () => {
    if (!newLog.generator || !newLog.date || !newLog.quantity) {
      toast.error("يرجى ملء جميع الحقول.");
      return;
    }
    try {
      const response = await api.post('/operations/diesel-consumption/', newLog);
      setConsumptionLogs([response.data, ...consumptionLogs]); // إضافة السجل الجديد إلى بداية القائمة
      toast.success("تمت إضافة السجل بنجاح!");
      // تفريغ النموذج
      setNewLog({
        generator: '',
        date: new Date().toISOString().split('T')[0],
        quantity: ''
      });
    } catch (error) {
      toast.error("فشلت الإضافة", { description: "حدث خطأ أثناء إرسال البيانات." });
    }
  };
  
  // --- ✨ دالة حذف سجل عبر الـ API ---
  const handleDeleteLog = async (logId) => {
    if (window.confirm("هل أنت متأكد من حذف هذا السجل؟")) {
      try {
        await api.delete(`/operations/diesel-consumption/${logId}/`);
        setConsumptionLogs(consumptionLogs.filter(log => log.id !== logId));
        toast.success("تم حذف السجل بنجاح.");
      } catch (error) {
        toast.error("فشل الحذف", { description: "حدث خطأ أثناء محاولة الحذف." });
      }
    }
  };

  return (
    <Layout userType="admin" currentPage="diesel-consumption" title="إدارة استهلاك الديزل" userName="مدير النظام">
      <div className="space-y-6">
        {/* بطاقة إضافة سجل جديد */}
        <Card>
          <CardHeader><CardTitle className="flex items-center"><Plus className="h-5 w-5 ml-2" />إضافة سجل استهلاك جديد</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div>
                <Label htmlFor="generator">المولد</Label>
                <Select value={newLog.generator} onValueChange={(value) => setNewLog({...newLog, generator: value})}>
                  <SelectTrigger id="generator"><SelectValue placeholder="اختر المولد..." /></SelectTrigger>
                  <SelectContent>
                    {availableGenerators.map(gen => (
                      <SelectItem key={gen.id} value={gen.id.toString()}>{gen.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="date">التاريخ</Label>
                <Input id="date" type="date" value={newLog.date} onChange={(e) => setNewLog({...newLog, date: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="quantity">الكمية (لتر)</Label>
                <Input id="quantity" type="number" placeholder="0.00" value={newLog.quantity} onChange={(e) => setNewLog({...newLog, quantity: e.target.value})} />
              </div>
              <Button onClick={handleAddLog} className="w-full"><Save className="h-4 w-4 ml-2" />حفظ السجل</Button>
            </div>
          </CardContent>
        </Card>
        
        {/* بطاقة سجل الاستهلاك */}
        <Card>
          <CardHeader><CardTitle className="flex items-center"><Droplet className="h-5 w-5 ml-2 text-blue-600" />السجل التاريخي لاستهلاك الديزل</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4 font-medium">اسم المولد</th>
                    <th className="text-right p-4 font-medium">التاريخ</th>
                    <th className="text-right p-4 font-medium">الكمية المستهلكة</th>
                    <th className="text-center p-4 font-medium">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (<tr><td colSpan="4" className="text-center p-8">جاري تحميل السجلات...</td></tr>) :
                  consumptionLogs.map((log) => (
                    <tr key={log.id} className="border-b hover:bg-gray-50">
                      <td className="p-4"><div className="flex items-center font-medium"><Zap className="h-4 w-4 text-gray-400 ml-2" />{log.generator_name}</div></td>
                      <td className="p-4"><div className="flex items-center text-sm"><Calendar className="h-4 w-4 text-gray-400 ml-2" />{log.date}</div></td>
                      <td className="p-4 font-bold text-blue-600">{parseFloat(log.quantity).toLocaleString()} لتر</td>
                      <td className="p-4 text-center"><Button variant="destructive" size="sm" onClick={() => handleDeleteLog(log.id)}><Trash2 className="h-4 w-4" /></Button></td>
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

export default DieselConsumption;