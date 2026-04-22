import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TreePine, 
  Map, 
  Coffee, 
  Soup, 
  Mountain, 
  Calendar, 
  CheckCircle2, 
  User, 
  Wallet, 
  ChevronRight,
  Search,
  Plus,
  Minus,
  Navigation,
  Home,
  MapPin,
  ArrowRight,
  QrCode,
  Mail,
  Gift,
  ShieldCheck,
  Star,
  Leaf,
  X
} from 'lucide-react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MEMBERSHIP_TIERS, SERVICES, Service, MembershipTier, CABINS, Cabin } from './constants';
import { useCabins } from './useCabins';
import { useAppData } from './context/AppDataContext';
import { calculateStayTokens, calculateTokenCost } from './utils/tokenCalculator';
import { checkCabinAvailability } from './utils/availability';
import AdminDashboard from './AdminDashboard';
import AuthModal from './components/AuthModal';

// --- Shared Components ---

const Button = ({ 
  children, 
  variant = 'primary', 
  className = '', 
  disabled = false,
  onClick 
}: { 
  children: React.ReactNode; 
  variant?: 'primary' | 'outline' | 'ghost'; 
  className?: string; 
  disabled?: boolean;
  onClick?: () => void;
}) => {
  const baseStyles = "px-6 py-3 rounded-full font-display text-sm tracking-wider transition-all duration-300 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100";
  const variants = {
    primary: "bg-retreat-forest text-white hover:bg-retreat-leaf shadow-lg shadow-retreat-forest/20",
    outline: "border border-retreat-forest text-retreat-forest hover:bg-retreat-forest hover:text-white",
    ghost: "text-retreat-forest hover:bg-retreat-forest/5"
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

const SectionTitle = ({ title, subtitle }: { title: string; subtitle?: string }) => (
  <div className="mb-12 text-center">
    <motion.span 
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      className="text-xs uppercase tracking-[0.3em] font-display text-retreat-earth mb-3 block"
    >
      {subtitle}
    </motion.span>
    <motion.h2 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="text-4xl md:text-5xl lg:text-6xl text-retreat-forest"
    >
      {title}
    </motion.h2>
  </div>
);

const RedMapleLeaf = ({ className = "" }: { className?: string; key?: React.Key }) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className} 
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12,21.5V19.3L13.7,16.8L16,17.2L18.4,15.7L17.5,13.2L20.2,12.3L22,10.2L20.4,8.8L20.4,6.5L17.9,6.1L16.4,3.7L14.4,5.6L12,5.1L9.6,5.6L7.6,3.7L6.1,6.1L3.6,6.5L3.6,8.8L2,10.2L3.8,12.3L6.5,13.2L5.6,15.7L8,17.2L10.3,16.8L12,19.3V21.5H12Z" />
  </svg>
);

const LeafCost = ({ count, className = "" }: { count: number; className?: string }) => (
  <div className={`flex gap-1.5 flex-wrap ${className}`}>
    {Array.from({ length: Math.min(count, 15) }).map((_, i) => (
      <RedMapleLeaf key={i} className="w-4 h-4 text-red-700 fill-red-700 drop-shadow-sm transition-transform hover:scale-110" />
    ))}
    {count > 15 && <span className="text-[10px] text-red-700 font-bold tracking-tighter self-end">+ {count - 15}</span>}
  </div>
);

// --- Main Application ---

