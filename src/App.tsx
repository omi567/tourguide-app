import React, { useState } from 'react';
import {
  CalendarCheck,
  Compass,
  MessageSquare,
  Search,
  User,
} from 'lucide-react';
import { AdminPortalScreen } from './components/AdminPortal';
import { AuthScreen, WelcomeScreen } from './components/AuthScreens';
import { BookingCheckoutFlow } from './components/BookingFlow';
import { MyBookingsScreen, MessagesScreen } from './components/BookingsAndMessages';
import { GuideWorkspace } from './components/GuideSide';
import { PolicyPageScreen } from './components/PolicyPages';
import {
  EditProfileNIDScreen,
  EmergencyHelpScreen,
  ReportProblemScreen,
  TouristProfileScreen,
} from './components/SafetyAndProfile';
import {
  GuideProfileScreen,
  GuideSearchScreen,
  TouristHomeScreen,
} from './components/TouristDiscovery';
import { AppStateProvider, useAppState } from './context/AppStateContext';
import { Booking, DestinationName, Guide, PolicyPageId } from './types';

type TouristTab = 'home' | 'search' | 'bookings' | 'messages' | 'profile';

type OverlayRoute =
  | { type: 'none' }
  | { type: 'guide_profile'; guideId: string }
  | { type: 'booking_flow'; guideId: string; startDate?: string }
  | { type: 'emergency' }
  | { type: 'report'; booking?: Booking | null }
  | { type: 'edit_profile' }
  | { type: 'policy'; pageId: PolicyPageId };

