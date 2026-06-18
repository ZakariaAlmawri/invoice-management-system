import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { 
  Receipt, 
  Plus, 
  Search, 
  DollarSign,
  Download,
  Eye,
  User,
  CreditCard,
  Banknote,
  Calendar
} from 'lucide-react';
import './../../App.css';

const CollectorReceipts = () => {
  // بيانات افتراضية للمشتركين في منطقة المحصل
  const mySubscribers = [
    { id: 1, serialNumber: 'SUB001', name: 'أحمد محمد علي', balance: -150.50 },
    { id: 2, serialNumber: 'SUB002', name: 'فاطمة أحمد', balance: 0 },
    { id: 3, serialNumber: 'SUB003', name: 'محمد سالم', balance: -320.75 },
    { id: 4, serialNumber: 'SUB004', name: 'سارة عبدالله', balance: 50.25 },
  ];
  
  const [receipts, setReceipts] = useState([
    {
      id: 1,
      receiptNumber: 'REC-COL1-001',
      subscriberName: 'أحمد محمد علي',
      amount: 150.50,
      paymentMethod: 'نقدي',
      paymentDate: '2025-09-24',
    },
    {
      id: 2,
      receiptNumber: 'REC-COL1-002',
      subscriberName: 'محمد سالم',
      amount: 100.00,
      paymentMethod: 'تحويل بنكي',
      paymentDate: '2025-09-23',
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [isNewReceiptOpen, setIsNewReceiptOpen] = useState(false);

  const [newReceipt, setNewReceipt] = useState({
    subscriberId: '',
    amount: '',
    paymentMethod: '',
    paymentDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  // فلترة السندات
  const filteredReceipts = receipts.filter(receipt =>
    receipt.subscriberName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    receipt.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // إنشاء سند قبض جديد
  const handleCreateReceipt = () => {
    if (newReceipt.subscriberId && newReceipt.amount && newReceipt.paymentMethod) {
      const subscriber = mySubscribers.find(s => s.id === parseInt(newReceipt.subscriberId));
      const receipt = {
        id: receipts.length + 1,
        receiptNumber: `REC-COL1-${String(receipts.length + 1).padStart(3, '0')}`,
        subscriberName: subscriber.name,
        amount: parseFloat(newReceipt.amount),
        paymentMethod: newReceipt.paymentMethod,
        paymentDate: newReceipt.paymentDate,
      };
      
      setReceipts([receipt, ...receipts]);
      setNewReceipt({
        subscriberId: '',
        amount: '',
        paymentMethod: '',
        paymentDate: new Date().toISOString().split('T')[0],
        notes: ''
      });
      setIsNewReceiptOpen(false);
      alert('تم إنشاء سند القبض بنجاح');
    } else {
      alert('الرجاء تعبئة الحقول المطلوبة: المشترك، المبلغ، وطريقة الدفع.');
    }
  };

  const getPaymentMethodIcon = (method) => {
    switch (method) {
      case 'نقدي':
        return <Banknote className="h-4 w-4 text-green-600" />;
      case 'تحويل بنكي':
        return <CreditCard className="h-4 w-4 text-blue-600" />;
      default:
        return <DollarSign className="h-4 w-4 text-gray-600" />;
    }
  };
  
  const today = new Date().toISOString().split('T')[0];
  const stats = {
    receiptsToday: receipts.filter(r => r.paymentDate === today).length,
    amountToday: receipts.filter(r => r.paymentDate === today).reduce((sum, r) => sum + r.amount, 0)
  };

  return (
    <Layout userType="collector" currentPage="receipts" title="إصدار سندات القبض" userName="أحمد المحصل">
      <div className="space-y-6">
        {/* إحصائيات اليوم */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">سندات اليوم</CardTitle>
              <Receipt className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.receiptsToday}</div>
              <p className="text-xs text-gray-500">سند تم إصداره اليوم</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">المبلغ المحصّل اليوم</CardTitle>
              <DollarSign className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.amountToday.toLocaleString()}</div>
              <p className="text-xs text-gray-500">ريال</p>
            </CardContent>
          </Card>
        </div>

        {/* زر إنشاء سند جديد */}
        <div className="flex justify-end">
          <Dialog open={isNewReceiptOpen} onOpenChange={setIsNewReceiptOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 ml-2" />
                إنشاء سند قبض جديد
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center">
                  <Receipt className="h-5 w-5 ml-2" />
                  سند قبض جديد
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label htmlFor="subscriberId">المشترك *</Label>
                  <Select 
                    value={newReceipt.subscriberId} 
                    onValueChange={(value) => setNewReceipt({...newReceipt, subscriberId: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="اختر مشترك..." />
                    </SelectTrigger>
                    <SelectContent>
                      {mySubscribers.map(s => (
                        <SelectItem key={s.id} value={s.id.toString()}>
                          <div className="flex justify-between w-full">
                            <span>{s.name} ({s.serialNumber})</span>
                            <span className={s.balance < 0 ? 'text-red-500' : 'text-green-500'}>
                              {s.balance.toFixed(2)} ريال
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="amount">المبلغ المدفوع *</Label>
                    <div className="relative">
                      <DollarSign className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="amount" type="number" step="0.01"
                        value={newReceipt.amount}
                        onChange={(e) => setNewReceipt({...newReceipt, amount: e.target.value})}
                        className="pr-10 text-right" placeholder="0.00" required
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="paymentMethod">طريقة الدفع *</Label>
                    <Select 
                      value={newReceipt.paymentMethod} 
                      onValueChange={(value) => setNewReceipt({...newReceipt, paymentMethod: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="اختر طريقة الدفع" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="نقدي">نقدي</SelectItem>
                        <SelectItem value="تحويل بنكي">محفظة جيب </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="notes">ملاحظات (اختياري)</Label>
                  <Textarea
                    id="notes"
                    value={newReceipt.notes}
                    onChange={(e) => setNewReceipt({...newReceipt, notes: e.target.value})}
                    className="text-right"
                    placeholder="اكتب ملاحظاتك هنا..."
                  />
                </div>
                
                <div className="flex space-x-2 space-x-reverse pt-4">
                  <Button variant="outline" onClick={() => setIsNewReceiptOpen(false)} className="flex-1">إلغاء</Button>
                  <Button onClick={handleCreateReceipt} className="flex-1 bg-blue-600 hover:bg-blue-700">إنشاء السند</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* قائمة السندات والبحث */}
        <Card>
          <CardHeader>
            <CardTitle>سجل سندات القبض</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative mb-4">
              <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="البحث برقم السند أو اسم المشترك..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 text-right"
              />
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4 font-medium">رقم السند</th>
                    <th className="text-right p-4 font-medium">اسم المشترك</th>
                    <th className="text-right p-4 font-medium">المبلغ</th>
                    <th className="text-right p-4 font-medium">طريقة الدفع</th>
                    <th className="text-right p-4 font-medium">تاريخ الدفع</th>
                    <th className="text-center p-4 font-medium">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReceipts.map((receipt) => (
                    <tr key={receipt.id} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-mono text-sm font-medium">{receipt.receiptNumber}</td>
                      <td className="p-4">{receipt.subscriberName}</td>
                      <td className="p-4 font-medium">
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 text-green-600 ml-1" />
                          {receipt.amount.toFixed(2)} ريال
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center">
                          {getPaymentMethodIcon(receipt.paymentMethod)}
                          <span className="mr-2">{receipt.paymentMethod}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm">{receipt.paymentDate}</td>
                      <td className="p-4">
                        <div className="flex justify-center space-x-1 space-x-reverse">
                          <Button variant="ghost" size="sm" title="عرض"><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="sm" title="طباعة/تحميل"><Download className="h-4 w-4" /></Button>
                        </div>
                      </td>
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

export default CollectorReceipts;