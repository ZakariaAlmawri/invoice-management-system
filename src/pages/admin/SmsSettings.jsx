import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { 
  Save,
  MessageSquare,
  FileText,
  Settings,
  Trash2,
  Bell
} from 'lucide-react';
import './../../App.css';

const SmsSettings = () => {
  const [apiSettings, setApiSettings] = useState({
    apiUrl: '',
    senderId: '',
    apiKey: ''
  });

  const [templates, setTemplates] = useState([
    { id: 1, name: 'فاتورة جديدة', content: 'عزيزي {subscriber_name}، تم إصدار فاتورتك رقم {invoice_number} بمبلغ {amount} ريال. تاريخ الاستحقاق: {due_date}.' },
    { id: 2, name: 'تذكير بالدفع', content: 'عزيزي {subscriber_name}، نود تذكيرك بأن فاتورتك رقم {invoice_number} مستحقة الدفع. المبلغ: {amount} ريال.' },
    { id: 3, name: 'تأكيد الدفع', content: 'عزيزي {subscriber_name}، تم استلام دفعتك بنجاح. شكراً لك.' }
  ]);

  const [automation, setAutomation] = useState({
    newInvoice: true,
    paymentReminder: true,
    paymentConfirmation: false
  });

  const handleSaveAll = () => {
    console.log("Saving SMS Settings:", { apiSettings, templates, automation });
    alert('تم حفظ جميع إعدادات SMS بنجاح!');
  };

  return (
    <Layout userType="admin" currentPage="sms-settings" title="إعدادات رسائل SMS" userName="مدير النظام">
      <div className="space-y-6">
        {/* API Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Settings className="h-5 w-5 ml-2" />
              إعدادات بوابة الإرسال (API)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="apiUrl">API URL</Label>
              <Input id="apiUrl" placeholder="https://api.smsprovider.com/send" value={apiSettings.apiUrl} onChange={(e) => setApiSettings({...apiSettings, apiUrl: e.target.value})} />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="senderId">Sender ID (اسم المرسل)</Label>
                <Input id="senderId" placeholder="YourBrand" value={apiSettings.senderId} onChange={(e) => setApiSettings({...apiSettings, senderId: e.target.value})} />
              </div>
              <div>
                <Label htmlFor="apiKey">API Key/Token</Label>
                <Input id="apiKey" type="password" placeholder="••••••••••••••••" value={apiSettings.apiKey} onChange={(e) => setApiSettings({...apiSettings, apiKey: e.target.value})} />
              </div>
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
              قوالب الرسائل
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
              <p>استخدم المتغيرات التالية ليتم استبدالها تلقائيًا:</p>
              <div className="flex flex-wrap gap-2 mt-2">
                <code className="text-xs bg-gray-200 p-1 rounded">{'{subscriber_name}'}</code>
                <code className="text-xs bg-gray-200 p-1 rounded">{'{invoice_number}'}</code>
                <code className="text-xs bg-gray-200 p-1 rounded">{'{amount}'}</code>
                <code className="text-xs bg-gray-200 p-1 rounded">{'{due_date}'}</code>
              </div>
            </div>
            {templates.map((template, index) => (
              <div key={template.id} className="space-y-2 border p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <Label htmlFor={`template-${template.id}`} className="font-bold">{template.name}</Label>
                  <Button variant="ghost" size="sm"><Trash2 className="h-4 w-4 text-red-500" /></Button>
                </div>
                <Textarea 
                  id={`template-${template.id}`} 
                  value={template.content}
                  onChange={(e) => {
                    const newTemplates = [...templates];
                    newTemplates[index].content = e.target.value;
                    setTemplates(newTemplates);
                  }}
                  className="h-24"
                />
              </div>
            ))}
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
                <p className="text-sm text-gray-600">يستخدم قالب "فاتورة جديدة"</p>
              </div>
              <Switch checked={automation.newInvoice} onCheckedChange={(checked) => setAutomation({...automation, newInvoice: checked})} />
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label className="text-base">إرسال رسالة تذكير للفواتير المستحقة</Label>
                <p className="text-sm text-gray-600">يستخدم قالب "تذكير بالدفع"</p>
              </div>
              <Switch checked={automation.paymentReminder} onCheckedChange={(checked) => setAutomation({...automation, paymentReminder: checked})} />
            </div>
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div>
                <Label className="text-base">إرسال رسالة شكر عند تأكيد الدفع</Label>
                <p className="text-sm text-gray-600">يستخدم قالب "تأكيد الدفع"</p>
              </div>
              <Switch checked={automation.paymentConfirmation} onCheckedChange={(checked) => setAutomation({...automation, paymentConfirmation: checked})} />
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

export default SmsSettings;