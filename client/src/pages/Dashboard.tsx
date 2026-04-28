/*
 * Design: Quiet Luxury - Dashboard
 * Colors: Teal #397664 primary, Gold #a78a33 secondary
 * Features: Stats cards, 12+ charts, date filtering, PDF print, monthly comparison
 * Print: Optimized for A4 paper
 */
import { useState, useMemo, useRef } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { motion } from 'framer-motion';
import {
  BarChart3, FileText, Settings, ArrowRight, Printer, Calendar,
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, Clock,
  Users, Shield, MapPin, Building2, Tag, Activity,
  PieChart as PieChartIcon, Filter, Download
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ComposedChart
} from 'recharts';
import { useSheetData } from '@/hooks/useSheetData';
import { useAuth } from '@/contexts/AuthContext';

const COLORS = ['#397664', '#a78a33', '#5a9e8f', '#c4a84d', '#2d5e50', '#8b7228', '#7ab8a6', '#d4b85c', '#1f4a3c', '#6e5a1e', '#3d8b77', '#b89c3a'];

function countBy(arr: { [key: string]: string }[], field: string): { name: string; value: number }[] {
  const counts: Record<string, number> = {};
  arr.forEach(item => {
    const val = (item[field] || '').trim();
    if (val) counts[val] = (counts[val] || 0) + 1;
  });
  return Object.entries(counts)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

function parseArabicDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  try {
    // Try parsing various date formats
    const cleaned = dateStr.replace(/[،,]/g, '').trim();
    const parts = cleaned.split(/[\s\/\-]+/);
    if (parts.length >= 3) {
      // Try DD/MM/YYYY or similar
      const nums = parts.filter(p => /^\d+$/.test(p));
      if (nums.length >= 3) {
        const d = parseInt(nums[0]);
        const m = parseInt(nums[1]) - 1;
        const y = parseInt(nums[2]);
        const year = y < 100 ? y + 2000 : y > 1500 ? y : y + 1400; // Handle Hijri approx
        return new Date(year > 2000 ? year : 2024, m, d);
      }
    }
    return new Date(dateStr);
  } catch {
    return null;
  }
}

function getMonthName(monthIndex: number): string {
  const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  return months[monthIndex] || '';
}

