import React, { useState } from 'react';
import {
  AlertOctagon,
  BadgeCheck,
  ChevronRight,
  FileWarning,
  HelpCircle,
  Lock,
  PhoneCall,
  RefreshCw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Upload,
  UserCheck,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { Booking, Complaint, PolicyPageId } from '../types';
import { MobileHeader } from './SharedUI';

export const EmergencyHelpScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { touristUser } = useAppState();
  const [sosTriggered, setSosTriggered] = useState(false);

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader title="Emergency Help & SOS" onBack={onBack} />

      <div className="p-4 space-y-4">
        <div className="bg-red-600 rounded-2xl p-5 text-white space-y-3">
          <div className="flex items-center gap-2.5">
            <AlertOctagon className="w-6 h-6 shrink-0" />
            <h2 className="text-base font-bold">Immediate Emergency Dispatch</h2>
          </div>
          <p className="text-xs text-red-50 leading-relaxed">
            In danger or lost during a tour? Trigger SOS to share your live tour location with Bangladesh Tourist Police and your emergency contact ({touristUser.emergencyContactName || 'Saved Contact'}).
          </p>

          {sosTriggered ? (
            <div className="p-3.5 rounded-xl bg-white text-red-700 text-xs font-semibold space-y-1">
              <p>SOS Alert Dispatched (Ref #SOS-BD-999)</p>
              <p className="font-normal text-slate-700">
                Tourist Police Control Room & {touristUser.emergencyContactName || 'Emergency Contact'} notified with your active tour details.
              </p>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSosTriggered(true)}
              className="w-full h-12 rounded-xl bg-white text-red-700 text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <ShieldAlert className="w-5 h-5" />
              <span>Trigger Live SOS Alert</span>
            </button>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100">
          <a
            href="tel:999"
            className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
          >
            <div>
              <p className="text-sm font-bold text-[#111827]">National Emergency Service</p>
              <p className="text-xs text-slate-500">Police, Fire & Ambulance across Bangladesh</p>
            </div>
            <div className="h-10 px-3.5 rounded-xl bg-red-50 text-red-700 font-bold text-sm flex items-center gap-1.5 tabular-nums">
              <PhoneCall className="w-4 h-4" />
              <span>999</span>
            </div>
          </a>

          <a
            href="tel:+8801320222222"
            className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors"
          >
            <div>
              <p className="text-sm font-bold text-[#111827]">Bangladesh Tourist Police</p>
              <p className="text-xs text-slate-500">24/7 Tourist Safety & Coastal/Hill Desk</p>
            </div>
            <div className="h-10 px-3 rounded-xl bg-[#0E7C6B]/10 text-[#0E7C6B] font-semibold text-xs flex items-center gap-1.5 tabular-nums">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>01320-222222</span>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
};

export const ReportProblemScreen: React.FC<{
  preselectedBooking?: Booking | null;
  onBack: () => void;
}> = ({ preselectedBooking, onBack }) => {
  const { bookings, guides, touristUser, submitComplaint } = useAppState();
  const [bookingId, setBookingId] = useState(preselectedBooking?.id ?? '');
  const [category, setCategory] = useState<Complaint['category']>('Guide Conduct');
  const [description, setDescription] = useState('');
  const [submittedId, setSubmittedId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) return;
    const chosenBooking = bookings.find((b) => b.id === bookingId);
    const created = submitComplaint({
      bookingId: bookingId || undefined,
      guideId: chosenBooking?.guideId ?? preselectedBooking?.guideId,
      reporterName: touristUser.name,
      category,
      description: description.trim(),
    });
    setSubmittedId(created.id);
  };

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader title="Report a Problem" onBack={onBack} />

      <div className="p-4 space-y-4">
        {submittedId ? (
          <div className="bg-white rounded-2xl border border-emerald-200 p-6 text-center space-y-3">
            <ShieldCheck className="w-10 h-10 text-[#15803D] mx-auto" />
            <h2 className="text-base font-bold text-[#111827]">Report Submitted ({submittedId})</h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Our Trust & Safety team has logged your report and paused any pending escrow release if applicable.
            </p>
            <button
              type="button"
              onClick={onBack}
              className="w-full h-11 rounded-xl bg-[#0E7C6B] text-white text-sm font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Related Booking (Optional)
              </label>
              <select
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="">General / Not linked to a booking</option>
                {bookings.map((b) => {
                  const g = guides.find((x) => x.id === b.guideId);
                  return (
                    <option key={b.id} value={b.id}>
                      {b.id} · {g?.name ?? 'Guide'} ({b.destination})
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Issue Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Complaint['category'])}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white"
              >
                <option value="Guide Conduct">Guide Conduct</option>
                <option value="Payment & Escrow">Payment & Escrow</option>
                <option value="Safety Concern">Safety Concern</option>
                <option value="Itinerary Issue">Itinerary Issue</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Describe what happened
              </label>
              <textarea
                required
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share clear details so our Dhaka safety desk can resolve it quickly..."
                className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E7C6B]"
              />
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold"
            >
              Submit Report to Safety Desk
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const EditProfileNIDScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { touristUser, updateTouristProfile } = useAppState();
  const [name, setName] = useState(touristUser.name);
  const [phone, setPhone] = useState(touristUser.phone);
  const [email, setEmail] = useState(touristUser.email);
  const [emergencyName, setEmergencyName] = useState(touristUser.emergencyContactName ?? '');
  const [emergencyPhone, setEmergencyPhone] = useState(touristUser.emergencyContactPhone ?? '');
  const [nidNumber, setNidNumber] = useState(touristUser.nidNumber ?? '');
  const [nidFrontUploaded, setNidFrontUploaded] = useState(touristUser.nidStatus === 'verified');
  const [nidBackUploaded, setNidBackUploaded] = useState(touristUser.nidStatus === 'verified');
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    let nextNidStatus = touristUser.nidStatus;
    if (nidNumber.trim()) {
      const digits = nidNumber.replace(/\D/g, '');
      if (digits.length !== 10 && digits.length !== 13 && digits.length !== 17) {
        setError('Bangladesh NID must be 10, 13, or 17 digits.');
        return;
      }
      if (!nidFrontUploaded || !nidBackUploaded) {
        setError('Please upload both NID front and back images to verify.');
        return;
      }
      nextNidStatus = 'verified';
    }

    updateTouristProfile({
      name: name.trim() || touristUser.name,
      phone: phone.trim(),
      email: email.trim(),
      emergencyContactName: emergencyName.trim(),
      emergencyContactPhone: emergencyPhone.trim(),
      nidNumber: nidNumber.trim() || undefined,
      nidStatus: nextNidStatus,
    });
    setSavedMsg(
      nextNidStatus === 'verified'
        ? 'Profile saved & Tourist NID Verified!'
        : 'Profile details updated.'
    );
  };

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader title="Edit Profile & NID" onBack={onBack} />

      <form onSubmit={handleSave} className="p-4 space-y-4 pb-8">
        {savedMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-[#15803D]">
            {savedMsg}
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <h3 className="text-xs font-semibold text-slate-500">Personal Information</h3>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Emergency Contact</label>
              <input
                type="text"
                value={emergencyName}
                onChange={(e) => setEmergencyName(e.target.value)}
                placeholder="Name"
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Emergency Phone</label>
              <input
                type="tel"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                placeholder="+880..."
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm tabular-nums"
              />
            </div>
          </div>
        </div>

        {/* Tourist NID Verification Flow */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
              <UserCheck className="w-4 h-4 text-[#0E7C6B]" />
              <span>Tourist NID Verification</span>
            </h3>
            <span
              className={`text-xs font-semibold ${
                touristUser.nidStatus === 'verified' ? 'text-[#15803D]' : 'text-amber-700'
              }`}
            >
              {touristUser.nidStatus === 'verified' ? 'Verified' : 'Optional / Unverified'}
            </span>
          </div>
          <p className="text-xs text-slate-500">
            Verify your NID once for smoother hill-tract & island permit checks with guides.
          </p>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              NID Number (10, 13, or 17 digits)
            </label>
            <input
              type="text"
              value={nidNumber}
              onChange={(e) => setNidNumber(e.target.value)}
              placeholder="e.g. 1995269401234"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setNidFrontUploaded(true)}
              className={`h-16 rounded-xl border border-dashed text-xs font-medium flex flex-col items-center justify-center gap-1 ${
                nidFrontUploaded
                  ? 'border-[#15803D] bg-emerald-50 text-[#15803D]'
                  : 'border-slate-300 text-slate-600'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>{nidFrontUploaded ? 'NID Front Added' : 'Upload NID Front'}</span>
            </button>
            <button
              type="button"
              onClick={() => setNidBackUploaded(true)}
              className={`h-16 rounded-xl border border-dashed text-xs font-medium flex flex-col items-center justify-center gap-1 ${
                nidBackUploaded
                  ? 'border-[#15803D] bg-emerald-50 text-[#15803D]'
                  : 'border-slate-300 text-slate-600'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>{nidBackUploaded ? 'NID Back Added' : 'Upload NID Back'}</span>
            </button>
          </div>
        </div>

        {error && <p className="text-xs font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          className="w-full h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold"
        >
          Save Profile
        </button>
      </form>
    </div>
  );
};

export const TouristProfileScreen: React.FC<{
  onEditProfile: () => void;
  onOpenEmergency: () => void;
  onOpenReport: () => void;
  onSwitchToGuide: () => void;
  onOpenAdmin: () => void;
  onOpenPolicy: (id: PolicyPageId) => void;
  onSignOut: () => void;
}> = ({
  onEditProfile,
  onOpenEmergency,
  onOpenReport,
  onSwitchToGuide,
  onOpenAdmin,
  onOpenPolicy,
  onSignOut,
}) => {
  const { touristUser, resetDemoState } = useAppState();

  return (
    <div className="pb-6">
      <MobileHeader title="Profile & Safety" />

      <div className="p-4 space-y-4">
        {/* User Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-13 h-13 rounded-2xl bg-[#0E7C6B] text-white font-bold text-base flex items-center justify-center shrink-0">
              {touristUser.name
                .split(' ')
                .map((p) => p[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#111827] truncate">{touristUser.name}</h2>
              <p className="text-xs text-slate-500 truncate">{touristUser.phone || touristUser.email}</p>
              <p
                className={`text-xs font-medium mt-0.5 inline-flex items-center gap-1 ${
                  touristUser.nidStatus === 'verified' ? 'text-[#15803D]' : 'text-amber-700'
                }`}
              >
                <BadgeCheck className="w-3.5 h-3.5" />
                {touristUser.nidStatus === 'verified' ? 'NID Verified Tourist' : 'Verify NID in Edit Profile'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onEditProfile}
            className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-[#111827] shrink-0"
          >
            Edit
          </button>
        </div>

        {/* Safety & Support Actions */}
        <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100">
          <button
            type="button"
            onClick={onOpenEmergency}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
                <PhoneCall className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#111827]">Emergency Help (999 / SOS)</p>
                <p className="text-xs text-slate-500">Tourist Police & live SOS alert</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>

          <button
            type="button"
            onClick={onOpenReport}
            className="w-full p-4 flex items-center justify-between text-left hover:bg-slate-50"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                <FileWarning className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#111827]">Report a Problem</p>
                <p className="text-xs text-slate-500">Disputes, conduct, or escrow support</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400" />
          </button>
        </div>

        {/* Role Switch */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-[#111827]">Local Guide Mode</p>
              <p className="text-xs text-slate-500">Register, verify NID & manage tours</p>
            </div>
            <button
              type="button"
              onClick={onSwitchToGuide}
              className="h-10 px-3.5 rounded-xl bg-[#0E7C6B] text-white text-xs font-semibold whitespace-nowrap"
            >
              Continue as Guide
            </button>
          </div>
          <div className="h-px bg-slate-100" />
          <button
            type="button"
            onClick={onOpenAdmin}
            className="w-full h-10 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 flex items-center justify-center gap-1.5 hover:bg-slate-50"
          >
            <Shield className="w-3.5 h-3.5 text-[#0E7C6B]" />
            <span>Open Admin Verification & Oversight</span>
          </button>
        </div>

        {/* Legal & Policies */}
        <div className="bg-white rounded-2xl border border-slate-200/80 divide-y divide-slate-100 text-sm">
          {(
            [
              { id: 'privacy', label: 'Privacy Policy', icon: Lock },
              { id: 'terms', label: 'Terms & Conditions', icon: ShieldCheck },
              { id: 'cancellation', label: 'Cancellation & Refund Policy', icon: RefreshCw },
              { id: 'help', label: 'Help & Support', icon: HelpCircle },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenPolicy(item.id)}
                className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-slate-50"
              >
                <span className="flex items-center gap-2.5 text-xs font-medium text-[#111827]">
                  <Icon className="w-4 h-4 text-[#0E7C6B]" />
                  {item.label}
                </span>
                <ChevronRight className="w-4 h-4 text-slate-400" />
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            onClick={onSignOut}
            className="flex-1 h-11 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700"
          >
            Sign Out
          </button>
          <button
            type="button"
            onClick={resetDemoState}
            className="h-11 px-4 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-500"
          >
            Reset Demo
          </button>
        </div>
      </div>
    </div>
  );
};
