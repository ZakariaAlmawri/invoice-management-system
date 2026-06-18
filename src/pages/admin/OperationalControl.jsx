// src/pages/admin/OperationalControl.jsx
import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import api from "../../api";
import { Zap, GitBranch, Edit, FileText, Download, BarChart2, Layers } from "lucide-react";

import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import * as XLSX from "xlsx";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

// ensure this path points to your Amiri-Regular.ttf inside src/assets/fonts
import amiriURL from "../../assets/fonts/Amiri-Regular.ttf";

const COLORS = ["#2563EB", "#0EA5E9", "#0284C7", "#38BDF8", "#60A5FA"];

const OperationalControl = () => {
  const [feederStatus, setFeederStatus] = useState([]);
  const [generators, setGenerators] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedFeeder, setSelectedFeeder] = useState(null);
  const [selectedGeneratorId, setSelectedGeneratorId] = useState("");
  const [search, setSearch] = useState("");
  const [onlyUnassigned, setOnlyUnassigned] = useState(false);

  // rendering state
  const [pdfRendering, setPdfRendering] = useState(false);

  // Fetch initial data
  const fetchData = async () => {
    try {
      setLoading(true);
      const [statusRes, genRes, reportsRes] = await Promise.all([
        api.get("/operations/feeder-status/"),
        api.get("/operations/generators/"),
        api.get("/operations/operational-reports/"),
      ]);
      setFeederStatus(statusRes.data || []);
      setGenerators(genRes.data || []);
      setReports(reportsRes.data || []);
    } catch (error) {
      console.error(error);
      toast.error("فشل جلب البيانات من الخادم.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const metrics = useMemo(() => {
    const totalFeeders = feederStatus.length;
    const assigned = feederStatus.filter((f) => f.active_power_log).length;
    const unassigned = totalFeeders - assigned;
    const totalGenerators = generators.length;
    return { totalFeeders, assigned, unassigned, totalGenerators };
  }, [feederStatus, generators]);

  const distributionData = useMemo(() => {
    const map = {};
    feederStatus.forEach((f) => {
      const name = f.active_power_log?.generator_name || "غير مرتبط";
      map[name] = (map[name] || 0) + 1;
    });
    return Object.keys(map).map((k) => ({ name: k, value: map[k] }));
  }, [feederStatus]);

  // Open assign dialog
  const handleOpenDialog = (feeder) => {
    setSelectedFeeder(feeder);
    setSelectedGeneratorId(feeder.active_power_log?.generator?.toString() || "");
    setIsDialogOpen(true);
  };

  const handleAssignGenerator = async () => {
    if (!selectedFeeder || !selectedGeneratorId) {
      toast.warning("الرجاء اختيار مولد.");
      return;
    }
    try {
      await api.post(`/operations/feeders/${selectedFeeder.id}/assign-generator/`, { generator_id: selectedGeneratorId });
      toast.success("تم إسناد المولد بنجاح.");
      setIsDialogOpen(false);
      fetchData();
    } catch (error) {
      console.error(error);
      toast.error("فشلت عملية الإسناد.");
    }
  };

  // Build HTML string for report (self-contained, uses hex colors only)
  const buildReportHTML = (report, feeders) => {
    // sanitize simple values
    const escapeHtml = (s) => {
      if (s === null || s === undefined) return "";
      return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    };

    const today = escapeHtml(report.date);
    const createdAt = escapeHtml(new Date(report.created_at).toLocaleString("ar-EG"));

    // create rows for feeders
    const feedersRows = (feeders || []).map(f => {
      const name = escapeHtml(f.name || "");
      const gen = escapeHtml(f.active_power_log?.generator_name || "غير مرتبط");
      const t = f.active_power_log?.start_time ? escapeHtml(new Date(f.active_power_log.start_time).toLocaleString("ar-EG")) : "-";
      return `<tr>
        <td style="padding:6px;border:1px solid #444;">${name}</td>
        <td style="padding:6px;border:1px solid #444;">${gen}</td>
        <td style="padding:6px;border:1px solid #444;">${t}</td>
      </tr>`;
    }).join("");

    // Use hex colors and avoid any CSS variables/oklch
    const html = `
      <!doctype html>
      <html lang="ar" dir="rtl">
      <head>
        <meta charset="utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>تقرير تشغيلي</title>
        <style>
          @font-face {
            font-family: 'Amiri';
            src: url('${amiriURL}') format('truetype');
            font-weight: normal;
            font-style: normal;
            font-display: swap;
          }
          html, body {
            margin: 0;
            padding: 0;
            width: 210mm;
            height: 297mm;
            box-sizing: border-box;
            font-family: 'Amiri', serif;
            direction: rtl;
            background: #ffffff;
            color: #000000;
          }
          .page {
            padding: 12mm;
            width: calc(210mm - 24mm);
            height: calc(297mm - 24mm);
            box-sizing: border-box;
          }
          .header { display:flex; justify-content:space-between; align-items:center; margin-bottom:8px; }
          .titleBox { text-align:center; flex:1; }
          .title { font-size:18px; font-weight:700; }
          .subtitle { font-size:14px; margin-top:4px; }
          .meta { text-align:right; width:160px; font-size:12px; }
          table { width:100%; border-collapse: collapse; margin-top:8px; }
          th { background:#e8f0ff; padding:8px; border:1px solid #444; text-align:center; font-weight:600; }
          td { padding:6px; border:1px solid #444; font-size:12px; text-align:center; }
          .small { font-size:11px; color:#444; }
          .notes { margin-top:12px; }
          .signatureRow { display:flex; justify-content:space-between; margin-top:18px; }
          .sigBox { width:180px; border-bottom:1px solid #000; height:28px; }
          .footer { text-align:center; margin-top:16px; font-size:11px; color:#666; }
        </style>
      </head>
      <body>
        <div class="page" id="report-root">
          <div class="header">
            <div style="width:120px;"></div>
            <div class="titleBox">
              <div class="title">محطة الكهرباء المركزية</div>
              <div class="subtitle">التقرير التشغيلي اليومي</div>
            </div>
            <div class="meta">
              <div>التاريخ: ${today}</div>
              <div class="small">تاريخ الإنشاء: ${createdAt}</div>
            </div>
          </div>

          <div>
            <table>
              <thead>
                <tr><th>البند</th><th>القيمة</th></tr>
              </thead>
              <tbody>
                <tr><td>عدد المولدات الإجمالي</td><td>${escapeHtml(report.total_generators ?? "")}</td></tr>
                <tr><td>المولدات العاملة</td><td>${escapeHtml(report.active_generators ?? "")}</td></tr>
                <tr><td>إجمالي الفيدرات</td><td>${escapeHtml(report.total_feeders ?? "")}</td></tr>
                <tr><td>الفيدرات المربوطة</td><td>${escapeHtml(report.assigned_feeders ?? "")}</td></tr>
                <tr><td>إجمالي استهلاك الديزل (لتر)</td><td>${escapeHtml(report.total_diesel_consumed ?? "")}</td></tr>
                <tr><td>إجمالي إنتاج الطاقة (kWh)</td><td>${escapeHtml(report.total_energy_produced ?? "")}</td></tr>
              </tbody>
            </table>
          </div>

          <div style="margin-top:10px;">
            <table>
              <thead>
                <tr><th>اسم الفيدر</th><th>المولد الحالي</th><th>تاريخ الربط</th></tr>
              </thead>
              <tbody>
                ${feedersRows || `<tr><td style="padding:6px;border:1px solid #444;" colspan="3">لا توجد فيدارات.</td></tr>`}
              </tbody>
            </table>
          </div>

          <div class="notes">
            <div style="font-weight:700; margin-bottom:6px;">ملاحظات تشغيلية:</div>
            <div style="border:1px solid #ddd; min-height:40px; padding:6px;"></div>

            <div class="signatureRow">
              <div>
                <div>المشغل / المشرف:</div>
                <div class="sigBox"></div>
              </div>
              <div>
                <div>التوقيع:</div>
                <div class="sigBox"></div>
              </div>
            </div>
          </div>

          <div class="footer">نظام التقارير التشغيلية © محطة الكهرباء</div>
        </div>
      </body>
      </html>
    `;
    return html;
  };

  // Render report into an iframe and capture with html2canvas -> jsPDF
  const renderReportToPdf = async (report, feeders) => {
    setPdfRendering(true);
    let iframe;
    try {
      const html = buildReportHTML(report, feeders);

      // create hidden iframe
      iframe = document.createElement("iframe");
      // offscreen but in DOM so resources load
      iframe.style.position = "fixed";
      iframe.style.right = "-9999px";
      iframe.style.width = "210mm";
      iframe.style.height = "297mm";
      iframe.style.border = "0";
      document.body.appendChild(iframe);

      const idoc = iframe.contentDocument || iframe.contentWindow.document;
      idoc.open();
      idoc.write(html);
      idoc.close();

      // wait until the root appears and fonts ready
      await new Promise((resolve, reject) => {
        const maxWait = 5000; // ms
        const interval = 50;
        let waited = 0;
        const timer = setInterval(() => {
          const root = idoc.getElementById("report-root");
          if (root) {
            // try to wait for fonts
            if (idoc.fonts && idoc.fonts.ready) {
              idoc.fonts.ready.then(() => {
                clearInterval(timer);
                resolve();
              }).catch(() => {
                clearInterval(timer);
                resolve();
              });
            } else {
              clearInterval(timer);
              resolve();
            }
          }
          waited += interval;
          if (waited > maxWait) {
            clearInterval(timer);
            resolve(); // continue anyway
          }
        }, interval);
      });

      const rootEl = idoc.getElementById("report-root");
      if (!rootEl) throw new Error("عنصر التقرير لم يتم إنشاؤه في iframe.");

      // capture with html2canvas
      const canvas = await html2canvas(rootEl, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pageWidth = pdf.internal.pageSize.getWidth();
      const imgProps = pdf.getImageProperties(imgData);
      const imgWidthMM = pageWidth;
      const imgHeightMM = (imgProps.height * imgWidthMM) / imgProps.width;
      // ensure fit one page
      const pageHeight = pdf.internal.pageSize.getHeight();
      const finalHeight = Math.min(imgHeightMM, pageHeight);
      pdf.addImage(imgData, "PNG", 0, 0, imgWidthMM, finalHeight);
      const fileName = `التقرير_التشغيلي_${report.date}.pdf`;
      pdf.save(fileName);
      toast.success("تم تنزيل التقرير (PDF).");
    } catch (error) {
      console.error("renderReportToPdf error:", error);
      toast.error("فشل إنشاء/تنزيل التقرير.");
      throw error;
    } finally {
      setPdfRendering(false);
      if (iframe && iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }
  };

  // Full flow: create report at backend, fetch fresh data, then render PDF
  const generateAndDownloadReport = async () => {
    try {
      if (!window.confirm("هل تريد إنشاء التقرير التشغيلي لليوم الآن؟")) return;
      // 1) create report on backend
      setPdfRendering(true);
      await api.post("/operations/operational-reports/generate/");
      // 2) re-fetch report list and feeder status
      const [reportsRes, feedersRes] = await Promise.all([
        api.get("/operations/operational-reports/"),
        api.get("/operations/feeder-status/"),
      ]);
      setReports(reportsRes.data || []);
      setFeederStatus(feedersRes.data || []);
      // 3) find today's report
      const today = new Date().toISOString().slice(0, 10);
      const todaysReport = (reportsRes.data || []).find(r => r.date === today) || (reportsRes.data || [])[0];
      if (!todaysReport) {
        toast.error("توليد التقرير تم لكن لم يتم إرجاع بيانات التقرير.");
        setPdfRendering(false);
        return;
      }
      // 4) render to pdf using iframe approach
      await renderReportToPdf(todaysReport, feedersRes.data || []);
    } catch (error) {
      console.error("generateAndDownloadReport error:", error);
      toast.error("فشل إنشاء/تنزيل التقرير.");
    } finally {
      setPdfRendering(false);
    }
  };

  // Export specific report row -> render PDF (uses current feeders snapshot)
  const exportReportRowAsPdf = async (r) => {
    try {
      setPdfRendering(true);
      // optionally fetch feeders for that date — using current feeders
      await renderReportToPdf(r, feederStatus);
    } catch (e) {
      console.error(e);
    } finally {
      setPdfRendering(false);
    }
  };

  // Export reports list to Excel
  const exportReportsToExcel = () => {
    const wsData = [
      ["التاريخ", "المولدات الكلية", "المولدات النشطة", "الفيدرات", "الفيدرات المربوطة", "استهلاك الديزل", "انتاج الطاقة", "تاريخ الانشاء"],
      ...reports.map(r => [
        r.date,
        r.total_generators,
        r.active_generators,
        r.total_feeders,
        r.assigned_feeders,
        r.total_diesel_consumed,
        r.total_energy_produced,
        r.created_at
      ])
    ];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Operational Reports");
    XLSX.writeFile(wb, `operational_reports_${new Date().toISOString().slice(0,10)}.xlsx`);
  };

  const filteredFeeders = feederStatus.filter((f) => {
    const matchSearch = f.name?.toLowerCase?.().includes(search.toLowerCase());
    const matchStatus = onlyUnassigned ? !f.active_power_log : true;
    return matchSearch && matchStatus;
  });

  if (loading) return <Layout><p>جاري تحميل البيانات...</p></Layout>;

  return (
    <Layout userType="admin" currentPage="operational-control" title="لوحة التحكم التشغيلي" userName="مدير النظام">
      <div className="space-y-6">
        {/* Top metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card><CardHeader><CardTitle>إجمالي المولدات</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{metrics.totalGenerators}</div></CardContent></Card>
          <Card><CardHeader><CardTitle>إجمالي الفيدرات</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold">{metrics.totalFeeders}</div></CardContent></Card>
          <Card><CardHeader><CardTitle>فيدرات مرتبطة</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-green-600">{metrics.assigned}</div></CardContent></Card>
          <Card><CardHeader><CardTitle>فيدرات غير مرتبطة</CardTitle></CardHeader><CardContent><div className="text-2xl font-bold text-red-500">{metrics.unassigned}</div></CardContent></Card>
        </div>

        {/* Controls */}
        <Card>
          <CardHeader><CardTitle>أدوات التقرير والتحكم</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-center gap-3">
              <Input placeholder="بحث باسم الفيدر..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-64" />
              <div className="flex items-center gap-2">
                <input id="onlyUnassigned" type="checkbox" checked={onlyUnassigned} onChange={(e) => setOnlyUnassigned(e.target.checked)} />
                <Label htmlFor="onlyUnassigned">فقط غير المرتبطة</Label>
              </div>

              <Button onClick={generateAndDownloadReport} disabled={pdfRendering}><BarChart2 className="h-4 w-4 ml-2" />توليد التقرير التشغيلي</Button>
              <Button onClick={() => fetchData()}><Layers className="h-4 w-4 ml-2" />تحديث</Button>
              <Button onClick={exportReportsToExcel}><Download className="h-4 w-4 ml-2" />تصدير Excel</Button>
            </div>
          </CardContent>
        </Card>

        {/* Feeders table */}
        <Card>
          <CardHeader><CardTitle>حالة الفيدرات</CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-right border">
                <thead className="bg-gray-50">
                  <tr className="border-b">
                    <th className="p-3">اسم الفيدر</th>
                    <th className="p-3">المولد الحالي</th>
                    <th className="p-3">تاريخ الربط</th>
                    <th className="p-3 text-center">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFeeders.map(f => (
                    <tr key={f.id} className="border-b hover:bg-gray-50">
                      <td className="p-3 flex items-center">{f.name}</td>
                      <td className="p-3">{f.active_power_log ? <span className="text-green-600">{f.active_power_log.generator_name}</span> : <span className="text-red-500">غير مرتبط</span>}</td>
                      <td className="p-3">{f.active_power_log?.start_time ? new Date(f.active_power_log.start_time).toLocaleString('ar-EG') : "-"}</td>
                      <td className="p-3 text-center">
                        <div className="flex gap-2 justify-center">
                          <Button variant="outline" size="sm" onClick={() => handleOpenDialog(f)}><Edit className="h-4 w-4 ml-2" />تغيير</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filteredFeeders.length === 0 && <div className="p-4 text-center text-gray-500">لا توجد نتائج.</div>}
            </div>
          </CardContent>
        </Card>

        {/* Reports list */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader><CardTitle>التقارير التشغيلية السابقة</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-right border">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="p-3">التاريخ</th>
                        <th className="p-3">مولدات</th>
                        <th className="p-3">مولدات نشطة</th>
                        <th className="p-3">ديزل (لتر)</th>
                        <th className="p-3">طاقة (kWh)</th>
                        <th className="p-3">إجراءات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reports.map(r => (
                        <tr key={r.id} className="border-b hover:bg-gray-50">
                          <td className="p-3">{r.date}</td>
                          <td className="p-3">{r.total_generators}</td>
                          <td className="p-3">{r.active_generators}</td>
                          <td className="p-3">{r.total_diesel_consumed}</td>
                          <td className="p-3">{r.total_energy_produced}</td>
                          <td className="p-3">
                            <div className="flex gap-2">
                              <Button size="sm" onClick={() => exportReportRowAsPdf(r)}><FileText className="h-4 w-4 ml-2" />PDF</Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {reports.length === 0 && <div className="p-4 text-center text-gray-500">لا توجد تقارير بعد.</div>}
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader><CardTitle>توزيع الفيدرات</CardTitle></CardHeader>
              <CardContent style={{height: 300}}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie dataKey="value" data={distributionData} outerRadius={80} label>
                      {distributionData.map((entry, idx) => <Cell key={idx} fill={COLORS[idx % COLORS.length]} />)}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Assign dialog */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader><DialogTitle>إسناد مولد للفيدر: {selectedFeeder?.name}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <Label>اختر المولد</Label>
              <Select value={selectedGeneratorId} onValueChange={setSelectedGeneratorId}>
                <SelectTrigger><SelectValue placeholder="اختر مولد..." /></SelectTrigger>
                <SelectContent>
                  {generators.map(g => <SelectItem key={g.id} value={g.id.toString()}>{g.name} — {g.capacity} kWh</SelectItem>)}
                </SelectContent>
              </Select>

              <div className="flex justify-between mt-4">
                <Button variant="outline" onClick={() => {
                  const s = generators[0];
                  if (s) setSelectedGeneratorId(s.id.toString());
                  else toast.error("لا يوجد مولد للاقتراح.");
                }}>اقتراح ذكي</Button>
                <Button onClick={handleAssignGenerator}>حفظ</Button>
              </div>
            </div>
            <DialogFooter />
          </DialogContent>
        </Dialog>

      </div>
    </Layout>
  );
};

export default OperationalControl;
