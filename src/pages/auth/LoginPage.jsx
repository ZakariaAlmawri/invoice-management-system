import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Lock, LogIn } from 'lucide-react';
import { toast } from "sonner"; // --- تعديل: 1. استيراد دالة toast مباشرة
import './../../App.css';

const LoginPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('http://127.0.0.1:8000/api/token/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);
        localStorage.setItem('user_type', data.user_type);
        localStorage.setItem('username', data.username);

        if (data.user_type === 'admin') {
          window.location.href = '/admin/dashboard';
        } else if (data.user_type === 'collector') {
          window.location.href = '/collector/dashboard';
        } else if (data.user_type === 'subscriber') {
          window.location.href = '/subscriber/dashboard';
        }

      } else {
        // --- تعديل: 2. استخدام دالة toast الجديدة للخطأ
        toast.error("فشل تسجيل الدخول", {
          description: "يرجى التحقق من اسم المستخدم وكلمة المرور.",
        });
      }
    } catch (error) {
      // --- تعديل: 3. استخدام دالة toast الجديدة للخطأ
      toast.error("خطأ في الاتصال", {
        description: "حدث خطأ أثناء محاولة الاتصال بالخادم. تأكد من أن الواجهة الخلفية تعمل.",
      });
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4">
            <LogIn className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-800">تسجيل الدخول</CardTitle>
          <p className="text-gray-600">نظام إدارة الفواتير والتحصيل</p>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ... باقي الواجهة لم تتغير ... */}
            <div className="space-y-2">
              <Label htmlFor="username" className="text-right block">اسم المستخدم</Label>
              <div className="relative">
                <User className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                <Input id="username" name="username" type="text" value={formData.username} onChange={handleInputChange} className="pr-10 text-right" placeholder="أدخل اسم المستخدم" required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-right block">كلمة المرور</Label>
              <div className="relative">
                <Lock className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                <Input id="password" name="password" type="password" value={formData.password} onChange={handleInputChange} className="pr-10 text-right" placeholder="أدخل كلمة المرور" required />
              </div>
            </div>
            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white text-lg py-6">
              <LogIn className="w-5 h-5 ml-2" />
              تسجيل الدخول
            </Button>
            <div className="text-center">
              <a href="/forgot-password" className="text-sm text-gray-600 hover:text-blue-800 underline">نسيت كلمة المرور؟</a>
            </div>
            <div className="text-center pt-4 border-t mt-4">
              <p className="text-sm text-gray-600 mb-2">مشترك جديد؟</p>
              <a href="/register" className="text-blue-600 hover:text-blue-800 font-medium">إنشاء حساب جديد</a>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;