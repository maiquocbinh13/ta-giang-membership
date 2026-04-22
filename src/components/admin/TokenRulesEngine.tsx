import React, { useState } from 'react';
import { useAppData } from '../../context/AppDataContext';
import { Save } from 'lucide-react';
import { SERVICES } from '../../constants';

export default function TokenRulesEngine() {
  const { rulesConfig, updateRulesConfig } = useAppData();
  const [form, setForm] = useState(rulesConfig);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateRulesConfig(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex justify-between items-end relative z-10">
        <div>
          <h2 className="text-3xl font-serif text-stone-900 tracking-tight font-bold">Quy Tắc Đổi Điểm (Rules Engine)</h2>
          <p className="text-sm text-stone-500 mt-1 font-display">Cấu hình giá trị Token toàn hệ thống.</p>
        </div>
        <button 
          onClick={handleSave}
          className="px-6 py-3 bg-retreat-earth text-white font-bold tracking-widest uppercase text-xs rounded-xl hover:bg-retreat-leaf transition-colors flex items-center gap-2 shadow-sm"
        >
          <Save className="w-4 h-4" /> {saved ? 'Đã Lưu!' : 'Lưu Quy Tắc'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative z-10">
        <div className="bg-white border border-retreat-forest/5 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.06)]">
           <h3 className="text-xs font-bold uppercase font-display tracking-widest text-retreat-forest mb-8 border-b border-retreat-forest/5 pb-4">Chi Phí Đêm Khách Sạn</h3>
           <div className="space-y-6">
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-stone-500 mb-2">Ngày Thuong (1 Đêm)</label>
                <input type="number" min="0" value={form.weekdayStay} onChange={e => setForm({...form, weekdayStay: Number(e.target.value)})} className="w-full bg-retreat-cream/30 border border-retreat-forest/10 rounded-xl px-4 py-3 outline-none focus:border-retreat-earth text-stone-900 font-serif text-xl focus:bg-white transition-all shadow-sm" />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-stone-500 mb-2">Ngày Cối Tuần (1 Đêm)</label>
                <input type="number" min="0" value={form.weekendStay} onChange={e => setForm({...form, weekendStay: Number(e.target.value)})} className="w-full bg-retreat-cream/30 border border-retreat-forest/10 rounded-xl px-4 py-3 outline-none focus:border-retreat-earth text-stone-900 font-serif text-xl focus:bg-white transition-all shadow-sm" />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-wider text-stone-500 mb-2">Ngày Lễ (1 Đêm)</label>
                <input type="number" min="0" value={form.holidayStay} onChange={e => setForm({...form, holidayStay: Number(e.target.value)})} className="w-full bg-retreat-cream/30 border border-retreat-forest/10 rounded-xl px-4 py-3 outline-none focus:border-retreat-earth text-stone-900 font-serif text-xl focus:bg-white transition-all shadow-sm" />
              </div>
           </div>
        </div>

        <div className="bg-white border border-retreat-forest/5 rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.06)]">
           <h3 className="text-xs font-bold uppercase font-display tracking-widest text-retreat-forest mb-8 border-b border-retreat-forest/5 pb-4">Dịch Vụ & Trải Nghiệm</h3>
           <div className="space-y-6">
             {SERVICES.map(svc => (
                <div key={svc.id}>
                  <label className="block text-[10px] uppercase font-bold tracking-wider text-stone-500 mb-2">{svc.name}</label>
                  <input 
                    type="number" min="0" 
                    value={form.services[svc.id] || 0} 
                    onChange={e => setForm({
                      ...form, 
                      services: { ...form.services, [svc.id]: Number(e.target.value) }
                    })} 
                    className="w-full bg-retreat-cream/30 border border-retreat-forest/10 rounded-xl px-4 py-3 outline-none focus:border-retreat-earth text-stone-900 font-serif text-xl focus:bg-white transition-all shadow-sm" 
                  />
                </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
}
