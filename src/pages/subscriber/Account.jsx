import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  User, 
  Lock,
  Save,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';
import './../../App.css';

const SubscriberAccount = () => {
  const [accountInfo, setAccountInfo] = useState({
    serialNumber: 'SUB001',
    name: 'أحمد محمد علي',
    phone: '0501234567',
    region: 'المنطقة الشمالية',
    subscriptionType: 'منزلي',
    joinDate: '2024-01-15'
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  const [message, setMessage] = useState({ type: '', content: '' });

  const handlePasswordChange = () => {
    setMessage({ type: '', content: '' }); // Reset message
    
    // التحقق من أن الحقول ليست فارغة
    if (!passwordData.currentPassword || !passwordData.newPassword || !passwordData.confirmPassword) {
      setMessage({ type: 'error', content: 'الرجاء تعبئة جميع الحقول.' });
      return;
    }
    
    // التحقق من تطابق كلمة المرور الجديدة
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setMessage({ type: 'error', content: 'كلمة المرور الجديدة وتأكيدها غير متطابقين.' });
      return;
    }
    
    // محاكاة عملية التغيير بنجاح
    console.log('Password change submitted:', passwordData);
    setMessage({ type: 'success', content: 'تم تغيير كلمة المرور بنجاح!' });
    
    // تفريغ الحقول بعد النجاح
    setPasswordData({
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
  };

  return (
    <Layout userType="subscriber" currentPage="account" title="إدارة الحساب" userName={accountInfo.name}>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* بطاقة بيانات الحساب */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <User className="h-5 w-5 ml-2 text-blue-600" />
              بيانات الحساب
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <Label className="text-sm text-gray-500">الرقم التسلسلي</Label>
                <p className="font-mono text-lg">{accountInfo.serialNumber}</p>
              </div>
              <div>
                <Label className="text-sm text-gray-500">اسم المشترك</Label>
                <p className="text-lg font-medium">{accountInfo.name}</p>
              </div>
              <div>
                <Label className="text-sm text-gray-500">رقم الجوال</Label>
                <p className="font-mono text-lg">{accountInfo.phone}</p>
              </div>
              <div>
                <Label className="text-sm text-gray-500">المنطقة</Label>
                <p className="text-lg">{accountInfo.region}</p>
              </div>
              <div>
                <Label className="text-sm text-gray-500">نوع الاشتراك</Label>
                <p className="text-lg">{accountInfo.subscriptionType}</p>
              </div>
              <div>
                <Label className="text-sm text-gray-500">تاريخ الانضمام</Label>
                <p className="text-lg">{accountInfo.joinDate}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* بطاقة تغيير كلمة المرور */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Lock className="h-5 w-5 ml-2 text-orange-600" />
              تغيير كلمة المرور
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {message.content && (
                <Alert className={message.type === 'success' ? 'border-green-500' : 'border-red-500'}>
                  {message.type === 'success' ? 
                    <CheckCircle className="h-4 w-4 text-green-600" /> : 
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                  }
                  <AlertDescription className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
                    {message.content}
                  </AlertDescription>
                </Alert>
              )}
              
              <div>
                <Label htmlFor="currentPassword">كلمة المرور الحالية</Label>
                <Input 
                  id="currentPassword" 
                  type="password"
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                  className="text-right"
                />
              </div>
              <div>
                <Label htmlFor="newPassword">كلمة المرور الجديدة</Label>
                <Input 
                  id="newPassword" 
                  type="password"
                  value={passwordData.newPassword}
                  onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                  className="text-right"
                />
              </div>
              <div>
                <Label htmlFor="confirmPassword">تأكيد كلمة المرور الجديدة</Label>
                <Input 
                  id="confirmPassword" 
                  type="password"
                  value={passwordData.confirmPassword}
                  onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                  className="text-right"
                />
              </div>
              <div className="flex justify-end pt-2">
                <Button 
                  onClick={handlePasswordChange}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  <Save className="h-4 w-4 ml-2" />
                  حفظ التغييرات
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default SubscriberAccount;