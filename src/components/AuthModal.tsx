import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mail, Key, ShieldCheck, X } from 'lucide-react';
import { auth, googleProvider, db } from '../firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { MEMBERSHIP_TIERS } from '../constants';


interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  message?: string;
  pendingTier?: any;
}

export default function AuthModal({ isOpen, onClose, message, pendingTier }: AuthModalProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const initProfile = async (user: any) => {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        display_name: user.displayName || email || 'Khách Mới',
        email: user.email || email,
        membership_tier: 0,
        token_balance: 0,
        created_at: new Date().toISOString()
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      let cred;
      if (isLogin) {
        cred = await signInWithEmailAndPassword(auth, email, password);
      } else {
        cred = await createUserWithEmailAndPassword(auth, email, password);
      }
      await initProfile(cred.user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await initProfile(cred.user);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Google Auth failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-retreat-forest/60 backdrop-blur-md">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          className="bg-retreat-cream relative rounded-[40px] p-8 md:p-12 max-w-md w-full shadow-2xl border border-white/20"
        >
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 text-retreat-forest/50 hover:bg-retreat-forest/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-retreat-forest text-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="text-3xl font-serif text-retreat-forest mb-2">
              {isLogin ? 'Chào mừng trở lại' : 'Tạo tài khoản mới'}
            </h3>
            <p className="text-sm text-retreat-forest/60 italic font-serif">
              {message || (isLogin ? 'Đăng nhập để xem thẻ thành viên và lịch trình' : 'Trở thành một phần của hệ sinh thái Tà Giang')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 mb-6">
            <div>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-retreat-forest/40" />
                <input 
                  type="email" 
                  placeholder="Email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-white rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-retreat-earth/40 text-sm border border-retreat-forest/5"
                />
              </div>
            </div>
            <div>
              <div className="relative">
                <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-retreat-forest/40" />
                <input 
                  type="password" 
                  placeholder="Mật khẩu"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-white rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-retreat-earth/40 text-sm border border-retreat-forest/5"
                />
              </div>
            </div>
            
            {error && <p className="text-xs text-red-500 font-medium px-2">{error}</p>}
            
            <button 
              type="submit" 
              disabled={loading}
              className="w-full py-4 bg-retreat-forest text-white font-medium rounded-full hover:bg-retreat-leaf transition-colors active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Đang xử lý...' : (isLogin ? 'Đăng nhập' : 'Đăng ký')}
            </button>
          </form>

          <div className="relative flex items-center py-4 mb-6">
            <div className="flex-grow border-t border-retreat-forest/10"></div>
            <span className="flex-shrink-0 mx-4 text-xs font-display uppercase tracking-widest text-retreat-forest/40">hoặc</span>
            <div className="flex-grow border-t border-retreat-forest/10"></div>
          </div>

          <button 
            type="button"
            onClick={handleGoogle}
            disabled={loading}
            className="w-full py-4 bg-white text-retreat-forest font-medium rounded-full border border-retreat-forest/10 hover:bg-retreat-forest/5 transition-colors active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3 shadow-sm"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Tiếp tục với Google
          </button>

          <div className="mt-8 text-center text-xs text-retreat-forest/60">
            {isLogin ? 'Bạn chưa có tài khoản?' : 'Đã có tài khoản?'}
            <button 
              onClick={() => {
                setIsLogin(!isLogin);
                setError('');
              }}
              className="font-bold underline ml-1 hover:text-retreat-forest"
            >
              {isLogin ? 'Đăng ký ngay' : 'Đăng nhập'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
