import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Mail,
  Phone,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { PolicyPageId } from '../types';
import { ImageWithFallback, MobileHeader } from './SharedUI';

export const WelcomeScreen: React.FC<{
  onStartAuth: () => void;
  onContinueAsGuide: () => void;
  onOpenAdmin: () => void;
}> = ({ onStartAuth, onContinueAsGuide, onOpenAdmin }) => {
  const { setAuthStage, setRole } = useAppState();

  const handleQuickExplore = () => {
    setRole('tourist');
    setAuthStage('app');
  };

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <div className="relative h-64 overflow-hidden">
        <ImageWithFallback
          src="/src/assets/images/dest_bandarban_1797187169833.jpg"
          alt="Bandarban mountains in Bangladesh"
          className="w-full h-full object-cover"
          fallbackLabel="Bangladesh"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B5E54] via-[#0B5E54]/45 to-black/20" />
        <div className="absolute top-4 left-4 right-4 flex items-center justify-between">
          <div className="flex items-center gap-2 text-white">
            <div className="w-9 h-9 rounded-xl bg-white/15 backdrop-blur-md flex items-center justify-center border border-white/25">
              <Compass className="w-5 h-5" />
            </div>
            <span className="text-lg font-bold tracking-tight">TourGuide</span>
          </div>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="min-h-[36px] px-3 rounded-lg bg-black/25 backdrop-blur-md text-xs font-medium text-white/90 hover:bg-black/40 transition-colors"
          >
            Admin
          </button>
        </div>
        <div className="absolute bottom-5 left-4 right-4 text-white">
          <p className="text-xs font-medium text-emerald-200 mb-1">Bengal Compass Marketplace</p>
          <h1 className="text-2xl font-bold leading-tight text-balance">
            Explore Bangladesh with verified local guides
          </h1>
        </div>
      </div>

      <div className="flex-1 p-5 flex flex-col justify-between gap-6">
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0E7C6B]/10 text-[#0E7C6B] flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#111827]">NID & BPC Verified Guides</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Every guide passes National ID, live selfie, address, and police clearance checks.
                </p>
              </div>
            </div>
            <div className="h-px bg-slate-100" />
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#15803D]/10 text-[#15803D] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#111827]">24-Hour Escrow Protection</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Pay via bKash, Nagad, or Card. Funds are released 24 hours after your tour ends.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span>6 Destinations</span>
            <span aria-hidden="true">·</span>
            <span>Transparent BDT Rates</span>
            <span aria-hidden="true">·</span>
            <span>24/7 Tourist SOS</span>
          </div>
        </div>

        <div className="space-y-2.5 pb-2">
          <button
            type="button"
            onClick={handleQuickExplore}
            className="w-full h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
          >
            <span>Explore Guides</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onStartAuth}
            className="w-full h-12 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-[#111827] text-sm font-semibold flex items-center justify-center transition-colors"
          >
            Login / Sign Up as Tourist
          </button>

          <button
            type="button"
            onClick={onContinueAsGuide}
            className="w-full h-11 rounded-xl text-[#0E7C6B] hover:bg-[#0E7C6B]/5 text-sm font-medium flex items-center justify-center transition-colors"
          >
            Continue as Guide
          </button>
        </div>
      </div>
    </div>
  );
};

