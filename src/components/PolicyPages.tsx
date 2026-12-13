import React from 'react';
import { HelpCircle, Lock, PhoneCall, RefreshCw, ShieldCheck } from 'lucide-react';
import { PolicyPageId } from '../types';
import { MobileHeader } from './SharedUI';

export const PolicyPageScreen: React.FC<{
  pageId: PolicyPageId;
  onBack: () => void;
}> = ({ pageId, onBack }) => {
  const titles: Record<PolicyPageId, string> = {
    privacy: 'Privacy Policy',
    terms: 'Terms & Conditions',
    cancellation: 'Cancellation & Refund Policy',
    help: 'Help & Support',
  };

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader title={titles[pageId]} onBack={onBack} />
      <div className="p-4 space-y-4 pb-10">
        {pageId === 'privacy' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 text-sm text-slate-700 leading-relaxed">
            <div className="flex items-center gap-2.5 text-[#0E7C6B] font-semibold">
              <Lock className="w-5 h-5" />
              <span>Data Protection & Verification Privacy</span>
            </div>
            <p>
              TourGuide Bangladesh collects only the identity, contact, and booking data needed to connect tourists safely with verified local guides.
            </p>
            <div>
              <h3 className="font-semibold text-[#111827] mb-1">1. NID & Verification Documents</h3>
              <p>
                National ID images, live selfies, address proof, and optional BPC training certificates are encrypted and reviewed solely for trust and safety verification. They are never shared publicly with other users.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#111827] mb-1">2. Contact Number & Social Masking</h3>
              <p>
                Personal phone numbers and external social media links are automatically masked in in-app chat until a paid booking is confirmed, protecting both tourists and guides from off-platform solicitation.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#111827] mb-1">3. Emergency Dispatch</h3>
              <p>
                When you trigger the Emergency SOS feature, your active booking details and coordinates may be shared with your designated emergency contact and Bangladesh Tourist Police.
              </p>
            </div>
          </div>
        )}

        {pageId === 'terms' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 text-sm text-slate-700 leading-relaxed">
            <div className="flex items-center gap-2.5 text-[#0E7C6B] font-semibold">
              <ShieldCheck className="w-5 h-5" />
              <span>Marketplace Terms & Code of Conduct</span>
            </div>
            <div>
              <h3 className="font-semibold text-[#111827] mb-1">1. Verified Guide Standards</h3>
              <p>
                Only guides who complete NID verification, live selfie check, OTP phone verification, address verification, and police clearance declaration appear in tourist search results.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#111827] mb-1">2. Transparent 5% Platform Fee & Escrow</h3>
              <p>
                TourGuide charges a 5% platform service fee on each booking. All payments (bKash, Nagad, or Card) are held safely in TourGuide Escrow and released to the guide 24 hours after tour completion.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#111827] mb-1">3. Guide Code of Conduct</h3>
              <p>
                Guides must maintain punctual attendance, transparent local pricing without hidden commissions, cultural respect, and strict adherence to local safety advisories in hill tracts and coastal zones.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#111827] mb-1">4. Verified Reviews</h3>
              <p>
                Reviews may only be submitted after a confirmed booking is marked completed, ensuring authentic feedback on every guide profile.
              </p>
            </div>
          </div>
        )}

        {pageId === 'cancellation' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 text-sm text-slate-700 leading-relaxed">
            <div className="flex items-center gap-2.5 text-[#0E7C6B] font-semibold">
              <RefreshCw className="w-5 h-5" />
              <span>Fair Cancellation & Escrow Refund Rules</span>
            </div>
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200/70">
              <p className="font-semibold text-[#15803D]">48+ Hours Before Tour Start: 100% Full Refund</p>
              <p className="text-xs text-slate-700 mt-1">
                Cancel at least 48 hours before 9:00 AM on your tour start date for an automatic 100% refund of both the guide rate and platform fee.
              </p>
            </div>
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200/70">
              <p className="font-semibold text-amber-900">Under 48 Hours Before Start: 50% Refund</p>
              <p className="text-xs text-slate-700 mt-1">
                Cancellations made less than 48 hours before tour start receive a 50% refund; the remaining 50% compensates the guide for reserving the dates.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#111827] mb-1">Guide-Initiated Cancellations</h3>
              <p>
                If a guide declines or cancels a confirmed booking, the tourist always receives a 100% full refund back to their bKash, Nagad, or card account.
              </p>
            </div>
          </div>
        )}

        {pageId === 'help' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4 text-sm text-slate-700 leading-relaxed">
            <div className="flex items-center gap-2.5 text-[#0E7C6B] font-semibold">
              <HelpCircle className="w-5 h-5" />
              <span>TourGuide Bangladesh Support</span>
            </div>
            <p>
              Need help with an active booking, bKash/Nagad escrow payout, or guide verification? Our Dhaka support desk operates daily from 7:00 AM to 11:00 PM BST.
            </p>
            <div className="space-y-2.5 pt-1">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">24/7 Safety & Tourist Desk</p>
                  <p className="font-semibold text-[#111827] tabular-nums">+880 9612-884400</p>
                </div>
                <PhoneCall className="w-4 h-4 text-[#0E7C6B]" />
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="text-xs text-slate-500">Trust & Verification Email</p>
                <p className="font-semibold text-[#111827]">support@tourguide.com.bd</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                <p className="text-xs text-slate-500">Office Address</p>
                <p className="font-medium text-[#111827]">House 24, Road 11, Banani, Dhaka 1213</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
