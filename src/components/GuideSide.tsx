import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  DollarSign,
  Eye,
  FileCheck,
  LayoutDashboard,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
  Upload,
  User,
  Wallet,
} from 'lucide-react';
import { DESTINATIONS } from '../data/seedData';
import { useAppState } from '../context/AppStateContext';
import {
  DestinationName,
  Guide,
  LanguageOption,
  PolicyPageId,
  SpecialityOption,
} from '../types';
import {
  formatBDT,
  formatDateReadable,
  getGuideRating,
  getNext30Days,
  getSpecialityLabel,
} from '../utils/formatters';
import { GuideAvatar, MobileHeader, TrustBadgeInline } from './SharedUI';

export const GuideSignUpFlow: React.FC<{
  onBackToTourist: () => void;
  onOpenPolicy: (id: PolicyPageId) => void;
}> = ({ onBackToTourist, onOpenPolicy }) => {
  const { submitGuideApplication, currentGuide } = useAppState();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');

  // Step 1: Identity & Selfie
  const [nidName, setNidName] = useState(currentGuide?.nidName ?? '');
  const [nidFront, setNidFront] = useState(currentGuide?.checklist.nidFrontUploaded ?? false);
  const [nidBack, setNidBack] = useState(currentGuide?.checklist.nidBackUploaded ?? false);
  const [liveSelfie, setLiveSelfie] = useState(currentGuide?.checklist.liveSelfieCompleted ?? false);
  const [phone, setPhone] = useState(currentGuide?.phone ?? '+880 17');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [phoneVerified, setPhoneVerified] = useState(
    currentGuide?.checklist.phoneOtpVerified ?? false
  );
  const [email, setEmail] = useState(currentGuide?.email ?? '');

  // Step 2: Address & Background
  const [presentAddress, setPresentAddress] = useState(currentGuide?.presentAddress ?? '');
  const [presentProof, setPresentProof] = useState(
    currentGuide?.checklist.presentAddressProofUploaded ?? false
  );
  const [permanentAddress, setPermanentAddress] = useState(currentGuide?.permanentAddress ?? '');
  const [emergencyContact, setEmergencyContact] = useState(currentGuide?.emergencyContact ?? '');
  const [policeUploaded, setPoliceUploaded] = useState(false);
  const [policeDeclared, setPoliceDeclared] = useState(
    currentGuide?.checklist.policeClearanceOrDeclared ?? false
  );

  // Step 3: Experience, Skills & Credentials
  const [experienceYears, setExperienceYears] = useState(currentGuide?.experienceYears ?? 3);
  const [experienceProof, setExperienceProof] = useState(
    currentGuide?.checklist.experienceProofUploaded ?? false
  );
  const [languages, setLanguages] = useState<LanguageOption[]>(
    currentGuide?.languages ?? ['Bangla', 'English']
  );
  const [serviceAreas, setServiceAreas] = useState<DestinationName[]>(
    currentGuide?.serviceAreas ?? ["Cox's Bazar"]
  );
  const [specialities, setSpecialities] = useState<SpecialityOption[]>(
    currentGuide?.specialities ?? ['beach', 'nature']
  );
  const [pricePerDay, setPricePerDay] = useState(currentGuide?.pricePerDay ?? 4500);
  const [bio, setBio] = useState(currentGuide?.bio ?? '');
  const [bpcCert, setBpcCert] = useState(
    currentGuide?.checklist.bpcCertificateUploaded ?? false
  );

  // Step 4: Payout & Agreements
  const [payoutMethod, setPayoutMethod] = useState<'bKash' | 'Nagad' | 'Bank Transfer'>(
    currentGuide?.payoutMethod ?? 'bKash'
  );
  const [payoutAccountNumber, setPayoutAccountNumber] = useState(
    currentGuide?.payoutAccountNumber ?? ''
  );
  const [payoutAccountName, setPayoutAccountName] = useState(
    currentGuide?.payoutAccountName ?? ''
  );
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [acceptPrivacy, setAcceptPrivacy] = useState(false);
  const [acceptConduct, setAcceptConduct] = useState(false);
  const [acceptCommission, setAcceptCommission] = useState(false);
  const [acceptCancellation, setAcceptCancellation] = useState(false);

  const payoutMismatch =
    nidName.trim().length > 0 &&
    payoutAccountName.trim().length > 0 &&
    nidName.trim().toLowerCase() !== payoutAccountName.trim().toLowerCase();

  const fillDemoData = () => {
    setError('');
    setNidName('Tanvir Ahmed');
    setNidFront(true);
    setNidBack(true);
    setLiveSelfie(true);
    setPhone('+880 1755-882211');
    setOtpSent(true);
    setOtpCode('482910');
    setPhoneVerified(true);
    setEmail('tanvir.guide@tourguide.bd');
    setPresentAddress('House 18, Marine Drive Road, Cox\'s Bazar');
    setPresentProof(true);
    setPermanentAddress('Village Ramu, Cox\'s Bazar');
    setEmergencyContact('Salma Ahmed (+880 1711-002233)');
    setPoliceUploaded(true);
    setPoliceDeclared(true);
    setExperienceYears(5);
    setExperienceProof(true);
    setLanguages(['Bangla', 'English', 'Hindi']);
    setServiceAreas(["Cox's Bazar", 'Saint Martin']);
    setSpecialities(['beach', 'nature', 'food']);
    setPricePerDay(4800);
    setBio(
      'BPC-trained coastal & marine guide leading safe sunrise walks, Inani coral reef tours, and authentic Rakhine culinary stops.'
    );
    setBpcCert(true);
    setPayoutMethod('bKash');
    setPayoutAccountNumber('01755882211');
    setPayoutAccountName('Tanvir Ahmed');
    setAcceptTerms(true);
    setAcceptPrivacy(true);
    setAcceptConduct(true);
    setAcceptCommission(true);
    setAcceptCancellation(true);
  };

  const toggleItem = <T,>(list: T[], item: T, setter: (next: T[]) => void) => {
    if (list.includes(item)) {
      if (list.length === 1) return;
      setter(list.filter((x) => x !== item));
    } else {
      setter([...list, item]);
    }
  };

  const handleNext = () => {
    setError('');
    if (step === 1) {
      if (!nidName.trim() || !nidFront || !nidBack || !liveSelfie || !phoneVerified || !email.includes('@')) {
        setError('Complete NID name, front/back upload, live selfie, phone OTP verification, and valid email.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!presentAddress.trim() || !presentProof || !permanentAddress.trim() || !emergencyContact.trim() || (!policeUploaded && !policeDeclared)) {
        setError('Complete present/permanent address, address proof, emergency contact, and police clearance or declaration.');
        return;
      }
      setStep(3);
    } else if (step === 3) {
      if (!experienceProof || !bio.trim() || pricePerDay < 1500) {
        setError('Upload experience proof, set a realistic daily BDT rate, and enter your guide bio.');
        return;
      }
      setStep(4);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!payoutAccountNumber.trim() || !payoutAccountName.trim()) {
      setError('Enter your payout account number and account holder name.');
      return;
    }
    if (payoutMismatch) {
      setError('Payout account holder name must match your NID name exactly.');
      return;
    }
    if (!acceptTerms || !acceptPrivacy || !acceptConduct || !acceptCommission || !acceptCancellation) {
      setError('Please accept all 5 policy and conduct checkboxes to submit.');
      return;
    }

    submitGuideApplication({
      name: nidName,
      nidName,
      phone,
      email,
      presentAddress,
      permanentAddress,
      emergencyContact,
      experienceYears,
      languages,
      serviceAreas,
      specialities,
      pricePerDay,
      bio,
      payoutMethod,
      payoutAccountNumber,
      payoutAccountName,
      checklist: {
        nidFrontUploaded: nidFront,
        nidBackUploaded: nidBack,
        liveSelfieCompleted: liveSelfie,
        phoneOtpVerified: phoneVerified,
        presentAddressProofUploaded: presentProof,
        policeClearanceOrDeclared: policeUploaded || policeDeclared,
        experienceProofUploaded: experienceProof,
        bpcCertificateUploaded: bpcCert,
        payoutMatchesNid: !payoutMismatch,
      },
    });
  };

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader
        title="Guide Verification"
        onBack={onBackToTourist}
        rightAction={
          <button
            type="button"
            onClick={fillDemoData}
            className="h-9 px-3 rounded-xl bg-[#0E7C6B]/10 text-[#0E7C6B] text-xs font-semibold flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Fill demo data</span>
          </button>
        }
      />

      <div className="p-4 space-y-4 pb-10">
        {/* Progress Steps */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-[#111827]">
            <span>Step {step} of 4</span>
            <span className="text-[#0E7C6B]">
              {step === 1
                ? 'Identity & Selfie'
                : step === 2
                ? 'Address & Clearance'
                : step === 3
                ? 'Experience & Skills'
                : 'Payout & Policies'}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className={`h-1.5 rounded-full transition-colors ${
                  n <= step ? 'bg-[#0E7C6B]' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Full Name (Exactly as on NID) *
                </label>
                <input
                  type="text"
                  value={nidName}
                  onChange={(e) => setNidName(e.target.value)}
                  placeholder="e.g. Tanvir Ahmed"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setNidFront(true)}
                  className={`h-20 rounded-xl border border-dashed text-xs font-medium flex flex-col items-center justify-center gap-1 ${
                    nidFront
                      ? 'border-[#15803D] bg-emerald-50 text-[#15803D]'
                      : 'border-slate-300 text-slate-600'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>{nidFront ? 'NID Front Uploaded' : 'Upload NID Front *'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setNidBack(true)}
                  className={`h-20 rounded-xl border border-dashed text-xs font-medium flex flex-col items-center justify-center gap-1 ${
                    nidBack
                      ? 'border-[#15803D] bg-emerald-50 text-[#15803D]'
                      : 'border-slate-300 text-slate-600'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>{nidBack ? 'NID Back Uploaded' : 'Upload NID Back *'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => setLiveSelfie(true)}
                className={`w-full h-14 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 ${
                  liveSelfie
                    ? 'border-[#15803D] bg-emerald-50 text-[#15803D]'
                    : 'border-slate-200 bg-slate-50 text-[#111827]'
                }`}
              >
                <Camera className="w-4 h-4" />
                <span>
                  {liveSelfie
                    ? 'Live Selfie Liveness Check Passed'
                    : 'Capture Live Selfie Verification *'}
                </span>
              </button>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Mobile Number & OTP Verification *
                </label>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="flex-1 h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(true);
                      setOtpCode('482910');
                    }}
                    className="h-11 px-3 rounded-xl bg-[#0E7C6B]/10 text-[#0E7C6B] text-xs font-semibold shrink-0"
                  >
                    {otpSent ? 'Resend OTP' : 'Send OTP'}
                  </button>
                </div>

                {otpSent && (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-600">Demo Verification Code:</span>
                      <span className="font-mono font-bold text-[#0E7C6B]">482910</span>
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="Enter 482910"
                        className="flex-1 h-10 px-3 rounded-lg border border-slate-200 text-sm tabular-nums bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (otpCode.trim() === '482910') setPhoneVerified(true);
                          else setError('Enter demo code 482910 to verify phone.');
                        }}
                        className={`h-10 px-3.5 rounded-lg text-xs font-semibold ${
                          phoneVerified
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#0E7C6B] text-white'
                        }`}
                      >
                        {phoneVerified ? 'Verified' : 'Verify OTP'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="guide@example.com"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Present Address *
                </label>
                <input
                  type="text"
                  value={presentAddress}
                  onChange={(e) => setPresentAddress(e.target.value)}
                  placeholder="House, Road, Thana, District"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <button
                type="button"
                onClick={() => setPresentProof(true)}
                className={`w-full h-14 rounded-xl border border-dashed text-xs font-medium flex items-center justify-center gap-2 ${
                  presentProof
                    ? 'border-[#15803D] bg-emerald-50 text-[#15803D]'
                    : 'border-slate-300 text-slate-600'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>
                  {presentProof
                    ? 'Present Address Proof Uploaded (Utility Bill)'
                    : 'Upload Present Address Proof (Utility Bill / Lease) *'}
                </span>
              </button>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Permanent Address *
                </label>
                <input
                  type="text"
                  value={permanentAddress}
                  onChange={(e) => setPermanentAddress(e.target.value)}
                  placeholder="Permanent home address as on NID"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Emergency Contact (Name & Phone) *
                </label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="e.g. Father / Spouse (+880 17...)"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="space-y-2 pt-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Police Clearance (Upload or Declaration) *
                </label>
                <button
                  type="button"
                  onClick={() => setPoliceUploaded(true)}
                  className={`w-full h-12 rounded-xl border border-dashed text-xs font-medium flex items-center justify-center gap-2 ${
                    policeUploaded
                      ? 'border-[#15803D] bg-emerald-50 text-[#15803D]'
                      : 'border-slate-300 text-slate-600'
                  }`}
                >
                  <FileCheck className="w-4 h-4" />
                  <span>
                    {policeUploaded
                      ? 'Police Clearance Certificate Uploaded'
                      : 'Upload Police Clearance (Optional if declared below)'}
                  </span>
                </button>
                <label className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={policeDeclared}
                    onChange={(e) => setPoliceDeclared(e.target.checked)}
                    className="mt-0.5 accent-[#0E7C6B]"
                  />
                  <span className="text-xs text-slate-700 leading-relaxed">
                    I solemnly declare that I have no criminal record or pending police cases and consent to background verification.
                  </span>
                </label>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Experience (Years) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Daily Rate (BDT) *
                  </label>
                  <input
                    type="number"
                    min={1500}
                    max={15000}
                    step={100}
                    value={pricePerDay}
                    onChange={(e) => setPricePerDay(Number(e.target.value))}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>
              </div>

              <button
                type="button"
                onClick={() => setExperienceProof(true)}
                className={`w-full h-13 rounded-xl border border-dashed text-xs font-medium flex items-center justify-center gap-2 ${
                  experienceProof
                    ? 'border-[#15803D] bg-emerald-50 text-[#15803D]'
                    : 'border-slate-300 text-slate-600'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>
                  {experienceProof
                    ? 'Experience Proof Uploaded (Tour Log / Reference)'
                    : 'Upload Experience Proof (Tour Log / Letter) *'}
                </span>
              </button>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Languages Spoken *
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(['Bangla', 'English', 'Hindi', 'Arabic'] as LanguageOption[]).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleItem(languages, lang, setLanguages)}
                      className={`h-9 px-3 rounded-xl text-xs font-medium ${
                        languages.includes(lang)
                          ? 'bg-[#0E7C6B] text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Service Areas *
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {DESTINATIONS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => toggleItem(serviceAreas, d.name, setServiceAreas)}
                      className={`h-9 px-3 rounded-xl text-xs font-medium ${
                        serviceAreas.includes(d.name)
                          ? 'bg-[#0E7C6B] text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {d.name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Specialities *
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    ['historical', 'nature', 'beach', 'food', 'city', 'religious', 'custom'] as SpecialityOption[]
                  ).map((spec) => (
                    <button
                      key={spec}
                      type="button"
                      onClick={() => toggleItem(specialities, spec, setSpecialities)}
                      className={`h-9 px-2.5 rounded-xl text-xs font-medium ${
                        specialities.includes(spec)
                          ? 'bg-[#0E7C6B] text-white'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {getSpecialityLabel(spec)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Guide Bio *
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Describe your local expertise, safety training, and tour style..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#0B5E54] flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    BPC Training Certificate (Optional)
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  Upload Bangladesh Parjatan Corporation certificate to earn the Certified Guide badge upon approval.
                </p>
                <button
                  type="button"
                  onClick={() => setBpcCert((v) => !v)}
                  className={`w-full h-11 rounded-xl border border-dashed text-xs font-semibold flex items-center justify-center gap-2 ${
                    bpcCert
                      ? 'border-[#15803D] bg-white text-[#15803D]'
                      : 'border-[#0E7C6B]/40 bg-white text-[#0E7C6B]'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>{bpcCert ? 'BPC Certificate Attached' : 'Attach BPC Certificate (Optional)'}</span>
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5">
                <h3 className="text-xs font-semibold text-[#111827]">
                  Payout Account (Must Match NID Name)
                </h3>

                <div className="grid grid-cols-3 gap-2">
                  {(['bKash', 'Nagad', 'Bank Transfer'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setPayoutMethod(m)}
                      className={`h-10 rounded-xl border text-xs font-semibold ${
                        payoutMethod === m
                          ? 'border-[#0E7C6B] bg-[#0E7C6B]/10 text-[#0E7C6B]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    {payoutMethod} Account Number *
                  </label>
                  <input
                    type="text"
                    value={payoutAccountNumber}
                    onChange={(e) => setPayoutAccountNumber(e.target.value)}
                    placeholder={payoutMethod === 'Bank Transfer' ? 'Account / Routing' : '017XXXXXXXX'}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tabular-nums"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Account Holder Name (NID Name: {nidName || '—'}) *
                  </label>
                  <input
                    type="text"
                    value={payoutAccountName}
                    onChange={(e) => setPayoutAccountName(e.target.value)}
                    placeholder="Must match your NID name"
                    className={`w-full h-11 px-3.5 rounded-xl border text-sm ${
                      payoutMismatch ? 'border-red-400 bg-red-50/40' : 'border-slate-200'
                    }`}
                  />
                  {payoutMismatch && (
                    <p className="mt-1.5 text-xs font-medium text-red-600 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      Account holder name does not match NID name (“{nidName}”).
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
                <h3 className="text-xs font-semibold text-[#111827]">Mandatory Agreements</h3>

                {[
                  {
                    checked: acceptTerms,
                    set: setAcceptTerms,
                    label: 'I accept the Terms & Conditions',
                    policy: 'terms' as PolicyPageId,
                  },
                  {
                    checked: acceptPrivacy,
                    set: setAcceptPrivacy,
                    label: 'I accept the Privacy Policy',
                    policy: 'privacy' as PolicyPageId,
                  },
                  {
                    checked: acceptConduct,
                    set: setAcceptConduct,
                    label: 'I agree to the Guide Code of Conduct',
                    policy: 'terms' as PolicyPageId,
                  },
                  {
                    checked: acceptCommission,
                    set: setAcceptCommission,
                    label: 'I accept the 5% Commission & 24h Escrow Policy',
                    policy: 'terms' as PolicyPageId,
                  },
                  {
                    checked: acceptCancellation,
                    set: setAcceptCancellation,
                    label: 'I accept the Cancellation & Refund Policy',
                    policy: 'cancellation' as PolicyPageId,
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start justify-between gap-2 text-xs">
                    <label className="flex items-start gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={(e) => item.set(e.target.checked)}
                        className="mt-0.5 accent-[#0E7C6B]"
                      />
                      <span className="text-slate-700">{item.label}</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => onOpenPolicy(item.policy)}
                      className="text-[#0E7C6B] font-medium underline shrink-0"
                    >
                      Read
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && <p className="text-xs font-medium text-red-600 px-1">{error}</p>}

          <div className="flex gap-2.5 pt-1">
            {step > 1 && (
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep((s) => s - 1);
                }}
                className="h-12 px-5 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700"
              >
                Back
              </button>
            )}
            {step < 4 ? (
              <button
                type="button"
                onClick={handleNext}
                className="flex-1 h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold"
              >
                Continue
              </button>
            ) : (
              <button
                type="submit"
                className="flex-1 h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold"
              >
                Submit for Verification
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export const GuidePendingStatusScreen: React.FC<{
  guide: Guide;
  onBackToTourist: () => void;
  onEditResubmit: () => void;
}> = ({ guide, onBackToTourist, onEditResubmit }) => {
  const { simulateAdminApproval } = useAppState();
  const isRejected = guide.verificationStatus === 'rejected';

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader title="Verification Status" onBack={onBackToTourist} />

      <div className="p-4 space-y-4">
        <div
          className={`rounded-2xl border p-5 text-center space-y-2.5 bg-white ${
            isRejected ? 'border-red-200' : 'border-amber-200'
          }`}
        >
          <div
            className={`w-14 h-14 rounded-2xl mx-auto flex items-center justify-center ${
              isRejected ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'
            }`}
          >
            {isRejected ? <AlertTriangle className="w-7 h-7" /> : <Clock className="w-7 h-7" />}
          </div>
          <h2 className="text-lg font-bold text-[#111827]">
            {isRejected ? 'Application Rejected' : 'Pending Verification'}
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            {isRejected
              ? `Reason: ${guide.rejectionReason || 'Please review your documents and resubmit.'}`
              : 'Our Dhaka Trust & Safety team is reviewing your NID, live selfie, address proof, and payout match. Unverified guides do not appear in tourist search.'}
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5 text-xs">
          <h3 className="font-semibold text-[#111827]">Submitted Verification Checklist</h3>
          {[
            { label: 'NID Front & Back + Live Selfie', ok: guide.checklist.nidFrontUploaded && guide.checklist.liveSelfieCompleted },
            { label: 'Phone OTP Verified', ok: guide.checklist.phoneOtpVerified },
            { label: 'Address Proof & Police Clearance', ok: guide.checklist.presentAddressProofUploaded && guide.checklist.policeClearanceOrDeclared },
            { label: 'Payout Name Matches NID', ok: guide.checklist.payoutMatchesNid },
            {
              label: guide.checklist.bpcCertificateUploaded
                ? 'BPC Training Certificate (Grants Certified Guide Badge)'
                : 'BPC Certificate Not Uploaded (Grants ID Verified Badge)',
              ok: guide.checklist.bpcCertificateUploaded,
            },
          ].map((item, idx) => (
            <div key={idx} className="flex items-center justify-between py-1">
              <span className="text-slate-700">{item.label}</span>
              <span className={item.ok ? 'text-[#15803D] font-semibold' : 'text-slate-400'}>
                {item.ok ? 'Ready' : 'Optional'}
              </span>
            </div>
          ))}
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
          <p className="text-xs font-semibold text-[#0B5E54]">Demo Verification Shortcut</p>
          <p className="text-xs text-slate-600">
            Simulate admin review to immediately approve {guide.name} with the{' '}
            <span className="font-semibold">
              {guide.checklist.bpcCertificateUploaded ? 'Certified Guide' : 'ID Verified'}
            </span>{' '}
            badge and appear in tourist search.
          </p>
          <button
            type="button"
            onClick={() => simulateAdminApproval(guide.id)}
            className="w-full h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold flex items-center justify-center gap-2"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Simulate Admin Approval</span>
          </button>
        </div>

        {isRejected && (
          <button
            type="button"
            onClick={onEditResubmit}
            className="w-full h-11 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-[#111827]"
          >
            Edit & Resubmit Application
          </button>
        )}

        <button
          type="button"
          onClick={onBackToTourist}
          className="w-full h-11 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-600"
        >
          Switch Back to Tourist View
        </button>
      </div>
    </div>
  );
};

export const GuideWorkspace: React.FC<{
  onSwitchToTourist: () => void;
  onOpenPolicy: (id: PolicyPageId) => void;
}> = ({ onSwitchToTourist, onOpenPolicy }) => {
  const {
    currentGuide,
    bookings,
    payouts,
    guideRespondToBooking,
    guideToggleDate,
    simulateIncomingGuideBooking,
  } = useAppState();

  const [tab, setTab] = useState<'dashboard' | 'calendar' | 'earnings' | 'profile'>('dashboard');
  const [resubmitMode, setResubmitMode] = useState(false);

  if (!currentGuide || resubmitMode) {
    return (
      <GuideSignUpFlow
        onBackToTourist={() => {
          setResubmitMode(false);
          onSwitchToTourist();
        }}
        onOpenPolicy={onOpenPolicy}
      />
    );
  }

  if (
    currentGuide.verificationStatus === 'pending' ||
    currentGuide.verificationStatus === 'rejected'
  ) {
    return (
      <GuidePendingStatusScreen
        guide={currentGuide}
        onBackToTourist={onSwitchToTourist}
        onEditResubmit={() => setResubmitMode(true)}
      />
    );
  }

  if (currentGuide.verificationStatus === 'suspended') {
    return (
      <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
        <MobileHeader title="Guide Account Suspended" onBack={onSwitchToTourist} />
        <div className="p-4">
          <div className="bg-white rounded-2xl border border-red-200 p-5 text-center space-y-3">
            <AlertTriangle className="w-10 h-10 text-red-600 mx-auto" />
            <h2 className="text-base font-bold text-[#111827]">Account Temporarily Suspended</h2>
            <p className="text-xs text-slate-600">
              Your guide profile is currently suspended by Admin and hidden from tourist search.
            </p>
            <button
              type="button"
              onClick={onSwitchToTourist}
              className="w-full h-11 rounded-xl bg-[#0E7C6B] text-white text-xs font-semibold"
            >
              Return to Tourist Mode
            </button>
          </div>
        </div>
      </div>
    );
  }

  const guideBookings = bookings.filter((b) => b.guideId === currentGuide.id);
  const pendingRequests = guideBookings.filter((b) => b.status === 'pending_guide');
  const upcomingTours = guideBookings.filter((b) => b.status === 'upcoming');
  const guidePayouts = payouts.filter((p) => p.guideId === currentGuide.id);
  const escrowAmount = guidePayouts
    .filter((p) => p.status !== 'Paid Out')
    .reduce((acc, p) => acc + p.amountBdt, 0);
  const paidAmount = guidePayouts
    .filter((p) => p.status === 'Paid Out')
    .reduce((acc, p) => acc + p.amountBdt, 0);
  const { rating, reviewCount } = getGuideRating(currentGuide);
  const days30 = useMemo(() => getNext30Days(), []);

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader
        title={`Guide · ${currentGuide.name.split(' ')[0]}`}
        rightAction={
          <button
            type="button"
            onClick={onSwitchToTourist}
            className="h-9 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-[#0E7C6B]"
          >
            Tourist View
          </button>
        }
      />

      <main className="flex-1 p-4 space-y-4 pb-6">
        {tab === 'dashboard' && (
          <>
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-500">Active Trust Badge</p>
                <div className="mt-0.5">
                  <TrustBadgeInline badge={currentGuide.badge} />
                </div>
              </div>
              <span className="text-xs font-semibold text-[#15803D]">Live in Search</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5">
                <p className="text-xs text-slate-500">Upcoming Tours</p>
                <p className="text-2xl font-bold text-[#111827] tabular-nums mt-1">
                  {upcomingTours.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5">
                <p className="text-xs text-slate-500">Escrow Held</p>
                <p className="text-2xl font-bold text-[#0E7C6B] tabular-nums mt-1">
                  {formatBDT(escrowAmount)}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5">
                <p className="text-xs text-slate-500">Completed Tours</p>
                <p className="text-2xl font-bold text-[#111827] tabular-nums mt-1">
                  {currentGuide.completedTours}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5">
                <p className="text-xs text-slate-500">Rating</p>
                <p className="text-2xl font-bold text-[#111827] tabular-nums mt-1">
                  {rating.toFixed(1)} ({reviewCount})
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#111827]">
                  Booking Requests ({pendingRequests.length})
                </h3>
                <button
                  type="button"
                  onClick={() => simulateIncomingGuideBooking(currentGuide.id)}
                  className="text-xs font-semibold text-[#0E7C6B]"
                >
                  + Simulate Request
                </button>
              </div>

              {pendingRequests.length === 0 && upcomingTours.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-5 text-center space-y-2">
                  <p className="text-xs font-medium text-slate-600">
                    No pending tourist booking requests yet.
                  </p>
                  <button
                    type="button"
                    onClick={() => simulateIncomingGuideBooking(currentGuide.id)}
                    className="h-9 px-3.5 rounded-xl bg-[#0E7C6B]/10 text-[#0E7C6B] text-xs font-semibold"
                  >
                    Simulate Incoming Booking Request
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {[...pendingRequests, ...upcomingTours].map((b) => (
                    <div
                      key={b.id}
                      className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-semibold text-[#111827]">{b.touristName}</p>
                          <p className="text-xs text-slate-500">
                            {formatDateReadable(b.startDate)} · {b.days}d · {b.travellers} guests
                          </p>
                        </div>
                        <span className="text-sm font-bold text-[#0E7C6B] tabular-nums">
                          {formatBDT(b.subtotal)}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                        “{b.messageToGuide}”
                      </p>
                      {b.status === 'pending_guide' ? (
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => guideRespondToBooking(b.id, false)}
                            className="h-10 rounded-xl border border-red-200 text-red-600 text-xs font-semibold"
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => guideRespondToBooking(b.id, true)}
                            className="h-10 rounded-xl bg-[#0E7C6B] text-white text-xs font-semibold"
                          >
                            Accept Tour
                          </button>
                        </div>
                      ) : (
                        <p className="text-xs font-semibold text-[#15803D] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Confirmed · Escrow Held Safely
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'calendar' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">Manage 30-Day Availability</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tap any date to toggle between Available and Busy. Syncs live with tourist search.
              </p>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              {days30.map((d) => {
                const isBusy = currentGuide.unavailableDates.includes(d.iso);
                return (
                  <button
                    key={d.iso}
                    type="button"
                    onClick={() => guideToggleDate(currentGuide.id, d.iso)}
                    className={`py-2.5 px-1 rounded-xl border text-center transition-colors ${
                      isBusy
                        ? 'bg-slate-100 border-slate-200 text-slate-400 line-through'
                        : 'bg-[#0E7C6B]/10 border-[#0E7C6B]/30 text-[#0B5E54]'
                    }`}
                  >
                    <p className="text-[10px]">{d.weekday}</p>
                    <p className="text-xs font-bold tabular-nums">{d.dayNum}</p>
                    <p className="text-[10px]">{isBusy ? 'Busy' : 'Open'}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'earnings' && (
          <div className="space-y-4">
            <div className="bg-[#0B5E54] rounded-2xl p-4 text-white space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/80">Payout Account ({currentGuide.payoutMethod})</span>
                <span className="text-xs font-mono">{currentGuide.payoutAccountNumber}</span>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <p className="text-[11px] text-white/75">Held in Escrow (24h rule)</p>
                  <p className="text-xl font-bold tabular-nums">{formatBDT(escrowAmount)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-white/75">Total Paid Out</p>
                  <p className="text-xl font-bold tabular-nums">{formatBDT(paidAmount)}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-[#111827]">Escrow & Payout History</h3>
              {guidePayouts.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Completed and upcoming tour payouts will appear here.
                </p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {guidePayouts.map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-[#111827]">
                          {p.bookingId} · {p.method}
                        </p>
                        <p className="text-slate-500 tabular-nums">{formatDateReadable(p.date)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-[#0E7C6B] tabular-nums">{formatBDT(p.amountBdt)}</p>
                        <p className="text-[11px] text-slate-500">{p.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'profile' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#0E7C6B] flex items-center gap-1.5">
                  <Eye className="w-4 h-4" />
                  Public Profile Preview (Tourist View)
                </span>
                <span className="text-xs font-bold text-[#111827] tabular-nums">
                  {formatBDT(currentGuide.pricePerDay)}/day
                </span>
              </div>

              <div className="flex items-center gap-3 pt-1">
                <GuideAvatar
                  initials={currentGuide.initials}
                  bg={currentGuide.avatarBg}
                  badge={currentGuide.badge}
                  size="lg"
                />
                <div>
                  <h3 className="text-base font-bold text-[#111827]">{currentGuide.name}</h3>
                  <TrustBadgeInline badge={currentGuide.badge} />
                  <p className="text-xs text-slate-600 mt-1">
                    {currentGuide.serviceAreas.join(', ')} · {currentGuide.experienceYears} yrs exp
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{currentGuide.bio}</p>
              <div className="text-xs text-slate-500">
                Languages: {currentGuide.languages.join(', ')} · Specialities:{' '}
                {currentGuide.specialities.map(getSpecialityLabel).join(', ')}
              </div>
            </div>

            <button
              type="button"
              onClick={onSwitchToTourist}
              className="w-full h-12 rounded-xl bg-[#0E7C6B] text-white text-sm font-semibold"
            >
              Switch to Tourist Mode
            </button>

            <div className="flex justify-center gap-4 text-xs text-slate-500 pt-1">
              <button type="button" onClick={() => onOpenPolicy('terms')}>Terms</button>
              <button type="button" onClick={() => onOpenPolicy('privacy')}>Privacy</button>
              <button type="button" onClick={() => onOpenPolicy('cancellation')}>Cancellation</button>
              <button type="button" onClick={() => onOpenPolicy('help')}>Support</button>
            </div>
          </div>
        )}
      </main>

      {/* Guide Bottom Nav */}
      <nav className="sticky bottom-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200/80 grid grid-cols-4 items-center">
        {(
          [
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'calendar', label: 'Calendar', icon: Calendar },
            { id: 'earnings', label: 'Earnings', icon: Wallet },
            { id: 'profile', label: 'Preview', icon: User },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 ${
                active ? 'text-[#0E7C6B]' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
