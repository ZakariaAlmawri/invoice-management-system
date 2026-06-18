import { useState, useMemo } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  CreditCard,
  DollarSign,
  AlertTriangle,
  Info
} from 'lucide-react';
import './../../App.css';

const SubscriberPayment = () => {
  const [unpaidInvoices, setUnpaidInvoices] = useState([
    { 
      id: 1, invoiceNumber: 'INV-2024-007', dueDate: '2024-07-15',
      amount: 410.00, paidAmount: 0, status: 'غير مدفوعة'
    },
    { 
      id: 2, invoiceNumber: 'INV-2024-006', dueDate: '2024-06-15',
      amount: 375.00, paidAmount: 224.50, status: 'مدفوعة جزئياً'
    },
  ]);

  const [selectedInvoices, setSelectedInvoices] = useState([]);

  // حساب المبالغ المتبقية لكل فاتورة
  const invoicesWithBalance = useMemo(() => 
    unpaidInvoices.map(inv => ({
      ...inv,
      balance: inv.amount - inv.paidAmount
    })), [unpaidInvoices]);

  // حساب إجمالي المبلغ المستحق والمبلغ المحدد
  const totalDue = invoicesWithBalance.reduce((sum, inv) => sum + inv.balance, 0);
  const totalSelected = invoicesWithBalance
    .filter(inv => selectedInvoices.includes(inv.id))
    .reduce((sum, inv) => sum + inv.balance, 0);

  // التعامل مع تحديد الفواتير
  const handleSelectionChange = (invoiceId, isSelected) => {
    if (isSelected) {
      setSelectedInvoices([...selectedInvoices, invoiceId]);
    } else {
      setSelectedInvoices(selectedInvoices.filter(id => id !== invoiceId));
    }
  };

  // محاكاة عملية الدفع
  const handlePayment = () => {
    if (totalSelected > 0) {
      alert(`سيتم توجيهك إلى بوابة الدفع لسداد مبلغ ${totalSelected.toFixed(2)} ريال.`);
      // هنا تضع منطق الربط مع بوابة الدفع الفعلية
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'مدفوعة جزئياً':
        return <Badge className="bg-yellow-100 text-yellow-800">مدفوعة جزئياً</Badge>;
      case 'غير مدفوعة':
        return <Badge className="bg-red-100 text-red-800">غير مدفوعة</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <Layout userType="subscriber" currentPage="payment" title="سداد الفواتير" userName="أحمد محمد علي">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* تنبيه بالمبلغ المستحق */}
        {totalDue > 0 ? (
          <Alert className="border-red-500">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              إجمالي المبلغ المستحق على حسابك هو <span className="font-bold">{totalDue.toFixed(2)} ريال</span>.
            </AlertDescription>
          </Alert>
        ) : (
          <Alert className="border-green-500">
             <Info className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              شكرًا لك، لا توجد لديك أي فواتير مستحقة حاليًا.
            </AlertDescription>
          </Alert>
        )}

        {/* بطاقة عملية الدفع */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CreditCard className="h-5 w-5 ml-2 text-blue-600" />
              اختر الفواتير للسداد
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* قائمة الفواتير */}
              <div className="space-y-3">
                {invoicesWithBalance.map((invoice) => (
                  <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                    <div className="flex items-center space-x-3 space-x-reverse">
                      <Checkbox
                        id={`invoice-${invoice.id}`}
                        onCheckedChange={(checked) => handleSelectionChange(invoice.id, checked)}
                        checked={selectedInvoices.includes(invoice.id)}
                      />
                      <div>
                        <label htmlFor={`invoice-${invoice.id}`} className="font-medium">
                          فاتورة رقم: {invoice.invoiceNumber}
                        </label>
                        <p className="text-sm text-gray-500">
                          تاريخ الاستحقاق: {invoice.dueDate}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-red-600">{invoice.balance.toFixed(2)} ريال</p>
                      {getStatusBadge(invoice.status)}
                    </div>
                  </div>
                ))}
              </div>
              
              {/* ملخص الدفع */}
              {totalSelected > 0 && (
                <div className="pt-4 mt-4 border-t-2 border-dashed">
                  <div className="flex justify-between items-center text-xl font-bold">
                    <span>المبلغ المحدد للدفع:</span>
                    <span className="text-blue-600">{totalSelected.toFixed(2)} ريال</span>
                  </div>
                </div>
              )}
              
              {/* زر الدفع */}
              <div className="pt-4 flex justify-end">
                <Button 
                  onClick={handlePayment}
                  disabled={selectedInvoices.length === 0}
                  className="w-full md:w-auto text-lg px-8 py-6 bg-green-600 hover:bg-green-700"
                >
                  <DollarSign className="h-5 w-5 ml-2" />
                  الدفع الآن
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default SubscriberPayment;