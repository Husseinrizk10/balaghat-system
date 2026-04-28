/*
 * Design: Quiet Luxury
 * Colors: Teal #397664 primary, Gold #a78a33 secondary, Off-white background
 * Fonts: Readex Pro headings, IBM Plex Sans Arabic body
 * Style: Elegant form with gold dividers, subtle shadows, refined spacing
 */
import { useState, useEffect, useMemo } from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FileText, Send, Shield, MapPin, Clock,
  User, AlertCircle, CheckCircle2, MessageSquare,
  Building2, Tag, Clipboard, Camera, Settings, Award,
  TrendingUp, Star, RefreshCw, Sparkles
} from 'lucide-react';
import { getDropdownOptions, addReport, generateId, getReports } from '@/lib/store';

const FORM_HEADER_IMG = 'https://d2xsxph8kpxj0f.cloudfront.net/93137134/XRmLxXHtH4oWsH2jTfPP8J/form-header-Lu3QUsg7Lxo8YYQospcpkk.webp';

interface FormData {
  name: string;
  shift: string;
  hasReport: string;
  reportSource: string;
  report: string;
  location: string;
  reportType: string;
  actionTaken: string;
  notes: string;
  imageUrl: string;
  isProcessed: string;
  timeSpent: string;
}

const initialFormData: FormData = {
  name: '',
  shift: '',
  hasReport: '',
  reportSource: '',
  report: '',
  location: '',
  reportType: '',
  actionTaken: '',
  notes: '',
  imageUrl: '',
  isProcessed: '',
  timeSpent: '',
};

// Motivational messages
const motivationalMessages = [
  'عملك يصنع الفرق! استمر في التميز',
  'جهودك محل تقدير واهتمام',
  'أنت ركيزة أساسية في نجاح الفريق',
  'تسجيلك الدقيق يساهم في تحسين الخدمات',
  'شكراً لحرصك على الإبلاغ والمتابعة',
  'مساهمتك تعزز بيئة العمل للجميع',
];

