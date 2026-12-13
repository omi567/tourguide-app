import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_COMPLAINTS,
  INITIAL_GUIDES,
  INITIAL_MESSAGES,
  INITIAL_PAYOUTS,
} from '../data/seedData';
import {
  Booking,
  ChatMessage,
  Complaint,
  DestinationName,
  Guide,
  GuideVerificationChecklist,
  LanguageOption,
  PaymentMethod,
  PayoutRecord,
  SpecialityOption,
  TouristUser,
  UserRole,
} from '../types';
import {
  addDaysISO,
  calculateBookingPrice,
  calculateCancellationRefund,
  sanitizeChatText,
  toISODate,
} from '../utils/formatters';

const STORAGE_KEY = 'tourguide_bd_state_v1';

interface PersistedState {
  guides: Guide[];
  bookings: Booking[];
  messages: ChatMessage[];
  complaints: Complaint[];
  payouts: PayoutRecord[];
  touristUser: TouristUser;
  authStage: 'welcome' | 'auth' | 'app';
  role: UserRole;
  currentGuideId: string | null;
}

const DEFAULT_TOURIST: TouristUser = {
  id: 'tourist-demo',
  name: 'Ayaan Karim',
  phone: '+880 1712-345678',
  email: 'ayaan.karim@example.com',
  authMethod: 'phone',
  nidStatus: 'unverified',
  emergencyContactName: 'Farzana Karim',
  emergencyContactPhone: '+880 1711-998877',
};

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (parsed && Array.isArray(parsed.guides) && parsed.guides.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data
  }
  return {
    guides: INITIAL_GUIDES,
    bookings: INITIAL_BOOKINGS,
    messages: INITIAL_MESSAGES,
    complaints: INITIAL_COMPLAINTS,
    payouts: INITIAL_PAYOUTS,
    touristUser: DEFAULT_TOURIST,
    authStage: 'welcome',
    role: 'tourist',
    currentGuideId: null,
  };
}

export interface NewBookingInput {
  guideId: string;
  startDate: string;
  days: number;
  travellers: number;
  messageToGuide: string;
  paymentMethod: PaymentMethod;
}

export interface GuideApplicationInput {
  name: string;
  nidName: string;
  phone: string;
  email: string;
  presentAddress: string;
  permanentAddress: string;
  emergencyContact: string;
  experienceYears: number;
  languages: LanguageOption[];
  serviceAreas: DestinationName[];
  specialities: SpecialityOption[];
  pricePerDay: number;
  bio: string;
  payoutMethod: 'bKash' | 'Nagad' | 'Bank Transfer';
  payoutAccountNumber: string;
  payoutAccountName: string;
  checklist: GuideVerificationChecklist;
}

interface AppStateContextValue {
  guides: Guide[];
  approvedGuides: Guide[];
  bookings: Booking[];
  messages: ChatMessage[];
  complaints: Complaint[];
  payouts: PayoutRecord[];
  touristUser: TouristUser;
  authStage: 'welcome' | 'auth' | 'app';
  role: UserRole;
  currentGuideId: string | null;
  currentGuide: Guide | null;
  setAuthStage: (stage: 'welcome' | 'auth' | 'app') => void;
  setRole: (role: UserRole) => void;
  loginTourist: (partial: Partial<TouristUser>) => void;
  updateTouristProfile: (updates: Partial<TouristUser>) => void;
  hasConfirmedBookingWithGuide: (guideId: string) => boolean;
  createBooking: (input: NewBookingInput) => Booking;
  cancelBooking: (bookingId: string, reason: string) => { refundAmount: number; refundPercent: number };
  markTourCompleted: (bookingId: string) => void;
  submitReview: (bookingId: string, guideId: string, rating: number, comment: string) => void;
  sendMessage: (guideId: string, rawText: string) => { masked: boolean };
  submitComplaint: (input: Omit<Complaint, 'id' | 'status' | 'createdAt'>) => Complaint;
  submitGuideApplication: (input: GuideApplicationInput) => Guide;
  simulateAdminApproval: (guideId: string) => void;
  adminApproveGuide: (guideId: string) => void;
  adminRejectGuide: (guideId: string, reason: string) => void;
  adminToggleSuspendGuide: (guideId: string) => void;
  adminResolveComplaint: (complaintId: string, note: string) => void;
  guideRespondToBooking: (bookingId: string, accept: boolean) => void;
  guideToggleDate: (guideId: string, isoDate: string) => void;
  simulateIncomingGuideBooking: (guideId: string) => void;
  resetDemoState: () => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const approvedGuides = useMemo(
    () => state.guides.filter((g) => g.verificationStatus === 'approved'),
    [state.guides]
  );

