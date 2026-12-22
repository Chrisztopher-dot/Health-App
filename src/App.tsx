import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  CheckInRecord,
  UserProfile,
  SmartAlert,
  DailySummary,
  AppTab,
} from './types/health';
import { HealthStorageService } from './services/healthStorage';
import { HealthAnalyticsService } from './services/healthAnalytics';
import { ThemeService } from './services/themeService';
import { SpeechService } from './services/speechService';
import { NotificationService } from './services/notificationService';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { MobileNav } from './components/layout/MobileNav';
import { DailySummaryCard } from './components/checkin/DailySummaryCard';
import { ExpressCheckInCard } from './components/checkin/ExpressCheckInCard';
import { HydrationQuickCard } from './components/checkin/HydrationQuickCard';
import { ConversationalCheckIn } from './components/chat/ConversationalCheckIn';
import { EmergencyIdModal } from './components/emergency/EmergencyIdModal';
import { AuthScreen } from './components/auth/AuthScreen';
import { AuthService } from './services/authService';
import { AuthSession } from './types/auth';

// Code-split heavy views to shrink initial bundle size on tablets & mobile
const HealthTimeline = lazy(() =>
  import('./components/timeline/HealthTimeline').then((m) => ({ default: m.HealthTimeline }))
);
const SmartAlertsList = lazy(() =>
  import('./components/alerts/SmartAlertsList').then((m) => ({ default: m.SmartAlertsList }))
);
const ActivitiesTracker = lazy(() =>
  import('./components/activities/ActivitiesTracker').then((m) => ({ default: m.ActivitiesTracker }))
);
const RemindersTracker = lazy(() =>
  import('./components/reminders/RemindersTracker').then((m) => ({ default: m.RemindersTracker }))
);
const GlobalHappenings = lazy(() =>
  import('./components/happenings/GlobalHappenings').then((m) => ({ default: m.GlobalHappenings }))
);
const HealthyRecipes = lazy(() =>
  import('./components/recipes/HealthyRecipes').then((m) => ({ default: m.HealthyRecipes }))
);
const AIFoodScanner = lazy(() =>
  import('./components/foodscanner/AIFoodScanner').then((m) => ({ default: m.AIFoodScanner }))
);
const VoiceOrTextAssistant = lazy(() =>
  import('./components/assistant/VoiceOrTextAssistant').then((m) => ({ default: m.VoiceOrTextAssistant }))
);
const SettingsModal = lazy(() =>
  import('./components/settings/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const WellnessHub = lazy(() =>
  import('./components/wellness/WellnessHub').then((m) => ({ default: m.WellnessHub }))
);

const TabLoadingFallback: React.FC = () => (
  <div className="bg-slate-900/70 border border-slate-800 rounded-3xl p-8 text-center text-slate-300 font-bold animate-pulse">
    Loading section…
  </div>
);

export const App: React.FC = () => {
  const [authSession, setAuthSession] = useState<AuthSession | null>(() => AuthService.getCurrentSession());
  const [profile, setProfile] = useState<UserProfile>(() => authSession?.profile || HealthStorageService.getProfile());
  const [history, setHistory] = useState<CheckInRecord[]>(() => HealthStorageService.getCheckIns());
  const [todayRecord, setTodayRecord] = useState<CheckInRecord | null>(() => HealthStorageService.getTodayCheckIn());
  const [activeTab, setActiveTab] = useState<AppTab>('conversational');
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isEmergencyIdOpen, setIsEmergencyIdOpen] = useState<boolean>(false);
  const [showFullCheckIn, setShowFullCheckIn] = useState<boolean>(false);
  const [isReDoingCheckIn, setIsReDoingCheckIn] = useState<boolean>(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState<boolean>(false);
  const [todayHydration, setTodayHydration] = useState<number>(() => todayRecord?.hydrationGlasses ?? 0);

  // Evaluate alerts based on history
  const [alerts, setAlerts] = useState<SmartAlert[]>(() =>
    HealthAnalyticsService.evaluateSmartAlerts(history, profile)
  );

  // Keep alerts in sync when history or profile changes
  useEffect(() => {
    const computedAlerts = HealthAnalyticsService.evaluateSmartAlerts(history, profile);
    setAlerts(computedAlerts);
  }, [history, profile]);

  useEffect(() => {
    if (todayRecord?.hydrationGlasses !== undefined) {
      setTodayHydration(todayRecord.hydrationGlasses);
    }
  }, [todayRecord?.id, todayRecord?.hydrationGlasses]);

  // Keep SpeechService active voice and persona in sync with profile
  useEffect(() => {
    SpeechService.setActiveVoiceConfig({
      voicePersona: profile.voicePersona || 'samantha',
      voiceId: profile.voiceId,
      voicePitch: profile.voicePitch || 1.0,
    });
  }, [profile.voicePersona, profile.voiceId, profile.voicePitch]);

  // Periodically check for due local push reminders while app is open
  useEffect(() => {
    return NotificationService.startReminderScheduler(() => HealthStorageService.getAllReminders());
  }, []);

  // Reactive listener for OS system dark/light mode
  const [systemIsDark, setSystemIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return true;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      setSystemIsDark(e.matches);
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
      return () => mediaQuery.removeEventListener('change', handleChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleChange);
      return () => mediaQuery.removeListener(handleChange);
    }
  }, []);

  const handleUpdateProfile = (updated: UserProfile) => {
    setProfile(updated);
    HealthStorageService.saveProfile(updated);
    AuthService.updateUserProfile(updated);
  };

  const handleLogout = () => {
    AuthService.logout();
    setAuthSession(null);
  };

  const handleCompleteCheckIn = (newRecord: CheckInRecord) => {
    const enriched: CheckInRecord = {
      ...newRecord,
      hydrationGlasses: newRecord.hydrationGlasses ?? todayHydration,
    };
    HealthStorageService.addCheckIn(enriched);
    setTodayRecord(enriched);
    const updatedHistory = HealthStorageService.getCheckIns();
    setHistory(updatedHistory);
    setIsReDoingCheckIn(false);
    setShowFullCheckIn(false);
    setActiveTab('conversational');
  };

  const handleUpdateHydration = (nextGlasses: number) => {
    setTodayHydration(nextGlasses);
    if (todayRecord) {
      const updatedRecord: CheckInRecord = { ...todayRecord, hydrationGlasses: nextGlasses };
      HealthStorageService.addCheckIn(updatedRecord);
      setTodayRecord(updatedRecord);
      setHistory(HealthStorageService.getCheckIns());
    }
  };

  const handleDismissAlert = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const handleSelectScenario = (
    scenario: 'balanced' | 'rising_bp' | 'missed_meds' | 'dizziness_fatigue'
  ) => {
    const seed = HealthStorageService.generateSampleHistory(scenario);
    HealthStorageService.saveCheckIns(seed);
    setHistory(seed);
    setTodayRecord(null);
    setIsReDoingCheckIn(false);
    setShowFullCheckIn(false);
    setActiveTab('conversational');
  };

  // Text scaling classes
  const textScaleClasses = {
    normal: 'text-base',
    large: 'text-lg',
    'extra-large': 'text-xl',
  }[profile.textScale];

  // Daily Summary if today's checkin is completed
  const dailySummary: DailySummary | null = todayRecord
    ? HealthAnalyticsService.generateDailySummary(todayRecord, history, profile)
    : null;

  // Resolve Dark / Night vs Light mode based on profile setting ('system' | 'dark' | 'light')
  const isDarkMode =
    profile.themeMode === 'dark'
      ? true
      : profile.themeMode === 'light'
      ? false
      : systemIsDark;

  // Dynamic Wellbeing Avatar State & Adaptive Theme (Dual-mode support)
  const avatarState = HealthAnalyticsService.evaluateWellbeingAvatarState(history, profile);
  const activeTheme = ThemeService.getThemeForCategory(avatarState.category, isDarkMode);

  // If user is not authenticated, display the Secure Login & Registration Screen
  if (!authSession) {
    return (
      <AuthScreen
        onAuthenticated={(session) => {
          setAuthSession(session);
          setProfile(session.profile);
        }}
      />
    );
  }

  return (
    <div className={`min-h-screen min-h-screen-dynamic bg-gradient-to-br ${activeTheme.bgGradient} text-slate-900 flex relative transition-colors duration-500 ${textScaleClasses} ${profile.highContrast ? 'high-contrast-mode' : ''}`}>
      {/* Adaptive Ambient Atmospheric Glow based on Current Wellbeing State */}
      <div className={`fixed top-0 right-1/4 w-96 h-96 ${activeTheme.ambientGlow} rounded-full blur-3xl pointer-events-none -z-0 transition-all duration-700`} />
      <div className={`fixed bottom-10 left-1/3 w-[32rem] h-[32rem] ${activeTheme.ambientGlow} rounded-full blur-3xl pointer-events-none -z-0 transition-all duration-700`} />

      {/* Sleek Collapsible Sidebar (Desktop + Tablet) */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        profile={profile}
        alertCount={alerts.length}
        isTodayDone={!!todayRecord}
        avatarState={avatarState}
        onOpenSettings={() => setIsSettingsOpen(true)}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
        isMobileOpen={isMobileDrawerOpen}
        setIsMobileOpen={setIsMobileDrawerOpen}
        onLogout={handleLogout}
        username={authSession?.user?.username}
      />

      {/* Main Canvas Area */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
          isSidebarCollapsed ? 'md:ml-20' : 'md:ml-64 lg:ml-72'
        } pb-28 md:pb-10`}
      >
        {/* Top App Header & Controls */}
        <TopBar
          profile={profile}
          onUpdateProfile={handleUpdateProfile}
          activeTab={activeTab}
          avatarState={avatarState}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onOpenEmergencyId={() => setIsEmergencyIdOpen(true)}
          onOpenMobileMenu={() => setIsMobileDrawerOpen(true)}
          onSelectScenario={handleSelectScenario}
          alertCount={alerts.length}
          onLogout={handleLogout}
          username={authSession?.user?.username}
        />

        {/* View Content Canvas */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 animate-fadeIn">
          <Suspense fallback={<TabLoadingFallback />}>
            {/* Primary Voice AI Check-In / Daily Summary */}
            {(activeTab === 'conversational' || activeTab === 'checkin') && (
              <div className="space-y-4">
                <HydrationQuickCard
                  glasses={todayHydration}
                  goal={8}
                  onChange={handleUpdateHydration}
                />
                {!todayRecord || isReDoingCheckIn ? (
                  showFullCheckIn ? (
                    <ConversationalCheckIn
                      profile={profile}
                      onComplete={handleCompleteCheckIn}
                      onCancel={() => {
                        setShowFullCheckIn(false);
                        if (todayRecord) {
                          setIsReDoingCheckIn(false);
                        }
                      }}
                      onUpdateVoiceSpeed={(speed) => handleUpdateProfile({ ...profile, voiceSpeed: speed })}
                      onUpdateVoicePersona={(personaId) => handleUpdateProfile({ ...profile, voicePersona: personaId, voiceId: undefined })}
                      onToggleSound={() => handleUpdateProfile({ ...profile, soundEnabled: !profile.soundEnabled })}
                    />
                  ) : (
                    <ExpressCheckInCard
                      profile={profile}
                      onComplete={handleCompleteCheckIn}
                      onOpenFullCheckIn={() => setShowFullCheckIn(true)}
                    />
                  )
                ) : (
                  <DailySummaryCard
                    record={todayRecord}
                    summary={dailySummary!}
                    profile={profile}
                    onRedoCheckIn={() => setIsReDoingCheckIn(true)}
                    onGoToTimeline={() => setActiveTab('timeline')}
                    onGoToScanner={() => setActiveTab('scanner')}
                  />
                )}
              </div>
            )}

            {/* Tab 3: Health (Medicine Tracker + BP & Pulse Register + Diagrams & Trends) */}
            {(activeTab === 'timeline' || activeTab === 'medicine') && (
              <HealthTimeline
                history={history}
                profile={profile}
                onUpdateProfile={handleUpdateProfile}
                onHistoryUpdated={(newHistory) => {
                  setHistory(newHistory);
                  setTodayRecord(HealthStorageService.getTodayCheckIn());
                }}
                defaultSection="medicine"
              />
            )}

            {/* Tab 4: Smart Risk Alerts */}
            {activeTab === 'alerts' && (
              <SmartAlertsList
                alerts={alerts}
                profile={profile}
                onDismissAlert={handleDismissAlert}
              />
            )}

            {/* Tab 6: Physical Activities & Exercise Tracker */}
            {activeTab === 'activities' && (
              <ActivitiesTracker profile={profile} />
            )}

            {/* Tab 7: Reminders & Tasks */}
            {activeTab === 'reminders' && (
              <RemindersTracker
                profile={profile}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {/* Tab 8: Global & Local Happenings */}
            {activeTab === 'happenings' && (
              <GlobalHappenings profile={profile} />
            )}

            {/* Tab 9: Healthy Meals & Low-Sodium / Vegetarian Recipes */}
            {activeTab === 'recipes' && (
              <HealthyRecipes
                profile={profile}
                onNavigateToScanner={() => setActiveTab('scanner')}
              />
            )}

            {/* Tab 10: AI Food Scanner & Dining Out Assistant */}
            {activeTab === 'scanner' && (
              <AIFoodScanner
                profile={profile}
                onNavigateToRecipes={() => setActiveTab('recipes')}
                onNavigateToCheckin={() => setActiveTab('checkin')}
              />
            )}

            {/* Tab 11: Voice & Text Assistant with Linked Access to all AI & Health data */}
            {activeTab === 'assistant' && (
              <VoiceOrTextAssistant
                profile={profile}
                history={history}
                onNavigateTab={(tab) => setActiveTab(tab)}
                onUpdateProfile={handleUpdateProfile}
              />
            )}

            {/* Safety & Daily Wellness Hub (Fall-Risk, Brain Warm-Up, Social Connection) */}
            {activeTab === 'wellness' && <WellnessHub />}
          </Suspense>
        </main>
      </div>

      {/* Mobile Floating Bottom Navigation */}
      <MobileNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        alertCount={alerts.length}
        isTodayDone={!!todayRecord}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Emergency Medical ID Modal */}
      <EmergencyIdModal
        isOpen={isEmergencyIdOpen}
        onClose={() => setIsEmergencyIdOpen(false)}
        profile={profile}
        onEditInSettings={() => setIsSettingsOpen(true)}
      />

      {/* Settings & Medication Manager Modal */}
      <Suspense fallback={null}>
        {isSettingsOpen && (
          <SettingsModal
            isOpen={isSettingsOpen}
            onClose={() => setIsSettingsOpen(false)}
            profile={profile}
            onSaveProfile={handleUpdateProfile}
            onResetData={handleSelectScenario}
            onLogout={handleLogout}
            username={authSession?.user?.username}
          />
        )}
      </Suspense>
    </div>
  );
};
export default App;
