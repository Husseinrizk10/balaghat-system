import { supabase } from './supabase';
import { nanoid } from 'nanoid';

export interface DropdownOptions {
  shifts: string[];
  reportSources: string[];
  reportTypes: string[];
  processingStatus: string[];
  timeSpent: string[];
  locations: string[];
  employeeNames: string[];
  imageStatus: string[];
}

export interface Report {
  id: string;
  timestamp: string;
  name: string;
  shift: string;
  status: string;
  location?: string;
  department?: string;
  description?: string;
  notes?: string;
}

export function generateId(): string {
  return nanoid();
}

export async function addReport(report: Omit<Report, 'id' | 'timestamp'>): Promise<Report> {
  const newReport: Report = {
    id: generateId(),
    timestamp: new Date().toISOString(),
    ...report,
  };

  const { error } = await supabase.from('complaints').insert([{
    id: newReport.id,
    name: newReport.name,
    shift: newReport.shift,
    status: newReport.status || 'لم يعالج',
    location: newReport.location,
    department: newReport.department,
    description: newReport.description,
    notes: newReport.notes,
}]);

  if (error) throw error;
  return newReport;
}

export function getReports(): Report[] {
  const data = localStorage.getItem('balaghat_reports');
  return data ? JSON.parse(data) : [];
}
export async function getReportsAsync(): Promise<Report[]> {  const { data, error } = await supabase
    .from('complaints')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data || []).map((r: any) => ({
    id: r.id,
    timestamp: r.created_at,
    name: r.name,
    shift: r.shift,
    status: r.status,
    location: r.location,
    department: r.department,
    description: r.description,
    notes: r.notes,
  }));
}

export function getDropdownOptions(): DropdownOptions {
  return {
    shifts: ['الفجر', 'الصباح', 'الظهر', 'العصر', 'المغرب', 'العشاء'],
    reportSources: ['مواطن', 'موظف', 'زائر'],
    reportTypes: ['شكوى', 'اقتراح', 'استفسار', 'بلاغ'],
    processingStatus: ['لم يعالج', 'قيد المعالجة', 'تمت المعالجة'],
    timeSpent: ['أقل من ساعة', '1-2 ساعة', '2-4 ساعات', 'أكثر من 4 ساعات'],
    locations: ['المسجد الحرام', 'المسجد النبوي', 'الساحات الخارجية', 'مواقف السيارات'],
    employeeNames: ['أحمد محمد', 'محمد علي', 'عبدالله خالد', 'سعد العمري'],
    imageStatus: ['واضحة', 'غير واضحة', 'لا توجد صورة'],
  };
}
export function getSheetUrl(): string {
  return localStorage.getItem('balaghat_sheet_url') || '';
}

export function setSheetUrl(url: string): void {
  localStorage.setItem('balaghat_sheet_url', url);
}
export function validateAdmin(password: string): boolean {
  const savedPassword = localStorage.getItem('balaghat_admin_password') || 'admin123';
  return password === savedPassword;
}
export function saveReports(reports: Report[]): void {
  localStorage.setItem('balaghat_reports', JSON.stringify(reports));
}
export function saveDropdownOptions(options: DropdownOptions): void {
  localStorage.setItem('balaghat_dropdown_options', JSON.stringify(options));
}

export interface User {
  id: string;
  name: string;
  shift: string;
  role: string;
}

export function getUsers(): User[] {
  const data = localStorage.getItem('balaghat_users');
  return data ? JSON.parse(data) : [];
}

export function saveUsers(users: User[]): void {
  localStorage.setItem('balaghat_users', JSON.stringify(users));
}

export function getAdminPassword(): string {
  return localStorage.getItem('balaghat_admin_password') || 'admin123';
}

export function setAdminPassword(password: string): void {
  localStorage.setItem('balaghat_admin_password', password);
}