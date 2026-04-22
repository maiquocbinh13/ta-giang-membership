import React from 'react';
import { useAppData } from '../../context/AppDataContext';
import { CABINS } from '../../constants';
import { Ban, CheckCircle2, TriangleAlert } from 'lucide-react';
import { hasOverlap } from '../../utils/availability';

export default function BookingManager() {
  const { bookings, members, cancelBooking, updateBookingStatus, updateMemberTokens, updateMemberTier } = useAppData();

  const handleApprovePurchase = async (b: any) => {
    try {
      await updateBookingStatus(b.id, 'confirmed');
      await updateMemberTokens(b.memberId, b.totalTokens);
      if (b.tierId !== undefined && b.tierId > 0) {
        await updateMemberTier(b.memberId, b.tierId);
      }
    } catch (e) {
      console.error("Failed to approve purchase", e);
      alert("Lỗi khi xác nhận giao dịch.");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex justify-between items-end relative z-10">
        <div>
          <h2 className="text-3xl font-serif text-stone-900 tracking-tight font-bold">Lịch Trình Đặt Phòng (Booking Manager)</h2>
          <p className="text-sm text-stone-500 mt-1 font-display">Review reservations, purchases and adjustments.</p>
        </div>
      </div>
      
      <div className="bg-white rounded-3xl overflow-hidden shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-retreat-forest/5 relative z-10">
        <table className="w-full text-sm text-left text-stone-900">
          <thead className="bg-retreat-cream/50 text-stone-500 text-[10px] uppercase font-display tracking-widest border-b border-retreat-forest/5">
            <tr>
              <th className="px-6 py-4 font-bold">Mã Giao Dịch</th>
              <th className="px-6 py-4 font-bold">Thành Viên</th>
              <th className="px-6 py-4 font-bold">Chi Tiết</th>
              <th className="px-6 py-4 font-bold">Giá Trị</th>
              <th className="px-6 py-4 font-bold">Trạng Thái</th>
              <th className="px-6 py-4 font-bold text-right">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-retreat-forest/5">
            {bookings.map(b => {
              const member = members.find(m => m.id === b.memberId);
              const isTokenPurchase = b.cabinId === -1;
              const cabin = !isTokenPurchase ? CABINS.find(c => c.id === b.cabinId) : null;
              
              // Find conflicts (skip for token purchases)
              const conflicts = isTokenPurchase ? [] : bookings.filter(other => 
                other.id !== b.id && 
                other.status === 'confirmed' && 
                b.status === 'confirmed' && 
                other.cabinId === b.cabinId && 
                other.cabinId !== -1 && 
                hasOverlap(
                  {checkIn: b.checkIn, checkOut: b.checkOut}, 
                  {checkIn: other.checkIn, checkOut: other.checkOut}
                )
              );
              const isConflict = conflicts.length > 0;

              return (
                <tr key={b.id} className={`transition-colors ${b.status === 'cancelled' ? 'opacity-40 grayscale' : 'hover:bg-retreat-cream/20'} ${isConflict ? 'bg-red-50 shadow-[inset_4px_0_0_0_rgb(220,38,38)]' : ''}`}>
                  <td className="px-6 py-4 font-mono text-xs font-bold text-stone-600">
                    {b.id.substring(0, 8)}...
                    {isConflict && (
                      <div className="mt-1 text-red-600 font-sans flex items-center gap-1" title="Conflict detected with another booking">
                        <TriangleAlert className="w-3 h-3" /> <span className="uppercase tracking-widest font-bold text-[8px]">Conflict</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-bold text-retreat-forest">{member?.name || 'Unknown'}</p>
                    <p className="text-[10px] text-stone-500 font-display">{member?.email}</p>
                  </td>
                  <td className="px-6 py-4">
                    {isTokenPurchase ? (
                       <>
                         <p className="font-bold text-retreat-earth">Thanh Toán Thẻ (Tier {b.tierId})</p>
                         <p className="text-[10px] font-display text-stone-500">Mua lượt Tokens</p>
                       </>
                    ) : (
                       <>
                         <p className="font-bold">{cabin?.name || `Cabin ${b.cabinId}`}</p>
                         <p className={`text-[10px] font-display ${isConflict ? 'text-red-500 font-bold' : 'text-stone-500'}`}>{b.checkIn} &rarr; {b.checkOut}</p>
                       </>
                    )}
                  </td>
                  <td className="px-6 py-4 font-serif text-lg font-bold">
                    {isTokenPurchase ? <span className="text-retreat-earth">+{b.totalTokens} T</span> : <span>-{b.totalTokens} T</span>}
                  </td>
                  <td className="px-6 py-4">
                    {b.status === 'confirmed' ? (
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${isConflict ? 'bg-red-100 text-red-600 border border-red-200' : 'bg-retreat-cream text-retreat-forest border border-retreat-forest/10'}`}>
                        {isConflict ? <TriangleAlert className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3 text-retreat-earth" />} Confirmed
                      </span>
                    ) : b.status === 'pending_payment' ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-yellow-50 text-yellow-600 border border-yellow-200">
                        Chờ Duyệt
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-stone-100 text-stone-400 border border-stone-200">
                        <Ban className="w-3 h-3" /> Cancelled
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {b.status === 'pending_payment' && isTokenPurchase && (
                      <button 
                        onClick={() => handleApprovePurchase(b)}
                        className="text-[10px] uppercase font-bold tracking-widest px-4 py-2 bg-retreat-earth text-white hover:bg-retreat-leaf rounded-lg transition-colors shadow-sm ml-2"
                      >
                        Approve
                      </button>
                    )}
                    {b.status === 'confirmed' && !isTokenPurchase && (
                      <button 
                        onClick={() => cancelBooking(b.id)}
                        className="text-[10px] uppercase font-bold tracking-widest px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 rounded-lg transition-colors"
                      >
                        Hủy Book
                      </button>
                    )}
                  </td>
                </tr>
              )
            })}
            {bookings.length === 0 && (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-stone-400 font-display italic">No bookings found.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
