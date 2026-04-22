import React, { useState } from 'react';
import { useAppData, Member, Tier } from '../../context/AppDataContext';
import { History, Edit2, Check, X } from 'lucide-react';

export default function MemberLedger() {
  const { members, bookings, updateMemberTokens, updateMemberTier } = useAppData();
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [editTokens, setEditTokens] = useState<number>(0);
  const [editTier, setEditTier] = useState<Tier>(0);

  const startEdit = (m: Member) => {
    setEditingId(m.id);
    setEditTokens(m.tokenBalance);
    setEditTier(m.tier);
  };

  const saveEdit = async (m: Member) => {
    const tokenDiff = editTokens - m.tokenBalance;
    if (tokenDiff !== 0) await updateMemberTokens(m.id, tokenDiff);
    if (editTier !== m.tier) await updateMemberTier(m.id, editTier);
    setEditingId(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex justify-between items-end relative z-10">
        <div>
          <h2 className="text-3xl font-serif text-stone-900 tracking-tight font-bold">Thành Viên (Member Ledger)</h2>
          <p className="text-sm text-stone-500 mt-2 font-display">Phân hạng và chi tiết Tokens khách hàng.</p>
        </div>
      </div>
      
      <div className="bg-white rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-retreat-forest/5 relative z-10">
        <table className="w-full text-sm text-left text-stone-900">
          <thead className="bg-retreat-cream/50 text-stone-500 text-[10px] uppercase font-display tracking-widest border-b border-retreat-forest/5">
            <tr>
              <th className="px-6 py-4 font-bold">Họ Tên</th>
              <th className="px-6 py-4 font-bold">Email</th>
              <th className="px-6 py-4 font-bold">Hạng Thẻ</th>
              <th className="px-6 py-4 font-bold">Tokens</th>
              <th className="px-6 py-4 font-bold text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-retreat-forest/5">
            {members.map(m => {
              const isEditing = editingId === m.id;
              return (
              <tr key={m.id} className="hover:bg-retreat-cream/20 transition-colors">
                <td className="px-6 py-4 font-bold">{m.name}</td>
                <td className="px-6 py-4 text-stone-500">{m.email}</td>
                <td className="px-6 py-4">
                  {isEditing ? (
                    <select 
                      value={editTier} 
                      onChange={e => setEditTier(Number(e.target.value) as Tier)}
                      className="bg-white border border-retreat-forest/10 rounded-lg px-2 py-1 outline-none text-stone-900 shadow-sm"
                    >
                      <option value={0}>Guest (0)</option>
                      <option value={1}>Tier 1</option>
                      <option value={2}>Tier 2</option>
                      <option value={3}>Tier 3</option>
                      <option value={4}>Tier 4</option>
                    </select>
                  ) : (
                    m.tier === 0 ? <span className="text-stone-400 italic font-display">Guest</span> : <span className="font-bold text-retreat-earth">Tier {m.tier}</span>
                  )}
                </td>
                <td className="px-6 py-4 font-serif text-lg font-bold">
                   {isEditing ? (
                      <input 
                        type="number" 
                        value={editTokens} 
                        onChange={e => setEditTokens(Number(e.target.value))}
                        className="w-20 bg-white border border-retreat-forest/10 rounded-lg px-2 py-1 outline-none text-stone-900 shadow-sm"
                      />
                   ) : m.tokenBalance}
                </td>
                <td className="px-6 py-4 text-right flex justify-end gap-2">
                  {isEditing ? (
                    <>
                      <button onClick={() => saveEdit(m)} className="p-1.5 bg-retreat-forest text-white rounded hover:bg-retreat-leaf transition-colors"><Check className="w-3.5 h-3.5" /></button>
                      <button onClick={() => setEditingId(null)} className="p-1.5 bg-stone-100 text-stone-500 rounded hover:text-stone-700 hover:bg-stone-200 transition-colors"><X className="w-3.5 h-3.5" /></button>
                    </>
                  ) : (
                    <>
                      <button 
                        onClick={() => startEdit(m)}
                        className="p-1.5 bg-white hover:bg-stone-100 text-stone-400 hover:text-stone-600 rounded-lg transition-colors border border-transparent hover:border-stone-200"
                        title="Edit User"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => setSelectedMember(m)}
                        className="text-xs px-3 py-1.5 bg-retreat-earth hover:bg-retreat-earth/80 text-white rounded-lg transition-colors inline-flex items-center gap-1.5 shadow-sm"
                      >
                        <History className="w-3 h-3" /> History
                      </button>
                    </>
                  )}
                </td>
              </tr>
            )})}
            {members.length === 0 && (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-stone-400 font-display italic">No members found. Waiting for Firestore sync.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {selectedMember && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-stone-900/40 backdrop-blur-sm" onClick={() => setSelectedMember(null)}>
           <div className="bg-white border border-retreat-forest/10 rounded-3xl p-8 max-w-2xl w-full shadow-[0_20px_60px_rgba(0,0,0,0.1)] relative" onClick={e => e.stopPropagation()}>
             <h3 className="text-2xl font-serif text-stone-900 mb-6 font-bold">History for {selectedMember.name}</h3>
             <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                {bookings.filter(b => b.memberId === selectedMember.id).map(b => (
                  <div key={b.id} className="bg-retreat-cream/30 p-4 rounded-2xl border border-retreat-forest/5 flex justify-between items-center">
                     <div>
                       <p className="text-sm font-bold text-retreat-earth">
                         {b.cabinId === -1 ? `Mua Thẻ (Tier ${b.tierId})` : `Cabin ${b.cabinId}`}
                       </p>
                       <p className="text-xs text-stone-500 font-display">
                         {b.cabinId === -1 ? new Date(b.createdAt).toLocaleDateString() : `${b.checkIn} to ${b.checkOut}`}
                       </p>
                     </div>
                     <div className="text-right">
                       <p className={`text-sm font-serif text-lg font-bold ${b.status === 'cancelled' ? 'text-stone-400 line-through' : 'text-stone-900'}`}>
                         {b.cabinId === -1 ? '+' : '-'}{b.totalTokens} Tokens
                       </p>
                       <p className={`text-[10px] uppercase font-bold tracking-widest ${b.status === 'confirmed' ? 'text-retreat-earth' : b.status === 'pending_payment' ? 'text-yellow-600' : 'text-red-500'}`}>{b.status}</p>
                     </div>
                  </div>
                ))}
                {bookings.filter(b => b.memberId === selectedMember.id).length === 0 && (
                  <p className="text-stone-400 text-sm font-display italic">No bookings found for this member.</p>
                )}
             </div>
             <button onClick={() => setSelectedMember(null)} className="mt-8 px-4 py-3 bg-retreat-forest hover:bg-retreat-leaf text-white rounded-xl w-full font-bold uppercase tracking-widest text-xs transition-colors shadow-md">Close</button>
           </div>
         </div>
      )}
    </div>
  );
}
