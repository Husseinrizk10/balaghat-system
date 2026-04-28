/*
 * Design: Quiet Luxury - Settings Page
 * Admin settings: Dropdown management, User management, System settings
 * Tabs layout with gold accents
 */
import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon, List, Users, Lock, Plus, Trash2,
  Save, ArrowRight, Edit2, Shield, UserPlus, Key, Link2,
  BarChart3
} from 'lucide-react';
import {
  getDropdownOptions, saveDropdownOptions, type DropdownOptions,
  getUsers, saveUsers, type User,
  getAdminPassword, setAdminPassword, generateId,
  getSheetUrl, setSheetUrl
} from '@/lib/store';
import { useAuth } from '@/contexts/AuthContext';

function DropdownManager() {
  const [options, setOptions] = useState<DropdownOptions>(getDropdownOptions());
  const [newItem, setNewItem] = useState('');
  const [activeList, setActiveList] = useState<keyof DropdownOptions>('shifts');

  const lists: { key: keyof DropdownOptions; label: string; icon: React.ReactNode }[] = [
    { key: 'shifts', label: 'الورديات', icon: '⏰' },
    { key: 'reportSources', label: 'جهات البلاغ', icon: '🏢' },
    { key: 'reportTypes', label: 'أنواع البلاغات', icon: '📋' },
    { key: 'processingStatus', label: 'حالة المعالجة', icon: '✅' },
    { key: 'timeSpent', label: 'الوقت المستغرق', icon: '⏱️' },
    { key: 'locations', label: 'المواقع', icon: '📍' },
    { key: 'employeeNames', label: 'أسماء الموظفين', icon: '👤' },
    { key: 'imageStatus', label: 'حالة الصورة', icon: '📷' },
  ];

  const handleAdd = () => {
    if (!newItem.trim()) return;
    const updated = { ...options };
    if (updated[activeList].includes(newItem.trim())) {
      toast.error('هذا العنصر موجود مسبقاً');
      return;
    }
    updated[activeList] = [...updated[activeList], newItem.trim()];
    setOptions(updated);
    saveDropdownOptions(updated);
    setNewItem('');
    toast.success('تمت الإضافة بنجاح');
  };

  const handleRemove = (index: number) => {
    const updated = { ...options };
    updated[activeList] = updated[activeList].filter((_, i) => i !== index);
    setOptions(updated);
    saveDropdownOptions(updated);
    toast.success('تم الحذف بنجاح');
  };

  return (
    <div className="space-y-6">
      {/* List Selector */}
      <div className="flex flex-wrap gap-2">
        {lists.map(list => (
          <Button
            key={list.key}
            variant={activeList === list.key ? 'default' : 'outline'}
            size="sm"
            onClick={() => setActiveList(list.key)}
            className="gap-2"
            style={activeList === list.key ? { background: '#397664' } : { borderColor: '#e0dcd4' }}
          >
            <span>{list.icon}</span>
            {list.label}
          </Button>
        ))}
      </div>

      {/* Current List */}
      <Card className="border-0 shadow-sm" style={{ borderTop: '3px solid #397664' }}>
        <CardHeader className="pb-2">
          <CardTitle className="text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
            {lists.find(l => l.key === activeList)?.label}
          </CardTitle>
        </CardHeader>
        <div className="gold-line mx-6" />
        <CardContent className="pt-4">
          {/* Add new */}
          <div className="flex gap-2 mb-4">
            <Input
              value={newItem}
              onChange={e => setNewItem(e.target.value)}
              placeholder="أضف عنصر جديد..."
              className="h-10"
              style={{ borderColor: '#e0dcd4' }}
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
            />
            <Button onClick={handleAdd} size="sm" className="h-10 px-4 gap-2 text-white" style={{ background: '#397664' }}>
              <Plus className="w-4 h-4" />
              إضافة
            </Button>
          </div>

          {/* Items */}
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {options[activeList].map((item, i) => (
              <motion.div
                key={`${activeList}-${i}`}
                initial={{ x: -10, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center justify-between p-3 rounded-lg group"
                style={{ background: '#f7f5f0' }}
              >
                <span className="text-sm" style={{ color: '#444' }}>{item}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleRemove(i)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity h-8 w-8 p-0 text-red-400 hover:text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </motion.div>
            ))}
          </div>

          <p className="text-xs mt-4" style={{ color: '#bbb' }}>
            عدد العناصر: {options[activeList].length}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function UserManager() {
  const [users, setUsers] = useState<User[]>(getUsers());
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'user' as User['role'] });

  const handleAdd = () => {
    if (!newUser.name || !newUser.password) {
      toast.error('يرجى تعبئة الاسم وكلمة المرور');
      return;
    }
    const user: User = {
      id: generateId(),
      ...newUser,
      active: true,
    };
    const updated = [...users, user];
    setUsers(updated);
    saveUsers(updated);
    setNewUser({ name: '', email: '', password: '', role: 'user' });
    setShowAdd(false);
    toast.success('تمت إضافة المستخدم بنجاح');
  };

  const handleToggle = (id: string) => {
    const updated = users.map(u => u.id === id ? { ...u, active: !u.active } : u);
    setUsers(updated);
    saveUsers(updated);
  };

  const handleDelete = (id: string) => {
    const updated = users.filter(u => u.id !== id);
    setUsers(updated);
    saveUsers(updated);
    toast.success('تم حذف المستخدم');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
          إدارة المستخدمين
        </h3>
        <Button onClick={() => setShowAdd(true)} className="gap-2 text-white" style={{ background: '#397664' }}>
          <UserPlus className="w-4 h-4" />
          إضافة مستخدم
        </Button>
      </div>

      {/* Add User Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle style={{ fontFamily: 'Readex Pro', color: '#397664' }}>إضافة مستخدم جديد</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 pt-4">
            <div className="space-y-2">
              <Label>الاسم *</Label>
              <Input value={newUser.name} onChange={e => setNewUser(p => ({ ...p, name: e.target.value }))} placeholder="اسم المستخدم" style={{ borderColor: '#e0dcd4' }} />
            </div>
            <div className="space-y-2">
              <Label>البريد الإلكتروني</Label>
              <Input value={newUser.email} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))} placeholder="email@example.com" dir="ltr" style={{ borderColor: '#e0dcd4' }} />
            </div>
            <div className="space-y-2">
              <Label>كلمة المرور *</Label>
              <Input value={newUser.password} onChange={e => setNewUser(p => ({ ...p, password: e.target.value }))} placeholder="كلمة المرور" style={{ borderColor: '#e0dcd4' }} />
            </div>
            <div className="space-y-2">
              <Label>الصلاحية</Label>
              <Select value={newUser.role} onValueChange={v => setNewUser(p => ({ ...p, role: v as User['role'] }))}>
                <SelectTrigger style={{ borderColor: '#e0dcd4' }}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="admin">مدير</SelectItem>
                  <SelectItem value="user">مستخدم</SelectItem>
                  <SelectItem value="viewer">مشاهد</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 pt-2">
              <Button onClick={handleAdd} className="flex-1 text-white" style={{ background: '#397664' }}>إضافة</Button>
              <Button variant="outline" onClick={() => setShowAdd(false)} className="flex-1">إلغاء</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Users List */}
      <div className="space-y-3">
        {users.map(user => (
          <Card key={user.id} className="border-0 shadow-sm overflow-hidden">
            <CardContent className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ background: user.role === 'admin' ? '#397664' : user.role === 'user' ? '#a78a33' : '#999' }}>
                  {user.name.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-sm" style={{ color: '#333' }}>{user.name}</p>
                  <p className="text-xs" style={{ color: '#999' }}>
                    {user.role === 'admin' ? 'مدير' : user.role === 'user' ? 'مستخدم' : 'مشاهد'}
                    {user.email && ` · ${user.email}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-1 rounded-full ${user.active ? 'text-green-700' : 'text-red-700'}`}
                  style={{ background: user.active ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)' }}>
                  {user.active ? 'نشط' : 'معطل'}
                </span>
                <Button variant="ghost" size="sm" onClick={() => handleToggle(user.id)} className="h-8 w-8 p-0">
                  <Shield className="w-4 h-4" style={{ color: user.active ? '#22c55e' : '#ef4444' }} />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(user.id)} className="h-8 w-8 p-0 text-red-400 hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function SystemSettings() {
  const [password, setPassword] = useState(getAdminPassword());
  const [sheetUrl, setSheetUrlState] = useState(getSheetUrl());
  const [scriptUrl, setScriptUrl] = useState(localStorage.getItem('balaghat_script_url') || '');

  const handleSavePassword = () => {
    if (!password.trim()) {
      toast.error('كلمة المرور لا يمكن أن تكون فارغة');
      return;
    }
    setAdminPassword(password);
    toast.success('تم تحديث كلمة المرور');
  };

  const handleSaveSheet = () => {
    setSheetUrl(sheetUrl);
    toast.success('تم تحديث رابط الشيت');
  };

  const handleSaveScript = () => {
    localStorage.setItem('balaghat_script_url', scriptUrl);
    toast.success('تم تحديث رابط السكربت');
  };

  return (
    <div className="space-y-6">
      {/* Admin Password */}
      <Card className="border-0 shadow-sm" style={{ borderTop: '3px solid #a78a33' }}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#a78a33' }}>
            <Key className="w-5 h-5" />
            كلمة مرور الإدارة
          </CardTitle>
        </CardHeader>
        <div className="gold-line mx-6" />
        <CardContent className="pt-4">
          <div className="flex gap-2">
            <Input
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="كلمة المرور الجديدة"
              className="max-w-xs"
              style={{ borderColor: '#e0dcd4' }}
            />
            <Button onClick={handleSavePassword} className="gap-2 text-white" style={{ background: '#a78a33' }}>
              <Save className="w-4 h-4" />
              حفظ
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sheet URL */}
      <Card className="border-0 shadow-sm" style={{ borderTop: '3px solid #397664' }}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
            <Link2 className="w-5 h-5" />
            رابط Google Sheet (CSV)
          </CardTitle>
        </CardHeader>
        <div className="gold-line mx-6" />
        <CardContent className="pt-4">
          <p className="text-xs mb-3" style={{ color: '#999' }}>
            رابط النشر بصيغة CSV من Google Sheets
          </p>
          <div className="flex gap-2">
            <Input
              value={sheetUrl}
              onChange={e => setSheetUrlState(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/e/.../pub?output=csv"
              dir="ltr"
              className="text-left text-xs"
              style={{ borderColor: '#e0dcd4' }}
            />
            <Button onClick={handleSaveSheet} className="gap-2 text-white shrink-0" style={{ background: '#397664' }}>
              <Save className="w-4 h-4" />
              حفظ
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Apps Script URL */}
      <Card className="border-0 shadow-sm" style={{ borderTop: '3px solid #397664' }}>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-base" style={{ fontFamily: 'Readex Pro', color: '#397664' }}>
            <Link2 className="w-5 h-5" />
            رابط Google Apps Script (للإرسال)
          </CardTitle>
        </CardHeader>
        <div className="gold-line mx-6" />
        <CardContent className="pt-4">
          <p className="text-xs mb-3" style={{ color: '#999' }}>
            رابط Web App من Google Apps Script لاستقبال البيانات المرسلة من النموذج
          </p>
          <div className="flex gap-2">
            <Input
              value={scriptUrl}
              onChange={e => setScriptUrl(e.target.value)}
              placeholder="https://script.google.com/macros/s/.../exec"
              dir="ltr"
              className="text-left text-xs"
              style={{ borderColor: '#e0dcd4' }}
            />
            <Button onClick={handleSaveScript} className="gap-2 text-white shrink-0" style={{ background: '#397664' }}>
              <Save className="w-4 h-4" />
              حفظ
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Settings() {
  const { isAdmin } = useAuth();
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!isAdmin) navigate('/admin');
  }, [isAdmin, navigate]);

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen" style={{ background: '#faf8f4' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #397664, #2d5e50)' }}>
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SettingsIcon className="w-5 h-5 text-white/70" />
            <h1 className="text-xl font-bold text-white" style={{ fontFamily: 'Readex Pro' }}>
              الإعدادات
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={() => navigate('/admin/dashboard')} className="text-white/70 hover:text-white gap-2" size="sm">
              <BarChart3 className="w-4 h-4" />
              الداشبورد
            </Button>
            <Button variant="ghost" onClick={() => navigate('/')} className="text-white/70 hover:text-white gap-2" size="sm">
              <ArrowRight className="w-4 h-4" />
              الرئيسية
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container py-8 max-w-4xl">
        <Tabs defaultValue="dropdowns" dir="rtl">
          <TabsList className="mb-8 p-1 h-auto flex-wrap" style={{ background: '#f0ece4' }}>
            <TabsTrigger value="dropdowns" className="gap-2 data-[state=active]:text-white px-4 py-2.5" style={{ fontFamily: 'Readex Pro' }} data-active-bg="#397664">
              <List className="w-4 h-4" />
              القوائم المنسدلة
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2 data-[state=active]:text-white px-4 py-2.5" style={{ fontFamily: 'Readex Pro' }}>
              <Users className="w-4 h-4" />
              المستخدمين
            </TabsTrigger>
            <TabsTrigger value="system" className="gap-2 data-[state=active]:text-white px-4 py-2.5" style={{ fontFamily: 'Readex Pro' }}>
              <Lock className="w-4 h-4" />
              إعدادات النظام
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dropdowns">
            <DropdownManager />
          </TabsContent>

          <TabsContent value="users">
            <UserManager />
          </TabsContent>

          <TabsContent value="system">
            <SystemSettings />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
