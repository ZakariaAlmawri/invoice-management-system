import { useState, useEffect } from "react";
import Layout from "../../components/layout/Layout";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// ✨ الخطوة 1: استيراد DialogDescription
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import api from "../../api";
import {
  Search,
  Plus,
  FileText,
  Loader2,
} from "lucide-react";
import "./../../App.css";

const Receipts = () => {
  const [receipts, setReceipts] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [collectors, setCollectors] = useState([]); // ✨ الخطوة 2: إضافة حالة لتخزين المحصلين
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newReceipt, setNewReceipt] = useState({
    invoice: "",
    collector_profile: "", // سيتم تعبئته من القائمة
    amount: "",
    payment_method: "نقدي",
    payment_date: new Date().toISOString().split("T")[0],
  });
  const [searchTerm, setSearchTerm] = useState("");

  // 🟢 تحميل البيانات (بما في ذلك المحصلين)
  const fetchData = async () => {
    try {
      setLoading(true);
      // ✨ الخطوة 3: جلب المحصلين مع بقية البيانات
      const [receiptsRes, invoicesRes, collectorsRes] = await Promise.all([
        api.get("/billing/receipts/"),
        api.get("/billing/invoices/"),
        api.get("/users/collectors/"), // نفترض أن هذا هو الرابط الصحيح
      ]);
      setReceipts(receiptsRes.data);
      setInvoices(invoicesRes.data.filter(inv => inv.status !== 'paid')); // فلترة الفواتير غير المدفوعة فقط
      setCollectors(collectorsRes.data);
    } catch (err) {
      toast.error("فشل تحميل البيانات من الخادم");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // 🟢 حفظ سند جديد
  const handleSaveReceipt = async () => {
    // ✨ الخطوة 4: التحقق من إدخال المحصل
    if (!newReceipt.invoice || !newReceipt.amount || !newReceipt.collector_profile) {
      toast.warning("يرجى إدخال الفاتورة، المبلغ، والمحصّل");
      return;
    }

    try {
      await api.post("/billing/receipts/", newReceipt);
      toast.success("تم حفظ سند القبض بنجاح");
      setDialogOpen(false);
      // إعادة تعيين الفورم
      setNewReceipt({
        invoice: "",
        collector_profile: "",
        amount: "",
        payment_method: "نقدي",
        payment_date: new Date().toISOString().split("T")[0],
      });
      fetchData(); // تحديث البيانات
    } catch (err) {
      toast.error("فشل في حفظ سند القبض", {
          description: err.response?.data?.detail || "تأكد من صحة البيانات المدخلة."
      });
    }
  };

  // ... (بقية الكود يبقى كما هو)

  const filteredReceipts = receipts.filter((r) => {
    const invoiceNumber = r.invoice_number || "";
    return invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
  });

  return (
    <Layout
      userType="admin"
      currentPage="receipts"
      title="إدارة سندات القبض"
      userName="مدير النظام"
    >
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="relative w-1/3">
            <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="ابحث برقم الفاتورة..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-right"
            />
          </div>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="ml-2 h-4 w-4" /> إضافة سند جديد
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>سند قبض جديد</DialogTitle>
                {/* ✨ الخطوة 5: إضافة وصف للنافذة لحل التحذير */}
                <DialogDescription>
                  املأ البيانات التالية لتوثيق عملية استلام مبلغ مالي.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div>
                  <Label>رقم الفاتورة (الفواتير غير المدفوعة فقط)</Label>
                  <select
                    className="w-full border rounded p-2 text-right"
                    value={newReceipt.invoice}
                    onChange={(e) =>
                      setNewReceipt({ ...newReceipt, invoice: e.target.value })
                    }
                  >
                    <option value="">اختر فاتورة</option>
                    {invoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.invoice_number} — {inv.subscriber_details?.full_name} — {inv.total_amount} ريال
                      </option>
                    ))}
                  </select>
                </div>

                {/* ✨ الخطوة 6: إضافة قائمة منسدلة للمحصلين */}
                <div>
                  <Label>المحصّل</Label>
                  <select
                    className="w-full border rounded p-2 text-right"
                    value={newReceipt.collector_profile}
                    onChange={(e) =>
                      setNewReceipt({ ...newReceipt, collector_profile: e.target.value })
                    }
                  >
                    <option value="">اختر المحصّل</option>
                    {collectors.map((col) => (
                      <option key={col.user_profile_id} value={col.user_profile_id}>
                        {col.username}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <Label>المبلغ المستلم</Label>
                  <Input
                    type="number"
                    placeholder="أدخل المبلغ..."
                    value={newReceipt.amount}
                    onChange={(e) =>
                      setNewReceipt({ ...newReceipt, amount: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label>طريقة الدفع</Label>
                  <select
                    className="w-full border rounded p-2 text-right"
                    value={newReceipt.payment_method}
                    onChange={(e) =>
                      setNewReceipt({
                        ...newReceipt,
                        payment_method: e.target.value,
                      })
                    }
                  >
                    <option value="نقدي">نقدي</option>
                    <option value="تحويل بنكي">تحويل بنكي</option>
                    <option value="شبكة">شبكة</option>
                  </select>
                </div>

                <div>
                  <Label>تاريخ الدفع</Label>
                  <Input
                    type="date"
                    value={newReceipt.payment_date}
                    onChange={(e) =>
                      setNewReceipt({
                        ...newReceipt,
                        payment_date: e.target.value,
                      })
                    }
                  />
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleSaveReceipt}>حفظ السند</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
        
        {/* ... بقية الكود للجدول ... */}
        <Card>
          <CardHeader>
            <CardTitle>قائمة سندات القبض</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center text-gray-500 py-6">
                <Loader2 className="animate-spin inline-block mr-2" /> جاري التحميل...
              </div>
            ) : filteredReceipts.length === 0 ? (
              <div className="text-center text-gray-500 py-6">لا توجد بيانات</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="p-3 text-right">رقم الفاتورة</th>
                      <th className="p-3 text-right">المبلغ</th>
                      <th className="p-3 text-right">طريقة الدفع</th>
                      <th className="p-3 text-right">تاريخ الدفع</th>
                      <th className="p-3 text-right">المحصّل</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReceipts.map((r) => (
                      <tr key={r.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-mono">{r.invoice_number}</td>
                        <td className="p-3 font-medium">{r.amount} ريال</td>
                        <td className="p-3">{r.payment_method}</td>
                        <td className="p-3">{r.payment_date}</td>
                        {/* ملاحظة: تأكد من أن الباك إند يرسل اسم المحصل */}
                        <td className="p-3">{r.collector_name || "غير محدد"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default Receipts;