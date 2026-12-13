import React, { useState } from 'react';
import { Award, BadgeCheck, ChevronLeft, Compass, ShieldCheck, Star } from 'lucide-react';
import { TrustBadge } from '../types';

export const ImageWithFallback: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}> = ({ src, alt, className = '', fallbackLabel }) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0E7C6B] to-[#0B5E54] text-white p-4 ${className}`}
      >
        <Compass className="w-7 h-7 opacity-80 mb-1.5" />
        {fallbackLabel && (
          <span className="text-xs font-medium text-white/90 text-center">{fallbackLabel}</span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const GuideAvatar: React.FC<{
  initials: string;
  bg: string;
  badge?: TrustBadge;
  size?: 'sm' | 'md' | 'lg';
}> = ({ initials, bg, badge, size = 'md' }) => {
  const sizeClass =
    size === 'lg'
      ? 'w-16 h-16 text-lg'
      : size === 'sm'
      ? 'w-10 h-10 text-xs'
      : 'w-12 h-12 text-sm';

  return (
    <div className="relative shrink-0">
      <div
        style={{ backgroundColor: bg }}
        className={`${sizeClass} rounded-2xl flex items-center justify-center text-white font-semibold tracking-tight shadow-xs`}
      >
        {initials}
      </div>
      {badge && (
        <span
          title={badge}
          className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-white flex items-center justify-center border border-slate-100 shadow-xs"
        >
          {badge === 'Certified Guide' ? (
            <Award className="w-3.5 h-3.5 text-[#0E7C6B]" />
          ) : badge === 'Top Rated' ? (
            <Star className="w-3.5 h-3.5 text-[#15803D] fill-[#15803D]" />
          ) : (
            <BadgeCheck className="w-3.5 h-3.5 text-[#0E7C6B]" />
          )}
        </span>
      )}
    </div>
  );
};

export const TrustBadgeInline: React.FC<{ badge: TrustBadge }> = ({ badge }) => {
  const Icon =
    badge === 'Certified Guide'
      ? Award
      : badge === 'Top Rated'
      ? Star
      : ShieldCheck;
  const colorClass =
    badge === 'Top Rated' ? 'text-[#15803D]' : 'text-[#0E7C6B]';

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${colorClass}`}>
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{badge}</span>
    </span>
  );
};

export const MobileHeader: React.FC<{
  title: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}> = ({ title, onBack, rightAction }) => {
  return (
    <header className="sticky top-0 z-30 h-14 px-4 bg-white/95 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 min-w-0">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#111827] hover:bg-slate-100 active:scale-95 transition-transform"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-8 h-8 rounded-xl bg-[#0E7C6B] flex items-center justify-center text-white shrink-0">
            <Compass className="w-4 h-4" />
          </div>
        )}
        <h1 className="text-base font-semibold text-[#111827] truncate">{title}</h1>
      </div>
      {rightAction && <div className="shrink-0 flex items-center">{rightAction}</div>}
    </header>
  );
};
