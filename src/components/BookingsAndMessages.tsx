import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Lock,
  MessageSquare,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  Unlock,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { Booking, Guide } from '../types';
import {
  calculateCancellationRefund,
  formatBDT,
  formatDateReadable,
} from '../utils/formatters';
import { GuideAvatar, MobileHeader } from './SharedUI';

export const MyBookingsScreen: React.FC<{
  onOpenChat: (guide: Guide) => void;
  onReportProblem: (booking: Booking) => void;
  onSelectGuide: (guide: Guide) => void;
}> = ({ onOpenChat, onReportProblem, onSelectGuide }) => {
  const { bookings, guides, cancelBooking, markTourCompleted, submitReview } = useAppState();
  const [tab, setTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');
  const [cancelModalBooking, setCancelModalBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [reviewModalBooking, setReviewModalBooking] = useState<Booking | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  const filteredBookings = useMemo(() => {
    if (tab === 'upcoming') {
      return bookings.filter((b) => b.status === 'upcoming' || b.status === 'pending_guide');
    }
    return bookings.filter((b) => b.status === tab);
  }, [bookings, tab]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  const handleConfirmCancel = () => {
    if (!cancelModalBooking) return;
    const { refundAmount, refundPercent } = cancelBooking(
      cancelModalBooking.id,
      cancelReason || 'Plans changed'
    );
    setCancelModalBooking(null);
    setCancelReason('');
    setTab('cancelled');
    showToast(`Booking cancelled. ${refundPercent}% refund (${formatBDT(refundAmount)}) initiated.`);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewModalBooking || !reviewComment.trim()) return;
    submitReview(
      reviewModalBooking.id,
      reviewModalBooking.guideId,
      reviewRating,
      reviewComment
    );
    setReviewModalBooking(null);
    setReviewComment('');
    setReviewRating(5);
    showToast('Review published on the guide profile!');
  };

  return (
    <div className="pb-6">
      <MobileHeader title="My Bookings" />

      <div className="p-4 space-y-4">
        {toastMsg && (
          <div className="p-3 rounded-xl bg-[#15803D] text-white text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="grid grid-cols-3 p-1 bg-slate-200/70 rounded-xl">
          {(['upcoming', 'completed', 'cancelled'] as const).map((t) => {
            const count =
              t === 'upcoming'
                ? bookings.filter((b) => b.status === 'upcoming' || b.status === 'pending_guide').length
                : bookings.filter((b) => b.status === t).length;
            return (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`h-10 rounded-lg text-xs font-semibold capitalize transition-colors ${
                  tab === t ? 'bg-white text-[#111827] shadow-xs' : 'text-slate-600'
                }`}
              >
                {t} ({count})
              </button>
            );
          })}
        </div>

        {filteredBookings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-2">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-[#111827]">No {tab} bookings</p>
            <p className="text-xs text-slate-500">
              Your {tab} tours across Bangladesh will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBookings.map((booking) => {
              const guide = guides.find((g) => g.id === booking.guideId);
              if (!guide) return null;

              return (
                <div
                  key={booking.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectGuide(guide)}
                      className="flex items-center gap-3 text-left min-w-0"
                    >
                      <GuideAvatar
                        initials={guide.initials}
                        bg={guide.avatarBg}
                        badge={guide.badge}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#111827] truncate">
                          {guide.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {booking.destination} · {booking.id}
                        </p>
                      </div>
                    </button>

                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-[#0E7C6B] tabular-nums">
                        {formatBDT(booking.totalAmount)}
                      </p>
                      <p className="text-[11px] text-slate-500">{booking.paymentMethod}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 rounded-xl p-2.5">
                    <div>
                      <span className="text-slate-500">Tour Dates</span>
                      <p className="font-medium text-[#111827] tabular-nums">
                        {formatDateReadable(booking.startDate)} ({booking.days}d)
                      </p>
                    </div>
                    <div>
                      <span className="text-slate-500">Escrow Status</span>
                      <p className="font-medium text-[#0E7C6B]">
                        {booking.escrowStatus === 'held_in_escrow'
                          ? 'Held Safely'
                          : booking.escrowStatus === 'releasing_24h'
                          ? 'Releasing in 24h'
                          : booking.escrowStatus === 'released'
                          ? 'Released to Guide'
                          : booking.escrowStatus === 'refunded_full'
                          ? `100% Refund (${formatBDT(booking.refundAmount ?? booking.totalAmount)})`
                          : `50% Refund (${formatBDT(booking.refundAmount ?? 0)})`}
                      </p>
                    </div>
                  </div>

                  {booking.status === 'upcoming' && (
                    <div className="space-y-2 pt-1">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenChat(guide)}
                          className="h-10 rounded-xl border border-slate-200 text-xs font-semibold text-[#111827] flex items-center justify-center gap-1.5 hover:bg-slate-50"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-[#0E7C6B]" />
                          <span>Message</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            markTourCompleted(booking.id);
                            setTab('completed');
                            showToast('Tour marked completed! Escrow releases in 24 hours. You can now write a review.');
                          }}
                          className="h-10 rounded-xl bg-[#0E7C6B] text-white text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#0B5E54]"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Mark Completed</span>
                        </button>
                      </div>
                      <div className="flex items-center justify-between pt-1 text-xs">
                        <button
                          type="button"
                          onClick={() => setCancelModalBooking(booking)}
                          className="text-red-600 font-medium hover:underline py-1"
                        >
                          Cancel Booking
                        </button>
                        <button
                          type="button"
                          onClick={() => onReportProblem(booking)}
                          className="text-slate-500 hover:text-[#111827] py-1"
                        >
                          Report a Problem
                        </button>
                      </div>
                    </div>
                  )}

                  {booking.status === 'completed' && (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      {booking.reviewed ? (
                        <span className="text-xs font-medium text-[#15803D] inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Review Published
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setReviewModalBooking(booking)}
                          className="h-10 px-4 rounded-xl bg-[#0E7C6B] text-white text-xs font-semibold flex items-center gap-1.5"
                        >
                          <Star className="w-3.5 h-3.5" />
                          <span>Write a Review</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onReportProblem(booking)}
                        className="text-xs text-slate-500 hover:text-[#111827] py-2"
                      >
                        Report a Problem
                      </button>
                    </div>
                  )}

                  {booking.status === 'cancelled' && booking.cancellationReason && (
                    <p className="text-xs text-slate-500">
                      Reason: {booking.cancellationReason}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Cancellation Policy Modal */}
      {cancelModalBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-[420px] bg-white rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-base font-bold text-[#111827]">Cancel Booking</h3>
            </div>

            {(() => {
              const calc = calculateCancellationRefund(cancelModalBooking);
              return (
                <div
                  className={`p-3.5 rounded-2xl border text-xs space-y-1.5 ${
                    calc.isFreeCancellation
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-amber-50 border-amber-200'
                  }`}
                >
                  <p className="font-bold text-[#111827]">
                    {calc.isFreeCancellation
                      ? 'Free Cancellation (48+ Hours Notice) — 100% Refund'
                      : 'Late Cancellation (Under 48 Hours) — 50% Refund'}
                  </p>
                  <p className="text-slate-600 tabular-nums">
                    Time until tour start: ~{calc.hoursRemaining} hours
                  </p>
                  <p className="text-sm font-bold text-[#0E7C6B] tabular-nums pt-1">
                    Refund Amount: {formatBDT(calc.refundAmount)} ({calc.refundPercent}%)
                  </p>
                </div>
              );
            })()}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Reason for Cancellation
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Travel dates shifted"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E7C6B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setCancelModalBooking(null)}
                className="h-11 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
              >
                Keep Booking
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="h-11 rounded-xl bg-red-600 text-white text-xs font-semibold"
              >
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Write Review Modal (only for completed bookings) */}
      {reviewModalBooking && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <form
            onSubmit={handleSubmitReview}
            className="w-full max-w-[420px] bg-white rounded-3xl p-5 space-y-4"
          >
            <div>
              <h3 className="text-base font-bold text-[#111827]">Review Your Tour</h3>
              <p className="text-xs text-slate-500">
                Only verified tourists with completed tours can review guides.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">Rating</label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1.5"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= reviewRating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Share your experience
              </label>
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="How was the itinerary, safety, and local insight?"
                className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E7C6B]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setReviewModalBooking(null)}
                className="h-11 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-11 rounded-xl bg-[#0E7C6B] text-white text-xs font-semibold"
              >
                Publish Review
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export const MessagesScreen: React.FC<{
  activeGuideId: string | null;
  onSelectGuideThread: (guideId: string | null) => void;
  onBookGuide: (guide: Guide) => void;
}> = ({ activeGuideId, onSelectGuideThread, onBookGuide }) => {
  const {
    guides,
    approvedGuides,
    messages,
    sendMessage,
    hasConfirmedBookingWithGuide,
  } = useAppState();
  const [draft, setDraft] = useState('');
  const [maskedNotice, setMaskedNotice] = useState(false);

  const threadGuides = useMemo(() => {
    const ids = new Set<string>(messages.map((m) => m.guideId));
    if (activeGuideId) ids.add(activeGuideId);
    return Array.from(ids)
      .map((id) => guides.find((g) => g.id === id))
      .filter((g): g is Guide => Boolean(g));
  }, [messages, guides, activeGuideId]);

  const activeGuide = activeGuideId
    ? guides.find((g) => g.id === activeGuideId) ?? null
    : null;

  if (activeGuide) {
    const confirmed = hasConfirmedBookingWithGuide(activeGuide.id);
    const threadMessages = messages.filter((m) => m.guideId === activeGuide.id);

    const handleSend = (e: React.FormEvent) => {
      e.preventDefault();
      if (!draft.trim()) return;
      const { masked } = sendMessage(activeGuide.id, draft.trim());
      setDraft('');
      if (masked) {
        setMaskedNotice(true);
        setTimeout(() => setMaskedNotice(false), 4500);
      }
    };

    return (
      <div className="flex flex-col min-h-[calc(100dvh-64px)] bg-[#F8FAFC]">
        <MobileHeader
          title={activeGuide.name}
          onBack={() => onSelectGuideThread(null)}
          rightAction={
            !confirmed && (
              <button
                type="button"
                onClick={() => onBookGuide(activeGuide)}
                className="h-9 px-3 rounded-xl bg-[#0E7C6B] text-white text-xs font-semibold"
              >
                Book
              </button>
            )
          }
        />

        {/* Privacy Rule Banner */}
        <div
          className={`px-4 py-2.5 text-xs flex items-center gap-2 border-b ${
            confirmed
              ? 'bg-emerald-50 border-emerald-200 text-[#15803D]'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {confirmed ? (
            <>
              <Unlock className="w-3.5 h-3.5 shrink-0" />
              <span>
                Booking confirmed — direct contact unlocked ({activeGuide.phone})
              </span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 shrink-0" />
              <span>
                Phone numbers & social links are masked until a booking is confirmed.
              </span>
            </>
          )}
        </div>

        <div className="flex-1 p-4 space-y-3 overflow-y-auto">
          {threadMessages.length === 0 ? (
            <div className="text-center py-8 space-y-1">
              <p className="text-xs font-semibold text-[#111827]">
                Start chatting with {activeGuide.name}
              </p>
              <p className="text-xs text-slate-500">
                Ask about custom {activeGuide.destination} routes, timing, or group accessibility.
              </p>
            </div>
          ) : (
            threadMessages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'tourist' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    m.sender === 'tourist'
                      ? 'bg-[#0E7C6B] text-white rounded-br-sm'
                      : 'bg-white border border-slate-200 text-[#111827] rounded-bl-sm'
                  }`}
                >
                  <p>{m.text}</p>
                  {m.maskedWarning && (
                    <p
                      className={`mt-1 text-[10px] font-medium flex items-center gap-1 ${
                        m.sender === 'tourist' ? 'text-amber-200' : 'text-amber-700'
                      }`}
                    >
                      <ShieldAlert className="w-3 h-3" />
                      Contact info masked prior to booking
                    </p>
                  )}
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1">{m.timestamp}</span>
              </div>
            ))
          )}
        </div>

        {maskedNotice && (
          <div className="mx-4 mb-2 p-2.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Phone numbers and social links were hidden because your booking is not confirmed yet.</span>
          </div>
        )}

        <form
          onSubmit={handleSend}
          className="p-3 bg-white border-t border-slate-200/80 flex items-center gap-2"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message guide (try sending a phone number to test)..."
            className="flex-1 h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm focus:outline-none focus:border-[#0E7C6B]"
          />
          <button
            type="submit"
            aria-label="Send message"
            className="w-11 h-11 rounded-xl bg-[#0E7C6B] text-white flex items-center justify-center shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="pb-6">
      <MobileHeader title="Messages" />

      <div className="p-4 space-y-3">
        <div className="p-3 rounded-xl bg-[#0E7C6B]/8 border border-[#0E7C6B]/20 text-xs text-[#0B5E54] flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            For your safety, personal phone numbers & social links unlock only after booking confirmation.
          </span>
        </div>

        {threadGuides.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 text-center space-y-3">
            <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-[#111827]">No active conversations</p>
            <p className="text-xs text-slate-500">Pick a verified guide below to start planning.</p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              {approvedGuides.slice(0, 3).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onSelectGuideThread(g.id)}
                  className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-medium text-[#111827]"
                >
                  Chat {g.name.split(' ')[0]}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {threadGuides.map((g) => {
              const guideMsgs = messages.filter((m) => m.guideId === g.id);
              const lastMsg = guideMsgs[guideMsgs.length - 1];
              const confirmed = hasConfirmedBookingWithGuide(g.id);

              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onSelectGuideThread(g.id)}
                  className="w-full text-left bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center gap-3 hover:border-[#0E7C6B]/50 transition-colors"
                >
                  <GuideAvatar initials={g.initials} bg={g.avatarBg} badge={g.badge} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#111827] truncate">{g.name}</p>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {lastMsg?.timestamp ?? 'New'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {lastMsg ? lastMsg.text : `Ask about ${g.destination}`}
                    </p>
                    <p className="text-[11px] font-medium mt-1 text-[#0E7C6B]">
                      {confirmed ? 'Booking Confirmed · Contact Unlocked' : `${g.destination} · Protected Chat`}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
