import { useState, useEffect, useMemo } from "react";
import Layout from "../../components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import api from "../../api";
import { FileText, Download, Plus, Save } from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

// import same Amiri font used in OperationalControl if available
import amiriURL from "../../assets/fonts/Amiri-Regular.ttf";

/**
 * DailyReports.jsx
 * صفحة إنشاء "التقارير اليومية" بشكل مشابه للتقرير الورقي المرفق.
 * - يجلب أسماء المناطق والمولدات من الـ API
 * - يسمح بملء جداول يدوية أو ملئها اختياريًا من سجلات اليوم
 * - يولد PDF مطابق لتصميم ورقي (RTL، خطوط عربية)
 */

const DailyReports = () => {
  // --- بيانات ثابتة من السيرفر ---
  const [regions, setRegions] = useState([]);
  const [generators, setGenerators] = useState([]);

  // --- جلب الاصول والتحميل ---
  const [loading, setLoading] = useState(true);

  // --- بيانات نموذج التقرير (مجمعة محليًا) ---
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [shift, setShift] = useState("صباحية");
  const [supervisor, setSupervisor] = useState("");
  const [generalNotes, setGeneralNotes] = useState("");

  // ---- المصفوفة الرئيسية: أعمدة = مناطق، صفوف = بنود قابلة للتعديل ----
  // سنعطي صفوف افتراضية مطابقة للصورة: انتاج (kWh)، استهلاك ديزل (لتر)، ساعات التشغيل، كمية الوقود المستلمة، رصيد الوقود
  const rowTemplates = [
    { key: "energy_kwh", label: "الطاقة المنتجة (kWh)" },
    { key: "diesel_l", label: "استهلاك الديزل (لتر)" },
    { key: "run_hours", label: "ساعات التشغيل (ساعة)" },
    { key: "fuel_received", label: "كمية الوقود المستلمة (لتر)" },
    { key: "fuel_balance", label: "رصيد الوقود (لتر)" },
  ];

  // matrix: { regionId: { rowKey: value, ... }, ... }
  const [matrix, setMatrix] = useState({});

  // --- الجداول السفلية: انتاج الكيلووات للمولدات و ساعات التشغيل و استهلاك الديزل ---
  const [prodTable, setProdTable] = useState([]); // [{ generatorId, generatorName, kwh, hours, notes }]
  const [dieselTable, setDieselTable] = useState([]); // [{ generatorId, generatorName, liters, notes }]

  // --- تحميل البيانات من API ---
  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [regionsRes, gensRes] = await Promise.all([
          api.get("/operations/regions/"),
          api.get("/operations/generators/"),
        ]);
        setRegions(regionsRes.data || []);
        setGenerators(gensRes.data || []);

        // init matrix with region ids
        const initialMatrix = {};
        (regionsRes.data || []).forEach((r) => {
          initialMatrix[r.id] = {};
          rowTemplates.forEach((row) => {
            initialMatrix[r.id][row.key] = ""; // empty by default
          });
        });
        setMatrix(initialMatrix);

        // init prod/diesel tables with generators
        const p = (gensRes.data || []).map((g) => ({ generatorId: g.id, generatorName: g.name, kwh: "", hours: "", notes: "" }));
        const d = (gensRes.data || []).map((g) => ({ generatorId: g.id, generatorName: g.name, liters: "", notes: "" }));
        setProdTable(p);
        setDieselTable(d);
      } catch (error) {
        console.error(error);
        toast.error("فشل جلب البيانات الأساسية.");
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // --- إمكانية ملء الجداول تلقائيًا من سجلات اليوم (اختياري) ---
  const autofillFromAPIs = async () => {
    try {
      setLoading(true);
      const dateParam = date;
      const [energyRes, dieselRes] = await Promise.all([
        api.get(`/operations/energy-production/?date=${dateParam}`),
        api.get(`/operations/diesel-consumption/?date=${dateParam}`),
      ]);
      const energy = energyRes.data || [];
      const diesel = dieselRes.data || [];

      // map by generator
      const prodMap = {};
      energy.forEach((e) => { prodMap[e.generator] = prodMap[e.generator] || { kwh: 0 }; prodMap[e.generator].kwh += Number(e.quantity); });
      const dieselMap = {};
      diesel.forEach((d) => { dieselMap[d.generator] = dieselMap[d.generator] || { liters: 0 }; dieselMap[d.generator].liters += Number(d.quantity); });

      // fill prodTable and dieselTable
      setProdTable((prev) => prev.map((row) => ({ ...row, kwh: prodMap[row.generatorId]?.kwh ?? "", hours: row.hours || "", notes: row.notes || "" })));
      setDieselTable((prev) => prev.map((row) => ({ ...row, liters: dieselMap[row.generatorId]?.liters ?? "", notes: row.notes || "" })));

      toast.success("تم ملء الجداول من سجلات اليوم (إن وُجدت). يمكنك تعديل القيم قبل التصدير.");
    } catch (error) {
      console.error(error);
      toast.error("فشل جلب سجلات اليوم.");
    } finally {
      setLoading(false);
    }
  };

  // --- تحديث خلية المصفوفة ---
  const updateMatrixCell = (regionId, rowKey, value) => {
    setMatrix((prev) => ({ ...prev, [regionId]: { ...prev[regionId], [rowKey]: value } }));
  };

  // --- تحديث صفوف الجداول ---
  const updateProdRow = (idx, key, value) => setProdTable((p) => p.map((r, i) => i === idx ? { ...r, [key]: value } : r));
  const updateDieselRow = (idx, key, value) => setDieselTable((p) => p.map((r, i) => i === idx ? { ...r, [key]: value } : r));

  // --- إنشاء HTML للتقرير (مطابق لتخطيط RTL وورقي) ---
  const buildReportHTML = (payload) => {
    // payload: { date, shift, supervisor, matrix, prodTable, dieselTable, generalNotes }
    const escape = (s) => (s === null || s === undefined) ? "" : String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

    // build header table (regions horizontally)
    const regionCols = (regions || []).map(r => `<th style="padding:6px;border:1px solid #444;">${escape(r.name)}</th>`).join("");

    const rowsHtml = rowTemplates.map(rt => {
      const cells = (regions || []).map(r => {
        const val = (payload.matrix?.[r.id]?.[rt.key]) ?? "";
        return `<td style="padding:6px;border:1px solid #444;">${escape(val)}</td>`;
      }).join("");
      return `<tr><td style="padding:6px;border:1px solid #444;font-weight:700;">${escape(rt.label)}</td>${cells}</tr>`;
    }).join("");

    // build prod table rows
    const prodRows = (payload.prodTable || []).map(row => `<tr>
      <td style="padding:6px;border:1px solid #444;">${escape(row.generatorName)}</td>
      <td style="padding:6px;border:1px solid #444;">${escape(row.kwh)}</td>
      <td style="padding:6px;border:1px solid #444;">${escape(row.hours)}</td>
      <td style="padding:6px;border:1px solid #444;">${escape(row.notes)}</td>
    </tr>`).join("");

    // build diesel rows
    const dieselRows = (payload.dieselTable || []).map(row => `<tr>
      <td style="padding:6px;border:1px solid #444;">${escape(row.generatorName)}</td>
      <td style="padding:6px;border:1px solid #444;">${escape(row.liters)}</td>
      <td style="padding:6px;border:1px solid #444;">${escape(row.notes)}</td>
    </tr>`).join("");

    const html = `<!doctype html>
    <html lang="ar" dir="rtl">
    <head>
      <meta charset="utf-8"/>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>التقرير اليومي</title>
      <style>
        @font-face { font-family: 'Amiri'; src: url('${amiriURL}') format('truetype'); font-display:swap; }
        html,body{margin:0;padding:0;width:210mm;height:297mm;direction:rtl;font-family:'Amiri',serif;background:#fff;color:#000}
        .page{padding:12mm;box-sizing:border-box;width:calc(210mm - 24mm);height:calc(297mm - 24mm)}
        .header{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
        .title{font-size:18px;font-weight:700;text-align:center}
        table{width:100%;border-collapse:collapse;margin-top:8px}
        th{background:#e8f0ff;padding:8px;border:1px solid #444;text-align:center}
        td{padding:6px;border:1px solid #444;text-align:center}
        .notes{margin-top:10px}
        .sig{margin-top:16px;display:flex;justify-content:space-between}
        .sigBox{width:150px;border-bottom:1px solid #000;height:28px}
        .small{font-size:11px;color:#444}
      </style>
    </head>
    <body>
      <div class="page" id="report-root">
        <div class="header">
          <div style="width:120px"></div>
          <div style="flex:1;text-align:center">
            <div class="title">محطة الكهرباء - التقرير اليومي</div>
            <div class="small">التشغيل: ${escape(payload.shift)} • المشرف: ${escape(payload.supervisor)}</div>
          </div>
          <div style="text-align:left;width:160px;font-size:12px">
            <div>التاريخ: ${escape(payload.date)}</div>
            <div class="small">تاريخ الإنشاء: ${escape(new Date().toLocaleString('ar-EG'))}</div>
          </div>
        </div>

        <!-- matrix -->
        <div>
          <table>
            <thead>
              <tr><th>البند / المنطقة</th>${regionCols}</tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>

        <!-- production table -->
        <div style="margin-top:10px">
          <div style="font-weight:700;margin-bottom:6px">إنتاج الكيلووات للمولدات خلال اليوم</div>
          <table>
            <thead><tr><th>اسم المولد</th><th>الكمية (kWh)</th><th>ساعات التشغيل</th><th>ملاحظات</th></tr></thead>
            <tbody>
              ${prodRows || '<tr><td style="padding:6px;border:1px solid #444;" colspan="4">لا توجد بيانات</td></tr>'}
            </tbody>
          </table>
        </div>

        <!-- diesel table -->
        <div style="margin-top:10px">
          <div style="font-weight:700;margin-bottom:6px">استهلاك الديزل للمولدات خلال اليوم</div>
          <table>
            <thead><tr><th>اسم المولد</th><th>الكمية (لتر)</th><th>ملاحظات</th></tr></thead>
            <tbody>
              ${dieselRows || '<tr><td style="padding:6px;border:1px solid #444;" colspan="3">لا توجد بيانات</td></tr>'}
            </tbody>
          </table>
        </div>

        <div class="notes">
          <div style="font-weight:700;margin-bottom:6px">ملاحظات تشغيلية عامة:</div>
          <div style="border:1px solid #ddd;min-height:60px;padding:6px">${escape(payload.generalNotes)}</div>

          <div class="sig">
            <div>
              <div>المشغل / المشرف</div>
              <div class="sigBox"></div>
            </div>
            <div>
              <div>التوقيع</div>
              <div class="sigBox"></div>
            </div>
          </div>
        </div>

      </div>
    </body>
    </html>`;

    return html;
  };

  // --- render PDF using iframe + html2canvas (المستخدم في OperationalControl.jsx) ---
  const renderReportToPdf = async (payload) => {
    let iframe;
    try {
      const html = buildReportHTML(payload);
      iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.right = '-9999px';
      iframe.style.width = '210mm';
      iframe.style.height = '297mm';
      iframe.style.border = '0';
      document.body.appendChild(iframe);

      const idoc = iframe.contentDocument || iframe.contentWindow.document;
      idoc.open(); idoc.write(html); idoc.close();

      // wait for report-root and fonts
      await new Promise((resolve) => {
        const maxWait = 5000;
        const interval = 50;
        let waited = 0;
        const timer = setInterval(() => {
          const root = idoc.getElementById('report-root');
          if (root) {
            if (idoc.fonts && idoc.fonts.ready) {
              idoc.fonts.ready.then(() => { clearInterval(timer); resolve(); }).catch(() => { clearInterval(timer); resolve(); });
            } else { clearInterval(timer); resolve(); }
          }
          waited += interval;
          if (waited > maxWait) { clearInterval(timer); resolve(); }
        }, interval);
      });

      const rootEl = idoc.getElementById('report-root');
      if (!rootEl) throw new Error('عنصر التقرير لم يتم إنشاؤه.');

      const canvas = await html2canvas(rootEl, { scale: 2, useCORS: true, backgroundColor: '#ffffff' });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const imgProps = pdf.getImageProperties(imgData);
      const imgWidthMM = pageWidth;
      const imgHeightMM = (imgProps.height * imgWidthMM) / imgProps.width;
      const pageHeight = pdf.internal.pageSize.getHeight();
      const finalHeight = Math.min(imgHeightMM, pageHeight);
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidthMM, finalHeight);
      const fileName = `التقرير_اليومي_${payload.date}.pdf`;
      pdf.save(fileName);
      toast.success('تم تنزيل التقرير (PDF).');
    } catch (error) {
      console.error('renderReportToPdf error:', error);
      toast.error('فشل إنشاء/تنزيل التقرير.');
    } finally {
      if (iframe && iframe.parentNode) iframe.parentNode.removeChild(iframe);
    }
  };

  // --- عند الضغط على زر التصدير ---
  const handleExportPdf = async () => {
    const payload = { date, shift, supervisor, matrix, prodTable, dieselTable, generalNotes };
    await renderReportToPdf(payload);
  };

  // --- حفظ التقرير كسجل تشغيلي (اختياري) ---
  const handleSaveReport = async () => {
    try {
      const totalGenerators = generators.length;
      const activeGenerators = 0; // يمكن احتسابه من سجلات الربط إذا رغبت
      const totalFeeders = regions.length;
      const assignedFeeders = 0;
      const totalDieselConsumed = prodSum(dieselTable);
      const totalEnergyProduced = prodSum(prodTable, 'kwh');

      const payload = { date, total_generators: totalGenerators, active_generators: activeGenerators, total_feeders: totalFeeders, assigned_feeders: assignedFeeders, total_diesel_consumed: totalDieselConsumed, total_energy_produced: totalEnergyProduced };
      await api.post('/operations/operational-reports/', payload);
      toast.success('تم حفظ ملخص التقرير في قاعدة البيانات.');
    } catch (error) {
      console.error(error);
      toast.error('فشل حفظ التقرير.');
    }
  };

  const prodSum = (arr, key = 'liters') => {
    try {
      return arr.reduce((s, r) => s + (Number(r[key]) || 0), 0);
    } catch (e) { return 0; }
  };

  if (loading) return <Layout><div style={{padding:24}}>جاري التحميل...</div></Layout>;

  return (
    <Layout userType="admin" currentPage="daily-reports" title="التقارير اليومية" userName="مدير النظام">
      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle>إنشاء / تعبئة التقرير اليومي</CardTitle></CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div>
                <Label>التاريخ</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
              </div>
              <div>
                <Label>الوردية</Label>
                <Select value={shift} onValueChange={(v) => setShift(v)}>
                  <SelectTrigger><SelectValue/></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="صباحية">صباحية</SelectItem>
                    <SelectItem value="مسائية">مسائية</SelectItem>
                    <SelectItem value="ليلية">ليلية</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>المشرف</Label>
                <Input value={supervisor} onChange={(e) => setSupervisor(e.target.value)} />
              </div>
              <div className="flex gap-2">
                <Button onClick={autofillFromAPIs} className="flex items-center"><FileText className="h-4 w-4 ml-2"/>ملء تلقائي من سجلات اليوم</Button>
                <Button onClick={handleSaveReport} className="flex items-center" variant="outline"><Save className="h-4 w-4 ml-2"/>حفظ ملخص</Button>
                <Button onClick={handleExportPdf} className="flex items-center"><Download className="h-4 w-4 ml-2"/>تصدير PDF</Button>
              </div>
            </div>

            <div className="mt-6">
              <div className="font-bold mb-2">الجدول الرئيسي حسب المناطق</div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse" style={{borderCollapse:'collapse'}}>
                  <thead>
                    <tr>
                      <th style={{padding:8,border:'1px solid #444'}}>البند \ المنطقة</th>
                      {regions.map(r => <th key={r.id} style={{padding:8,border:'1px solid #444'}}>{r.name}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {rowTemplates.map(rt => (
                      <tr key={rt.key}>
                        <td style={{padding:8,border:'1px solid #444',fontWeight:700}}>{rt.label}</td>
                        {regions.map(r => (
                          <td key={r.id} style={{padding:6,border:'1px solid #444'}}>
                            <Input value={(matrix[r.id] && matrix[r.id][rt.key]) || ""} onChange={(e) => updateMatrixCell(r.id, rt.key, e.target.value)} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader><CardTitle>إنتاج الكيلووات للمولدات خلال اليوم</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {prodTable.map((row, idx) => (
                      <div key={row.generatorId} className="grid grid-cols-4 gap-2 items-center">
                        <div className="col-span-1">{row.generatorName}</div>
                        <div><Input value={row.kwh} onChange={(e) => updateProdRow(idx, 'kwh', e.target.value)} placeholder="kWh" /></div>
                        <div><Input value={row.hours} onChange={(e) => updateProdRow(idx, 'hours', e.target.value)} placeholder="ساعات" /></div>
                        <div><Input value={row.notes} onChange={(e) => updateProdRow(idx, 'notes', e.target.value)} placeholder="ملاحظات" /></div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>استهلاك الديزل للمولدات خلال اليوم</CardTitle></CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {dieselTable.map((row, idx) => (
                      <div key={row.generatorId} className="grid grid-cols-3 gap-2 items-center">
                        <div>{row.generatorName}</div>
                        <div><Input value={row.liters} onChange={(e) => updateDieselRow(idx, 'liters', e.target.value)} placeholder="لتر" /></div>
                        <div><Input value={row.notes} onChange={(e) => updateDieselRow(idx, 'notes', e.target.value)} placeholder="ملاحظات" /></div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="mt-6">
              <Label>ملاحظات عامة</Label>
              <Textarea value={generalNotes} onChange={(e) => setGeneralNotes(e.target.value)} />
            </div>

          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default DailyReports;