  const currentGuide = useMemo(
    () => state.guides.find((g) => g.id === state.currentGuideId) ?? null,
    [state.guides, state.currentGuideId]
  );

  const setAuthStage = (authStage: 'welcome' | 'auth' | 'app') =>
    setState((prev) => ({ ...prev, authStage }));

  const setRole = (role: UserRole) => setState((prev) => ({ ...prev, role }));

  const loginTourist = (partial: Partial<TouristUser>) => {
    setState((prev) => ({
      ...prev,
      touristUser: { ...prev.touristUser, ...partial },
      authStage: 'app',
      role: 'tourist',
    }));
  };

  const updateTouristProfile = (updates: Partial<TouristUser>) => {
    setState((prev) => ({
      ...prev,
      touristUser: { ...prev.touristUser, ...updates },
    }));
  };

  const hasConfirmedBookingWithGuide = (guideId: string) => {
    return state.bookings.some(
      (b) =>
        b.guideId === guideId &&
        (b.status === 'upcoming' || b.status === 'completed')
    );
  };

  const createBooking = (input: NewBookingInput): Booking => {
    const guide = state.guides.find((g) => g.id === input.guideId);
    if (!guide) {
      throw new Error('Guide not found');
    }
    const { subtotal, platformFee, totalAmount } = calculateBookingPrice(
      guide.pricePerDay,
      input.days
    );
    const id = `TG-BD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const todayIso = toISODate(new Date());

    const newBooking: Booking = {
      id,
      guideId: guide.id,
      touristId: state.touristUser.id,
      touristName: state.touristUser.name,
      destination: guide.destination,
      startDate: input.startDate,
      days: input.days,
      travellers: input.travellers,
      dailyRate: guide.pricePerDay,
      subtotal,
      platformFee,
      totalAmount,
      paymentMethod: input.paymentMethod,
      messageToGuide: input.messageToGuide.trim() || `Looking forward to exploring ${guide.destination}!`,
      status: 'upcoming',
      escrowStatus: 'held_in_escrow',
      createdAt: todayIso,
    };

    // Block booked dates on guide's 30-day calendar
    const [y, m, d] = input.startDate.split('-').map(Number);
    const startObj = new Date(y, m - 1, d);
    const bookedDates: string[] = [];
    for (let i = 0; i < input.days; i++) {
      bookedDates.push(addDaysISO(startObj, i));
    }

    const newPayout: PayoutRecord = {
      id: `PAY-${Math.floor(1000 + Math.random() * 9000)}`,
      guideId: guide.id,
      bookingId: id,
      amountBdt: subtotal,
      method: guide.payoutMethod,
      accountMask:
        guide.payoutAccountNumber.length >= 6
          ? `${guide.payoutAccountNumber.slice(0, 5)}•••${guide.payoutAccountNumber.slice(-3)}`
          : guide.payoutAccountNumber,
      status: 'Held in Escrow',
      date: todayIso,
    };

    const introMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      guideId: guide.id,
      sender: 'tourist',
      text: `Booking confirmed (${id}) for ${input.days} day(s) starting ${input.startDate}. ${newBooking.messageToGuide}`,
      timestamp: 'Just now',
    };

    const replyMsg: ChatMessage = {
      id: `msg-${Date.now() + 1}`,
      guideId: guide.id,
      sender: 'guide',
      text: `Thank you ${state.touristUser.name}! Your booking is confirmed and protected in escrow. My direct contact is now unlocked: ${guide.phone}. See you in ${guide.destination}!`,
      timestamp: 'Just now',
    };

    setState((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
      payouts: [newPayout, ...prev.payouts],
      messages: [...prev.messages, introMsg, replyMsg],
      guides: prev.guides.map((g) =>
        g.id === guide.id
          ? {
              ...g,
              unavailableDates: Array.from(new Set([...g.unavailableDates, ...bookedDates])),
            }
          : g
      ),
    }));

    return newBooking;
  };

  const cancelBooking = (bookingId: string, reason: string) => {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return { refundAmount: 0, refundPercent: 0 };

    const { refundAmount, refundPercent, isFreeCancellation } =
      calculateCancellationRefund(target);

    const [y, m, d] = target.startDate.split('-').map(Number);
    const startObj = new Date(y, m - 1, d);
    const freedDates: string[] = [];
    for (let i = 0; i < target.days; i++) {
      freedDates.push(addDaysISO(startObj, i));
    }

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'cancelled',
              escrowStatus: isFreeCancellation ? 'refunded_full' : 'refunded_partial',
              cancelledAt: toISODate(new Date()),
              cancellationReason: reason || 'Cancelled by tourist',
              refundAmount,
              refundPercent,
            }
          : b
      ),
      guides: prev.guides.map((g) =>
        g.id === target.guideId
          ? {
              ...g,
              unavailableDates: g.unavailableDates.filter((dt) => !freedDates.includes(dt)),
            }
          : g
      ),
      payouts: prev.payouts.filter((p) => p.bookingId !== bookingId),
    }));

    return { refundAmount, refundPercent };
  };

  const markTourCompleted = (bookingId: string) => {
    const target = state.bookings.find((b) => b.id === bookingId);
    if (!target) return;

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: 'completed',
              escrowStatus: 'releasing_24h',
              completedAt: toISODate(new Date()),
            }
          : b
      ),
      guides: prev.guides.map((g) =>
        g.id === target.guideId ? { ...g, completedTours: g.completedTours + 1 } : g
      ),
      payouts: prev.payouts.map((p) =>
        p.bookingId === bookingId ? { ...p, status: 'Releasing (24h)' } : p
      ),
    }));
  };

  const submitReview = (bookingId: string, guideId: string, rating: number, comment: string) => {
    const booking = state.bookings.find((b) => b.id === bookingId);
    // Strict rule: reviews only after completed booking
    if (!booking || booking.status !== 'completed') return;

    const newReview = {
      id: `rev-${Date.now()}`,
      guideId,
      bookingId,
      authorName: state.touristUser.name,
      rating,
      date: toISODate(new Date()),
      comment: comment.trim(),
    };

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, reviewed: true } : b
      ),
      guides: prev.guides.map((g) =>
        g.id === guideId ? { ...g, reviews: [newReview, ...g.reviews] } : g
      ),
    }));
  };

  const sendMessage = (guideId: string, rawText: string) => {
    const confirmed = state.bookings.some(
      (b) => b.guideId === guideId && (b.status === 'upcoming' || b.status === 'completed')
    );
    const { sanitized, hadBlockedContent } = sanitizeChatText(rawText, confirmed);
    const guide = state.guides.find((g) => g.id === guideId);

    const outgoing: ChatMessage = {
      id: `msg-${Date.now()}`,
      guideId,
      sender: 'tourist',
      text: sanitized,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      maskedWarning: hadBlockedContent,
    };

    setState((prev) => ({
      ...prev,
      messages: [...prev.messages, outgoing],
    }));

    // Simulated Guide Auto-Reply
    setTimeout(() => {
      const lower = rawText.toLowerCase();
      let replyRaw = '';
      if (!confirmed && (lower.includes('phone') || lower.includes('number') || lower.includes('whatsapp') || lower.includes('facebook'))) {
        replyRaw = `For your safety and mine, TourGuide hides direct phone numbers (+880 1700-000000) and social links until your booking is confirmed. Once you book, my full contact unlocks automatically!`;
      } else if (lower.includes('price') || lower.includes('cost') || lower.includes('discount')) {
        replyRaw = `My daily rate is ৳${guide?.pricePerDay.toLocaleString()} for up to a full day of guiding in ${guide?.destination}. Payments stay safely in escrow until 24h after the tour.`;
      } else if (lower.includes('itinerary') || lower.includes('plan') || lower.includes('place')) {
        replyRaw = `I can tailor the ${guide?.destination} route around your pace—starting around 8:30 AM and covering the top viewpoints plus trusted local food stops.`;
      } else {
        replyRaw = confirmed
          ? `Got it! Everything is set for your upcoming ${guide?.destination} tour. Feel free to call ${guide?.phone} if your arrival time changes.`
          : `Salam! Thanks for reaching out about ${guide?.destination}. Let me know your preferred dates and group size—happy to help plan!`;
      }

      const { sanitized: safeReply, hadBlockedContent: replyMasked } = sanitizeChatText(
        replyRaw,
        confirmed
      );

      const incoming: ChatMessage = {
        id: `msg-${Date.now() + 2}`,
        guideId,
        sender: 'guide',
        text: safeReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        maskedWarning: replyMasked,
      };

      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, incoming],
      }));
    }, 650);

    return { masked: hadBlockedContent };
  };

  const submitComplaint = (input: Omit<Complaint, 'id' | 'status' | 'createdAt'>) => {
    const newComplaint: Complaint = {
      ...input,
      id: `CMP-${Math.floor(1000 + Math.random() * 9000)}`,
      status: 'open',
      createdAt: toISODate(new Date()),
    };
    setState((prev) => ({
      ...prev,
      complaints: [newComplaint, ...prev.complaints],
    }));
    return newComplaint;
  };

  const submitGuideApplication = (input: GuideApplicationInput): Guide => {
    const parts = input.name.trim().split(/\s+/);
    const initials =
      parts.length >= 2
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : input.name.slice(0, 2).toUpperCase();

    const id = state.currentGuideId ?? `guide-user-${Date.now()}`;
    const newGuide: Guide = {
      id,
      name: input.name.trim(),
      nidName: input.nidName.trim(),
      initials,
      avatarBg: '#0E7C6B',
      destination: input.serviceAreas[0] ?? 'Old Dhaka',
      serviceAreas: input.serviceAreas,
      languages: input.languages,
      specialities: input.specialities,
      experienceYears: input.experienceYears,
      completedTours: 0,
      pricePerDay: input.pricePerDay,
      badge: input.checklist.bpcCertificateUploaded ? 'Certified Guide' : 'ID Verified',
      unavailableDates: [],
      bio: input.bio.trim(),
      reviews: [],
      verificationStatus: 'pending',
      bpcCertified: input.checklist.bpcCertificateUploaded,
      phone: input.phone,
      email: input.email,
      presentAddress: input.presentAddress,
      permanentAddress: input.permanentAddress,
      emergencyContact: input.emergencyContact,
      payoutMethod: input.payoutMethod,
      payoutAccountNumber: input.payoutAccountNumber,
      payoutAccountName: input.payoutAccountName,
      checklist: input.checklist,
      submittedAt: toISODate(new Date()),
      isCurrentUserGuide: true,
    };

    setState((prev) => {
      const exists = prev.guides.some((g) => g.id === id);
      return {
        ...prev,
        currentGuideId: id,
        guides: exists
          ? prev.guides.map((g) => (g.id === id ? newGuide : g))
          : [newGuide, ...prev.guides],
      };
    });

    return newGuide;
  };

  const approveGuideLogic = (guideId: string) => {
    setState((prev) => ({
      ...prev,
      guides: prev.guides.map((g) =>
        g.id === guideId
          ? {
              ...g,
              verificationStatus: 'approved',
              rejectionReason: undefined,
              badge: g.checklist.bpcCertificateUploaded ? 'Certified Guide' : 'ID Verified',
              bpcCertified: g.checklist.bpcCertificateUploaded,
            }
          : g
      ),
    }));
  };

  const simulateAdminApproval = (guideId: string) => approveGuideLogic(guideId);
  const adminApproveGuide = (guideId: string) => approveGuideLogic(guideId);

  const adminRejectGuide = (guideId: string, reason: string) => {
    setState((prev) => ({
      ...prev,
      guides: prev.guides.map((g) =>
        g.id === guideId
          ? {
              ...g,
              verificationStatus: 'rejected',
              rejectionReason: reason.trim() || 'Document verification mismatch',
            }
          : g
      ),
    }));
  };

  const adminToggleSuspendGuide = (guideId: string) => {
    setState((prev) => ({
      ...prev,
      guides: prev.guides.map((g) => {
        if (g.id !== guideId) return g;
        return {
          ...g,
          verificationStatus: g.verificationStatus === 'suspended' ? 'approved' : 'suspended',
        };
      }),
    }));
  };

  const adminResolveComplaint = (complaintId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      complaints: prev.complaints.map((c) =>
        c.id === complaintId
          ? {
              ...c,
              status: 'resolved',
              resolutionNote: note.trim() || 'Resolved by TourGuide Trust & Safety team.',
            }
          : c
      ),
    }));
  };

  const guideRespondToBooking = (bookingId: string, accept: boolean) => {
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) => {
        if (b.id !== bookingId) return b;
        if (accept) {
          return { ...b, status: 'upcoming', escrowStatus: 'held_in_escrow' };
        }
        return {
          ...b,
          status: 'cancelled',
          escrowStatus: 'refunded_full',
          cancelledAt: toISODate(new Date()),
          cancellationReason: 'Declined by guide (100% refund)',
          refundAmount: b.totalAmount,
          refundPercent: 100,
        };
      }),
    }));
  };

  const guideToggleDate = (guideId: string, isoDate: string) => {
    setState((prev) => ({
      ...prev,
      guides: prev.guides.map((g) => {
        if (g.id !== guideId) return g;
        const exists = g.unavailableDates.includes(isoDate);
        return {
          ...g,
          unavailableDates: exists
            ? g.unavailableDates.filter((d) => d !== isoDate)
            : [...g.unavailableDates, isoDate],
        };
      }),
    }));
  };

  const simulateIncomingGuideBooking = (guideId: string) => {
    const guide = state.guides.find((g) => g.id === guideId);
    if (!guide) return;
    const { subtotal, platformFee, totalAmount } = calculateBookingPrice(guide.pricePerDay, 2);
    const id = `TG-BD-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newReq: Booking = {
      id,
      guideId,
      touristId: 'tourist-guest-2',
      touristName: 'Dr. Mahmud Hasan',
      destination: guide.destination,
      startDate: addDaysISO(new Date(), 5),
      days: 2,
      travellers: 3,
      dailyRate: guide.pricePerDay,
      subtotal,
      platformFee,
      totalAmount,
      paymentMethod: 'Nagad',
      messageToGuide: 'Family trip with elders. Looking for an easy-paced cultural & scenic itinerary.',
      status: 'pending_guide',
      escrowStatus: 'held_in_escrow',
      createdAt: toISODate(new Date()),
    };
    const payout: PayoutRecord = {
      id: `PAY-${Math.floor(1000 + Math.random() * 9000)}`,
      guideId,
      bookingId: id,
      amountBdt: subtotal,
      method: guide.payoutMethod,
      accountMask: guide.payoutAccountNumber.slice(0, 5) + '•••',
      status: 'Held in Escrow',
      date: toISODate(new Date()),
    };
    setState((prev) => ({
      ...prev,
      bookings: [newReq, ...prev.bookings],
      payouts: [payout, ...prev.payouts],
    }));
  };

