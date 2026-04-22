import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { TokenRulesConfig, DEFAULT_RULES_CONFIG } from '../utils/tokenCalculator';
import { checkCabinAvailability } from '../utils/availability';
import { auth, db } from '../firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { collection, doc, onSnapshot, setDoc, updateDoc, addDoc, getDoc } from 'firebase/firestore';

export type Tier = 0 | 1 | 2 | 3 | 4;

export interface Member {
  id: string;
  name: string;
  email: string;
  tier: Tier;
  tokenBalance: number;
  created_at?: string;
}

export interface Booking {
  id: string;
  memberId: string;
  cabinId: number;
  checkIn: string;
  checkOut: string;
  services: { serviceId: string; quantity: number }[];
  totalTokens: number;
  status: 'confirmed' | 'cancelled' | 'pending_payment';
  createdAt: string;
  tierId?: number; // Optional metadata for token purchases
}

interface AppDataContextType {
  rulesConfig: TokenRulesConfig;
  updateRulesConfig: (config: TokenRulesConfig) => Promise<void>;
  members: Member[];
  updateMemberTier: (id: string, tier: Tier) => Promise<void>;
  updateMemberTokens: (id: string, delta: number) => Promise<void>;
  bookings: Booking[];
  addBooking: (booking: Omit<Booking, 'id' | 'createdAt'>) => Promise<void>;
  cancelBooking: (id: string) => Promise<void>;
  updateBookingStatus: (id: string, newStatus: 'confirmed' | 'cancelled' | 'pending_payment') => Promise<void>;
  activeMemberId: string | null;
  isLoading: boolean;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export const AppDataProvider = ({ children }: { children: ReactNode }) => {
  const [rulesConfig, setRulesConfig] = useState<TokenRulesConfig>(DEFAULT_RULES_CONFIG);
  const [members, setMembers] = useState<Member[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [activeMemberId, setActiveMemberId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Auth Listener & User Profile creation
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        setActiveMemberId(firebaseUser.uid);
        // Check if user exists in Firestore
        const userRef = doc(db, 'users', firebaseUser.uid);
        const userSnap = await getDoc(userRef);
        // Relying on AuthModal for profile initialization to prevent race conditions.
      } else {
        setActiveMemberId(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribeAuth();
  }, []);

  // 2. Sync Global Rules
  useEffect(() => {
    const rulesRef = doc(db, 'rules', 'globalConfig');
    const unsubscribeRules = onSnapshot(rulesRef, (docSnap) => {
      if (docSnap.exists()) {
        setRulesConfig(docSnap.data() as TokenRulesConfig);
      } else {
        // Init default if doesn't exist
        setDoc(rulesRef, DEFAULT_RULES_CONFIG);
      }
    });

    return () => unsubscribeRules();
  }, []);

  // 3. Sync Users Collection (For Admin & Active User checking)
  useEffect(() => {
    const usersRef = collection(db, 'users');
    const unsubscribeUsers = onSnapshot(usersRef, (snapshot) => {
      const usersData: Member[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        usersData.push({
          id: doc.id,
          name: data.display_name,
          email: data.email,
          tier: data.membership_tier,
          tokenBalance: data.token_balance,
          created_at: data.created_at
        });
      });
      setMembers(usersData);
    });

    return () => unsubscribeUsers();
  }, []);

  // 4. Sync Bookings Collection
  useEffect(() => {
    const bookingsRef = collection(db, 'bookings');
    const unsubscribeBookings = onSnapshot(bookingsRef, (snapshot) => {
      const bookingsData: Booking[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        bookingsData.push({
          id: doc.id,
          ...data
        } as Booking);
      });
      setBookings(bookingsData.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    });

    return () => unsubscribeBookings();
  }, []);

  // Mutations
  const updateRulesConfig = async (config: TokenRulesConfig) => {
    const rulesRef = doc(db, 'rules', 'globalConfig');
    await setDoc(rulesRef, config);
  };

  const updateMemberTokens = async (id: string, delta: number) => {
    const member = members.find(m => m.id === id);
    if (!member) return;
    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, { token_balance: member.tokenBalance + delta });
  };
  
  const updateMemberTier = async (id: string, tier: Tier) => {
    const member = members.find(m => m.id === id);
    if (!member) return;
    const userRef = doc(db, 'users', id);
    await updateDoc(userRef, { membership_tier: tier });
  };

  const addBooking = async (bookingData: Omit<Booking, 'id' | 'createdAt'>) => {
    // 1. Validation Check (Skip for Token Purchases where cabinId is -1)
    if (bookingData.cabinId !== -1) {
      const isAvailable = checkCabinAvailability(
        bookingData.cabinId, 
        bookingData.checkIn, 
        bookingData.checkOut, 
        bookings
      );

      if (!isAvailable) {
        throw new Error("Rất tiếc, phòng này đã có khách đặt vào ngày bạn chọn.");
      }
    }

    const bookingsRef = collection(db, 'bookings');
    await addDoc(bookingsRef, {
      ...bookingData,
      createdAt: new Date().toISOString()
    });
    
    // Deduct tokens ONLY for actual cabin reservations (not purchases)
    if (bookingData.cabinId !== -1) {
      await updateMemberTokens(bookingData.memberId, -bookingData.totalTokens);
    }
  };

  const cancelBooking = async (id: string) => {
    const booking = bookings.find(b => b.id === id);
    if (!booking || booking.status === 'cancelled') return;
    
    const bookingRef = doc(db, 'bookings', id);
    await updateDoc(bookingRef, { status: 'cancelled' });
    
    // Refund tokens ONLY for actual cabin reservations
    if (booking.cabinId !== -1) {
      await updateMemberTokens(booking.memberId, booking.totalTokens);
    }
  };

  const updateBookingStatus = async (id: string, newStatus: 'confirmed' | 'cancelled' | 'pending_payment') => {
    const bookingRef = doc(db, 'bookings', id);
    await updateDoc(bookingRef, { status: newStatus });
  };

  return (
    <AppDataContext.Provider value={{
      rulesConfig,
      updateRulesConfig,
      members,
      updateMemberTier,
      updateMemberTokens,
      bookings,
      addBooking,
      cancelBooking,
      updateBookingStatus,
      activeMemberId,
      isLoading
    }}>
      {children}
    </AppDataContext.Provider>
  );
};

export const useAppData = () => {
  const context = useContext(AppDataContext);
  if (!context) throw new Error('useAppData must be used within AppDataProvider');
  return context;
};
