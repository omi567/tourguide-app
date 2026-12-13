import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  CreditCard,
  Lock,
  MessageSquare,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { Booking, Guide, PaymentMethod } from '../types';
import {
  addDaysISO,
  calculateBookingPrice,
  formatBDT,
  formatDateReadable,
  getNext30Days,
} from '../utils/formatters';
import { GuideAvatar, MobileHeader, TrustBadgeInline } from './SharedUI';

export const BookingCheckoutFlow: React.FC<{
  guide: Guide;
  initialStartDate?: string;
  onBack: () => void;
  onCompleteToBookings: () => void;
  onMessageGuide: (guide: Guide) => void;
}> = ({ guide, initialStartDate, onBack, onCompleteToBookings, onMessageGuide }) => {
  const { createBooking } = useAppState();
  const days30 = useMemo(() => getNext30Days(), []);
  const firstOpen = days30.find((d) => !guide.unavailableDates.includes(d.iso))?.iso ?? days30[0].iso;

  const [step, setStep] = useState<'details' | 'payment' | 'confirmed'>('details');
  const [startDate, setStartDate] = useState<string>(
    initialStartDate && !guide.unavailableDates.includes(initialStartDate)
      ? initialStartDate
      : firstOpen
  );
  const [days, setDays] = useState<number>(2);
  const [travellers, setTravellers] = useState<number>(2);
  const [messageToGuide, setMessageToGuide] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('bKash');
  const [walletNumber, setWalletNumber] = useState<string>('01712345678');
  const [walletPin, setWalletPin] = useState<string>('2468');
  const [cardNumber, setCardNumber] = useState<string>('4532 •••• •••• 8814');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [error, setError] = useState<string>('');

  const { subtotal, platformFee, totalAmount } = calculateBookingPrice(guide.pricePerDay, days);

  // Check if any day in the selected consecutive span is unavailable
  const spanConflicts = useMemo(() => {
    const [y, m, d] = startDate.split('-').map(Number);
    const startObj = new Date(y, m - 1, d);
    const conflicts: string[] = [];
    for (let i = 0; i < days; i++) {
      const iso = addDaysISO(startObj, i);
      if (guide.unavailableDates.includes(iso)) {
        conflicts.push(iso);
      }
    }
    return conflicts;
  }, [startDate, days, guide.unavailableDates]);

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (spanConflicts.length > 0) {
      setError(`Guide is unavailable on ${formatDateReadable(spanConflicts[0])}. Choose another date or fewer days.`);
      return;
    }
    setStep('payment');
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (paymentMethod !== 'Card' && walletNumber.replace(/\D/g, '').length < 10) {
      setError(`Enter a valid 11-digit ${paymentMethod} wallet number.`);
      return;
    }
    const created = createBooking({
      guideId: guide.id,
      startDate,
      days,
      travellers,
      messageToGuide,
      paymentMethod,
    });
    setConfirmedBooking(created);
    setStep('confirmed');
  };

  if (step === 'confirmed' && confirmedBooking) {
    return (
      <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
        <MobileHeader title="Booking Confirmed" />

        <div className="flex-1 p-4 space-y-4">
          <div className="bg-white rounded-2xl border border-emerald-200 p-5 text-center space-y-2.5">
            <div className="w-14 h-14 rounded-2xl bg-[#15803D]/10 text-[#15803D] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-lg font-bold text-[#111827]">Tour Booked Successfully</h2>
            <p className="text-xs text-slate-600">
              Booking ID:{' '}
              <span className="font-mono font-semibold text-[#111827]">{confirmedBooking.id}</span>
            </p>
            <p className="text-xs text-[#15803D] font-medium">
              Held safely in Escrow · Released to guide 24h after tour
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3 text-sm">
            <h3 className="text-xs font-semibold text-slate-500">Official Receipt</h3>
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <GuideAvatar initials={guide.initials} bg={guide.avatarBg} badge={guide.badge} size="sm" />
              <div>
                <p className="font-semibold text-[#111827]">{guide.name}</p>
                <p className="text-xs text-slate-500">{guide.destination}</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Start Date</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  {formatDateReadable(confirmedBooking.startDate)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Duration & Group</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  {confirmedBooking.days} day(s) · {confirmedBooking.travellers} traveller(s)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">
                  Guide Fee ({formatBDT(confirmedBooking.dailyRate)} × {confirmedBooking.days})
                </span>
                <span className="font-medium text-[#111827] tabular-nums">
                  {formatBDT(confirmedBooking.subtotal)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Platform Fee (5%)</span>
                <span className="font-medium text-[#111827] tabular-nums">
                  {formatBDT(confirmedBooking.platformFee)}
                </span>
              </div>
              <div className="h-px bg-slate-100 my-1" />
              <div className="flex justify-between text-sm font-bold text-[#111827]">
                <span>Total Paid ({confirmedBooking.paymentMethod})</span>
                <span className="text-[#0E7C6B] tabular-nums">
                  {formatBDT(confirmedBooking.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            <button
              type="button"
              onClick={onCompleteToBookings}
              className="w-full h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold"
            >
              View My Bookings
            </button>
            <button
              type="button"
              onClick={() => onMessageGuide(guide)}
              className="w-full h-12 rounded-xl border border-slate-200 bg-white text-[#111827] text-sm font-semibold flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-[#0E7C6B]" />
              <span>Message {guide.name.split(' ')[0]}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (step === 'payment') {
    return (
      <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
        <MobileHeader title="Escrow Checkout" onBack={() => setStep('details')} />

        <form onSubmit={handleConfirmPayment} className="flex-1 p-4 space-y-4 pb-8">
          {/* Escrow Explanation */}
          <div className="bg-emerald-50/90 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#15803D]">TourGuide Escrow Protection</p>
              <p className="text-xs text-slate-700 leading-relaxed">
                Your payment of <span className="font-semibold">{formatBDT(totalAmount)}</span> is held safely in escrow and only released to {guide.name} <span className="font-semibold">24 hours after your tour finishes</span>. Free cancellation 48+ hours ahead.
              </p>
            </div>
          </div>

          {/* Method Selection */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
            <h3 className="text-xs font-semibold text-slate-500">Select Payment Method</h3>
            <div className="grid grid-cols-3 gap-2">
              {(['bKash', 'Nagad', 'Card'] as PaymentMethod[]).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`h-12 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-0.5 transition-colors ${
                    paymentMethod === method
                      ? 'border-[#0E7C6B] bg-[#0E7C6B]/10 text-[#0E7C6B]'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  {method === 'Card' ? (
                    <CreditCard className="w-4 h-4" />
                  ) : (
                    <Smartphone className="w-4 h-4" />
                  )}
                  <span>{method}</span>
                </button>
              ))}
            </div>

            {paymentMethod === 'Card' ? (
              <div className="space-y-2.5 pt-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Card Number (Visa / Mastercard)</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-[#0E7C6B]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    defaultValue="09/28"
                    aria-label="Expiry"
                    className="h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                  <input
                    type="password"
                    defaultValue="412"
                    aria-label="CVV"
                    className="h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2.5 pt-2">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {paymentMethod} Account Number
                  </label>
                  <input
                    type="tel"
                    value={walletNumber}
                    onChange={(e) => setWalletNumber(e.target.value)}
                    placeholder="01712345678"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-[#0E7C6B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Mock {paymentMethod} Verification Code
                  </label>
                  <input
                    type="password"
                    value={walletPin}
                    onChange={(e) => setWalletPin(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums focus:outline-none focus:border-[#0E7C6B]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Guide Subtotal ({days}d × {formatBDT(guide.pricePerDay)})</span>
              <span className="font-medium text-[#111827] tabular-nums">{formatBDT(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Platform Service Fee (5%)</span>
              <span className="font-medium text-[#111827] tabular-nums">{formatBDT(platformFee)}</span>
            </div>
            <div className="h-px bg-slate-100 my-1" />
            <div className="flex justify-between text-sm font-bold text-[#111827]">
              <span>Payable Now</span>
              <span className="text-[#0E7C6B] tabular-nums">{formatBDT(totalAmount)}</span>
            </div>
          </div>

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
          >
            <Lock className="w-4 h-4" />
            <span>Pay {formatBDT(totalAmount)} via {paymentMethod}</span>
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader title="Book Tour Guide" onBack={onBack} />

      <form onSubmit={handleProceedToPayment} className="flex-1 p-4 space-y-4 pb-8">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center gap-3">
          <GuideAvatar initials={guide.initials} bg={guide.avatarBg} badge={guide.badge} size="md" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-[#111827] truncate">{guide.name}</p>
            <TrustBadgeInline badge={guide.badge} />
          </div>
          <p className="text-sm font-bold text-[#0E7C6B] tabular-nums">
            {formatBDT(guide.pricePerDay)}/d
          </p>
        </div>

        {/* Date Picker from Next 30 Days */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#0E7C6B]" />
              <span>Select Start Date</span>
            </label>
            <span className="text-xs font-medium text-[#0E7C6B]">
              {formatDateReadable(startDate)}
            </span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {days30.map((d) => {
              const busy = guide.unavailableDates.includes(d.iso);
              const selected = startDate === d.iso;
              return (
                <button
                  key={d.iso}
                  type="button"
                  disabled={busy}
                  onClick={() => setStartDate(d.iso)}
                  className={`min-w-[54px] py-2 px-1.5 rounded-xl border text-center shrink-0 transition-colors ${
                    busy
                      ? 'bg-slate-100 border-slate-200 text-slate-400 line-through cursor-not-allowed'
                      : selected
                      ? 'bg-[#0E7C6B] border-[#0E7C6B] text-white'
                      : 'bg-white border-slate-200 text-[#111827] hover:border-[#0E7C6B]'
                  }`}
                >
                  <p className={`text-[10px] ${selected ? 'text-white/80' : 'text-slate-500'}`}>
                    {d.weekday}
                  </p>
                  <p className="text-xs font-semibold tabular-nums">{d.dayNum}</p>
                  <p className={`text-[10px] ${selected ? 'text-white/80' : 'text-slate-400'}`}>
                    {d.monthShort}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Days & Travellers */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-2">Number of Days</label>
            <div className="flex items-center justify-between h-11 px-2 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setDays((d) => Math.max(1, d - 1))}
                className="w-8 h-8 rounded-lg bg-slate-100 text-sm font-bold text-[#111827]"
              >
                -
              </button>
              <span className="text-sm font-semibold tabular-nums">{days}</span>
              <button
                type="button"
                onClick={() => setDays((d) => Math.min(7, d + 1))}
                className="w-8 h-8 rounded-lg bg-slate-100 text-sm font-bold text-[#111827]"
              >
                +
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#111827] mb-2 flex items-center gap-1">
              <Users className="w-3.5 h-3.5 text-[#0E7C6B]" />
              <span>Travellers</span>
            </label>
            <div className="flex items-center justify-between h-11 px-2 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setTravellers((t) => Math.max(1, t - 1))}
                className="w-8 h-8 rounded-lg bg-slate-100 text-sm font-bold text-[#111827]"
              >
                -
              </button>
              <span className="text-sm font-semibold tabular-nums">{travellers}</span>
              <button
                type="button"
                onClick={() => setTravellers((t) => Math.min(10, t + 1))}
                className="w-8 h-8 rounded-lg bg-slate-100 text-sm font-bold text-[#111827]"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* Message to Guide */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2">
          <label className="block text-xs font-semibold text-[#111827]">
            Message to Guide (Optional)
          </label>
          <textarea
            rows={3}
            value={messageToGuide}
            onChange={(e) => setMessageToGuide(e.target.value)}
            placeholder={`Share your arrival time, interests, or dietary notes for ${guide.destination}...`}
            className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E7C6B]"
          />
        </div>

        {/* Price Summary */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2 text-xs">
          <h3 className="font-semibold text-[#111827] text-sm pb-1">Price Summary</h3>
          <div className="flex justify-between">
            <span className="text-slate-600">
              {formatBDT(guide.pricePerDay)} × {days} day(s)
            </span>
            <span className="font-medium text-[#111827] tabular-nums">{formatBDT(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Platform Fee (5%)</span>
            <span className="font-medium text-[#111827] tabular-nums">{formatBDT(platformFee)}</span>
          </div>
          <div className="h-px bg-slate-100 my-1" />
          <div className="flex justify-between text-sm font-bold text-[#111827]">
            <span>Total</span>
            <span className="text-[#0E7C6B] tabular-nums">{formatBDT(totalAmount)}</span>
          </div>
        </div>

        {error && <p className="text-xs font-medium text-red-600 px-1">{error}</p>}

        <button
          type="submit"
          className="w-full h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold transition-colors"
        >
          Continue to Payment · {formatBDT(totalAmount)}
        </button>
      </form>
    </div>
  );
};