const TourGuideShell: React.FC = () => {
  const {
    guides,
    authStage,
    role,
    setAuthStage,
    setRole,
  } = useAppState();

  const [touristTab, setTouristTab] = useState<TouristTab>('home');
  const [searchDestination, setSearchDestination] = useState<DestinationName | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeChatGuideId, setActiveChatGuideId] = useState<string | null>(null);
  const [overlay, setOverlay] = useState<OverlayRoute>({ type: 'none' });

  const openPolicy = (pageId: PolicyPageId) => {
    setOverlay({ type: 'policy', pageId });
  };

  // Global Policy overlay (accessible from Login, Tourist, and Guide)
  if (overlay.type === 'policy') {
    return (
      <PolicyPageScreen
        pageId={overlay.pageId}
        onBack={() => setOverlay({ type: 'none' })}
      />
    );
  }

  // Admin Console
  if (role === 'admin') {
    return (
      <AdminPortalScreen
        onExitAdmin={() => {
          setRole('tourist');
        }}
      />
    );
  }

  // Guide Workspace ('Continue as Guide')
  if (role === 'guide') {
    return (
      <GuideWorkspace
        onSwitchToTourist={() => {
          setRole('tourist');
          setAuthStage('app');
          setOverlay({ type: 'none' });
        }}
        onOpenPolicy={openPolicy}
      />
    );
  }

  // Welcome & Auth screens
  if (authStage === 'welcome') {
    return (
      <WelcomeScreen
        onStartAuth={() => setAuthStage('auth')}
        onContinueAsGuide={() => {
          setRole('guide');
          setAuthStage('app');
        }}
        onOpenAdmin={() => {
          setRole('admin');
          setAuthStage('app');
        }}
      />
    );
  }

  if (authStage === 'auth') {
    return (
      <AuthScreen
        onBack={() => setAuthStage('welcome')}
        onContinueAsGuide={() => {
          setRole('guide');
          setAuthStage('app');
        }}
        onOpenAdmin={() => {
          setRole('admin');
          setAuthStage('app');
        }}
        onOpenPolicy={openPolicy}
      />
    );
  }

  // Tourist Sub-screens (Overlay stack)
  if (overlay.type === 'emergency') {
    return <EmergencyHelpScreen onBack={() => setOverlay({ type: 'none' })} />;
  }

  if (overlay.type === 'report') {
    return (
      <ReportProblemScreen
        preselectedBooking={overlay.booking}
        onBack={() => setOverlay({ type: 'none' })}
      />
    );
  }

  if (overlay.type === 'edit_profile') {
    return <EditProfileNIDScreen onBack={() => setOverlay({ type: 'none' })} />;
  }

  if (overlay.type === 'booking_flow') {
    const guide = guides.find((g) => g.id === overlay.guideId);
    if (guide) {
      return (
        <BookingCheckoutFlow
          guide={guide}
          initialStartDate={overlay.startDate}
          onBack={() => setOverlay({ type: 'guide_profile', guideId: guide.id })}
          onCompleteToBookings={() => {
            setOverlay({ type: 'none' });
            setTouristTab('bookings');
          }}
          onMessageGuide={(g) => {
            setOverlay({ type: 'none' });
            setActiveChatGuideId(g.id);
            setTouristTab('messages');
          }}
        />
      );
    }
  }

  if (overlay.type === 'guide_profile') {
    const guide = guides.find((g) => g.id === overlay.guideId);
    if (guide) {
      return (
        <GuideProfileScreen
          guide={guide}
          onBack={() => setOverlay({ type: 'none' })}
          onMessage={(g) => {
            setOverlay({ type: 'none' });
            setActiveChatGuideId(g.id);
            setTouristTab('messages');
          }}
          onBook={(g, preselectedDate) => {
            setOverlay({ type: 'booking_flow', guideId: g.id, startDate: preselectedDate });
          }}
        />
      );
    }
  }

  const handleOpenSearch = (dest: DestinationName | 'All' = 'All', query = '') => {
    setSearchDestination(dest);
    setSearchQuery(query);
    setTouristTab('search');
  };

  const handleSelectGuide = (guide: Guide) => {
    setOverlay({ type: 'guide_profile', guideId: guide.id });
  };

  return (
    <div className="flex-1 flex flex-col min-h-dvh bg-[#F8FAFC]">
      <main className="flex-1">
        {touristTab === 'home' && (
          <TouristHomeScreen
            onOpenSearch={handleOpenSearch}
            onSelectGuide={handleSelectGuide}
            onOpenEmergency={() => setOverlay({ type: 'emergency' })}
            onSwitchToGuide={() => setRole('guide')}
          />
        )}

        {touristTab === 'search' && (
          <GuideSearchScreen
            key={`${searchDestination}-${searchQuery}`}
            initialDestination={searchDestination}
            initialQuery={searchQuery}
            onSelectGuide={handleSelectGuide}
          />
        )}

        {touristTab === 'bookings' && (
          <MyBookingsScreen
            onOpenChat={(guide) => {
              setActiveChatGuideId(guide.id);
              setTouristTab('messages');
            }}
            onReportProblem={(booking) => setOverlay({ type: 'report', booking })}
            onSelectGuide={handleSelectGuide}
          />
        )}

        {touristTab === 'messages' && (
          <MessagesScreen
            activeGuideId={activeChatGuideId}
            onSelectGuideThread={setActiveChatGuideId}
            onBookGuide={(guide) =>
              setOverlay({ type: 'booking_flow', guideId: guide.id })
            }
          />
        )}

        {touristTab === 'profile' && (
          <TouristProfileScreen
            onEditProfile={() => setOverlay({ type: 'edit_profile' })}
            onOpenEmergency={() => setOverlay({ type: 'emergency' })}
            onOpenReport={() => setOverlay({ type: 'report', booking: null })}
            onSwitchToGuide={() => setRole('guide')}
            onOpenAdmin={() => setRole('admin')}
            onOpenPolicy={openPolicy}
            onSignOut={() => setAuthStage('auth')}
          />
        )}
      </main>

      {/* Bottom Navigation (5 items, compact height <= 64px) */}
      <nav
        aria-label="Primary mobile navigation"
        className="sticky bottom-0 z-40 h-16 bg-white/95 backdrop-blur-md border-t border-slate-200/80 grid grid-cols-5 items-center"
      >
        {(
          [
            { id: 'home', label: 'Home', icon: Compass },
            { id: 'search', label: 'Search', icon: Search },
            { id: 'bookings', label: 'Bookings', icon: CalendarCheck },
            { id: 'messages', label: 'Messages', icon: MessageSquare },
            { id: 'profile', label: 'Profile', icon: User },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = touristTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTouristTab(item.id)}
              className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors ${
                active ? 'text-[#0E7C6B]' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className={`w-5 h-5 ${active ? 'stroke-[2.25]' : ''}`} />
              <span className="text-[11px] font-medium tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default function App() {
  return (
    <AppStateProvider>
      <div className="min-h-dvh bg-[#EEF3F2] flex justify-center">
        <div className="w-full max-w-[440px] min-h-dvh bg-[#F8FAFC] md:shadow-xl md:border-x md:border-slate-200/90 flex flex-col overflow-x-clip">
          <TourGuideShell />
        </div>
      </div>
    </AppStateProvider>
  );
}
