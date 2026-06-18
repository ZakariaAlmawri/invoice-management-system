import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { 
  Save,
  MessageCircle,
  FileText,
  Settings,
  Info,
  Bell
} from 'lucide-react';
import './../../App.css';

const WhatsappSettings = () => {
  const [apiSettings, setApiSettings] = useState({
    apiUrl: 'https://graph.facebook.com/v19.0/',
    phoneNumberId: '',
    accessToken: ''
  });

  const [templates, setTemplates] = useState([
    { id: 1, name: 'new_invoice', approvedId: '123456789', status: 'Approved' },
    { id: 2, name: 'payment_reminder', approvedId: '987654321', status: 'Approved' },
  ]);

  const [automation, setAutomation] = useState({
    newInvoice: true,
    paymentReminder: false,
  });

  const handleSaveAll = () => {
    console.log("Saving WhatsApp Settings:", { apiSettings, templates, automation });
    alert('تم حفظ جميع إعدادات WhatsApp بنجاح!');
  };

  return (
    <Layout userType="admin" currentPage="whatsapp-settings" title="إعدادات رسائل WhatsApp" userName="مدير النظام">
      <div className="space-y-6">
        {/* API Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 ml-2" />
              إعدادات WhatsApp Business API
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <Info className="h-4 w-4" />
              <AlertTitle>ملاحظة هامة</AlertTitle>
              <AlertDescription>
                يجب الحصول على هذه البيانات من حسابك في Meta for Developers.
              </AlertDescription>
            </Alert>
            <div>
              <Label htmlFor="phoneNumberId">Phone Number ID</Label>
              <Input id="phoneNumberId" placeholder="109876543210987" value={apiSettings.phoneNumberId} onChange={(e) => setApiSettings({...apiSettings, phoneNumberId: e.target.value})} />
            </div>
            <div>
              <Label htmlFor="accessToken">Permanent Access Token</Label>
              <Input id="accessToken" type="password" placeholder="••••••••••••••••" value={apiSettings.accessToken} onChange={(e) => setApiSettings({...apiSettings, accessToken: e.target.value})} />
            </div>
            <div className="flex justify-end">
              <Button variant="outline">اختبار الاتصال</Button>
            </div>
          </CardContent>
        </Card>

        {/* Message Templates */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 ml-2" />
              قوالب الرسائل المعتمدة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert variant="destructive">
              <Info className="h-4 w-4" />
              <AlertTitle>قواعد قوالب WhatsApp</AlertTitle>
              <AlertDescription>
                يجب إنشاء جميع القوالب والموافقة عليها أولاً من خلال Meta Business Suite. بعد الموافقة، قم بإضافتها هنا للربط مع النظام.
                <a href="#" className="font-bold text-blue-600 mr-2 hover:underline">اذهب إلى Meta</a>
              </AlertDescription>
            </Alert>
            <div className="space-y-2">
              {templates.map((template) => (
                <div key={template.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h3 className="font-medium">{template.name}</h3>
                    <p className="text-sm text-gray-600">ID: {template.approvedId}</p>
                  </div>
                  <span className="text-sm font-bold text-green-600">{template.status}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        
        {/* Automation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="h-5 w-5 ml-2" />
              الأتمتة والتنبيهات
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label className="text-base">إرسال رسالة عند إصدار فاتورة جديدة</Label>
                <p className="text-sm text-gray-600">يستخدم قالب "new_invoice"</p>
              </div>
              <Switch checked={automation.newInvoice} onCheckedChange={(checked) => setAutomation({...automation, newInvoice: checked})} />
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label className="text-base">إرسال رسالة تذكير للفواتير المستحقة</Label>
                <p className="text-sm text-gray-600">يستخدم قالب "payment_reminder"</p>
              </div>
              <Switch checked={automation.paymentReminder} onCheckedChange={(checked) => setAutomation({...automation, paymentReminder: checked})} />
            </div>
          </CardContent>
        </Card>

        {/* Save All Button */}
        <div className="flex justify-end">
          <Button onClick={handleSaveAll} className="bg-green-600 hover:bg-green-700">
            <Save className="h-4 w-4 ml-2" />
            حفظ جميع الإعدادات
          </Button>
        </div>
      </div>
    </Layout>
  );
};

export default WhatsappSettings;