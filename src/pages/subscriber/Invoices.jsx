import { useState } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  FileText, 
  DollarSign,
  Download,
  Eye,
  CheckCircle,
  AlertTriangle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import './../../App.css';

const SubscriberInvoices = () => {
  const [allInvoices, setAllInvoices] = useState([
    { 
      id: 1, invoiceNumber: 'INV-2024-006', issueDate: '2024-06-01', dueDate: '2024-06-15',
      amount: 375.00, status: 'مدفوعة جزئياً', paidAmount: 224.50
    },
    { 
      id: 2, invoiceNumber: 'INV-2024-005', issueDate: '2024-05-01', dueDate: '2024-05-15',
      amount: 350.00, status: 'مدفوعة', paidAmount: 350.00
    },
    { 
      id: 3, invoiceNumber: 'INV-2024-004', issueDate: '2024-04-01', dueDate: '2024-04-15',
      amount: 362.50, status: 'مدفوعة', paidAmount: 362.50
    },
    { 
      id: 4, invoiceNumber: 'INV-2024-003', issueDate: '2024-03-01', dueDate: '2024-03-15',
      amount: 310.00, status: 'مدفوعة', paidAmount: 310.00
    },
    { 
      id: 5, invoiceNumber: 'INV-2024-002', issueDate: '2024-02-01', dueDate: '2024-02-15',
      amount: 337.50, status: 'مدفوعة', paidAmount: 337.50
    },
    { 
      id: 6, invoiceNumber: 'INV-2024-001', issueDate: '2024-01-01', dueDate: '2024-01-15',
      amount: 300.00, status: 'مدفوعة', paidAmount: 300.00
    },
  ]);

  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5); // عرض 5 فواتير في كل صفحة

  // فلترة الفواتير
  const filteredInvoices = allInvoices.filter(invoice => {
    return statusFilter === 'all' || invoice.status === statusFilter;
  });

  // حسابات ترقيم الصفحات
  const totalPages = Math.ceil(filteredInvoices.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentInvoices = filteredInvoices.slice(startIndex, endIndex);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'مدفوعة':
        return <Badge className="bg-green-100 text-green-800">مدفوعة</Badge>;
      case 'مدفوعة جزئياً':
        return <Badge className="bg-yellow-100 text-yellow-800">مدفوعة جزئياً</Badge>;
      case 'غير مدفوعة':
        return <Badge className="bg-red-100 text-red-800">غير مدفوعة</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const stats = {
    totalBilled: allInvoices.reduce((sum, inv) => sum + inv.amount, 0),
    totalPaid: allInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0),
  };
  stats.currentBalance = stats.totalPaid - stats.totalBilled;

  return (
    <Layout userType="subscriber" currentPage="invoices" title="الفواتير وكشف الحساب" userName="أحمد محمد علي">
      <div className="space-y-6">
        {/* الملخص المالي */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي الفواتير</CardTitle>
              <FileText className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{stats.totalBilled.toFixed(2)}</div>
              <p className="text-xs text-gray-500">ريال</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">إجمالي المدفوعات</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.totalPaid.toFixed(2)}</div>
              <p className="text-xs text-gray-500">ريال</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">الرصيد الحالي</CardTitle>
              <AlertTriangle className={`h-4 w-4 ${stats.currentBalance < 0 ? 'text-red-600' : 'text-gray-600'}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stats.currentBalance < 0 ? 'text-red-600' : 'text-gray-600'}`}>
                {stats.currentBalance.toFixed(2)}
              </div>
              <p className="text-xs text-gray-500">ريال</p>
            </CardContent>
          </Card>
        </div>

        {/* جدول الفواتير */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>سجل الفواتير</span>
              <div className="w-48">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="فلترة حسب الحالة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الحالات</SelectItem>
                    <SelectItem value="مدفوعة">مدفوعة</SelectItem>
                    <SelectItem value="مدفوعة جزئياً">مدفوعة جزئياً</SelectItem>
                    <SelectItem value="غير مدفوعة">غير مدفوعة</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-right p-4 font-medium">رقم الفاتورة</th>
                    <th className="text-right p-4 font-medium">تاريخ الإصدار</th>
                    <th className="text-right p-4 font-medium">تاريخ الاستحقاق</th>
                    <th className="text-right p-4 font-medium">المبلغ الإجمالي</th>
                    <th className="text-right p-4 font-medium">المبلغ المدفوع</th>
                    <th className="text-right p-4 font-medium">الحالة</th>
                    <th className="text-center p-4 font-medium">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {currentInvoices.map((invoice) => (
                    <tr key={invoice.id} className="border-b hover:bg-gray-50">
                      <td className="p-4 font-mono text-sm">{invoice.invoiceNumber}</td>
                      <td className="p-4 text-sm">{invoice.issueDate}</td>
                      <td className="p-4 text-sm">{invoice.dueDate}</td>
                      <td className="p-4 font-medium">
                        <div className="flex items-center">
                          <DollarSign className="h-4 w-4 text-gray-600 ml-1" />
                          {invoice.amount.toFixed(2)} ريال
                        </div>
                      </td>
                      <td className="p-4 font-medium text-green-600">
                        {invoice.paidAmount.toFixed(2)} ريال
                      </td>
                      <td className="p-4">{getStatusBadge(invoice.status)}</td>
                      <td className="p-4">
                        <div className="flex justify-center space-x-1 space-x-reverse">
                          <Button variant="ghost" size="sm" title="عرض"><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="sm" title="تحميل"><Download className="h-4 w-4" /></Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <div className="text-sm text-gray-600">
                  عرض {startIndex + 1}-{Math.min(endIndex, filteredInvoices.length)} من {filteredInvoices.length} فاتورة
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Button
                    variant="outline" size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronRight className="h-4 w-4" />
                    السابق
                  </Button>
                  <span className="text-sm font-medium">
                    صفحة {currentPage} من {totalPages}
                  </span>
                  <Button
                    variant="outline" size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    التالي
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default SubscriberInvoices;