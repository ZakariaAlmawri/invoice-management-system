import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { UserPlus, Phone, Hash, Key, CheckCircle, ArrowRight, ArrowLeft } from 'lucide-react';
import './../../App.css';

const RegisterPage = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    serialNumber: '',
    phoneNumber: '',
    otpCode: '',
    username: '',
    password: '',
    confirmPassword: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleStep1Submit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    // محاكاة التحقق من البيانات
    setTimeout(() => {
      if (formData.serialNumber && formData.phoneNumber) {
        setMessage('تم إرسال رمز التحقق إلى رقم الجوال المسجل');
        setCurrentStep(2);
      } else {
        setMessage('يرجى التأكد من صحة البيانات المدخلة');
      }
      setIsLoading(false);
    }, 2000);
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    // محاكاة التحقق من رمز OTP
    setTimeout(() => {
      if (formData.otpCode === '1234') { // رمز تجريبي
        setMessage('تم التحقق بنجاح');
        setCurrentStep(3);
      } else {
        setMessage('رمز التحقق غير صحيح');
      }
      setIsLoading(false);
    }, 1500);
  };

  const handleStep3Submit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage('');

    if (formData.password !== formData.confirmPassword) {
      setMessage('كلمة المرور غير متطابقة');
      setIsLoading(false);
      return;
    }

    // محاكاة إنشاء الحساب
    setTimeout(() => {
      setMessage('تم إنشاء الحساب بنجاح! يمكنك الآن تسجيل الدخول');
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
      setIsLoading(false);
    }, 2000);
  };

  const renderStep1 = () => (
    <form onSubmit={handleStep1Submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="serialNumber" className="text-right block">الرقم التسلسلي</Label>
        <div className="relative">
          <Hash className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            id="serialNumber"
            name="serialNumber"
            type="text"
            value={formData.serialNumber}
            onChange={handleInputChange}
            className="pr-10 text-right"
            placeholder="أدخل الرقم التسلسلي"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="phoneNumber" className="text-right block">رقم الجوال المسجل</Label>
        <div className="relative">
          <Phone className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            id="phoneNumber"
            name="phoneNumber"
            type="tel"
            value={formData.phoneNumber}
            onChange={handleInputChange}
            className="pr-10 text-right"
            placeholder="05xxxxxxxx"
            required
          />
        </div>
      </div>

      <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
        {isLoading ? 'جاري التحقق...' : 'التحقق وإرسال رمز التأكيد'}
        <ArrowRight className="w-4 h-4 mr-2" />
      </Button>
    </form>
  );

  const renderStep2 = () => (
    <form onSubmit={handleStep2Submit} className="space-y-4">
      <div className="text-center mb-4">
        <p className="text-sm text-gray-600">
          تم إرسال رمز التحقق إلى رقم الجوال: {formData.phoneNumber}
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="otpCode" className="text-right block">رمز التحقق</Label>
        <div className="relative">
          <Key className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            id="otpCode"
            name="otpCode"
            type="text"
            value={formData.otpCode}
            onChange={handleInputChange}
            className="pr-10 text-center text-2xl tracking-widest"
            placeholder="1234"
            maxLength="4"
            required
          />
        </div>
      </div>

      <div className="flex space-x-2 space-x-reverse">
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => setCurrentStep(1)}
          className="flex-1"
        >
          <ArrowLeft className="w-4 h-4 ml-2" />
          رجوع
        </Button>
        <Button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
          {isLoading ? 'جاري التحقق...' : 'تأكيد الرمز'}
          <ArrowRight className="w-4 h-4 mr-2" />
        </Button>
      </div>
    </form>
  );

  const renderStep3 = () => (
    <form onSubmit={handleStep3Submit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="username" className="text-right block">اسم المستخدم</Label>
        <div className="relative">
          <UserPlus className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
          <Input
            id="username"
            name="username"
            type="text"
            value={formData.username}
            onChange={handleInputChange}
            className="pr-10 text-right"
            placeholder="اختر اسم مستخدم"
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="password" className="text-right block">كلمة المرور</Label>
        <Input
          id="password"
          name="password"
          type="password"
          value={formData.password}
          onChange={handleInputChange}
          className="text-right"
          placeholder="أدخل كلمة مرور قوية"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword" className="text-right block">تأكيد كلمة المرور</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          value={formData.confirmPassword}
          onChange={handleInputChange}
          className="text-right"
          placeholder="أعد إدخال كلمة المرور"
          required
        />
      </div>

      <div className="flex space-x-2 space-x-reverse">
        <Button 
          type="button" 
          variant="outline" 
          onClick={() => setCurrentStep(2)}
          className="flex-1"
        >
          <ArrowLeft className="w-4 h-4 ml-2" />
          رجوع
        </Button>
        <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white" disabled={isLoading}>
          {isLoading ? 'جاري الإنشاء...' : 'إنشاء الحساب'}
          <CheckCircle className="w-4 h-4 mr-2" />
        </Button>
      </div>
    </form>
  );

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'التحقق من البيانات';
      case 2: return 'تأكيد رقم الجوال';
      case 3: return 'إنشاء الحساب';
      default: return 'تسجيل حساب جديد';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto w-16 h-16 bg-green-600 rounded-full flex items-center justify-center mb-4">
            <UserPlus className="w-8 h-8 text-white" />
          </div>
          <CardTitle className="text-2xl font-bold text-gray-800">{getStepTitle()}</CardTitle>
          <div className="flex justify-center space-x-2 space-x-reverse">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`w-3 h-3 rounded-full ${
                  step <= currentStep ? 'bg-blue-600' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </CardHeader>
        
        <CardContent>
          {message && (
            <Alert className={`mb-4 ${message.includes('نجاح') ? 'border-green-500' : 'border-red-500'}`}>
              <AlertDescription className="text-right">{message}</AlertDescription>
            </Alert>
          )}

          {currentStep === 1 && renderStep1()}
          {currentStep === 2 && renderStep2()}
          {currentStep === 3 && renderStep3()}

          <div className="text-center pt-4 border-t mt-6">
            <p className="text-sm text-gray-600 mb-2">لديك حساب بالفعل؟</p>
            <a 
              href="/login" 
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              تسجيل الدخول
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RegisterPage;