function MainApp() {
  const { cabins } = useCabins();
  const { rulesConfig, bookings, addBooking, members, activeMemberId, updateMemberTokens, updateMemberTier, isLoading } = useAppData();
  
  // Local active member mapping
  const activeUser = members.find(m => m.id === activeMemberId);
  const leaves = activeUser ? activeUser.tokenBalance : 0;
  
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMessage, setAuthMessage] = useState('');

  const [selectedTier, setSelectedTier] = useState<MembershipTier | null>(null);
  const [activeTab, setActiveTab] = useState<'tiers' | 'booking' | 'dashboard'>('tiers');
  const [cart, setCart] = useState<{ serviceId: string, quantity: number }[]>([]);
  
  // Payment and Auth flow
  const [paymentStep, setPaymentStep] = useState<'none' | 'qr' | 'success'>('none');
  const [pendingTier, setPendingTier] = useState<MembershipTier | null>(null);

  // Referral flow
  const [referralCode, setReferralCode] = useState('');
  const [isReferralUsed, setIsReferralUsed] = useState(false);
  
  // Stay specific state
  const [checkIn, setCheckIn] = useState<string>('');
  const [checkOut, setCheckOut] = useState<string>('');
  const [selectedCabin, setSelectedCabin] = useState<Cabin | null>(null);
  const [bookingDateSelected, setBookingDateSelected] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // Smooth scroll to top when tab changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeTab]);

  const stayLeaves = useMemo(() => {
    return calculateStayTokens(checkIn, checkOut, rulesConfig);
  }, [checkIn, checkOut, rulesConfig]);

  const cartLeaves = useMemo(() => {
    return calculateTokenCost(checkIn, checkOut, cart, rulesConfig);
  }, [checkIn, checkOut, cart, rulesConfig]);

  const handleAddToCart = (serviceId: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.serviceId === serviceId);
      if (existing) {
        return prev.map(i => i.serviceId === serviceId ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { serviceId, quantity: 1 }];
    });
  };

  const handleRemoveFromCart = (serviceId: string) => {
    setCart(prev => {
      const existing = prev.find(i => i.serviceId === serviceId);
      if (existing && existing.quantity > 1) {
        return prev.map(i => i.serviceId === serviceId ? { ...i, quantity: i.quantity - 1 } : i);
      }
      return prev.filter(i => i.serviceId !== serviceId);
    });
  };

  const handlePurchaseTier = (tier: MembershipTier) => {
    if (!activeMemberId) {
      setAuthMessage('Đăng nhập để sở hữu thẻ thành viên');
      setShowAuthModal(true);
      setPendingTier(tier); // Remember this so we could act on it after login, but for simplicity, user can click it again.
      return;
    }
    setPendingTier(tier);
    setPaymentStep('qr');
  };

  const [isCheckingPayment, setIsCheckingPayment] = useState(false);

  const handleConfirmPayment = async () => {
    if (!pendingTier || !activeMemberId) return;
    setIsCheckingPayment(true);

    // Simulate UX checking state
    setTimeout(async () => {
      try {
        await addBooking({
          memberId: activeMemberId,
          cabinId: -1, // -1 means Token Purchase instead of Cabin
          checkIn: new Date().toISOString().split('T')[0],
          checkOut: new Date().toISOString().split('T')[0],
          services: [],
          totalTokens: pendingTier.leaves,
          status: 'pending_payment',
          tierId: pendingTier.id
        });
        setPaymentStep('success');
      } catch (e: any) {
        console.error("Failed to submit", e);
        alert("Lỗi kết nối. Vui lòng thử lại.");
      } finally {
        setIsCheckingPayment(false);
      }
    }, 1500);
  };

  const handleApplyReferral = () => {
    if (referralCode.trim().length > 3 && !isReferralUsed) {
      if (activeMemberId) updateMemberTokens(activeMemberId, 1);
      setIsReferralUsed(true);
      setReferralCode('');
    }
  };

  const handleFinalizeBooking = async () => {
    if (!activeMemberId) {
       setAuthMessage('Đăng nhập để đặt và hoàn tất lịch trình');
       setShowAuthModal(true);
       return;
    }
    if (leaves - cartLeaves >= 0) {
      if (activeMemberId && selectedCabin) {
        try {
          await addBooking({
             memberId: activeMemberId,
             cabinId: selectedCabin.id,
             checkIn,
             checkOut,
             services: cart,
             totalTokens: cartLeaves,
             status: 'confirmed'
          });
          setCart([]);
          setSelectedCabin(null);
          setCheckIn('');
          setCheckOut('');
          setShowConfirmModal(false);
          setActiveTab('dashboard');
        } catch (e: any) {
          alert(e.message || "Failed to book");
        }
      }
    }
  };

  // Actual Database Filtering
  const availableCabins = useMemo(() => {
    if (!checkIn || !checkOut) return cabins.map(c => ({...c, available: false}));
    
    return cabins.map(cabin => {
      const isAvailable = checkCabinAvailability(cabin.id, checkIn, checkOut, bookings);
      return { ...cabin, available: isAvailable };
    });
  }, [checkIn, checkOut, cabins, bookings]);

  return (
    <div className="min-h-screen selection:bg-retreat-earth selection:text-white">
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} message={authMessage} pendingTier={pendingTier} />
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-8 border-b border-retreat-forest/10 bg-retreat-cream/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3 cursor-pointer"
            onClick={() => setActiveTab('tiers')}
          >
            <div className="bg-retreat-forest p-2 rounded-lg">
              <TreePine className="text-white w-6 h-6" />
            </div>
            <span className="font-serif text-2xl tracking-tight hidden sm:block">Tà Giang Ecolodge</span>
          </motion.div>

          <div className="flex items-center gap-2 md:gap-8">
            <div className="hidden md:flex gap-8">
              {['tiers', 'booking'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`text-xs uppercase tracking-widest font-display transition-colors ${
                    activeTab === tab ? 'text-retreat-forest font-bold' : 'text-retreat-forest/50 hover:text-retreat-forest'
                  }`}
                >
                  {tab === 'tiers' ? 'Thành viên' : 'Đặt dịch vụ'}
                </button>
              ))}
            </div>
            
            <button 
              onClick={() => {
                if (!activeMemberId) {
                  setAuthMessage('Bạn cần đăng nhập để quản lý thẻ của mình.');
                  setShowAuthModal(true);
                } else setActiveTab('dashboard');
              }}
              className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-sm border border-retreat-forest/5 hover:border-retreat-forest/20 transition-all"
            >
              <div className="w-8 h-8 rounded-full bg-retreat-earth flex items-center justify-center">
                <User className="text-white w-4 h-4" />
              </div>
              <div className="text-left leading-none">
                <p className="text-[10px] text-retreat-forest/50 uppercase font-display mb-1">Của tôi</p>
                <p className="text-xs font-bold flex items-center gap-1">
                  {leaves} <RedMapleLeaf className="w-3 h-3 text-red-600" />
                </p>
              </div>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pt-32 pb-24">
        
        {/* Payment Overlay */}
        <AnimatePresence>
          {showConfirmModal && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-retreat-forest/60 backdrop-blur-md"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="bg-retreat-cream/95 rounded-[40px] p-8 md:p-12 max-w-xl w-full shadow-2xl border border-white/20 relative"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-retreat-leaf via-retreat-earth to-red-700" />
                <h3 className="text-3xl font-serif mb-6 text-retreat-forest">Xác nhận kỳ nghỉ</h3>
                
                <div className="space-y-6 mb-10 overflow-y-auto max-h-[60vh] pr-2">
                  {selectedCabin && (
                    <div className="p-5 bg-white rounded-3xl shadow-sm border border-retreat-forest/5">
                      <p className="text-[10px] uppercase font-display text-retreat-forest/40 mb-2">Cabin đã chọn</p>
                      <div className="flex justify-between items-center">
                        <span className="font-serif text-xl">{selectedCabin.name}</span>
                        <RedMapleLeaf className="w-5 h-5 text-red-600" />
                      </div>
                      <div className="mt-3 text-sm flex items-center gap-2 text-retreat-forest/70 bg-retreat-cream px-3 py-1 rounded-full w-fit">
                        <Calendar className="w-4 h-4" />
                        <span>{checkIn}</span>
                        <ArrowRight className="w-3 h-3" />
                        <span>{checkOut}</span>
                      </div>
                    </div>
                  )}

                  {cart.length > 0 && (
                    <div className="p-5 bg-white rounded-3xl shadow-sm border border-retreat-forest/5">
                      <p className="text-[10px] uppercase font-display text-retreat-forest/40 mb-3">Dịch vụ đi kèm</p>
                      <div className="space-y-3">
                        {cart.map((item) => {
                          const service = SERVICES.find(s => s.id === item.serviceId);
                          return (
                            <div key={item.serviceId} className="flex justify-between items-center">
                              <span className="text-sm font-medium">{item.quantity}x {service?.name}</span>
                              <span className="text-sm font-bold flex items-center gap-1">
                                {(rulesConfig.services[service?.id as string] || 0) * item.quantity} <RedMapleLeaf className="w-3 h-3 text-red-600" />
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <div className="pt-4 border-t border-retreat-forest/10">
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-xs uppercase font-display text-retreat-forest/50 mb-1">Tổng chi phí</p>
                        <p className="text-4xl font-serif text-retreat-earth flex items-center gap-2">
                          {cartLeaves} <RedMapleLeaf className="w-8 h-8 text-red-600" />
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] uppercase font-display text-retreat-forest/30">Số dư Leaf còn lại</p>
                        <p className="text-lg font-bold text-retreat-forest">{leaves - cartLeaves} Leaf</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    className="flex-1 py-4 text-lg" 
                    onClick={handleFinalizeBooking}
                  >
                    Xác nhận & Đặt ngay
                  </Button>
                  <Button 
                    variant="outline" 
                    className="flex-1 py-4" 
                    onClick={() => setShowConfirmModal(false)}
                  >
                    Hủy bỏ
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {paymentStep !== 'none' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => {
                 if (!isCheckingPayment) setPaymentStep('none');
              }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-stone-900/40 backdrop-blur-sm"
            >
              <motion.div 
                initial={{ scale: 0.95, y: 20, opacity: 0 }}
                animate={{ scale: 1, y: 0, opacity: 1 }}
                exit={{ scale: 0.95, y: 20, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                onClick={(e) => e.stopPropagation()}
                className="bg-retreat-cream rounded-[48px] p-8 md:p-12 max-w-lg w-full shadow-2xl relative overflow-hidden"
              >
                {/* Close Button */}
                <button
                  onClick={() => setPaymentStep('none')}
                  disabled={isCheckingPayment}
                  className="absolute top-6 right-6 p-2 rounded-2xl bg-white text-retreat-forest/50 hover:text-retreat-forest hover:shadow-md transition-all border border-retreat-forest/5 disabled:opacity-50"
                  aria-label="Close"
                >
                  <X className="w-5 h-5" />
                </button>

                {paymentStep === 'qr' && (
                  <div className="text-center">
                    <QrCode className="w-12 h-12 text-retreat-forest mx-auto mb-6" />
                    <h3 className="text-3xl mb-4">Quét mã thanh toán</h3>
                    <p className="text-retreat-forest/60 mb-8 font-serif italic">Thanh toán cho sở hữu thẻ: {pendingTier?.name}</p>
                    
                    <div className="bg-white p-6 rounded-3xl inline-block mb-8 shadow-inner border border-retreat-forest/5">
                      <img 
                        src={`https://img.vietqr.io/image/bidv-6220294204-compact.png?amount=${pendingTier?.price.replace(/[^0-9]/g, '') || 0}&addInfo=${encodeURIComponent('Ta Giang Membership ' + (activeUser?.email || ''))}&accountName=Ta Giang Ecolodge`} 
                        alt="Payment QR" 
                        className="w-[200px] h-[200px] md:w-[250px] md:h-[250px]"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex justify-between items-center text-sm px-4">
                        <span className="text-retreat-forest/50 uppercase font-display">Tổng tiền</span>
                        <span className="text-xl font-bold text-retreat-earth">{pendingTier?.price}</span>
                      </div>
                      <Button 
                        className="w-full py-4 text-lg relative" 
                        onClick={handleConfirmPayment}
                        disabled={isCheckingPayment}
                      >
                        {isCheckingPayment ? "Đang gửi yêu cầu..." : "Tôi đã chuyển khoản"}
                      </Button>
                      <button 
                        onClick={() => setPaymentStep('none')}
                        disabled={isCheckingPayment}
                        className="text-xs text-retreat-forest/30 uppercase tracking-widest font-display hover:text-retreat-forest transition-colors mt-2"
                      >
                        Hủy giao dịch
                      </button>
                    </div>
                  </div>
                )}

                {paymentStep === 'success' && (
                  <div className="text-center py-8">
                    <div className="w-20 h-20 bg-retreat-leaf rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
                      <ShieldCheck className="text-white w-10 h-10" />
                    </div>
                    <h3 className="text-4xl mb-4">Chào mừng bạn!</h3>
                    <p className="text-retreat-forest/70 mb-8 max-w-xs mx-auto">
                      Giao dịch thành công. Website đã gửi một email chứa tài khoản đăng nhập đến bạn.
                    </p>
                    
                    <div className="bg-white/50 border border-retreat-forest/5 p-6 rounded-3xl mb-8 flex items-center gap-4 text-left">
                      <Mail className="text-retreat-earth w-10 h-10" />
                      <div>
                        <p className="text-xs uppercase font-display text-retreat-forest/50">Kiểm tra hộp thư</p>
                        <p className="font-bold text-sm">welcome@tagiangretreat.vn</p>
                      </div>
                    </div>

                    <Button 
                      className="w-full" 
                      onClick={() => {
                        setPaymentStep('none');
                        setActiveTab('dashboard');
                      }}
                    >
                      Bắt đầu trải nghiệm ngay
                    </Button>
                  </div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        
        {/* Tiers Tab */}
        <AnimatePresence mode="wait">
          {activeTab === 'tiers' && (
            <motion.div 
              key="tiers-page"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-6"
            >
              {/* Hero */}
              <div className="max-w-7xl mx-auto text-center mb-32 relative">
                <motion.div
                  initial={{ scale: 1.1, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 1.5 }}
                  className="absolute inset-0 -top-20 -z-10 bg-[url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center h-[500px] opacity-10 rounded-[60px]"
                />
                <SectionTitle title="Đặc Quyền Tà Giang" subtitle="Thành viên tinh hoa" />
                <p className="max-w-2xl mx-auto text-retreat-forest/70 font-serif text-xl leading-relaxed italic">
                  "Nơi linh hồn hòa quyện cùng mây núi, nơi mỗi tấm thẻ là một lời mời gọi bước vào hành trình chữa lành tâm trí."
                </p>
              </div>

              {/* Tiers Grid */}
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-24">
                {MEMBERSHIP_TIERS.map((tier, idx) => (
                  <motion.div
                    key={tier.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    className="relative group h-full"
                  >
                    <div className="absolute inset-0 bg-white/50 rounded-3xl blur-2xl group-hover:bg-white/80 transition-all opacity-0 group-hover:opacity-100" />
                    <div className="relative glass-card rounded-[40px] p-8 h-full flex flex-col items-center text-center transition-transform duration-500 group-hover:-translate-y-2">
                      <div className={`w-16 h-16 ${tier.color} rounded-2xl flex items-center justify-center mb-6 shadow-xl`}>
                        <TreePine className="text-white w-8 h-8" />
                      </div>
                      <h3 className="text-2xl mb-2">{tier.name}</h3>
                      <p className="text-retreat-earth font-display text-lg font-bold mb-6">{tier.price}</p>
                      
                      <div className="flex flex-col gap-4 text-left w-full flex-grow mb-8 border-t border-retreat-forest/5 pt-8">
                        {selectedTier?.id === tier.id && (
                          <div className="bg-retreat-leaf/20 text-retreat-forest px-4 py-2 rounded-xl text-xs font-bold font-display uppercase tracking-widest text-center mb-2">
                            Hạng thẻ hiện tại
                          </div>
                        )}
                        <div className="flex items-center gap-3">
                          <div className="p-1 px-2 bg-retreat-forest/5 rounded text-[10px] font-bold uppercase text-retreat-forest">
                            {tier.stayNights} Đêm
                          </div>
                          <div className="p-1 px-2 bg-retreat-earth/10 rounded text-[10px] font-bold uppercase text-retreat-earth flex items-center gap-1">
                            {tier.leaves} <RedMapleLeaf className="w-3 h-3 text-red-600" />
                          </div>
                        </div>
                        <ul className="space-y-3">
                          {tier.benefits.map((benefit, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-retreat-forest/70 leading-tight">
                              <CheckCircle2 className="w-4 h-4 text-retreat-leaf shrink-0 mt-0.5" />
                              <span>{benefit}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <Button 
                        variant={selectedTier?.id === tier.id ? 'outline' : 'primary'}
                        className="w-full"
                        onClick={() => handlePurchaseTier(tier)}
                        disabled={selectedTier?.id === tier.id}
                      >
                        {selectedTier && tier.id > selectedTier.id ? 'Nâng cấp ngay' : selectedTier?.id === tier.id ? 'Đang sở hữu' : `Chọn thẻ ${tier.id}`}
                      </Button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Booking Tab */}
          {activeTab === 'booking' && (
            <motion.div 
              key="booking-page"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="px-6"
            >
              <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-12">
                <div className="flex-1">
                  <SectionTitle title="Lên Lịch Hành Trình" subtitle="Tìm cabin gỗ hoàn hảo" />
                  
                  {selectedTier && selectedTier.id < 4 && (
                    <motion.div 
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-8 p-4 bg-gradient-to-r from-retreat-forest to-retreat-earth rounded-3xl text-white flex justify-between items-center shadow-lg"
                    >
                      <div className="flex items-center gap-3">
                        <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                        <div>
                          <p className="text-xs font-display uppercase tracking-widest opacity-80">Gợi ý dành cho bạn</p>
                          <p className="text-sm font-bold">Nâng cấp lên hạng thẻ cao hơn để nhận thêm nhiều Leaf & đặc quyền mới!</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setActiveTab('tiers')}
                        className="px-4 py-2 bg-white text-retreat-forest rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-retreat-cream transition-colors"
                      >
                        Nâng cấp ngay
                      </button>
                    </motion.div>
                  )}
                  
                  {/* Date Selector */}
                  <div className="bg-white rounded-[40px] p-8 border border-retreat-forest/5 shadow-sm mb-12 relative overflow-hidden">
                    <div 
                      className="absolute inset-0 z-0 opacity-65 bg-[url('https://images.unsplash.com/photo-1518173946687-a4c8a3b74dbf?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center"
                    />
                    <div className="relative z-10">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                        <div>
                          <label className="text-xs font-display uppercase tracking-widest text-retreat-forest font-bold mb-3 block drop-shadow-sm bg-white/30 w-fit px-2 rounded">Ngày nhận phòng (Check-in)</label>
                          <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-retreat-earth w-5 h-5 z-10" />
                            <input 
                              type="date" 
                              value={checkIn}
                              onChange={(e) => setCheckIn(e.target.value)}
                              className="w-full bg-white/80 backdrop-blur-md rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-retreat-earth/20 font-sans cursor-pointer relative z-0"
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-xs font-display uppercase tracking-widest text-retreat-forest font-bold mb-3 block drop-shadow-sm bg-white/30 w-fit px-2 rounded">Ngày trả phòng (Check-out)</label>
                          <div className="relative">
                            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-retreat-earth w-5 h-5 z-10" />
                            <input 
                              type="date" 
                              value={checkOut}
                              min={checkIn}
                              onChange={(e) => setCheckOut(e.target.value)}
                              className="w-full bg-white/80 backdrop-blur-md rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-retreat-earth/20 font-sans cursor-pointer relative z-0"
                            />
                          </div>
                        </div>
                      </div>
                      
                      {!checkIn || !checkOut ? (
                        <div className="text-center py-4 bg-white/60 rounded-2xl border border-dashed border-retreat-forest/20 backdrop-blur-md">
                          <p className="text-sm font-bold italic text-retreat-forest">Vui lòng chọn thời gian để kiểm tra phòng trống</p>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between p-4 bg-white/80 rounded-2xl backdrop-blur-md">
                          <div className="flex items-center gap-3">
                            <CheckCircle2 className="text-retreat-leaf w-5 h-5" />
                            <span className="text-sm font-bold text-retreat-forest">Đã kiểm tra database: Có {availableCabins.filter(c => (c as any).available).length} cabin gỗ trống phù hợp</span>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] uppercase font-display text-retreat-forest/50">Chi phí dự kiến</p>
                            <p className="text-lg font-serif text-retreat-earth flex items-center gap-1 justify-end">{stayLeaves} <RedMapleLeaf className="w-4 h-4 text-red-600" /></p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Cabins Results */}
                  <AnimatePresence>
                    {checkIn && checkOut && (
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16"
                      >
                        {availableCabins.map((cabin: any) => (
                          <motion.div 
                            key={cabin.id}
                            layoutId={`cabin-${cabin.id}`}
                            className={`group rounded-[40px] overflow-hidden bg-white border-2 transition-all relative ${
                              !cabin.available ? 'opacity-60 grayscale cursor-not-allowed border-transparent' : 
                              selectedCabin?.id === cabin.id ? 'border-retreat-earth shadow-2xl cursor-pointer' : 'border-transparent shadow-sm cursor-pointer'
                            }`}
                            onClick={() => { if (cabin.available) setSelectedCabin(cabin); }}
                          >
                            <div className="h-48 overflow-hidden relative">
                              <img src={cabin.image} alt={cabin.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" referrerPolicy="no-referrer" />
                              <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-display uppercase tracking-widest flex items-center gap-1">
                                <RedMapleLeaf className="w-3.5 h-3.5 text-red-600" /> {cabin.position}
                              </div>
                              {!cabin.available && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                  <span className="px-4 py-2 bg-red-600 text-white font-bold rounded-full text-xs uppercase tracking-widest shadow-xl">Hết phòng</span>
                                </div>
                              )}
                            </div>
                            <div className="p-6">
                              <div className="flex justify-between items-start mb-2">
                                <h4 className="text-xl font-serif">{cabin.name}</h4>
                                {selectedCabin?.id === cabin.id && <div className="w-6 h-6 rounded-full bg-retreat-earth flex items-center justify-center"><CheckCircle2 className="text-white w-4 h-4" /></div>}
                              </div>
                              <p className="text-sm text-retreat-forest/60 italic mb-4">"{cabin.description}"</p>
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-display text-retreat-earth font-bold uppercase tracking-wider flex items-center gap-1">{stayLeaves} <RedMapleLeaf className="w-3 h-3 text-red-600" /></span>
                                <span className="text-[10px] text-retreat-forest/30 flex items-center gap-1 group-hover:text-retreat-forest transition-colors">
                                  {cabin.available ? (selectedCabin?.id === cabin.id ? 'Đang chọn' : 'Xem chi tiết') : 'Không khả dụng'} <ArrowRight className="w-3 h-3" />
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Extra Services */}
                  <SectionTitle title="Dịch Vụ Đi Kèm" subtitle="Hoàn thiện kỳ nghỉ" />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {SERVICES.map(service => (
                      <div key={service.id} className="bg-white p-6 rounded-[32px] border border-retreat-forest/5 hover:border-retreat-forest/20 transition-all flex justify-between items-center group">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-retreat-cream flex items-center justify-center text-retreat-forest group-hover:bg-retreat-forest group-hover:text-white transition-colors">
                            {service.category === 'trekking' && <Mountain className="w-5 h-5" />}
                            {service.id === 'breakfast' && <Coffee className="w-5 h-5" />}
                            {service.category === 'dining' && service.id !== 'breakfast' && <Soup className="w-5 h-5" />}
                          </div>
                          <div>
                            <h5 className="font-serif text-lg leading-none mb-1">{service.name}</h5>
                            <p className="text-xs text-retreat-forest/50 font-sans mb-3">{service.description}</p>
                            <LeafCost count={rulesConfig.services[service.id] || 0} />
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                          <div className="flex items-center gap-3">
                            {cart.find(c => c.serviceId === service.id) && (
                              <>
                                <button 
                                  onClick={() => handleRemoveFromCart(service.id)}
                                  className="p-1.5 rounded-full bg-retreat-cream hover:bg-red-50 hover:text-red-500 transition-colors"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-sm font-bold min-w-[1rem] text-center">{cart.find(c => c.serviceId === service.id)?.quantity}</span>
                              </>
                            )}
                            <button 
                              onClick={() => handleAddToCart(service.id)}
                              className="p-1.5 rounded-full bg-retreat-forest text-white hover:bg-retreat-leaf transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Booking Sidebar */}
                <div className="w-full lg:w-[400px]">
                  <div className="sticky top-40 glass-card rounded-[40px] p-8">
                    <h3 className="text-2xl mb-6">Xác nhận lịch trình</h3>
                    
                    <div className="mb-8 p-4 bg-white/50 rounded-2xl border border-retreat-forest/5">
                      <div className="flex items-center gap-3 mb-4">
                        <Wallet className="w-5 h-5 text-retreat-earth" />
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-retreat-forest/50 font-display">Tài khoản hiện tại</p>
                          <p className="font-bold flex items-center gap-1">{leaves} <RedMapleLeaf className="w-3.5 h-3.5 text-red-600" /></p>
                        </div>
                      </div>
                      
                      {!selectedTier && (
                        <div className="text-center p-4 py-8 border-2 border-dashed border-retreat-forest/10 rounded-xl">
                          <p className="text-sm italic text-retreat-forest/50 mb-4">Vui lòng chọn thẻ membership trước khi đặt</p>
                          <Button variant="outline" className="text-xs" onClick={() => setActiveTab('tiers')}>Chọn thẻ</Button>
                        </div>
                      )}
                    </div>

                    <div className="space-y-4 mb-8">
                      {selectedCabin && (
                        <motion.div 
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          className="p-4 bg-retreat-forest text-white rounded-2xl"
                        >
                          <div className="flex items-center gap-3 mb-2">
                            <Home className="w-4 h-4 text-retreat-leaf" />
                            <span className="text-sm font-bold">{selectedCabin.name}</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] uppercase tracking-wider opacity-70">
                            <span>{checkIn} - {checkOut}</span>
                            <span className="font-bold flex items-center gap-1">{stayLeaves} <RedMapleLeaf className="w-3 h-3 text-red-500" /></span>
                          </div>
                        </motion.div>
                      )}

                      {cart.length === 0 && !selectedCabin ? (
                        <div className="text-center py-12 opacity-30">
                          <Navigation className="w-12 h-12 mx-auto mb-3" />
                          <p className="text-xs font-display">Chưa có dịch vụ nào được chọn</p>
                        </div>
                      ) : (
                        cart.map((item) => {
                          const service = SERVICES.find(s => s.id === item.serviceId);
                          return (
                            <div key={item.serviceId} className="flex justify-between items-center text-sm px-2">
                              <span className="text-retreat-forest/70">{item.quantity}x {service?.name}</span>
                              <span className="font-bold flex items-center gap-1">{(rulesConfig.services[service?.id as string] || 0) * item.quantity} <RedMapleLeaf className="w-3 h-3 text-red-600" /></span>
                            </div>
                          );
                        })
                      )}
                    </div>

                    <div className="border-t border-retreat-forest/10 pt-6 mb-8">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-retreat-forest/50 font-display text-xs uppercase">Tổng cộng dùng</span>
                        <span className="text-xl font-serif text-retreat-earth flex items-center gap-2">{cartLeaves} <RedMapleLeaf className="w-5 h-5 text-red-600" /></span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-retreat-forest/50 font-display text-xs uppercase">Còn lại sau khi book</span>
                        <span className={`text-xl font-serif flex items-center gap-2 ${leaves - cartLeaves < 0 ? 'text-red-500' : 'text-retreat-forest'}`}>
                          {leaves - cartLeaves} <RedMapleLeaf className={`w-5 h-5 ${leaves - cartLeaves < 0 ? 'text-red-400' : 'text-red-600'}`} />
                        </span>
                      </div>
                    </div>

                    <Button 
                      className="w-full py-4 text-base" 
                      disabled={(!selectedCabin && cart.length === 0) || leaves - cartLeaves < 0}
                      onClick={() => setShowConfirmModal(true)}
                    >
                      Xác nhận thanh toán
                    </Button>
                    
                    {leaves - cartLeaves < 0 && (
                      <p className="text-center text-red-400 text-[10px] mt-4 font-display uppercase tracking-wider">
                        Không đủ leaf. Vui lòng nạp thêm hoặc đổi thẻ.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard-page"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="px-6"
            >
              <div className="max-w-4xl mx-auto">
                <SectionTitle title="Mái Nhà Của Bạn" subtitle="Tài khoản cá nhân" />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
                  <div className="bg-retreat-forest p-10 rounded-[48px] text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-8 opacity-10">
                      <TreePine className="w-32 h-32" />
                    </div>
                    <p className="text-xs uppercase tracking-[0.3em] opacity-50 mb-4 font-display">Tài khoản</p>
                    <h3 className="text-3xl mb-8">{activeUser?.name || "Member"}</h3>
                    <div className="flex items-center gap-6">
                      <div>
                        <p className="text-[10px] uppercase opacity-50 mb-1 font-display">Số lá khả dụng</p>
                        <p className="text-4xl font-serif flex items-center gap-3">
                          {leaves} <RedMapleLeaf className="w-10 h-10 text-red-600 drop-shadow-lg" />
                        </p>
                      </div>
                      <div className="w-px h-12 bg-white/20" />
                      <div>
                        <p className="text-[10px] uppercase opacity-50 mb-1 font-display">Hạng thẻ</p>
                        <p className="text-2xl font-serif">Tier {activeUser?.tier || 0}</p>
                      </div>
                    </div>
                  </div>

                  <div className="glass-card rounded-[48px] p-10 flex flex-col justify-center border border-retreat-earth/20 bg-retreat-earth/5">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-12 h-12 rounded-full bg-retreat-earth text-white flex items-center justify-center shadow-lg">
                        <Navigation className="w-6 h-6" />
                      </div>
                      <div>
                        <h4 className="text-xl">Trải nghiệm Tà Giang</h4>
                        <p className="text-xs text-retreat-forest/50 font-sans">Bắt đầu đặt phòng và các dịch vụ đi kèm</p>
                      </div>
                    </div>
                    <Button variant="primary" onClick={() => setActiveTab('booking')}>ĐẶT DỊCH VỤ NGAY</Button>
                  </div>
                </div>

                <div className="bg-white rounded-[40px] p-8 border border-retreat-forest/5 shadow-sm mb-8">
                  <div className="flex items-center justify-between mb-8">
                    <h4 className="text-xl font-serif">Tài khoản & Nâng cấp</h4>
                    <Button variant="outline" className="text-[10px] px-4 py-2" onClick={() => setActiveTab('tiers')}>Đổi hạng thẻ</Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-6 rounded-[32px] bg-retreat-cream/20 border border-retreat-forest/5 flex items-center gap-4 hover:border-retreat-forest/20 transition-all group">
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-retreat-leaf group-hover:scale-110 transition-transform">
                        <ShieldCheck className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-retreat-forest/50 font-display">Tình trạng tài khoản</p>
                        <p className="font-bold text-retreat-forest">Đã xác thực (Verified)</p>
                      </div>
                    </div>
                    <div className="p-6 rounded-[32px] bg-retreat-cream/20 border border-retreat-forest/5 flex items-center gap-4 hover:border-retreat-forest/20 transition-all group cursor-pointer" onClick={() => setActiveTab('tiers')}>
                      <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-retreat-earth group-hover:scale-110 transition-transform">
                        <Plus className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="text-[10px] uppercase text-retreat-forest/50 font-display">Đặc quyền mới</p>
                        <p className="font-bold text-retreat-forest">Xem các gói nâng cấp</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-[40px] p-8 border border-retreat-forest/5 shadow-sm">
                  <h4 className="text-xl mb-6 px-2">Lịch sử giao dịch & Booking</h4>
                  <div className="space-y-4">
                    {selectedTier && (
                      <div className="flex items-center justify-between p-4 bg-retreat-leaf/10 rounded-2xl border border-retreat-leaf/20">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-retreat-leaf">
                            <Star className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="text-sm font-bold">Kích hoạt Thẻ: {selectedTier.name}</p>
                            <p className="text-[10px] text-retreat-forest/50">Hệ thống cấp quyền truy cập {selectedTier.leaves} Leaf</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-display uppercase tracking-widest text-retreat-leaf font-bold">Hoàn tất</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Referral Section */}
                    <div className="pt-4 border-t border-retreat-forest/5 mt-8">
                      <div className="bg-retreat-cream/30 p-8 rounded-[40px] border border-retreat-earth/10 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:scale-125 group-hover:rotate-12 transition-transform duration-700">
                          <RedMapleLeaf className="w-32 h-32" />
                        </div>
                        
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-12 h-12 rounded-2xl bg-retreat-earth flex items-center justify-center text-white shadow-lg">
                            <Gift className="w-6 h-6" />
                          </div>
                          <div>
                            <h5 className="font-serif text-xl">Mời bạn bè - Nhận Lá Phong Đỏ</h5>
                            <p className="text-xs text-retreat-forest/50">Lan tỏa yêu thiên nhiên, nhận ngay 1 lá miễn phí</p>
                          </div>
                        </div>
                        
                        {isReferralUsed ? (
                          <div className="flex items-center gap-3 text-retreat-leaf font-bold bg-white/50 p-4 rounded-2xl border border-retreat-leaf/20">
                            <div className="w-8 h-8 rounded-full bg-retreat-leaf/10 flex items-center justify-center">
                              <CheckCircle2 className="w-5 h-5" />
                            </div>
                            <span>Cảm ơn bạn! Bạn đã nhận 1 Lá Phong Đỏ miễn phí vào tài khoản.</span>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row gap-3">
                            <input 
                              type="text" 
                              placeholder="Nhập mã giới thiệu từ bạn bè..." 
                              value={referralCode}
                              onChange={(e) => setReferralCode(e.target.value)}
                              className="flex-1 bg-white px-6 py-4 rounded-2xl text-sm shadow-inner border border-retreat-forest/5 focus:outline-none focus:ring-1 focus:ring-retreat-earth"
                            />
                            <button 
                              onClick={handleApplyReferral}
                              className="bg-retreat-earth text-white px-8 py-4 rounded-2xl text-xs font-display uppercase tracking-widest hover:bg-retreat-forest shadow-lg hover:shadow-xl transition-all active:scale-95"
                            >
                              Áp dụng ngay
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      {/* Footer */}
      <footer className="bg-retreat-forest text-white/50 py-16 px-6 mt-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-3">
            <TreePine className="text-white w-5 h-5" />
            <span className="font-serif text-lg text-white">Tà Giang Ecolodge</span>
          </div>
          <div className="flex gap-8 text-xs font-display uppercase tracking-widest">
            <a href="#" className="hover:text-white transition-colors">Về chúng tôi</a>
            <a href="#" className="hover:text-white transition-colors">Điều khoản</a>
            <a href="#" className="hover:text-white transition-colors">Liên hệ</a>
          </div>
          <p className="text-[10px]">&copy; 2026 Tà Giang Ecolodge. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<MainApp />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </Router>
  );
}
