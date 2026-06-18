import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  MessageSquare,
  Send,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import './../../App.css';

const SubscriberSupport = () => {
  const [supportTicket, setSupportTicket] = useState({
    type: '',
    subject: '',
    message: ''
  });
  
  const [status, setStatus] = useState({ type: '', content: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus({ type: '', content: '' });

    if (!supportTicket.type || !supportTicket.subject || !supportTicket.message) {
      setStatus({ type: 'error', content: 'الرجاء تعبئة جميع الحقول قبل الإرسال.' });
      return;
    }

    // محاكاة إرسال البيانات
    console.log('Support Ticket Submitted:', supportTicket);
    setStatus({ type: 'success', content: 'تم استلام رسالتك بنجاح. سنقوم بالرد عليك في أقرب وقت ممكن.' });

    // تفريغ النموذج بعد الإرسال
    setSupportTicket({
      type: '',
      subject: '',
      message: ''
    });
  };

  return (
    <Layout userType="subscriber" currentPage="support" title="الدعم الفني" userName="أحمد محمد علي">
      <div className="max-w-4xl mx-auto space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <MessageSquare className="h-5 w-5 ml-2 text-blue-600" />
              تواصل مع الدعم الفني
            </CardTitle>
            <p className="text-sm text-gray-500 pt-2">
              هل لديك استفسار أو تواجه مشكلة؟ نحن هنا لمساعدتك. يرجى تعبئة النموذج أدناه.
            </p>
          </CardHeader>
          <CardContent>
            {status.content && (
              <Alert className={`mb-4 ${status.type === 'success' ? 'border-green-500' : 'border-red-500'}`}>
                {status.type === 'success' ? 
                  <CheckCircle className="h-4 w-4 text-green-600" /> : 
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                }
                <AlertDescription className={status.type === 'success' ? 'text-green-800' : 'text-red-800'}>
                  {status.content}
                </AlertDescription>
              </Alert>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="type">نوع الطلب *</Label>
                  <Select 
                    value={supportTicket.type} 
                    onValueChange={(value) => setSupportTicket({...supportTicket, type: value})}
                  >
                    <SelectTrigger id="type">
                      <SelectValue placeholder="اختر نوع الطلب..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="inquiry">استفسار عام</SelectItem>
                      <SelectItem value="complaint">شكوى</SelectItem>
                      <SelectItem value="billing_issue">مشكلة في الفواتير</SelectItem>
                      <SelectItem value="technical_issue">بلاغ عن مشكلة فنية</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="subject">الموضوع *</Label>
                  <Input 
                    id="subject"
                    placeholder="اكتب موضوع الرسالة هنا..."
                    value={supportTicket.subject}
                    onChange={(e) => setSupportTicket({...supportTicket, subject: e.target.value})}
                    className="text-right"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="message">نص الرسالة *</Label>
                <Textarea 
                  id="message"
                  placeholder="اشرح طلبك بالتفصيل..."
                  value={supportTicket.message}
                  onChange={(e) => setSupportTicket({...supportTicket, message: e.target.value})}
                  className="min-h-[150px] text-right"
                />
              </div>
              
              <div className="flex justify-end">
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                  <Send className="h-4 w-4 ml-2" />
                  إرسال الرسالة
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default SubscriberSupport;