export const AuthScreen: React.FC<{
  onBack: () => void;
  onContinueAsGuide: () => void;
  onOpenAdmin: () => void;
  onOpenPolicy: (id: PolicyPageId) => void;
}> = ({ onBack, onContinueAsGuide, onOpenAdmin, onOpenPolicy }) => {
  const { loginTourist } = useAppState();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [method, setMethod] = useState<'phone' | 'email'>('phone');
  const [name, setName] = useState('Ayaan Karim');
  const [phoneDigits, setPhoneDigits] = useState('1712345678');
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [email, setEmail] = useState('ayaan.karim@example.com');
  const [password, setPassword] = useState('••••••••');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (method === 'phone') {
      const clean = phoneDigits.replace(/\D/g, '');
      if (clean.length < 9 || clean.length > 11) {
        setError('Enter a valid Bangladesh mobile number after +880.');
        return;
      }
      if (!otpSent) {
        setOtpSent(true);
        setOtpInput('482910');
        return;
      }
      if (otpInput.trim() !== '482910') {
        setError('Invalid demo OTP. Enter 482910.');
        return;
      }
      loginTourist({
        name: mode === 'signup' && name.trim() ? name.trim() : 'Ayaan Karim',
        phone: `+880 ${clean}`,
        authMethod: 'phone',
      });
    } else {
      if (!email.includes('@')) {
        setError('Enter a valid email address.');
        return;
      }
      loginTourist({
        name: mode === 'signup' && name.trim() ? name.trim() : email.split('@')[0],
        email: email.trim(),
        authMethod: 'email',
      });
    }
  };

  const handleGoogleMock = () => {
    loginTourist({
      name: 'Ayaan Karim',
      email: 'ayaan.karim@gmail.com',
      authMethod: 'google',
    });
  };

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader
        title={mode === 'login' ? 'Tourist Sign In' : 'Create Tourist Account'}
        onBack={onBack}
        rightAction={
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-xs font-medium text-slate-500 hover:text-[#0E7C6B] px-2 py-1"
          >
            Admin
          </button>
        }
      />

      <div className="flex-1 p-4 space-y-4">
        <div className="grid grid-cols-2 p-1 bg-slate-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`h-10 rounded-lg text-sm font-medium transition-colors ${
              mode === 'login' ? 'bg-white text-[#111827] shadow-xs' : 'text-slate-600'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
            }}
            className={`h-10 rounded-lg text-sm font-medium transition-colors ${
              mode === 'signup' ? 'bg-white text-[#111827] shadow-xs' : 'text-slate-600'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMethod('phone');
                setError('');
              }}
              className={`flex-1 h-11 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                method === 'phone'
                  ? 'border-[#0E7C6B] bg-[#0E7C6B]/8 text-[#0E7C6B]'
                  : 'border-slate-200 text-slate-600'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Phone (+880)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMethod('email');
                setError('');
              }}
              className={`flex-1 h-11 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                method === 'email'
                  ? 'border-[#0E7C6B] bg-[#0E7C6B]/8 text-[#0E7C6B]'
                  : 'border-slate-200 text-slate-600'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Email</span>
            </button>
          </div>

          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ayaan Karim"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E7C6B]"
              />
            </div>
          )}

          {method === 'phone' ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Bangladesh Mobile Number
                </label>
                <div className="flex items-center h-11 rounded-xl border border-slate-200 overflow-hidden focus-within:border-[#0E7C6B]">
                  <span className="px-3 h-full flex items-center bg-slate-50 border-r border-slate-200 text-sm font-medium text-slate-700 tabular-nums">
                    +880
                  </span>
                  <input
                    type="tel"
                    value={phoneDigits}
                    onChange={(e) => setPhoneDigits(e.target.value)}
                    placeholder="1712345678"
                    className="flex-1 h-full px-3 text-sm tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              {otpSent && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">Enter 6-digit OTP</span>
                    <span className="text-[#15803D] font-medium inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Demo OTP: 482910
                    </span>
                  </div>
                  <input
                    type="text"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    maxLength={6}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm tracking-widest font-semibold tabular-nums focus:outline-none focus:border-[#0E7C6B]"
                  />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E7C6B]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#0E7C6B]"
                />
              </div>
            </div>
          )}

          {error && <p className="text-xs font-medium text-red-600">{error}</p>}

          <button
            type="submit"
            className="w-full h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold transition-colors"
          >
            {method === 'phone' && !otpSent
              ? 'Send Verification Code'
              : mode === 'login'
              ? 'Continue to TourGuide'
              : 'Create Account'}
          </button>

          <div className="relative py-1 flex items-center justify-center">
            <div className="absolute inset-x-0 h-px bg-slate-200" />
            <span className="relative px-3 bg-white text-xs text-slate-400">or</span>
          </div>

          <button
            type="button"
            onClick={handleGoogleMock}
            className="w-full h-11 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-[#111827] flex items-center justify-center gap-2 transition-colors"
          >
            <span className="w-4 h-4 rounded-full bg-slate-100 border border-slate-300 flex items-center justify-center text-[10px] font-bold text-[#0E7C6B]">
              G
            </span>
            <span>Continue with Google</span>
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-[#111827]">Are you a local tour guide?</p>
            <p className="text-xs text-slate-500">Verify your NID & start receiving bookings</p>
          </div>
          <button
            type="button"
            onClick={onContinueAsGuide}
            className="h-10 px-3.5 rounded-xl bg-[#0E7C6B]/10 text-[#0E7C6B] text-xs font-semibold whitespace-nowrap shrink-0"
          >
            Continue as Guide
          </button>
        </div>

        <div className="pt-2 pb-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-500">
          <button type="button" onClick={() => onOpenPolicy('terms')} className="hover:text-[#0E7C6B] underline-offset-2 hover:underline">
            Terms & Conditions
          </button>
          <button type="button" onClick={() => onOpenPolicy('privacy')} className="hover:text-[#0E7C6B] underline-offset-2 hover:underline">
            Privacy Policy
          </button>
          <button type="button" onClick={() => onOpenPolicy('cancellation')} className="hover:text-[#0E7C6B] underline-offset-2 hover:underline">
            Cancellation Policy
          </button>
          <button type="button" onClick={() => onOpenPolicy('help')} className="hover:text-[#0E7C6B] underline-offset-2 hover:underline">
            Help & Support
          </button>
        </div>
      </div>
    </div>
  );
};
