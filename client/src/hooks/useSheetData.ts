import { useState, useEffect, useCallback } from 'react';
import Papa from 'papaparse';
import { type Report, getSheetUrl, saveReports, getReports } from '@/lib/store';

export function useSheetData() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const url = getSheetUrl();
      const response = await fetch(url);
      if (!response.ok) throw new Error('فشل في تحميل البيانات');
      const csvText = await response.text();

      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const parsed: Report[] = (results.data as Record<string, string>[]).map((row, i) => ({
            id: `csv-${i}`,
            timestamp: row['طابع زمني'] || '',
            email: row['عنوان البريد الإلكتروني'] || '',
            name: (row['الاسم '] || row['الاسم'] || '').trim(),
            shift: row['الوردية'] || '',
            hasReport: row['هل تلقيت بلاغ'] || '',
            reportSource: row['جهة البلاغ'] || '',
            report: (row['البلاغ '] || row['البلاغ'] || '').trim(),
            location: (row['موقع البلاغ '] || row['موقع البلاغ'] || '').trim(),
            reportType: row['نوع البلاغ'] || '',
            actionTaken: row['الإجراء المتخذ'] || '',
            notes: row['الملاحظات'] || '',
            imageUrl: row['إرفاق صورة إن وجد'] || '',
            contactNumber: row['رقم التواصل'] || '',
            isProcessed: row['هل تم معالجة البلاغ؟'] || '',
            timeSpent: row['الوقت المستغرق لإنهاء البلاغ'] || '',
          }));

          // Merge with locally added reports
          const localReports = getReports().filter(r => r.id.startsWith('local-'));
          const allReports = [...parsed, ...localReports];
          setReports(allReports);
          saveReports(parsed);
          setLoading(false);
        },
        error: (err: Error) => {
          setError(err.message);
          setLoading(false);
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ غير متوقع');
      // Fall back to cached data
      const cached = getReports();
      if (cached.length > 0) {
        setReports(cached);
      }
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { reports, loading, error, refetch: fetchData };
}
