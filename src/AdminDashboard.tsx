import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, LogOut, Home, Users, Settings, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import MemberLedger from './components/admin/MemberLedger';
import TokenRulesEngine from './components/admin/TokenRulesEngine';
import BookingManager from './components/admin/BookingManager';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  
  const [activeTab, setActiveTab] = useState<'members' | 'rules' | 'bookings'>('members');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === import.meta.env.VITE_ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      setError('');
    } else {
      setError('Invalid password');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-retreat-cream text-retreat-forest flex items-center justify-center font-sans relative overflow-hidden">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-retreat-earth/10 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-retreat-leaf/10 blur-[100px] rounded-full pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-8 bg-white border border-retreat-forest/5 rounded-[32px] shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden z-10"
        >
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-retreat-forest via-retreat-earth to-retreat-leaf" />
          <div className="flex flex-col items-center mb-8 mt-2">
            <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center border border-retreat-forest/5 mb-6 shadow-sm">
              <Lock className="w-8 h-8 text-retreat-earth" />
            </div>
            <h1 className="text-3xl font-serif font-bold tracking-tight text-retreat-forest">Studio Admin</h1>
            <p className="text-sm text-retreat-forest/60 mt-2 font-display uppercase tracking-widest font-bold">Tà Giang Ecolodge</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <input
                type="password"
                placeholder="Mật khẩu quản trị..."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-retreat-cream/30 border border-retreat-forest/10 rounded-2xl px-4 py-4 text-retreat-forest outline-none focus:border-retreat-earth focus:bg-white transition-all text-sm shadow-sm"
                autoFocus
              />
              {error && <p className="text-red-500 text-xs mt-2 ml-1 font-bold">{error}</p>}
            </div>
            <button 
              type="submit"
              className="w-full bg-retreat-forest text-white font-bold tracking-widest rounded-2xl px-4 py-4 hover:bg-retreat-leaf transition-colors uppercase text-xs shadow-md"
            >
              Truy Cập Hệ Thống
            </button>
          </form>
          
          <div className="mt-8 text-center">
             <Link to="/" className="text-xs text-retreat-forest/50 hover:text-retreat-forest flex items-center justify-center gap-2 transition-colors font-bold">
               <Home className="w-3 h-3" /> Trở về trang chủ
             </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const navItems = [
    { id: 'members', label: 'Member Ledger', icon: Users },
    { id: 'rules', label: 'Token Rules Engine', icon: Settings },
    { id: 'bookings', label: 'Booking Manager', icon: BookOpen },
  ] as const;

  return (
    <div className="min-h-screen bg-retreat-cream text-retreat-forest font-sans selection:bg-retreat-earth/20 flex relative overflow-hidden">
      <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-retreat-earth/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-retreat-leaf/5 blur-[100px] rounded-full pointer-events-none" />

      {/* Sidebar */}
      <aside className="w-64 border-r border-retreat-forest/10 bg-retreat-cream/80 backdrop-blur-md flex flex-col fixed inset-y-0 z-20">
        <div className="h-20 flex items-center px-6 border-b border-retreat-forest/10">
           <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-retreat-forest rounded-lg flex items-center justify-center shadow-md">
              <Lock className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-serif font-bold tracking-tight text-lg leading-none text-retreat-forest">Studio Admin</h1>
              <p className="text-[9px] uppercase tracking-widest text-retreat-earth font-display mt-0.5 font-bold">Tà Giang Ecolodge</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map(item => (
             <button
               key={item.id}
               onClick={() => setActiveTab(item.id)}
               className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm transition-all ${
                 activeTab === item.id 
                   ? 'bg-white shadow-sm text-retreat-forest font-bold border border-retreat-forest/5' 
                   : 'text-retreat-forest/60 hover:bg-white/50 hover:text-retreat-forest'
               }`}
             >
               <item.icon className={`w-4 h-4 ${activeTab === item.id ? 'text-retreat-earth' : 'opacity-70'}`} strokeWidth={activeTab === item.id ? 2.5 : 2} />
               {item.label}
             </button>
          ))}
        </nav>

        <div className="p-4 border-t border-retreat-forest/10">
          <Link to="/" className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm text-retreat-forest/60 hover:text-retreat-forest hover:bg-white/50 transition-colors">
            <Home className="w-4 h-4 opacity-70" /> Về Màn Hình Chính
          </Link>
          <button 
            onClick={() => setIsAuthenticated(false)}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm text-retreat-forest/60 hover:text-red-600 hover:bg-white/50 transition-colors"
          >
            <LogOut className="w-4 h-4 opacity-70" /> Đăng Xuất
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-64 p-8 lg:p-12 relative z-10">
        <div className="max-w-5xl mx-auto">
          {activeTab === 'members' && <MemberLedger />}
          {activeTab === 'rules' && <TokenRulesEngine />}
          {activeTab === 'bookings' && <BookingManager />}
        </div>
      </main>
    </div>
  );
}