  const resetDemoState = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      guides: INITIAL_GUIDES,
      bookings: INITIAL_BOOKINGS,
      messages: INITIAL_MESSAGES,
      complaints: INITIAL_COMPLAINTS,
      payouts: INITIAL_PAYOUTS,
      touristUser: DEFAULT_TOURIST,
      authStage: 'welcome',
      role: 'tourist',
      currentGuideId: null,
    });
  };

  return (
    <AppStateContext.Provider
      value={{
        guides: state.guides,
        approvedGuides,
        bookings: state.bookings,
        messages: state.messages,
        complaints: state.complaints,
        payouts: state.payouts,
        touristUser: state.touristUser,
        authStage: state.authStage,
        role: state.role,
        currentGuideId: state.currentGuideId,
        currentGuide,
        setAuthStage,
        setRole,
        loginTourist,
        updateTouristProfile,
        hasConfirmedBookingWithGuide,
        createBooking,
        cancelBooking,
        markTourCompleted,
        submitReview,
        sendMessage,
        submitComplaint,
        submitGuideApplication,
        simulateAdminApproval,
        adminApproveGuide,
        adminRejectGuide,
        adminToggleSuspendGuide,
        adminResolveComplaint,
        guideRespondToBooking,
        guideToggleDate,
        simulateIncomingGuideBooking,
        resetDemoState,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export function useAppState(): AppStateContextValue {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
}
