/*
 * Design: Quiet Luxury - Admin Login
 * Dark teal background with golden accents, centered login card
 */
import { useState } from 'react';
import { useLocation } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { Lock, ArrowRight, Shield } from 'lucide-react';
import { validateAdmin } from '@/lib/store';
import { useAuth } from '@/contexts/AuthContext';

const LOGIN_BG = 'https://d2xsxph8kpxj0f.cloudfront.net/93137134/XRmLxXHtH4oWsH2jTfPP8J/login-bg-UGWPJBxvyZeZCeX3GD8LXp.webp';

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [, navigate] = useLocation();
  const { loginAsAdmin } = useAuth();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    setTimeout(() => {
      if (validateAdmin(password)) {
        loginAsAdmin();
        toast.success('تم تسجيل الدخول بنجاح');
        navigate('/admin/dashboard');
      } else {
        toast.error('كلمة المرور غير صحيحة');
      }
      setLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <img src={LOGIN_BG} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: 'rgba(20,40,35,0.85)' }} />
      </div>

      {/* Back button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute top-6 right-6 z-10"
      >
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="text-white/70 hover:text-white gap-2"
        >
          <ArrowRight className="w-4 h-4" />
          العودة للرئيسية
        </Button>
      </motion.div>

      {/* Login Card */}
      <motion.div
        initial={{ y: 30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md px-4"
      >
        <Card className="border-0 shadow-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.97)' }}>
          {/* Card Header */}
          <div className="py-8 px-6 text-center" style={{ background: 'linear-gradient(135deg, #397664, #2d5e50)' }}>
            <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(167,138,51,0.2)', border: '2px solid rgba(167,138,51,0.5)' }}>
              <Shield className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Readex Pro' }}>
              لوحة التحكم
            </h1>
            <div className="w-20 h-px mx-auto mt-3" style={{ background: 'linear-gradient(to left, transparent, #a78a33, transparent)' }} />
            <p className="text-sm text-white/70 mt-3">أدخل كلمة المرور للوصول</p>
          </div>

          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm font-medium" style={{ color: '#555' }}>
                  <Lock className="w-4 h-4" style={{ color: '#a78a33' }} />
                  كلمة المرور
                </Label>
                <Input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="h-12 text-center text-lg tracking-widest"
                  style={{ borderColor: '#e0dcd4', letterSpacing: '0.3em' }}
                  required
                  autoFocus
                />
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full h-12 text-base font-semibold text-white"
                style={{
                  background: loading ? '#8ab5a7' : 'linear-gradient(135deg, #397664, #2d5e50)',
                  fontFamily: 'Readex Pro',
                }}
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    جاري التحقق...
                  </span>
                ) : (
                  'دخول'
                )}
              </Button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-xs" style={{ color: '#bbb' }}>
                كلمة المرور الافتراضية: admin123
              </p>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