export default function Dashboard() {
  const { isAdmin } = useAuth();
  const [, navigate] = useLocation();
  const { reports, loading } = useSheetData();
  const printRef = useRef<HTMLDivElement>(null);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [shiftFilter, setShiftFilter] = useState('all');

  if (!isAdmin) {
    navigate('/admin');
    return null;
  }

  // Filter reports
  const filteredReports = useMemo(() => {
    let filtered = reports;
    if (shiftFilter !== 'all') {
      filtered = filtered.filter(r => r.shift === shiftFilter);
    }
    if (dateFrom) {
      const from = new Date(dateFrom);
      filtered = filtered.filter(r => {
        const d = parseArabicDate(r.timestamp);
        return d ? d >= from : true;
      });
    }
    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59);
      filtered = filtered.filter(r => {
        const d = parseArabicDate(r.timestamp);
        return d ? d <= to : true;
      });
    }
    return filtered;
  }, [reports, dateFrom, dateTo, shiftFilter]);

  // Stats
  const totalReports = filteredReports.length;
  const reportsWithBlag = filteredReports.filter(r => r.hasReport === 'نعم').length;
  const processedReports = filteredReports.filter(r => r.isProcessed === 'نعم').length;
  const pendingReports = filteredReports.filter(r => r.isProcessed === 'قيد المعالجة').length;
  const unprocessedReports = filteredReports.filter(r => r.isProcessed === 'لا').length;
  const processRate = totalReports > 0 ? Math.round((processedReports / Math.max(reportsWithBlag, 1)) * 100) : 0;

  // Chart Data
  const byShift = countBy(filteredReports as any[], 'shift');
  const byType = countBy(filteredReports as any[], 'reportType');
  const byLocation = countBy(filteredReports as any[], 'location').slice(0, 10);
  const bySource = countBy(filteredReports as any[], 'reportSource').slice(0, 10);
  const byEmployee = countBy(filteredReports as any[], 'name').slice(0, 12);
  // Clean processing status - only valid categories
  const validProcessed = ['نعم', 'لا', 'قيد المعالجة'];
  const cleanedProcessedReports = filteredReports.filter(r => r.hasReport === 'نعم').map(r => {
    let status = r.isProcessed?.trim() || '';
    if (status === 'لايوجد' || status === 'لا يوجد') status = 'لا';
    if (!validProcessed.includes(status)) status = 'قيد المعالجة';
    return { ...r, isProcessed: status };
  });
  const byProcessed = countBy(cleanedProcessedReports as any[], 'isProcessed');
  const validTimeValues = ['اقل من ساعة', 'ساعة', 'ساعتين', '3 ساعات', '4 ساعات', 'أكثر من 4 ساعات', 'أكثثر من 7 ساعات'];
  const cleanedTimeReports = filteredReports.map(r => {
    let ts = r.timeSpent?.trim() || '';
    if (ts === 'أكثثر من 7 ساعات') ts = 'أكثر من 4 ساعات';
    if (!validTimeValues.includes(ts) && ts !== '') ts = 'أخرى';
    return { ...r, timeSpent: ts };
  }).filter(r => r.timeSpent && r.timeSpent !== 'أخرى' && r.timeSpent !== '#ERROR!');
  const byTimeSpent = countBy(cleanedTimeReports as any[], 'timeSpent');
  // Clean image status - categorize URLs and text
  const cleanedImageReports = filteredReports.filter(r => r.hasReport === 'نعم').map(r => {
    const img = r.imageUrl?.trim() || '';
    let status = 'لا يوجد صور';
    if (img && (img.includes('drive.google') || img.includes('http') || img.includes('.jpg') || img.includes('.png'))) {
      status = 'تم التصوير والإرسال';
    } else if (img && img.length > 5 && !img.includes('http')) {
      status = 'تم التصوير والإرسال';
    }
    return { ...r, imageUrl: status };
  });
  const byImageStatus = countBy(cleanedImageReports as any[], 'imageUrl');

  // Monthly trend data
  const monthlyData = useMemo(() => {
    const months: Record<string, { total: number; processed: number; pending: number; unprocessed: number }> = {};
    filteredReports.forEach(r => {
      const d = parseArabicDate(r.timestamp);
      if (d && !isNaN(d.getTime())) {
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        if (!months[key]) months[key] = { total: 0, processed: 0, pending: 0, unprocessed: 0 };
        months[key].total++;
        if (r.isProcessed === 'نعم') months[key].processed++;
        else if (r.isProcessed === 'قيد المعالجة') months[key].pending++;
        else months[key].unprocessed++;
      }
    });
    return Object.entries(months)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, val]) => {
        const [y, m] = key.split('-');
        return {
          name: `${getMonthName(parseInt(m) - 1)} ${y}`,
          ...val,
        };
      });
  }, [filteredReports]);

  // Shift comparison data
  const shiftComparison = useMemo(() => {
    const shifts: Record<string, { total: number; processed: number; avgTime: number; count: number }> = {};
    filteredReports.forEach(r => {
      const s = r.shift.trim();
      if (!s) return;
      if (!shifts[s]) shifts[s] = { total: 0, processed: 0, avgTime: 0, count: 0 };
      shifts[s].total++;
      if (r.isProcessed === 'نعم') shifts[s].processed++;
      if (r.timeSpent) shifts[s].count++;
    });
    return Object.entries(shifts).map(([name, val]) => ({
      name,
      'إجمالي البلاغات': val.total,
      'تم المعالجة': val.processed,
      'نسبة المعالجة': val.total > 0 ? Math.round((val.processed / val.total) * 100) : 0,
    }));
  }, [filteredReports]);

  // Top reporters radar
  const topReportersRadar = useMemo(() => {
    const emp = countBy(filteredReports as any[], 'name').slice(0, 6);
    return emp.map(e => ({
      name: e.name.split(' ')[0],
      'عدد البلاغات': e.value,
      fullName: e.name,
    }));
  }, [filteredReports]);

  // Daily distribution (day of week)
  const dailyDistribution = useMemo(() => {
    const days = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
    const counts = new Array(7).fill(0);
    filteredReports.forEach(r => {
      const d = parseArabicDate(r.timestamp);
      if (d && !isNaN(d.getTime())) counts[d.getDay()]++;
    });
    return days.map((name, i) => ({ name, value: counts[i] }));
  }, [filteredReports]);

  // Source vs Type heatmap-like data
  const sourceTypeMatrix = useMemo(() => {
    const topSources = countBy(filteredReports as any[], 'reportSource').slice(0, 5);
    const topTypes = countBy(filteredReports as any[], 'reportType').slice(0, 5);
    return topSources.map(src => {
      const row: any = { name: src.name.length > 20 ? src.name.substring(0, 20) + '...' : src.name };
      topTypes.forEach(type => {
        row[type.name] = filteredReports.filter(r => r.reportSource === src.name && r.reportType === type.name).length;
      });
      return row;
    });
  }, [filteredReports]);

  const sourceTypeKeys = useMemo(() => {
    return countBy(filteredReports as any[], 'reportType').slice(0, 5).map(t => t.name);
  }, [filteredReports]);

  // Get unique shifts for filter
  const uniqueShifts = useMemo(() => {
    const s = new Set(reports.map(r => r.shift.trim()).filter(Boolean));
    return Array.from(s);
  }, [reports]);

  const handlePrint = () => {
    window.print();
  };

  const tooltipStyle = { fontFamily: 'IBM Plex Sans Arabic', borderRadius: 8, fontSize: 12 };

  return (
    <div className="min-h-screen" style={{ background: '#faf8f4' }}>
      {/* Header - no-print */}
      <div className="no-print" style={{ background: 'linear-gradient(135deg, #397664, #2d5e50)' }}>
        <div className="container py-4 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-3">
            <BarChart3 className="w-5 h-5 text-white/70" />
            <div>
              <h1 className="text-xl font-bold text-white" style={{ fontFamily: 'Readex Pro' }}>
                لوحة المعلومات
              </h1>
              <p className="text-xs text-white/60">الإدارة العامة للعمليات بالشؤون الدينية</p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="ghost" onClick={handlePrint} className="text-white/70 hover:text-white gap-2" size="sm">
              <Printer className="w-4 h-4" />
              طباعة التقرير
            </Button>
            <Button variant="ghost" onClick={() => navigate('/admin/settings')} className="text-white/70 hover:text-white gap-2" size="sm">
              <Settings className="w-4 h-4" />
              الإعدادات
            </Button>
            <Button variant="ghost" onClick={() => navigate('/')} className="text-white/70 hover:text-white gap-2" size="sm">
              <ArrowRight className="w-4 h-4" />
              الرئيسية
            </Button>
          </div>
        </div>
      </div>

      <div className="container py-6" ref={printRef}>
        {/* Print Header - only visible in print */}
        <div className="print-header hidden">
          <div style={{ textAlign: 'center', marginBottom: '20px', paddingBottom: '15px', borderBottom: '2px solid #397664' }}>
            <h1 style={{ fontFamily: 'Readex Pro', color: '#397664', fontSize: '22px', marginBottom: '4px' }}>
              تقرير نظام إدارة البلاغات
            </h1>
            <p style={{ color: '#a78a33', fontSize: '13px', marginBottom: '4px' }}>
              الإدارة العامة للعمليات بالشؤون الدينية برئاسة الحرمين
            </p>
            <p style={{ color: '#888', fontSize: '11px' }}>
              تاريخ الطباعة: {new Date().toLocaleDateString('ar-SA')} | 
              {dateFrom || dateTo ? ` الفترة: ${dateFrom || 'البداية'} إلى ${dateTo || 'الآن'}` : ' جميع الفترات'} |
              {shiftFilter !== 'all' ? ` الوردية: ${shiftFilter}` : ' جميع الورديات'}
            </p>
          </div>
        </div>

        {/* Filters - no-print */}
        <Card className="mb-6 border-0 shadow-sm no-print">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Filter className="w-4 h-4" style={{ color: '#397664' }} />
              <span className="text-sm font-semibold" style={{ color: '#397664', fontFamily: 'Readex Pro' }}>تصفية البيانات</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="text-xs" style={{ color: '#888' }}>من تاريخ</label>
                <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="h-9 text-sm" style={{ borderColor: '#e0dcd4' }} />
              </div>
              <div className="space-y-1">
                <label className="text-xs" style={{ color: '#888' }}>إلى تاريخ</label>
                <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="h-9 text-sm" style={{ borderColor: '#e0dcd4' }} />
              </div>
              <div className="space-y-1">
                <label className="text-xs" style={{ color: '#888' }}>الوردية</label>
                <Select value={shiftFilter} onValueChange={setShiftFilter}>
                  <SelectTrigger className="h-9 text-sm" style={{ borderColor: '#e0dcd4' }}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">جميع الورديات</SelectItem>
                    {uniqueShifts.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="w-12 h-12 border-3 border-t-transparent rounded-full animate-spin mx-auto mb-4" style={{ borderColor: '#397664', borderTopColor: 'transparent' }} />
              <p style={{ color: '#888' }}>جاري تحميل البيانات...</p>
            </div>
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-6 print-stats">
              {[
                { label: 'إجمالي التسجيلات', value: totalReports, icon: FileText, color: '#397664', bg: 'rgba(57,118,100,0.08)' },
                { label: 'بلاغات مستلمة', value: reportsWithBlag, icon: AlertTriangle, color: '#a78a33', bg: 'rgba(167,138,51,0.08)' },
                { label: 'تم المعالجة', value: processedReports, icon: CheckCircle2, color: '#22c55e', bg: 'rgba(34,197,94,0.08)' },
                { label: 'قيد المعالجة', value: pendingReports, icon: Clock, color: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
                { label: 'نسبة الإنجاز', value: `${processRate}%`, icon: TrendingUp, color: '#397664', bg: 'rgba(57,118,100,0.08)' },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: i * 0.1 }}
                >
                  <Card className="border-0 shadow-sm overflow-hidden">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: stat.bg }}>
                          <stat.icon className="w-5 h-5" style={{ color: stat.color }} />
                        </div>
                      </div>
                      <p className="text-2xl font-bold" style={{ color: stat.color, fontFamily: 'Readex Pro' }}>
                        {stat.value}
                      </p>
                      <p className="text-xs mt-1" style={{ color: '#888' }}>{stat.label}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Additional KPI Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6 print-stats">
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.08)' }}>
                    <TrendingDown className="w-5 h-5 text-red-500" />
                  </div>
                  <div>
                    <p className="text-xl font-bold text-red-500" style={{ fontFamily: 'Readex Pro' }}>{unprocessedReports}</p>
                    <p className="text-xs" style={{ color: '#888' }}>لم يعالج</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(57,118,100,0.08)' }}>
                    <Users className="w-5 h-5" style={{ color: '#397664' }} />
                  </div>
                  <div>
                    <p className="text-xl font-bold" style={{ color: '#397664', fontFamily: 'Readex Pro' }}>{byEmployee.length}</p>
                    <p className="text-xs" style={{ color: '#888' }}>عدد الموظفين</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(167,138,51,0.08)' }}>
                    <Building2 className="w-5 h-5" style={{ color: '#a78a33' }} />
                  </div>
                  <div>
                    <p className="text-xl font-bold" style={{ color: '#a78a33', fontFamily: 'Readex Pro' }}>{bySource.length}</p>
                    <p className="text-xs" style={{ color: '#888' }}>جهات البلاغ</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm">
                <CardContent className="p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(57,118,100,0.08)' }}>
                    <MapPin className="w-5 h-5" style={{ color: '#397664' }} />
                  </div>
                  <div>
                    <p className="text-xl font-bold" style={{ color: '#397664', fontFamily: 'Readex Pro' }}>{byLocation.length}</p>
                    <p className="text-xs" style={{ color: '#888' }}>مواقع البلاغات</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 1: Monthly Trend + Processing Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <Card className="border-0 shadow-sm lg:col-span-2 print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <Activity className="w-5 h-5" />
                    الاتجاه الشهري للبلاغات
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <ResponsiveContainer width="100%" height={300}>
                    <ComposedChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0dcd4" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#888' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#888' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'IBM Plex Sans Arabic' }} />
                      <Area type="monotone" dataKey="total" name="الإجمالي" fill="rgba(57,118,100,0.1)" stroke="#397664" strokeWidth={2} />
                      <Bar dataKey="processed" name="تم المعالجة" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={16} />
                      <Bar dataKey="pending" name="قيد المعالجة" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={16} />
                      <Bar dataKey="unprocessed" name="لم يعالج" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={16} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <PieChartIcon className="w-5 h-5" />
                    حالة المعالجة
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <div className="flex flex-col items-center">
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie data={byProcessed} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={3} dataKey="value"
                          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {byProcessed.map((entry, i) => (
                            <Cell key={i} fill={entry.name === 'نعم' ? '#22c55e' : entry.name === 'قيد المعالجة' ? '#f59e0b' : '#ef4444'} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-4 mt-2">
                      {byProcessed.map((entry, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.name === 'نعم' ? '#22c55e' : entry.name === 'قيد المعالجة' ? '#f59e0b' : '#ef4444' }} />
                          <span style={{ fontFamily: 'IBM Plex Sans Arabic', color: '#555' }}>{entry.name} ({entry.value})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 2: By Type + By Location */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card className="border-0 shadow-sm print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <Tag className="w-5 h-5" />
                    البلاغات حسب النوع
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={byType} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0dcd4" />
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#888' }} />
                      <YAxis dataKey="name" type="category" width={150} tick={{ fontSize: 10, fill: '#555' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="value" name="عدد البلاغات" radius={[0, 6, 6, 0]} barSize={18}>
                        {byType.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <MapPin className="w-5 h-5" />
                    البلاغات حسب الموقع (أعلى 10)
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={byLocation} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0dcd4" />
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#888' }} />
                      <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 10, fill: '#555' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="value" name="عدد البلاغات" radius={[0, 6, 6, 0]} barSize={18}>
                        {byLocation.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 3: Shift Comparison + Time Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card className="border-0 shadow-sm print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <Shield className="w-5 h-5" />
                    مقارنة الورديات
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={shiftComparison}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0dcd4" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#888' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#888' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: 11, fontFamily: 'IBM Plex Sans Arabic' }} />
                      <Bar dataKey="إجمالي البلاغات" fill="#397664" radius={[4, 4, 0, 0]} barSize={22} />
                      <Bar dataKey="تم المعالجة" fill="#22c55e" radius={[4, 4, 0, 0]} barSize={22} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <Clock className="w-5 h-5" />
                    توزيع الوقت المستغرق
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={byTimeSpent} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0dcd4" />
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#888' }} />
                      <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 10, fill: '#555' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="value" name="عدد البلاغات" radius={[0, 6, 6, 0]} barSize={20}>
                        {byTimeSpent.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 4: By Employee + By Source */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <Card className="border-0 shadow-sm print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <Users className="w-5 h-5" />
                    البلاغات حسب الموظف (أعلى 12)
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <ResponsiveContainer width="100%" height={360}>
                    <BarChart data={byEmployee} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0dcd4" />
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#888' }} />
                      <YAxis dataKey="name" type="category" width={130} tick={{ fontSize: 10, fill: '#555' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="value" name="عدد البلاغات" radius={[0, 6, 6, 0]} barSize={16}>
                        {byEmployee.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <Building2 className="w-5 h-5" />
                    جهات البلاغات (أعلى 10)
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <ResponsiveContainer width="100%" height={360}>
                    <BarChart data={bySource} layout="vertical" margin={{ left: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0dcd4" />
                      <XAxis type="number" tick={{ fontSize: 11, fill: '#888' }} />
                      <YAxis dataKey="name" type="category" width={160} tick={{ fontSize: 9, fill: '#555' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="value" name="عدد البلاغات" radius={[0, 6, 6, 0]} barSize={16} fill="#a78a33" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 5: Daily Distribution + Radar + Image Status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <Card className="border-0 shadow-sm print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <Calendar className="w-5 h-5" />
                    التوزيع الأسبوعي
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={dailyDistribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0dcd4" />
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#888' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#888' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Bar dataKey="value" name="عدد البلاغات" radius={[6, 6, 0, 0]} barSize={28}>
                        {dailyDistribution.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <Users className="w-5 h-5" />
                    أنشط الموظفين
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <ResponsiveContainer width="100%" height={280}>
                    <RadarChart data={topReportersRadar}>
                      <PolarGrid stroke="#e0dcd4" />
                      <PolarAngleAxis dataKey="name" tick={{ fontSize: 10, fill: '#555' }} />
                      <PolarRadiusAxis tick={{ fontSize: 10, fill: '#888' }} />
                      <Radar name="عدد البلاغات" dataKey="عدد البلاغات" stroke="#397664" fill="rgba(57,118,100,0.3)" strokeWidth={2} />
                      <Tooltip contentStyle={tooltipStyle} />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <FileText className="w-5 h-5" />
                    حالة التصوير
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <div className="flex flex-col items-center">
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie data={byImageStatus} cx="50%" cy="50%" innerRadius={40} outerRadius={75} paddingAngle={4} dataKey="value"
                          label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                          labelLine={false}
                        >
                          {byImageStatus.map((_, i) => (
                            <Cell key={i} fill={i === 0 ? '#397664' : '#a78a33'} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={tooltipStyle} />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="flex flex-wrap justify-center gap-4 mt-2">
                      {byImageStatus.map((entry, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: i === 0 ? '#397664' : '#a78a33' }} />
                          <span style={{ fontFamily: 'IBM Plex Sans Arabic', color: '#555' }}>{entry.name} ({entry.value})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts Row 6: Source vs Type Matrix */}
            {sourceTypeMatrix.length > 0 && sourceTypeKeys.length > 0 && (
              <Card className="border-0 shadow-sm mb-6 print-chart">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                    <BarChart3 className="w-5 h-5" />
                    مصفوفة جهات البلاغ مقابل أنواع البلاغات
                  </CardTitle>
                </CardHeader>
                <div className="gold-line mx-6" />
                <CardContent className="pt-4">
                  <ResponsiveContainer width="100%" height={320}>
                    <BarChart data={sourceTypeMatrix}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e0dcd4" />
                      <XAxis dataKey="name" tick={{ fontSize: 9, fill: '#888' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#888' }} />
                      <Tooltip contentStyle={tooltipStyle} />
                      <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'IBM Plex Sans Arabic' }} />
                      {sourceTypeKeys.map((key, i) => (
                        <Bar key={key} dataKey={key} stackId="a" fill={COLORS[i % COLORS.length]} barSize={30} />
                      ))}
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            )}

            {/* Shift Performance Table */}
            <Card className="border-0 shadow-sm mb-6 print-chart">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                  <Shield className="w-5 h-5" />
                  أداء الورديات - تفصيل
                </CardTitle>
              </CardHeader>
              <div className="gold-line mx-6" />
              <CardContent className="pt-4 overflow-x-auto">
                <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f7f5f0' }}>
                      <th className="p-3 text-right font-semibold" style={{ color: '#397664', borderBottom: '2px solid #e0dcd4' }}>الوردية</th>
                      <th className="p-3 text-right font-semibold" style={{ color: '#397664', borderBottom: '2px solid #e0dcd4' }}>الإجمالي</th>
                      <th className="p-3 text-right font-semibold" style={{ color: '#397664', borderBottom: '2px solid #e0dcd4' }}>تم المعالجة</th>
                      <th className="p-3 text-right font-semibold" style={{ color: '#397664', borderBottom: '2px solid #e0dcd4' }}>نسبة الإنجاز</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shiftComparison.map((row, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid #f0ece4' }}>
                        <td className="p-3 font-medium">{row.name}</td>
                        <td className="p-3 font-bold" style={{ color: '#397664' }}>{row['إجمالي البلاغات']}</td>
                        <td className="p-3 font-bold" style={{ color: '#22c55e' }}>{row['تم المعالجة']}</td>
                        <td className="p-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: '#f0ece4', maxWidth: 100 }}>
                              <div className="h-full rounded-full" style={{ width: `${row['نسبة المعالجة']}%`, background: row['نسبة المعالجة'] >= 70 ? '#22c55e' : row['نسبة المعالجة'] >= 40 ? '#f59e0b' : '#ef4444' }} />
                            </div>
                            <span className="text-xs font-bold" style={{ color: row['نسبة المعالجة'] >= 70 ? '#22c55e' : row['نسبة المعالجة'] >= 40 ? '#f59e0b' : '#ef4444' }}>
                              {row['نسبة المعالجة']}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            {/* Summary Table */}
            <Card className="border-0 shadow-sm print-chart">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                  <FileText className="w-5 h-5" />
                  ملخص التقرير
                </CardTitle>
              </CardHeader>
              <div className="gold-line mx-6" />
              <CardContent className="pt-4 overflow-x-auto">
                <table className="w-full text-sm" style={{ borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f7f5f0' }}>
                      <th className="p-3 text-right font-semibold" style={{ color: '#397664', borderBottom: '2px solid #e0dcd4' }}>المؤشر</th>
                      <th className="p-3 text-right font-semibold" style={{ color: '#397664', borderBottom: '2px solid #e0dcd4' }}>القيمة</th>
                      <th className="p-3 text-right font-semibold" style={{ color: '#397664', borderBottom: '2px solid #e0dcd4' }}>النسبة</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid #f0ece4' }}>
                      <td className="p-3">إجمالي التسجيلات</td>
                      <td className="p-3 font-bold" style={{ color: '#397664' }}>{totalReports}</td>
                      <td className="p-3">100%</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #f0ece4' }}>
                      <td className="p-3">بلاغات مستلمة</td>
                      <td className="p-3 font-bold" style={{ color: '#a78a33' }}>{reportsWithBlag}</td>
                      <td className="p-3">{totalReports > 0 ? Math.round((reportsWithBlag / totalReports) * 100) : 0}%</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #f0ece4' }}>
                      <td className="p-3">تم المعالجة</td>
                      <td className="p-3 font-bold" style={{ color: '#22c55e' }}>{processedReports}</td>
                      <td className="p-3">{reportsWithBlag > 0 ? Math.round((processedReports / reportsWithBlag) * 100) : 0}%</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #f0ece4' }}>
                      <td className="p-3">قيد المعالجة</td>
                      <td className="p-3 font-bold" style={{ color: '#f59e0b' }}>{pendingReports}</td>
                      <td className="p-3">{reportsWithBlag > 0 ? Math.round((pendingReports / reportsWithBlag) * 100) : 0}%</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #f0ece4' }}>
                      <td className="p-3">لم يعالج</td>
                      <td className="p-3 font-bold text-red-500">{unprocessedReports}</td>
                      <td className="p-3">{reportsWithBlag > 0 ? Math.round((unprocessedReports / reportsWithBlag) * 100) : 0}%</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #f0ece4' }}>
                      <td className="p-3">عدد الموظفين المسجلين</td>
                      <td className="p-3 font-bold" style={{ color: '#397664' }}>{byEmployee.length}</td>
                      <td className="p-3">-</td>
                    </tr>
                    <tr style={{ borderBottom: '1px solid #f0ece4' }}>
                      <td className="p-3">عدد جهات البلاغ</td>
                      <td className="p-3 font-bold" style={{ color: '#a78a33' }}>{bySource.length}</td>
                      <td className="p-3">-</td>
                    </tr>
                    <tr>
                      <td className="p-3">عدد المواقع</td>
                      <td className="p-3 font-bold" style={{ color: '#397664' }}>{byLocation.length}</td>
                      <td className="p-3">-</td>
                    </tr>
                  </tbody>
                </table>
              </CardContent>
            </Card>

            {/* Print Footer */}
            <div className="print-footer hidden mt-8" style={{ textAlign: 'center', borderTop: '1px solid #e0dcd4', paddingTop: '12px' }}>
              <p style={{ color: '#888', fontSize: '10px' }}>
                نظام إدارة البلاغات - الإدارة العامة للعمليات بالشؤون الدينية برئاسة الحرمين | تم الإنشاء بتاريخ {new Date().toLocaleDateString('ar-SA')}
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
