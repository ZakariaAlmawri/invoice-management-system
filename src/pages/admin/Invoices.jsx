import { useEffect, useState, useRef, useCallback } from "react";
import Layout from "../../components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import api from "../../api";
import { toast } from "sonner";
import {
  FileText,
  Plus,
  Zap,
  AlertTriangle,
  Search,
  Loader2,
} from "lucide-react";
import "./../../App.css";

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [isManualInvoiceOpen, setIsManualInvoiceOpen] = useState(false);
  const [isBulkInvoiceOpen, setIsBulkInvoiceOpen] = useState(false);

  const [manualInvoice, setManualInvoice] = useState({
    subscriberId: "",
    issueDate: new Date().toISOString().split("T")[0],
    dueDate: "",
    previousReading: 0,
    currentReading: 0,
    consumption: 0,
    unitPrice: 0,
  });

  // --- ✨ حالات جديدة لإدارة بحث المشتركين ---
  const [subscriberSearchQuery, setSubscriberSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isDropdownVisible, setIsDropdownVisible] = useState(false);
  const searchContainerRef = useRef(null);


  // 🟢 تحميل الفواتير من الخادم
  const fetchInvoices = async () => {
    try {
      setLoading(true);
      const res = await api.get("/billing/invoices/");
      setInvoices(res.data);
    } catch (err) {
      toast.error("فشل تحميل الفواتير من الخادم");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  // --- ✨ دالة البحث عن المشتركين مع Debounce ---
  const searchSubscribers = useCallback(async (query) => {
    if (query.length < 2) {
      setSearchResults([]);
      return;
    }
    setIsSearching(true);
    try {
      // الـ API الخاص بالمشتركين يدعم البحث بالاسم والرقم التسلسلي
      const res = await api.get(`/subscribers/?search=${query}`);
      // نفترض أن API يرجع مصفوفة من النتائج. إذا كانت النتائج داخل مفتاح `results`، استخدم res.data.results
      setSearchResults(res.data.results || res.data);
    } catch (error) {
      toast.error("فشل في البحث عن مشترك");
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      searchSubscribers(subscriberSearchQuery);
    }, 300); // تأخير 300ms قبل إرسال الطلب

    return () => {
      clearTimeout(handler);
    };
  }, [subscriberSearchQuery, searchSubscribers]);

  // --- ✨ لإخفاء القائمة المنسدلة عند الضغط خارجها ---
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setIsDropdownVisible(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // 🟢 إصدار فاتورة يدوية
  const handleManualInvoiceSubmit = async () => {
    if (
      !manualInvoice.subscriberId ||
      !manualInvoice.issueDate ||
      !manualInvoice.dueDate
    ) {
      toast.warning("يرجى إدخال جميع البيانات المطلوبة");
      return;
    }

    try {
      const totalAmount = (manualInvoice.consumption || 0) * (manualInvoice.unitPrice || 0);

      const payload = {
        subscriber: parseInt(manualInvoice.subscriberId),
        issue_date: manualInvoice.issueDate,
        due_date: manualInvoice.dueDate,
        total_amount: totalAmount,
        consumption: manualInvoice.consumption || 0,
      };

      await api.post("/billing/invoices/", payload);
      toast.success("تم إصدار الفاتورة بنجاح");
      setIsManualInvoiceOpen(false);
      setManualInvoice({
        subscriberId: "",
        issueDate: new Date().toISOString().split("T")[0],
        dueDate: "",
        previousReading: 0,
        currentReading: 0,
        consumption: 0,
        unitPrice: 0,
      });
      setSubscriberSearchQuery(""); // تصفير حقل البحث
      fetchInvoices();
    } catch (err) {
      const errorData = err.response?.data;
      const errorMessage = typeof errorData === 'object' ? JSON.stringify(errorData) : "فشل إصدار الفاتورة اليدوية";
      
      toast.error("حدث خطأ", { description: errorMessage });
      console.error(err.response || err);
    }
  };

  // 🟢 إصدار الفواتير الشهرية (تلقائية)
  const handleBulkInvoiceGeneration = async () => {
    try {
      setLoading(true);
      toast("جاري إصدار الفواتير...");
      const res = await api.post("/billing/invoices/generate/");
      toast.success(`تم إصدار ${res.data.created} فاتورة جديدة`);
      setIsBulkInvoiceOpen(false);
      fetchInvoices();
    } catch (err) {
      toast.error("فشل إصدار الفواتير الشهرية");
    } finally {
      setLoading(false);
    }
  };

  // 🟢 عند إدخال رقم المشترك: جلب آخر قراءتين تلقائيًا
  const handleSubscriberChange = async (id) => {
    setManualInvoice(prev => ({
      ...prev,
      subscriberId: id,
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: "",
      previousReading: 0,
      currentReading: 0,
      consumption: 0,
      unitPrice: 0,
    }));

    if (!id) return;

    try {
      toast("جاري جلب بيانات المشترك...");
      const [subscriberResponse, readingsResponse] = await Promise.all([
        api.get(`/subscribers/${id}/`),
        api.get(`/billing/meter-readings/latest/${id}/`)
      ]);

      const unitPrice = subscriberResponse.data?.subscription_type?.unit_price || 0;
      if (unitPrice === 0) {
        toast.warning("لم يتم العثور على سعر وحدة لهذا المشترك.");
      }

      let consumption = 0;
      let previousReading = 0;
      let currentReading = 0;

      if (readingsResponse.data && readingsResponse.data.length >= 2) {
        currentReading = parseFloat(readingsResponse.data[0].reading_value);
        previousReading = parseFloat(readingsResponse.data[1].reading_value);
        consumption = Math.max(0, currentReading - previousReading);
      } else {
        toast.warning("لا توجد قراءتان كافيتان لهذا المشترك.");
      }

      setManualInvoice(prev => ({
        ...prev,
        subscriberId: id,
        unitPrice: unitPrice,
        previousReading: previousReading,
        currentReading: currentReading,
        consumption: consumption,
      }));

      toast.success("تم جلب البيانات بنجاح.");
    } catch (error) {
      toast.error("فشل في جلب بيانات المشترك أو قراءاته.");
      console.error(error);
    }
  };
  
  // --- ✨ دالة جديدة عند اختيار مشترك من القائمة ---
  const handleSubscriberSelect = (subscriber) => {
    setSubscriberSearchQuery(`${subscriber.full_name} (${subscriber.serial_number})`); // تحديث النص في مربع البحث
    setIsDropdownVisible(false); // إخفاء القائمة
    handleSubscriberChange(subscriber.id); // استدعاء الدالة الأصلية لجلب البيانات
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const name = invoice.subscriber_details?.full_name || "";
    const matchesSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.invoice_number.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-800">مدفوعة</Badge>;
      case "unpaid":
        return <Badge className="bg-yellow-100 text-yellow-800">غير مدفوعة</Badge>;
      case "partially_paid":
        return <Badge className="bg-blue-100 text-blue-800">مدفوعة جزئياً</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  return (
    <Layout
      userType="admin"
      currentPage="invoices"
      title="إدارة الفواتير"
      userName="مدير النظام"
    >
      <div className="space-y-6">
        {/* ✅ شريط الأدوات */}
        <div className="flex justify-between items-center">
          <div className="relative w-1/3">
            <Search className="absolute right-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="ابحث برقم الفاتورة أو اسم المشترك..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pr-10 text-right"
            />
          </div>

          <div className="flex space-x-2 space-x-reverse">
            {/* زر إصدار فاتورة فردية */}
            <Dialog open={isManualInvoiceOpen} onOpenChange={setIsManualInvoiceOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Plus className="ml-2 h-4 w-4" /> إصدار فاتورة يدوية
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>فاتورة جديدة</DialogTitle>
                  <DialogDescription>
                    ابحث بالاسم أو الرقم، وسيتم جلب آخر قراءتين تلقائيًا لحساب الاستهلاك.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {/* --- ✨ حقل بحث المشتركين المطور --- */}
                  <div className="relative" ref={searchContainerRef}>
                    <Label>بحث عن مشترك (بالاسم أو الرقم)</Label>
                    <Input
                      placeholder="ابدأ بالكتابة للبحث..."
                      value={subscriberSearchQuery}
                      onChange={(e) => {
                        setSubscriberSearchQuery(e.target.value);
                        setIsDropdownVisible(true);
                      }}
                      onFocus={() => setIsDropdownVisible(true)}
                    />
                    {isDropdownVisible && (
                      <div className="absolute z-10 w-full bg-white border rounded-md mt-1 shadow-lg max-h-60 overflow-y-auto">
                        {isSearching ? (
                          <div className="p-3 text-center text-gray-500">جاري البحث...</div>
                        ) : searchResults.length > 0 ? (
                          searchResults.map((sub) => (
                            <div
                              key={sub.id}
                              className="p-3 hover:bg-gray-100 cursor-pointer text-right"
                              onClick={() => handleSubscriberSelect(sub)}
                            >
                              <p className="font-semibold">{sub.full_name}</p>
                              <p className="text-sm text-gray-500">{sub.serial_number}</p>
                            </div>
                          ))
                        ) : (
                          subscriberSearchQuery.length > 1 && <div className="p-3 text-center text-gray-500">لا توجد نتائج</div>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label>تاريخ الإصدار</Label>
                    <Input
                      type="date"
                      value={manualInvoice.issueDate}
                      onChange={(e) =>
                        setManualInvoice({
                          ...manualInvoice,
                          issueDate: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label>تاريخ الاستحقاق</Label>
                    <Input
                      type="date"
                      value={manualInvoice.dueDate}
                      onChange={(e) =>
                        setManualInvoice({
                          ...manualInvoice,
                          dueDate: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label>القراءة السابقة</Label>
                    <Input
                      type="number"
                      value={manualInvoice.previousReading || ""}
                      readOnly
                    />
                  </div>

                  <div>
                    <Label>القراءة الحالية</Label>
                    <Input
                      type="number"
                      value={manualInvoice.currentReading || ""}
                      readOnly
                    />
                  </div>

                  <div>
                    <Label>الاستهلاك (ك.و)</Label>
                    <Input
                      type="number"
                      value={manualInvoice.consumption}
                      readOnly
                    />
                  </div>

                  <div>
                    <Label>سعر الوحدة (ريال/ك.و)</Label>
                    <Input
                      type="number"
                      placeholder="سعر الكيلو الواحد"
                      value={manualInvoice.unitPrice}
                      onChange={(e) =>
                        setManualInvoice({
                          ...manualInvoice,
                          unitPrice: parseFloat(e.target.value),
                        })
                      }
                    />
                  </div>

                  <div>
                    <Label>المبلغ الإجمالي</Label>
                    <Input
                      type="number"
                      readOnly
                      value={
                        (manualInvoice.consumption || 0) *
                        (manualInvoice.unitPrice || 0)
                      }
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button onClick={handleManualInvoiceSubmit}>حفظ الفاتورة</Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            {/* زر إصدار جماعي */}
            <Button
              onClick={() => setIsBulkInvoiceOpen(true)}
              className="bg-green-600 hover:bg-green-700"
            >
              <Zap className="ml-2 h-4 w-4" /> إصدار الفواتير الشهرية
            </Button>
          </div>
        </div>

        {/* ✅ نافذة تأكيد الإصدار الجماعي */}
        <Dialog open={isBulkInvoiceOpen} onOpenChange={setIsBulkInvoiceOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>تأكيد إصدار الفواتير الشهرية</DialogTitle>
              <DialogDescription>
                سيقوم النظام بإنشاء فواتير لجميع المشتركين الذين لديهم قراءات جديدة.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  تأكد أن جميع القراءات مكتملة قبل تنفيذ هذه العملية.
                </AlertDescription>
              </Alert>
              <div className="flex justify-end space-x-2 space-x-reverse">
                <Button
                  variant="outline"
                  onClick={() => setIsBulkInvoiceOpen(false)}
                >
                  إلغاء
                </Button>
                <Button
                  onClick={handleBulkInvoiceGeneration}
                  className="bg-green-600 hover:bg-green-700"
                >
                  تأكيد
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* ✅ جدول الفواتير */}
        <Card>
          <CardHeader>
            <CardTitle>قائمة الفواتير</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center text-gray-500 py-6">
                <Loader2 className="animate-spin inline-block mr-2" /> جاري التحميل...
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="p-3 text-right">رقم الفاتورة</th>
                      <th className="p-3 text-right">المشترك</th>
                      <th className="p-3 text-right">المبلغ</th>
                      <th className="p-3 text-right">تاريخ الإصدار</th>
                      <th className="p-3 text-right">تاريخ الاستحقاق</th>
                      <th className="p-3 text-right">الحالة</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredInvoices.map((invoice) => (
                      <tr key={invoice.id} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-mono">{invoice.invoice_number}</td>
                        <td className="p-3">
                          {invoice.subscriber_details?.full_name || "-"}
                        </td>
                        <td className="p-3">{invoice.total_amount} ريال</td>
                        <td className="p-3">{invoice.issue_date}</td>
                        <td className="p-3">{invoice.due_date}</td>
                        <td className="p-3">{getStatusBadge(invoice.status)}</td>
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

export default Invoices;