export default function Home() {
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [options, setOptions] = useState(getDropdownOptions());
  const [submittedName, setSubmittedName] = useState('');

  useEffect(() => {
    setOptions(getDropdownOptions());
  }, []);

  // Calculate employee stats for the success screen
  const employeeStats = useMemo(() => {
    if (!submittedName) return { totalByEmployee: 0, rank: 0, totalEmployees: 0, shiftReports: 0 };
    const allReports = getReports();
    const byEmployee = allReports.filter(r => r.name.trim() === submittedName.trim());
    
    // Count reports per employee for ranking
    const employeeCounts: Record<string, number> = {};
    allReports.forEach(r => {
      const name = r.name.trim();
      if (name) employeeCounts[name] = (employeeCounts[name] || 0) + 1;
    });
    const sorted = Object.entries(employeeCounts).sort((a, b) => b[1] - a[1]);
    const rank = sorted.findIndex(([name]) => name === submittedName.trim()) + 1;

    // Shift reports today
    const today = new Date().toLocaleDateString('ar-SA');
    const shiftReports = allReports.filter(r => 
      r.shift === formData.shift && r.timestamp.includes(today)
    ).length;

    return {
      totalByEmployee: byEmployee.length + 1, // +1 for the one just submitted
      rank: rank || sorted.length + 1,
      totalEmployees: Object.keys(employeeCounts).length || 1,
      shiftReports: shiftReports + 1,
    };
  }, [submittedName, formData.shift]);

  const randomMessage = useMemo(() => 
    motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)],
    [submitted]
  );

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.shift) {
      toast.error('يرجى تعبئة الحقول المطلوبة (الاسم والوردية)');
      return;
    }

    setSubmitting(true);
    try {
      const report = {
        id: `local-${generateId()}`,
        timestamp: new Date().toLocaleString('ar-SA'),
        ...formData,
      };
      await addReport(report);
      setSubmittedName(formData.name);

      // Try to submit to Google Sheets via Apps Script
      const scriptUrl = localStorage.getItem('balaghat_script_url');
      if (scriptUrl && scriptUrl.startsWith('https://script.google.com')) {
        try {
          await fetch(scriptUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(report),
          });
        } catch {
          // Silent fail - data is saved locally
        }
      }

      setSubmitted(true);
      toast.success('تم إرسال البلاغ بنجاح');
    } catch {
      toast.error('حدث خطأ أثناء الإرسال');
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewReport = () => {
    setFormData(initialFormData);
    setSubmitted(false);
    setSubmittedName('');
  };

  const showReportFields = formData.hasReport === 'نعم';

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4" style={{ background: '#faf8f4' }}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="text-center max-w-lg w-full"
        >
          {/* Success Icon with animation */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-28 h-28 rounded-full mx-auto mb-6 flex items-center justify-center relative"
            style={{ background: 'linear-gradient(135deg, #397664, #2d5e50)' }}
          >
            <CheckCircle2 className="w-14 h-14 text-white" />
            <motion.div
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute inset-0 rounded-full"
              style={{ border: '2px solid rgba(57,118,100,0.3)' }}
            />
          </motion.div>

          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-bold mb-2"
            style={{ fontFamily: 'Readex Pro', color: '#397664' }}
          >
            تم الإرسال بنجاح
          </motion.h2>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-lg mb-2"
            style={{ color: '#555' }}
          >
            شكراً لك يا <span className="font-bold" style={{ color: '#397664' }}>{submittedName}</span>
          </motion.p>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex items-center justify-center gap-2 mb-6"
          >
            <Sparkles className="w-4 h-4" style={{ color: '#a78a33' }} />
            <p className="text-sm" style={{ color: '#a78a33', fontFamily: 'Readex Pro' }}>
              {randomMessage}
            </p>
            <Sparkles className="w-4 h-4" style={{ color: '#a78a33' }} />
          </motion.div>

          {/* Stats Cards */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-3 gap-3 mb-8"
          >
            <div className="rounded-xl p-4" style={{ background: 'white', boxShadow: '0 2px 12px rgba(57,118,100,0.08)' }}>
              <div className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center" style={{ background: 'rgba(57,118,100,0.1)' }}>
                <TrendingUp className="w-5 h-5" style={{ color: '#397664' }} />
              </div>
              <p className="text-2xl font-bold" style={{ color: '#397664', fontFamily: 'Readex Pro' }}>
                {employeeStats.totalByEmployee}
              </p>
              <p className="text-xs mt-1" style={{ color: '#888' }}>تسجيلاتك</p>
            </div>

            <div className="rounded-xl p-4" style={{ background: 'white', boxShadow: '0 2px 12px rgba(167,138,51,0.08)' }}>
              <div className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center" style={{ background: 'rgba(167,138,51,0.1)' }}>
                <Award className="w-5 h-5" style={{ color: '#a78a33' }} />
              </div>
              <p className="text-2xl font-bold" style={{ color: '#a78a33', fontFamily: 'Readex Pro' }}>
                #{employeeStats.rank}
              </p>
              <p className="text-xs mt-1" style={{ color: '#888' }}>ترتيبك</p>
            </div>

            <div className="rounded-xl p-4" style={{ background: 'white', boxShadow: '0 2px 12px rgba(57,118,100,0.08)' }}>
              <div className="w-10 h-10 rounded-full mx-auto mb-2 flex items-center justify-center" style={{ background: 'rgba(57,118,100,0.1)' }}>
                <Star className="w-5 h-5" style={{ color: '#397664' }} />
              </div>
              <p className="text-2xl font-bold" style={{ color: '#397664', fontFamily: 'Readex Pro' }}>
                {employeeStats.shiftReports}
              </p>
              <p className="text-xs mt-1" style={{ color: '#888' }}>بلاغات الوردية</p>
            </div>
          </motion.div>

          <div className="gold-line w-48 mx-auto mb-6" />

          {/* New Report Button */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <Button
              onClick={handleNewReport}
              className="h-12 px-8 text-base font-semibold text-white shadow-lg transition-all duration-300 hover:shadow-xl gap-3"
              style={{
                background: 'linear-gradient(135deg, #397664, #2d5e50)',
                fontFamily: 'Readex Pro',
              }}
            >
              <RefreshCw className="w-5 h-5" />
              تسجيل بلاغ جديد
            </Button>
          </motion.div>

          {/* Footer */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-xs mt-8"
            style={{ color: '#bbb' }}
          >
            نظام إدارة البلاغات &copy; {new Date().getFullYear()}
          </motion.p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen" style={{ background: '#faf8f4' }}>
      {/* Header Banner */}
      <div className="relative h-48 sm:h-56 overflow-hidden">
        <img
          src={FORM_HEADER_IMG}
          alt=""
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, rgba(57,118,100,0.7), rgba(57,118,100,0.9))' }} />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-4">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="flex items-center justify-center gap-3 mb-3">
              <FileText className="w-8 h-8" />
              <h1 className="text-2xl sm:text-3xl font-bold" style={{ fontFamily: 'Readex Pro' }}>
                نظام إدارة البلاغات
              </h1>
            </div>
            <div className="w-32 h-px mx-auto mb-3" style={{ background: 'linear-gradient(to left, transparent, #a78a33, transparent)' }} />
            <p className="text-sm sm:text-base opacity-90 leading-relaxed max-w-xl">
              الإدارة العامة للعمليات بالشؤون الدينية برئاسة الحرمين
            </p>
          </motion.div>
        </div>
      </div>

      {/* Admin Link */}
      <div className="container py-3 flex justify-start">
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="gap-2 text-xs" style={{ color: '#397664' }}>
            <Settings className="w-4 h-4" />
            لوحة التحكم
          </Button>
        </Link>
      </div>

      {/* Form */}
      <div className="container pb-16 max-w-3xl">
        <motion.form
          onSubmit={handleSubmit}
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {/* Section: Personal Info */}
          <Card className="mb-6 overflow-hidden border-0 shadow-sm" style={{ borderTop: '3px solid #397664' }}>
            <div className="px-6 py-4 flex items-center gap-3" style={{ background: 'linear-gradient(to left, #f7f5f0, white)' }}>
              <User className="w-5 h-5" style={{ color: '#397664' }} />
              <h2 className="text-lg font-semibold" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                البيانات الشخصية
              </h2>
            </div>
            <div className="gold-line" />
            <CardContent className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  <User className="w-4 h-4" style={{ color: '#a78a33' }} />
                  الاسم <span className="text-red-500">*</span>
                </Label>
                <Select value={formData.name} onValueChange={v => handleChange('name', v)}>
                  <SelectTrigger className="h-11" style={{ borderColor: '#e0dcd4' }}>
                    <SelectValue placeholder="اختر اسمك" />
                  </SelectTrigger>
                  <SelectContent>
                    {options.employeeNames.map(name => (
                      <SelectItem key={name} value={name}>{name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  <Clock className="w-4 h-4" style={{ color: '#a78a33' }} />
                  الوردية <span className="text-red-500">*</span>
                </Label>
                <Select value={formData.shift} onValueChange={v => handleChange('shift', v)}>
                  <SelectTrigger className="h-11" style={{ borderColor: '#e0dcd4' }}>
                    <SelectValue placeholder="اختر الوردية" />
                  </SelectTrigger>
                  <SelectContent>
                    {options.shifts.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Section: Report Status */}
          <Card className="mb-6 overflow-hidden border-0 shadow-sm" style={{ borderTop: '3px solid #a78a33' }}>
            <div className="px-6 py-4 flex items-center gap-3" style={{ background: 'linear-gradient(to left, #f7f5f0, white)' }}>
              <AlertCircle className="w-5 h-5" style={{ color: '#a78a33' }} />
              <h2 className="text-lg font-semibold" style={{ fontFamily: 'Readex Pro', color: '#a78a33' }}>
                حالة البلاغ
              </h2>
            </div>
            <div className="gold-line" />
            <CardContent className="p-6">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium">
                  <AlertCircle className="w-4 h-4" style={{ color: '#a78a33' }} />
                  هل تلقيت بلاغ؟
                </Label>
                <Select value={formData.hasReport} onValueChange={v => handleChange('hasReport', v)}>
                  <SelectTrigger className="h-11 max-w-xs" style={{ borderColor: '#e0dcd4' }}>
                    <SelectValue placeholder="اختر" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="نعم">نعم</SelectItem>
                    <SelectItem value="لا">لا</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Section: Report Details (conditional) */}
          <AnimatePresence>
            {showReportFields && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <Card className="mb-6 overflow-hidden border-0 shadow-sm" style={{ borderTop: '3px solid #397664' }}>
                  <div className="px-6 py-4 flex items-center gap-3" style={{ background: 'linear-gradient(to left, #f7f5f0, white)' }}>
                    <Clipboard className="w-5 h-5" style={{ color: '#397664' }} />
                    <h2 className="text-lg font-semibold" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
                      تفاصيل البلاغ
                    </h2>
                  </div>
                  <div className="gold-line" />
                  <CardContent className="p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-medium">
                          <Building2 className="w-4 h-4" style={{ color: '#a78a33' }} />
                          جهة البلاغ
                        </Label>
                        <Select value={formData.reportSource} onValueChange={v => handleChange('reportSource', v)}>
                          <SelectTrigger className="h-11" style={{ borderColor: '#e0dcd4' }}>
                            <SelectValue placeholder="اختر جهة البلاغ" />
                          </SelectTrigger>
                          <SelectContent>
                            {options.reportSources.map(s => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-medium">
                          <Tag className="w-4 h-4" style={{ color: '#a78a33' }} />
                          نوع البلاغ
                        </Label>
                        <Select value={formData.reportType} onValueChange={v => handleChange('reportType', v)}>
                          <SelectTrigger className="h-11" style={{ borderColor: '#e0dcd4' }}>
                            <SelectValue placeholder="اختر نوع البلاغ" />
                          </SelectTrigger>
                          <SelectContent>
                            {options.reportTypes.map(s => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-sm font-medium">
                        <MessageSquare className="w-4 h-4" style={{ color: '#a78a33' }} />
                        البلاغ
                      </Label>
                      <Textarea
                        value={formData.report}
                        onChange={e => handleChange('report', e.target.value)}
                        placeholder="اكتب تفاصيل البلاغ..."
                        rows={3}
                        style={{ borderColor: '#e0dcd4' }}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-sm font-medium">
                        <MapPin className="w-4 h-4" style={{ color: '#a78a33' }} />
                        موقع البلاغ
                      </Label>
                      <Select value={formData.location} onValueChange={v => handleChange('location', v)}>
                        <SelectTrigger className="h-11" style={{ borderColor: '#e0dcd4' }}>
                          <SelectValue placeholder="اختر موقع البلاغ" />
                        </SelectTrigger>
                        <SelectContent>
                          {options.locations.map(s => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-sm font-medium">
                        <Shield className="w-4 h-4" style={{ color: '#a78a33' }} />
                        الإجراء المتخذ
                      </Label>
                      <Textarea
                        value={formData.actionTaken}
                        onChange={e => handleChange('actionTaken', e.target.value)}
                        placeholder="اكتب الإجراء المتخذ..."
                        rows={3}
                        style={{ borderColor: '#e0dcd4' }}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-medium">
                          <CheckCircle2 className="w-4 h-4" style={{ color: '#a78a33' }} />
                          هل تم معالجة البلاغ؟
                        </Label>
                        <Select value={formData.isProcessed} onValueChange={v => handleChange('isProcessed', v)}>
                          <SelectTrigger className="h-11" style={{ borderColor: '#e0dcd4' }}>
                            <SelectValue placeholder="اختر" />
                          </SelectTrigger>
                          <SelectContent>
                            {options.processingStatus.map(s => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label className="flex items-center gap-2 text-sm font-medium">
                          <Clock className="w-4 h-4" style={{ color: '#a78a33' }} />
                          الوقت المستغرق
                        </Label>
                        <Select value={formData.timeSpent} onValueChange={v => handleChange('timeSpent', v)}>
                          <SelectTrigger className="h-11" style={{ borderColor: '#e0dcd4' }}>
                            <SelectValue placeholder="اختر" />
                          </SelectTrigger>
                          <SelectContent>
                            {options.timeSpent.map(s => (
                              <SelectItem key={s} value={s}>{s}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-sm font-medium">
                        <FileText className="w-4 h-4" style={{ color: '#a78a33' }} />
                        الملاحظات
                      </Label>
                      <Textarea
                        value={formData.notes}
                        onChange={e => handleChange('notes', e.target.value)}
                        placeholder="أي ملاحظات إضافية..."
                        rows={2}
                        style={{ borderColor: '#e0dcd4' }}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="flex items-center gap-2 text-sm font-medium">
                        <Camera className="w-4 h-4" style={{ color: '#a78a33' }} />
                        حالة التصوير
                      </Label>
                      <Select value={formData.imageUrl} onValueChange={v => handleChange('imageUrl', v)}>
                        <SelectTrigger className="h-11" style={{ borderColor: '#e0dcd4' }}>
                          <SelectValue placeholder="اختر حالة التصوير" />
                        </SelectTrigger>
                        <SelectContent>
                          {options.imageStatus.map(s => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit Button */}
          <div className="flex justify-center mt-8">
            <Button
              type="submit"
              disabled={submitting}
              className="h-12 px-12 text-base font-semibold text-white shadow-lg transition-all duration-300 hover:shadow-xl"
              style={{
                background: submitting ? '#8ab5a7' : 'linear-gradient(135deg, #397664, #2d5e50)',
                fontFamily: 'Readex Pro',
              }}
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  جاري الإرسال...
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <Send className="w-5 h-5" />
                  إرسال البلاغ
                </span>
              )}
            </Button>
          </div>
        </motion.form>

        {/* Footer */}
        <div className="mt-12 text-center">
          <div className="gold-line w-32 mx-auto mb-4" />
          <p className="text-xs leading-relaxed" style={{ color: '#999' }}>
            نظام إدارة البلاغات &copy; {new Date().getFullYear()}
          </p>
          <p className="text-xs mt-1" style={{ color: '#bbb' }}>
            الإدارة العامة للعمليات بالشؤون الدينية برئاسة الحرمين
          </p>
        </div>
      </div>
    </div>
  );
}
