import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  Compass,
  Filter,
  Globe,
  MapPin,
  MessageSquare,
  PhoneCall,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { DESTINATIONS } from '../data/seedData';
import { useAppState } from '../context/AppStateContext';
import {
  DestinationName,
  Guide,
  LanguageOption,
  SpecialityOption,
} from '../types';
import {
  formatBDT,
  formatDateReadable,
  getGuideRating,
  getNext30Days,
  getSpecialityLabel,
} from '../utils/formatters';
import { GuideAvatar, ImageWithFallback, MobileHeader, TrustBadgeInline } from './SharedUI';

export const GuideCard: React.FC<{
  guide: Guide;
  onSelect: (guide: Guide) => void;
}> = ({ guide, onSelect }) => {
  const { rating, reviewCount } = getGuideRating(guide);

  return (
    <button
      type="button"
      onClick={() => onSelect(guide)}
      className="w-full text-left bg-white rounded-2xl border border-slate-200/80 p-4 hover:border-[#0E7C6B]/50 transition-colors active:scale-[0.99]"
    >
      <div className="flex items-start gap-3.5">
        <GuideAvatar
          initials={guide.initials}
          bg={guide.avatarBg}
          badge={guide.badge}
          size="md"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="text-sm font-semibold text-[#111827] truncate">{guide.name}</h3>
              <TrustBadgeInline badge={guide.badge} />
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-bold text-[#0E7C6B] tabular-nums">
                {formatBDT(guide.pricePerDay)}
              </p>
              <p className="text-[11px] text-slate-500">per day</p>
            </div>
          </div>

          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 font-medium text-[#111827] tabular-nums">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              {rating.toFixed(1)} ({reviewCount})
            </span>
            <span aria-hidden="true">·</span>
            <span>{guide.destination}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{guide.experienceYears} yrs exp</span>
          </div>

          <div className="mt-1.5 text-xs text-slate-500 truncate">
            {guide.languages.join(' · ')} — {guide.specialities.slice(0, 3).map(getSpecialityLabel).join(', ')}
          </div>
        </div>
      </div>
    </button>
  );
};

export const TouristHomeScreen: React.FC<{
  onOpenSearch: (destinationFilter?: DestinationName | 'All', query?: string) => void;
  onSelectGuide: (guide: Guide) => void;
  onOpenEmergency: () => void;
  onSwitchToGuide: () => void;
}> = ({ onOpenSearch, onSelectGuide, onOpenEmergency, onSwitchToGuide }) => {
  const { approvedGuides, touristUser } = useAppState();
  const [quickQuery, setQuickQuery] = useState('');

  const topGuides = useMemo(() => {
    return [...approvedGuides]
      .sort((a, b) => getGuideRating(b).rating - getGuideRating(a).rating || b.completedTours - a.completedTours)
      .slice(0, 4);
  }, [approvedGuides]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onOpenSearch('All', quickQuery);
  };

  return (
    <div className="pb-6">
      <header className="sticky top-0 z-30 h-14 px-4 bg-white/95 backdrop-blur-md border-b border-slate-200/80 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-[#0E7C6B] flex items-center justify-center text-white">
            <Compass className="w-4 h-4" />
          </div>
          <span className="text-base font-bold text-[#111827] tracking-tight">TourGuide</span>
        </div>
        <button
          type="button"
          onClick={onOpenEmergency}
          className="min-h-[38px] px-3 rounded-xl bg-red-50 border border-red-200/80 text-red-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-red-100 transition-colors"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>999 SOS</span>
        </button>
      </header>

      <div className="p-4 space-y-6">
        {/* Hero Greeting & Search */}
        <section className="space-y-3">
          <div>
            <p className="text-xs font-medium text-[#0E7C6B]">
              Welcome back, {touristUser.name.split(' ')[0]}
            </p>
            <h2 className="text-xl font-bold text-[#111827] leading-snug text-balance">
              Find a verified guide across Bangladesh
            </h2>
          </div>

          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search Cox's Bazar, Sajek, food, English..."
              className="w-full h-12 pl-10 pr-20 rounded-2xl bg-white border border-slate-200/90 text-sm text-[#111827] placeholder:text-slate-400 focus:outline-none focus:border-[#0E7C6B]"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 h-9 px-3.5 rounded-xl bg-[#0E7C6B] text-white text-xs font-semibold"
            >
              Search
            </button>
          </form>
        </section>

        {/* Featured Destinations */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#111827]">Featured Destinations</h3>
            <button
              type="button"
              onClick={() => onOpenSearch('All')}
              className="text-xs font-medium text-[#0E7C6B]"
            >
              See all guides
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {DESTINATIONS.map((dest) => {
              const count = approvedGuides.filter((g) => g.destination === dest.name).length;
              return (
                <button
                  key={dest.id}
                  type="button"
                  onClick={() => onOpenSearch(dest.name)}
                  className="group text-left bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:border-[#0E7C6B]/50 transition-colors"
                >
                  <div className="relative h-24 overflow-hidden">
                    <ImageWithFallback
                      src={dest.image}
                      alt={dest.name}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      fallbackLabel={dest.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                      <p className="text-xs font-semibold leading-tight truncate">{dest.name}</p>
                    </div>
                  </div>
                  <div className="px-2.5 py-2 flex items-center justify-between text-[11px] text-slate-600 tabular-nums">
                    <span>{count} verified</span>
                    <span className="font-semibold text-[#0E7C6B]">~{formatBDT(dest.avgPriceBdt)}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Recommended Verified Guides */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#111827]">Recommended Verified Guides</h3>
            <span className="text-xs text-slate-500 tabular-nums">{approvedGuides.length} active</span>
          </div>

          <div className="space-y-2.5">
            {topGuides.map((guide) => (
              <GuideCard key={guide.id} guide={guide} onSelect={onSelectGuide} />
            ))}
          </div>
        </section>

        {/* Escrow & Guide Switch */}
        <section className="bg-[#0B5E54] rounded-2xl p-4 text-white space-y-3">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">Escrow-Protected Local Guiding</p>
              <p className="text-xs text-white/80 mt-0.5 leading-relaxed">
                Your payment stays in TourGuide Escrow and releases to your guide 24 hours after tour completion. Free cancellation 48+ hours ahead.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onSwitchToGuide}
            className="w-full h-10 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition-colors"
          >
            Want to guide travellers? Continue as Guide
          </button>
        </section>
      </div>
    </div>
  );
};

export const GuideSearchScreen: React.FC<{
  initialDestination?: DestinationName | 'All';
  initialQuery?: string;
  onSelectGuide: (guide: Guide) => void;
}> = ({ initialDestination = 'All', initialQuery = '', onSelectGuide }) => {
  const { approvedGuides } = useAppState();
  const [query, setQuery] = useState(initialQuery);
  const [destination, setDestination] = useState<DestinationName | 'All'>(initialDestination);
  const [maxPrice, setMaxPrice] = useState<number>(6500);
  const [language, setLanguage] = useState<LanguageOption | 'All'>('All');
  const [speciality, setSpeciality] = useState<SpecialityOption | 'All'>('All');
  const [verifiedOnly, setVerifiedOnly] = useState<boolean>(true);
  const [sortBy, setSortBy] = useState<'rating' | 'price_asc' | 'price_desc' | 'experience'>('rating');
  const [showFilters, setShowFilters] = useState(false);

  const filteredGuides = useMemo(() => {
    return approvedGuides
      .filter((g) => {
        if (verifiedOnly && g.verificationStatus !== 'approved') return false;
        if (destination !== 'All' && g.destination !== destination && !g.serviceAreas.includes(destination)) {
          return false;
        }
        if (g.pricePerDay > maxPrice) return false;
        if (language !== 'All' && !g.languages.includes(language)) return false;
        if (speciality !== 'All' && !g.specialities.includes(speciality)) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          const haystack = `${g.name} ${g.destination} ${g.languages.join(' ')} ${g.specialities.join(' ')} ${g.bio}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.pricePerDay - b.pricePerDay;
        if (sortBy === 'price_desc') return b.pricePerDay - a.pricePerDay;
        if (sortBy === 'experience') return b.experienceYears - a.experienceYears;
        return getGuideRating(b).rating - getGuideRating(a).rating;
      });
  }, [approvedGuides, destination, maxPrice, language, speciality, verifiedOnly, query, sortBy]);

  const activeFilterCount =
    (destination !== 'All' ? 1 : 0) +
    (maxPrice < 6500 ? 1 : 0) +
    (language !== 'All' ? 1 : 0) +
    (speciality !== 'All' ? 1 : 0);

  return (
    <div className="pb-6">
      <MobileHeader
        title="Find Local Guides"
        rightAction={
          <button
            type="button"
            onClick={() => setShowFilters((s) => !s)}
            className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              showFilters || activeFilterCount > 0
                ? 'border-[#0E7C6B] bg-[#0E7C6B]/10 text-[#0E7C6B]'
                : 'border-slate-200 text-slate-700'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
          </button>
        }
      />

      <div className="p-4 space-y-3.5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by guide name, city, or speciality..."
            className="w-full h-11 pl-10 pr-9 rounded-xl bg-white border border-slate-200 text-sm focus:outline-none focus:border-[#0E7C6B]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Destination Quick Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(['All', ...DESTINATIONS.map((d) => d.name)] as (DestinationName | 'All')[]).map((dest) => (
            <button
              key={dest}
              type="button"
              onClick={() => setDestination(dest)}
              className={`h-9 px-3 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                destination === dest
                  ? 'bg-[#0E7C6B] text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-slate-300'
              }`}
            >
              {dest}
            </button>
          ))}
        </div>

        {/* Expandable Filter Panel */}
        {showFilters && (
          <div className="bg-white rounded-2xl border border-slate-200/90 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#111827] flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[#0E7C6B]" />
                Refine Guides
              </span>
              <button
                type="button"
                onClick={() => {
                  setDestination('All');
                  setMaxPrice(6500);
                  setLanguage('All');
                  setSpeciality('All');
                  setVerifiedOnly(true);
                }}
                className="text-xs font-medium text-[#0E7C6B]"
              >
                Reset all
              </button>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700">Max Price / Day</span>
                <span className="font-semibold text-[#0E7C6B] tabular-nums">{formatBDT(maxPrice)}</span>
              </div>
              <input
                type="range"
                min={2500}
                max={6500}
                step={200}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-[#0E7C6B]"
              />
              <div className="flex justify-between text-[11px] text-slate-400 tabular-nums">
                <span>৳2,500</span>
                <span>৳4,500</span>
                <span>৳6,500</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Language</label>
              <div className="flex flex-wrap gap-1.5">
                {(['All', 'Bangla', 'English', 'Hindi', 'Arabic'] as (LanguageOption | 'All')[]).map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    className={`h-8 px-3 rounded-lg text-xs font-medium transition-colors ${
                      language === lang
                        ? 'bg-[#0E7C6B] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Speciality</label>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'All',
                    'historical',
                    'nature',
                    'beach',
                    'food',
                    'city',
                    'religious',
                    'custom',
                  ] as (SpecialityOption | 'All')[]
                ).map((spec) => (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => setSpeciality(spec)}
                    className={`h-8 px-2.5 rounded-lg text-xs font-medium transition-colors ${
                      speciality === spec
                        ? 'bg-[#0E7C6B] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200/70'
                    }`}
                  >
                    {spec === 'All' ? 'All' : getSpecialityLabel(spec)}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between pt-1 cursor-pointer">
              <div>
                <p className="text-xs font-semibold text-[#111827]">Verified Guides Only</p>
                <p className="text-[11px] text-slate-500">Unverified guides are always hidden</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={verifiedOnly}
                onClick={() => setVerifiedOnly((v) => !v)}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 ${
                  verifiedOnly ? 'bg-[#0E7C6B]' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                    verifiedOnly ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </label>
          </div>
        )}

        {/* Sort & Result Count */}
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs text-slate-600 tabular-nums">
            <span className="font-semibold text-[#111827]">{filteredGuides.length}</span> guides found
          </p>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            aria-label="Sort guides"
            className="h-9 px-2.5 rounded-xl bg-white border border-slate-200 text-xs font-medium text-[#111827] focus:outline-none focus:border-[#0E7C6B]"
          >
            <option value="rating">Sort: Top Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="experience">Most Experienced</option>
          </select>
        </div>

        {/* Results */}
        {filteredGuides.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center space-y-2">
            <Compass className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-[#111827]">No matching verified guides</p>
            <p className="text-xs text-slate-500">
              Try raising your BDT price ceiling or clearing language and speciality filters.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredGuides.map((guide) => (
              <GuideCard key={guide.id} guide={guide} onSelect={onSelectGuide} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const GuideProfileScreen: React.FC<{
  guide: Guide;
  onBack: () => void;
  onMessage: (guide: Guide) => void;
  onBook: (guide: Guide, preselectedDate?: string) => void;
}> = ({ guide, onBack, onMessage, onBook }) => {
  const { rating, reviewCount } = getGuideRating(guide);
  const days30 = useMemo(() => getNext30Days(), []);
  const [selectedDate, setSelectedDate] = useState<string | undefined>(() => {
    const firstAvail = days30.find((d) => !guide.unavailableDates.includes(d.iso));
    return firstAvail?.iso;
  });

  return (
    <div className="min-h-dvh bg-[#F8FAFC] flex flex-col">
      <MobileHeader title="Guide Profile" onBack={onBack} />

      <div className="flex-1 p-4 space-y-4 pb-28">
        {/* Identity Summary Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
          <div className="flex items-start gap-3.5">
            <GuideAvatar
              initials={guide.initials}
              bg={guide.avatarBg}
              badge={guide.badge}
              size="lg"
            />
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-[#111827] leading-tight">{guide.name}</h2>
              <div className="mt-1">
                <TrustBadgeInline badge={guide.badge} />
              </div>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1 font-semibold text-[#111827] tabular-nums">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                  {rating.toFixed(1)} ({reviewCount} reviews)
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#0E7C6B]" />
                  {guide.destination}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 divide-x divide-slate-100 border-t border-slate-100 pt-3 text-center">
            <div>
              <p className="text-base font-bold text-[#111827] tabular-nums">{guide.completedTours}</p>
              <p className="text-[11px] text-slate-500">Tours Done</p>
            </div>
            <div>
              <p className="text-base font-bold text-[#111827] tabular-nums">{guide.experienceYears} yrs</p>
              <p className="text-[11px] text-slate-500">Experience</p>
            </div>
            <div>
              <p className="text-base font-bold text-[#0E7C6B] tabular-nums">{formatBDT(guide.pricePerDay)}</p>
              <p className="text-[11px] text-slate-500">Per Day</p>
            </div>
          </div>
        </div>

        {/* Bio, Languages & Specialities */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5">
          <div>
            <h3 className="text-xs font-semibold text-slate-500 mb-1">About {guide.name.split(' ')[0]}</h3>
            <p className="text-sm text-slate-700 leading-relaxed">{guide.bio}</p>
          </div>

          <div className="h-px bg-slate-100" />

          <div className="space-y-2 text-xs">
            <div className="flex items-start gap-2">
              <Globe className="w-4 h-4 text-[#0E7C6B] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#111827]">Languages: </span>
                <span className="text-slate-600">{guide.languages.join(', ')}</span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <Compass className="w-4 h-4 text-[#0E7C6B] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#111827]">Specialities: </span>
                <span className="text-slate-600">
                  {guide.specialities.map(getSpecialityLabel).join(', ')}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-[#111827]">Service Areas: </span>
                <span className="text-slate-600">{guide.serviceAreas.join(', ')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 30-Day Availability Calendar */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#111827] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#0E7C6B]" />
              <span>30-Day Availability</span>
            </h3>
            <div className="flex items-center gap-3 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#0E7C6B]/15 border border-[#0E7C6B]" />
                Open
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-100 border border-slate-200" />
                Busy
              </span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {days30.map((d) => {
              const isUnavailable = guide.unavailableDates.includes(d.iso);
              const isSelected = selectedDate === d.iso;
              return (
                <button
                  key={d.iso}
                  type="button"
                  disabled={isUnavailable}
                  onClick={() => setSelectedDate(d.iso)}
                  className={`py-2 px-1 rounded-xl border text-center transition-colors ${
                    isUnavailable
                      ? 'bg-slate-100 border-slate-200/70 text-slate-400 line-through cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#0E7C6B] border-[#0E7C6B] text-white'
                      : 'bg-[#0E7C6B]/5 border-[#0E7C6B]/25 text-[#111827] hover:border-[#0E7C6B]'
                  }`}
                >
                  <p className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-slate-500'}`}>
                    {d.weekday}
                  </p>
                  <p className="text-xs font-semibold tabular-nums">
                    {d.dayNum} {d.monthShort}
                  </p>
                </button>
              );
            })}
          </div>
          {selectedDate && (
            <p className="text-xs text-[#0E7C6B] font-medium flex items-center gap-1">
              <Check className="w-3.5 h-3.5" />
              Selected start date: {formatDateReadable(selectedDate)}
            </p>
          )}
        </div>

        {/* Written Reviews */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#111827]">
              Tourist Reviews ({reviewCount})
            </h3>
            <span className="text-xs font-semibold text-[#15803D] tabular-nums">
              {rating.toFixed(1)} / 5.0
            </span>
          </div>

          {guide.reviews.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">
              Newly verified guide — be the first tourist to complete a tour and review.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {guide.reviews.map((rev) => (
                <div key={rev.id} className="py-3 first:pt-1 last:pb-1 space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#111827]">{rev.authorName}</span>
                    <span className="text-slate-400 tabular-nums">{formatDateReadable(rev.date)}</span>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`w-3 h-3 ${
                          idx < rev.rating ? 'text-amber-500 fill-amber-500' : 'text-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom CTA */}
      <div className="sticky bottom-0 z-30 p-3 bg-white/95 backdrop-blur-md border-t border-slate-200/80 flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onMessage(guide)}
          className="h-12 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[#111827] text-sm font-semibold flex items-center justify-center gap-2 shrink-0"
        >
          <MessageSquare className="w-4 h-4 text-[#0E7C6B]" />
          <span>Message</span>
        </button>
        <button
          type="button"
          onClick={() => onBook(guide, selectedDate)}
          className="flex-1 h-12 rounded-xl bg-[#0E7C6B] hover:bg-[#0B5E54] text-white text-sm font-semibold flex items-center justify-center transition-colors"
        >
          Book Guide · {formatBDT(guide.pricePerDay)}/day
        </button>
      </div>
    </div>
  );
};
