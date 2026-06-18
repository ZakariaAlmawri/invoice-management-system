import { useState, useEffect, useMemo } from 'react';
import Layout from '../../components/layout/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import api from '../../api';
import { CreditCard, CheckCircle, Clock, Check, User, Download, Eye, Calculator, Search, AlertTriangle } from 'lucide-react';
import './../../App.css';

const Commissions = () => {
  const [commissions, setCommissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCalculating, setIsCalculating] = useState(false);
  
  const [calculationMonth, setCalculationMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

  const [selectedCommissions, setSelectedCommissions] = useState([]);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  
  // States for filtering
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchCommissions = async () => {
    try {
      setLoading(true);
      const res = await api.get('/billing/commissions/');
      setCommissions(res.data);
    } catch (error) {
      toast.error("فشل جلب بيانات العمولات.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCommissions();
  }, []);

  const handleCalculateCommissions = async () => {
    setIsCalculating(true);
    try {
      const response = await api.post('/billing/commissions/calculate/', { month: calculationMonth });
      toast.success(response.data.message);
      fetchCommissions(); // Refresh data after calculation
    } catch (error) {
      toast.error("فشلت عملية الحساب", { description: error.response?.data?.error });
    } finally {
      setIsCalculating(false);
    }
  };

  const confirmPayment = async () => {
    try {
      const response = await api.post('/billing/commissions/mark-as-paid/', {
        commission_ids: selectedCommissions
      });
      toast.success(response.data.message);
      setSelectedCommissions([]);
      setIsPaymentDialogOpen(false);
      fetchCommissions(); // Refresh data after payment
    } catch (error) {
      toast.error("فشلت عملية الدفع.");
    }
  };

  const getStatusBadge = (status) => {
    if (status === 'paid') return <Badge className="bg-green-100 text-green-800">مدفوعة</Badge>;
    if (status === 'due') return <Badge className="bg-yellow-100 text-yellow-800">مستحقة</Badge>;
    return <Badge>{status}</Badge>;
  };

  const handleCommissionSelection = (commissionId, isSelected) => {
    if (isSelected) {
      setSelectedCommissions([...selectedCommissions, commissionId]);
    } else {
      setSelectedCommissions(selectedCommissions.filter(id => id !== commissionId));
    }
  };

  const handleSelectAll = (isSelected) => {
    if (isSelected) {
      const dueCommissions = filteredCommissions.filter(c => c.status === 'due').map(c => c.id);
      setSelectedCommissions(dueCommissions);
    } else {
      setSelectedCommissions([]);
    }
  };

  const filteredCommissions = useMemo(() => {
    return commissions.filter(commission => {
      const matchesSearch = commission.collector_name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'all' || commission.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [commissions, searchTerm, statusFilter]);

  const stats = useMemo(() => {
    const paid = commissions.filter(c => c.status === 'paid');
    const due = commissions.filter(c => c.status === 'due');
    return {
      total: commissions.length,
      paidCount: paid.length,
      dueCount: due.length,
      totalDue: due.reduce((sum, c) => sum + parseFloat(c.commission_amount), 0),
      totalPaid: paid.reduce((sum, c) => sum + parseFloat(c.commission_amount), 0),
    };
  }, [commissions]);

  const dueCommissionsInFilter = filteredCommissions.filter(c => c.status === 'due');
  const isAllSelected = dueCommissionsInFilter.length > 0 && dueCommissionsInFilter.every(c => selectedCommissions.includes(c.id));

  return (
    <Layout userType="admin" currentPage="commissions" title="عمولات المحصلين" userName="مدير النظام">
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center"><Calculator className="h-5 w-5 ml-2" />حساب العمولات الشهرية</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div><Label htmlFor="month-select">اختر الشهر للحساب</Label><Input id="month-select" type="month" value={calculationMonth} onChange={(e) => setCalculationMonth(e.target.value)} /></div>
              <Button onClick={handleCalculateCommissions} disabled={isCalculating} className="md:col-span-2">{isCalculating ? "جاري الحساب..." : "ابدأ حساب العمولات للشهر المحدد"}</Button>
            </div>
          </CardContent>
        </Card>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card><CardHeader><CardTitle>إجمالي العمولات</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{stats.total}</div></CardContent></Card>
            <Card><CardHeader><CardTitle>عمولات مدفوعة</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-green-600">{stats.paidCount}</div><p className="text-xs text-muted-foreground">{stats.totalPaid.toLocaleString()} ريال</p></CardContent></Card>
            <Card><CardHeader><CardTitle>عمولات مستحقة</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-yellow-600">{stats.dueCount}</div><p className="text-xs text-muted-foreground">{stats.totalDue.toLocaleString()} ريال</p></CardContent></Card>
        </div>

        {selectedCommissions.length > 0 && (
          <Alert>
            <AlertDescription className="flex items-center justify-between">
              <span>تم تحديد {selectedCommissions.length} عمولة</span>
              <Button onClick={() => setIsPaymentDialogOpen(true)} size="sm"><Check className="h-4 w-4 ml-2" />دفع المحدد</Button>
            </AlertDescription>
          </Alert>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>قائمة عمولات المحصلين</span>
              {dueCommissionsInFilter.length > 0 && (
                <div className="flex items-center space-x-2 space-x-reverse">
                  <Checkbox id="selectAll" checked={isAllSelected} onCheckedChange={handleSelectAll} />
                  <Label htmlFor="selectAll" className="text-sm">تحديد الكل (المستحقة)</Label>
                </div>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <Input placeholder="البحث باسم المحصل..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger><SelectValue placeholder="فلترة حسب الحالة" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الحالات</SelectItem>
                  <SelectItem value="due">مستحقة</SelectItem>
                  <SelectItem value="paid">مدفوعة</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="p-4"></th>
                    <th className="text-right p-4 font-medium">اسم المحصل</th>
                    <th className="text-right p-4 font-medium">الشهر</th>
                    <th className="text-right p-4 font-medium">المبلغ المحصل</th>
                    <th className="text-right p-4 font-medium">مبلغ العمولة</th>
                    <th className="text-right p-4 font-medium">الحالة</th>
                    <th className="text-center p-4 font-medium">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCommissions.map((commission) => (
                    <tr key={commission.id} className="border-b">
                      <td className="p-4 text-center">
                        {commission.status === 'due' && (
                          <Checkbox
                            checked={selectedCommissions.includes(commission.id)}
                            onCheckedChange={(checked) => handleCommissionSelection(commission.id, checked)}
                          />
                        )}
                      </td>
                      <td className="p-4"><div className="flex items-center"><User className="h-4 w-4 ml-2" />{commission.collector_name}</div></td>
                      <td className="p-4 font-mono">{commission.month}</td>
                      <td className="p-4">{parseFloat(commission.total_collected).toLocaleString()} ريال</td>
                      <td className="p-4 font-bold text-blue-600">{parseFloat(commission.commission_amount).toFixed(2)} ريال</td>
                      <td className="p-4">{getStatusBadge(commission.status)}</td>
                      <td className="p-4 text-center">
                        <Button variant="ghost" size="icon"><Eye className="h-4 w-4" /></Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center"><CheckCircle className="h-5 w-5 ml-2 text-green-600" />تأكيد دفع العمولات</DialogTitle>
            </DialogHeader>
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                سيتم تغيير حالة {selectedCommissions.length} عمولة إلى "مدفوعة". هل أنت متأكد؟
              </AlertDescription>
            </Alert>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsPaymentDialogOpen(false)}>إلغاء</Button>
              <Button onClick={confirmPayment} className="bg-green-600 hover:bg-green-700">تأكيد الدفع</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
};

export default Commissions;