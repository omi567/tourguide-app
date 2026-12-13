import React, { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileWarning,
  Shield,
  ShieldOff,
  Users,
  XCircle,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { formatBDT, formatDateReadable } from '../utils/formatters';
import { GuideAvatar, MobileHeader, TrustBadgeInline } from './SharedUI';

export const AdminPortalScreen: React.FC<{ onExitAdmin: () => void }> = ({ onExitAdmin }) => {
  const {
    guides,
    bookings,
    complaints,
    adminApproveGuide,
    adminRejectGuide,
    adminToggleSuspendGuide,
    adminResolveComplaint,
  } = useAppState();

  const [tab, setTab] = useState<'queue' | 'bookings' | 'guides' | 'complaints'>('queue');
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState('');

  const pendingGuides = guides.filter((g) => g.verificationStatus === 'pending');
  const managedGuides = guides.filter(
    (g) => g.verificationStatus === 'approved' || g.verificationStatus === 'suspended'
  );
  const openComplaints = complaints.filter((c) => c.status === 'open');

  const totalPlatformFees = bookings
    .filter((b) => b.status !== 'cancelled')
    .reduce((acc, b) => acc + b.platformFee, 0);

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader
        title="Admin Console"
        onBack={onExitAdmin}
        rightAction={
          <span className="text-xs font-semibold text-[#0E7C6B] flex items-center gap-1">
            <Shield className="w-3.5 h-3.5" />
            Oversight
          </span>
        }
      />

      {/* Sub-navigation */}
      <div className="px-4 pt-3">
        <div className="grid grid-cols-4 p-1 bg-slate-200/70 rounded-xl gap-1">
          {[
            { id: 'queue', label: `Queue (${pendingGuides.length})` },
            { id: 'bookings', label: `Bookings (${bookings.length})` },
            { id: 'guides', label: `Guides (${managedGuides.length})` },
            { id: 'complaints', label: `Issues (${openComplaints.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`h-9 rounded-lg text-[11px] font-semibold transition-colors truncate px-1 ${
                tab === item.id ? 'bg-white text-[#111827] shadow-xs' : 'text-slate-600'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 p-4 space-y-3.5 pb-10">
        {tab === 'queue' && (
          <>
            {pendingGuides.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-2">
                <ClipboardCheck className="w-8 h-8 text-[#0E7C6B] mx-auto" />
                <p className="text-sm font-semibold text-[#111827]">Verification Queue Clear</p>
                <p className="text-xs text-slate-500">
                  All guide applications have been reviewed.
                </p>
              </div>
            ) : (
              pendingGuides.map((g) => (
                <div
                  key={g.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <GuideAvatar initials={g.initials} bg={g.avatarBg} size="md" />
                      <div>
                        <p className="text-sm font-bold text-[#111827]">{g.name}</p>
                        <p className="text-xs text-slate-500">
                          {g.serviceAreas.join(', ')} · {formatBDT(g.pricePerDay)}/day
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Submitted {g.submittedAt ? formatDateReadable(g.submittedAt) : 'Today'}
                        </p>
                      </div>
                    </div>
                    {g.checklist.bpcCertificateUploaded && (
                      <span className="text-[11px] font-semibold text-[#0E7C6B] inline-flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" />
                        BPC
                      </span>
                    )}
                  </div>

                  {/* Document Checklist */}
                  <div className="bg-slate-50 rounded-xl p-3 space-y-1.5 text-xs">
                    <p className="font-semibold text-[#111827] mb-1">Verification Document Checklist</p>
                    {[
                      { label: 'NID Front & Back', ok: g.checklist.nidFrontUploaded && g.checklist.nidBackUploaded },
                      { label: 'Live Selfie Liveness', ok: g.checklist.liveSelfieCompleted },
                      { label: 'Phone OTP Verified', ok: g.checklist.phoneOtpVerified },
                      { label: 'Address Proof', ok: g.checklist.presentAddressProofUploaded },
                      { label: 'Police Clearance / Declaration', ok: g.checklist.policeClearanceOrDeclared },
                      { label: 'Experience Proof', ok: g.checklist.experienceProofUploaded },
                      { label: `Payout Name Match (${g.payoutAccountName})`, ok: g.checklist.payoutMatchesNid },
                      {
                        label: 'BPC Certificate (Optional -> Certified Guide)',
                        ok: g.checklist.bpcCertificateUploaded,
                      },
                    ].map((row, idx) => (
                      <div key={idx} className="flex items-center justify-between">
                        <span className="text-slate-600">{row.label}</span>
                        <span className={row.ok ? 'text-[#15803D] font-semibold' : 'text-slate-400'}>
                          {row.ok ? 'Verified' : 'Missing'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {rejectingId === g.id ? (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="Enter rejection reason (e.g. Blurry NID image)"
                        className="w-full h-10 px-3 rounded-xl border border-red-200 text-xs focus:outline-none"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRejectingId(null)}
                          className="h-10 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            adminRejectGuide(g.id, rejectReason);
                            setRejectingId(null);
                            setRejectReason('');
                          }}
                          className="h-10 rounded-xl bg-red-600 text-white text-xs font-semibold"
                        >
                          Confirm Reject
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRejectingId(g.id)}
                        className="h-10 rounded-xl border border-red-200 text-red-600 text-xs font-semibold flex items-center justify-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => adminApproveGuide(g.id)}
                        className="h-10 rounded-xl bg-[#0E7C6B] text-white text-xs font-semibold flex items-center justify-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>
                          Approve ({g.checklist.bpcCertificateUploaded ? 'Certified' : 'ID Verified'})
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </>
        )}

        {tab === 'bookings' && (
          <>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5">
                <p className="text-xs text-slate-500">Total Bookings</p>
                <p className="text-xl font-bold text-[#111827] tabular-nums mt-0.5">
                  {bookings.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5">
                <p className="text-xs text-slate-500">5% Fee Revenue</p>
                <p className="text-xl font-bold text-[#0E7C6B] tabular-nums mt-0.5">
                  {formatBDT(totalPlatformFees)}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {bookings.map((b) => {
                const guide = guides.find((g) => g.id === b.guideId);
                return (
                  <div
                    key={b.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-3.5 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-[#111827]">{b.id}</span>
                      <span className="font-bold text-[#0E7C6B] tabular-nums">
                        {formatBDT(b.totalAmount)}
                      </span>
                    </div>
                    <p className="text-slate-600">
                      Tourist: <span className="font-medium text-[#111827]">{b.touristName}</span> · Guide:{' '}
                      <span className="font-medium text-[#111827]">{guide?.name ?? b.guideId}</span>
                    </p>
                    <div className="flex items-center justify-between text-slate-500 pt-0.5">
                      <span>
                        {b.destination} · {formatDateReadable(b.startDate)}
                      </span>
                      <span className="capitalize font-semibold text-[#111827]">
                        {b.status} · {b.escrowStatus.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'guides' && (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-500 px-1">
              Suspending a guide immediately hides them from Tourist Search and Home.
            </p>
            {managedGuides.map((g) => {
              const suspended = g.verificationStatus === 'suspended';
              return (
                <div
                  key={g.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <GuideAvatar
                      initials={g.initials}
                      bg={suspended ? '#64748B' : g.avatarBg}
                      badge={suspended ? undefined : g.badge}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#111827] truncate">{g.name}</p>
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <span>{g.destination}</span>
                        <span>·</span>
                        {suspended ? (
                          <span className="text-red-600 font-semibold">Suspended</span>
                        ) : (
                          <TrustBadgeInline badge={g.badge} />
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => adminToggleSuspendGuide(g.id)}
                    className={`h-9 px-3 rounded-xl text-xs font-semibold shrink-0 flex items-center gap-1 ${
                      suspended
                        ? 'bg-[#15803D] text-white'
                        : 'border border-red-200 text-red-600 hover:bg-red-50'
                    }`}
                  >
                    {suspended ? (
                      <>
                        <Users className="w-3.5 h-3.5" />
                        <span>Activate</span>
                      </>
                    ) : (
                      <>
                        <ShieldOff className="w-3.5 h-3.5" />
                        <span>Suspend</span>
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'complaints' && (
          <div className="space-y-2.5">
            {complaints.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
                <FileWarning className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-[#111827]">No complaints logged</p>
              </div>
            ) : (
              complaints.map((c) => (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-semibold text-[#111827]">
                      {c.id} · {c.category}
                    </span>
                    <span
                      className={`font-semibold ${
                        c.status === 'resolved' ? 'text-[#15803D]' : 'text-amber-700'
                      }`}
                    >
                      {c.status === 'resolved' ? 'Resolved' : 'Open'}
                    </span>
                  </div>
                  <p className="text-slate-700 leading-relaxed">{c.description}</p>
                  <p className="text-slate-400">
                    Reporter: {c.reporterName} {c.bookingId ? `· Booking ${c.bookingId}` : ''} ·{' '}
                    {formatDateReadable(c.createdAt)}
                  </p>

                  {c.status === 'resolved' ? (
                    <p className="p-2.5 rounded-xl bg-emerald-50 text-[#15803D] font-medium">
                      Resolution: {c.resolutionNote}
                    </p>
                  ) : resolvingId === c.id ? (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={resolutionNote}
                        onChange={(e) => setResolutionNote(e.target.value)}
                        placeholder="Resolution action taken..."
                        className="w-full h-10 px-3 rounded-xl border border-slate-200 text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setResolvingId(null)}
                          className="h-9 rounded-xl border border-slate-200 font-semibold text-slate-600"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            adminResolveComplaint(c.id, resolutionNote);
                            setResolvingId(null);
                            setResolutionNote('');
                          }}
                          className="h-9 rounded-xl bg-[#0E7C6B] text-white font-semibold"
                        >
                          Mark Resolved
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setResolvingId(c.id)}
                      className="w-full h-10 rounded-xl bg-[#0E7C6B]/10 text-[#0E7C6B] font-semibold flex items-center justify-center gap-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Resolve Issue</span>
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
