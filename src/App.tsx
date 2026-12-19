import { useEffect, useRef, useState } from 'react';
import type { MentorTipAction, PrayerMode } from './types';
import { AppStoreProvider, useAppStore } from './store';
import {
  dispatchRegisteredBackHandler,
  minimizeOrExitNativeApp,
  subscribeNativeBackButton,
} from './services/nativeBridge';
import {
  countEnabledReminderSlots,
  useReminderScheduler,
} from './utils/reminders';
import { AppShell, type AppTab } from './components/layout/AppShell';
import { PwaUpdateBanner } from './components/layout/PwaUpdateBanner';
import { OnboardingFlow } from './components/onboarding/OnboardingFlow';
import { SettingsSheet } from './components/settings/SettingsSheet';
import { RemindersSheet } from './components/settings/RemindersSheet';
import { ModeSelectorSheet } from './components/mode/ModeSelectorSheet';
import {
  AppGuidePage,
  type AppGuideActionTarget,
} from './pages/AppGuidePage';
import { TodayPage, type SessionLaunchRequest } from './pages/TodayPage';
import { PrayerFlowPage } from './pages/PrayerFlowPage';
import { TimerPrayerPage } from './pages/TimerPrayerPage';
import { SoulPage } from './pages/SoulPage';
import { CommunionPage } from './pages/CommunionPage';
import {
  CommunionFlowView,
  type CommunionFlowLaunchRequest,
} from './components/communion/CommunionFlowView';
import { CommunionThanksgivingFlowView } from './components/communion/CommunionThanksgivingFlowView';
import { advanceCommunionCircleIndex } from './data/communion';
import { CommemorationPage } from './pages/CommemorationPage';
import { SchoolPage, type SchoolTab } from './pages/SchoolPage';
import { LiturgyPage } from './pages/LiturgyPage';

const TAB_TITLES: Record<AppTab, string> = {
  today: 'Молитвенник',
  soul: 'Для души',
  communion: 'Причастие',
  commemoration: 'Помянник',
};

function isRegularMode(mode: PrayerMode): boolean {
  return (
    mode === 'first_steps' || mode === 'living_rhythm' || mode === 'deep_rhythm'
  );
}

function AppContent() {
  const { state, dispatch } = useAppStore();
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [soulEntryHint, setSoulEntryHint] = useState<
    'help_now' | 'everyday' | 'amvrosy' | 'family' | 'family_communion' | null
  >(null);
  const [activeSession, setActiveSession] = useState<SessionLaunchRequest | null>(
    null,
  );
  const [activeCommunionFlow, setActiveCommunionFlow] =
    useState<CommunionFlowLaunchRequest | null>(null);
  const [isThanksgivingFlowOpen, setIsThanksgivingFlowOpen] = useState(false);
  const [liturgyLaunch, setLiturgyLaunch] = useState<{
    sectionId?: string;
  } | null>(null);
  const [isTimerModeOpen, setIsTimerModeOpen] = useState(false);
  const [isSchoolOpen, setIsSchoolOpen] = useState(false);
  const [schoolInitialTab, setSchoolInitialTab] = useState<SchoolTab>('tips');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isRemindersOpen, setIsRemindersOpen] = useState(false);
  const [isModeSheetOpen, setIsModeSheetOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [lastRegularMode, setLastRegularMode] = useState<PrayerMode>(() =>
    isRegularMode(state.preferences.prayerMode)
      ? state.preferences.prayerMode
      : 'first_steps',
  );

  useReminderScheduler(state.preferences.reminders);

  useEffect(() => {
    if (isRegularMode(state.preferences.prayerMode)) {
      setLastRegularMode(state.preferences.prayerMode);
    }
  }, [state.preferences.prayerMode]);

  const backStateRef = useRef({
    isSettingsOpen,
    isRemindersOpen,
    isModeSheetOpen,
    isGuideOpen,
    hasActiveSession: Boolean(activeSession),
    hasActiveCommunionFlow: Boolean(activeCommunionFlow),
    isThanksgivingFlowOpen,
    isLiturgyOpen: Boolean(liturgyLaunch),
    isTimerModeOpen,
    isSchoolOpen,
    activeTab,
  });
  backStateRef.current = {
    isSettingsOpen,
    isRemindersOpen,
    isModeSheetOpen,
    isGuideOpen,
    hasActiveSession: Boolean(activeSession),
    hasActiveCommunionFlow: Boolean(activeCommunionFlow),
    isThanksgivingFlowOpen,
    isLiturgyOpen: Boolean(liturgyLaunch),
    isTimerModeOpen,
    isSchoolOpen,
    activeTab,
  };

  useEffect(() => {
    return subscribeNativeBackButton(() => {
      // 1. Сначала закрываем самый верхний открытый BottomSheet или вложенную читалку
      // (SettingsSheet, RemindersSheet, ChurchCalendarSheet, ModeSelectorSheet,
      // HowToUseModal, чтение псалма/акафиста/канона/памятки)
      if (dispatchRegisteredBackHandler()) {
        return;
      }

      const current = backStateRef.current;

      // 2. Резервная проверка верхнеуровневых модальных окон
      if (current.isSettingsOpen) {
        setIsSettingsOpen(false);
        return;
      }
      if (current.isRemindersOpen) {
        setIsRemindersOpen(false);
        return;
      }
      if (current.isModeSheetOpen) {
        setIsModeSheetOpen(false);
        return;
      }
      if (current.isGuideOpen) {
        setIsGuideOpen(false);
        return;
      }

      // 3. Возврат из экрана молитвы, Причастия, таймера или Школы молитвы
      if (current.hasActiveSession) {
        setActiveSession(null);
        return;
      }
      if (current.hasActiveCommunionFlow) {
        setActiveCommunionFlow(null);
        return;
      }
      if (current.isThanksgivingFlowOpen) {
        setIsThanksgivingFlowOpen(false);
        return;
      }
      if (current.isLiturgyOpen) {
        setLiturgyLaunch(null);
        return;
      }
      if (current.isTimerModeOpen) {
        setIsTimerModeOpen(false);
        return;
      }
      if (current.isSchoolOpen) {
        setIsSchoolOpen(false);
        return;
      }

      // 4. Возврат на главную вкладку «Сегодня»
      if (current.activeTab !== 'today') {
        setSoulEntryHint(null);
        setActiveTab('today');
        return;
      }

      // 5. На главном экране «Сегодня» мягко сворачиваем приложение
      void minimizeOrExitNativeApp();
    });
  }, []);

  const handleOpenSchoolTab = (tab: SchoolTab) => {
    setSchoolInitialTab(tab);
    setIsSchoolOpen(true);
  };

  const handleMentorAction = (action: MentorTipAction) => {
    switch (action.type) {
      case 'switch_mode':
        dispatch({
          type: 'SET_PRAYER_MODE',
          mode: action.mode,
          syncSilenceDefaults: true,
        });
        setIsSchoolOpen(false);
        setActiveTab('today');
        break;

      case 'enable_timer':
        dispatch({ type: 'SET_READING_STYLE', style: 'by_timer' });
        setIsSchoolOpen(false);
        setIsTimerModeOpen(true);
        break;

      case 'open_everyday_prayers':
        setIsSchoolOpen(false);
        setSoulEntryHint('everyday');
        setActiveTab('soul');
        break;

      case 'open_commemoration':
        setIsSchoolOpen(false);
        setActiveTab('commemoration');
        break;

      case 'open_reminders':
        setIsSchoolOpen(false);
        setIsRemindersOpen(true);
        break;
    }
  };

  const handleOpenGuide = () => {
    if (!state.preferences.guideSeen) {
      dispatch({ type: 'UPDATE_PREFERENCES', patch: { guideSeen: true } });
    }
    setIsGuideOpen(true);
  };

  const handleGuideNavigate = (target: AppGuideActionTarget) => {
    setIsGuideOpen(false);
    switch (target) {
      case 'mode_selector':
        setActiveTab('today');
        setIsModeSheetOpen(true);
        break;
      case 'timer':
        setIsTimerModeOpen(true);
        break;
      case 'today':
        setActiveTab('today');
        break;
      case 'settings':
        setIsSettingsOpen(true);
        break;
      case 'commemoration':
        setActiveTab('commemoration');
        break;
      case 'liturgy':
        setLiturgyLaunch({});
        break;
      case 'communion':
        setActiveTab('communion');
        break;
      case 'soul':
        setSoulEntryHint(null);
        setActiveTab('soul');
        break;
    }
  };

  if (!state.preferences.hasCompletedOnboarding) {
    return (
      <>
        <PwaUpdateBanner />
        <OnboardingFlow />
      </>
    );
  }

  if (isGuideOpen) {
    return (
      <>
        <PwaUpdateBanner />
        <AppGuidePage
          onBack={() => setIsGuideOpen(false)}
          onNavigate={handleGuideNavigate}
        />
      </>
    );
  }

  if (isTimerModeOpen) {
    return <TimerPrayerPage onBack={() => setIsTimerModeOpen(false)} />;
  }

  if (activeSession) {
    return (
      <PrayerFlowPage
        session={activeSession}
        onBack={() => setActiveSession(null)}
      />
    );
  }

  if (activeCommunionFlow) {
    return (
      <CommunionFlowView
        request={activeCommunionFlow}
        onExit={() => setActiveCommunionFlow(null)}
        onComplete={() => {
          advanceCommunionCircleIndex();
          setActiveCommunionFlow(null);
        }}
      />
    );
  }

  if (isThanksgivingFlowOpen) {
    return (
      <CommunionThanksgivingFlowView
        onExit={() => setIsThanksgivingFlowOpen(false)}
      />
    );
  }

  if (liturgyLaunch) {
    return (
      <LiturgyPage
        initialSectionId={liturgyLaunch.sectionId}
        onBack={() => setLiturgyLaunch(null)}
        onOpenThanksgiving={() => {
          setLiturgyLaunch(null);
          setIsThanksgivingFlowOpen(true);
        }}
      />
    );
  }

  if (isSchoolOpen) {
    return (
      <SchoolPage
        initialTab={schoolInitialTab}
        onBack={() => setIsSchoolOpen(false)}
        onMentorAction={handleMentorAction}
      />
    );
  }

  const handleTabChange = (tab: AppTab) => {
    if (tab !== 'soul') {
      setSoulEntryHint(null);
    }
    setActiveTab(tab);
  };

  const remindersActive =
    state.preferences.reminders.enabled &&
    countEnabledReminderSlots(state.preferences.reminders) > 0;

  return (
    <>
      <PwaUpdateBanner />
      <AppShell
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenReminders={() => setIsRemindersOpen(true)}
        remindersActive={remindersActive}
        headerTitle={TAB_TITLES[activeTab]}
      >
        {activeTab === 'today' && (
          <TodayPage
            lastRegularMode={lastRegularMode}
            onOpenModeSelector={() => setIsModeSheetOpen(true)}
            onStartSession={(request) => setActiveSession(request)}
            onOpenTimerMode={() => setIsTimerModeOpen(true)}
            onOpenLiturgy={() => setLiturgyLaunch({})}
            onGoToSoulHelp={() => {
              setSoulEntryHint('help_now');
              setActiveTab('soul');
            }}
            onOpenAmvrosySayings={() => {
              setSoulEntryHint('amvrosy');
              setActiveTab('soul');
            }}
            onOpenFamilyPrayer={() => {
              setSoulEntryHint('family');
              setActiveTab('soul');
              window.scrollTo({ top: 0 });
            }}
            onOpenGuide={handleOpenGuide}
            onOpenSchoolTab={handleOpenSchoolTab}
            onMentorAction={handleMentorAction}
          />
        )}

        {activeTab === 'soul' && (
          <SoulPage
            entryHint={soulEntryHint}
            onOpenSchoolTab={handleOpenSchoolTab}
            onGoHome={() => setActiveTab('today')}
          />
        )}
        {activeTab === 'communion' && (
          <CommunionPage
            onGoHome={() => setActiveTab('today')}
            onStartCommunionFlow={(req) => setActiveCommunionFlow(req)}
            onStartThanksgivingFlow={() => setIsThanksgivingFlowOpen(true)}
            onOpenLiturgy={(sectionId) => setLiturgyLaunch({ sectionId })}
            onOpenFamilyCommunion={() => {
              setSoulEntryHint('family_communion');
              setActiveTab('soul');
            }}
          />
        )}
        {activeTab === 'commemoration' && <CommemorationPage />}
      </AppShell>

      <ModeSelectorSheet
        open={isModeSheetOpen}
        onClose={() => setIsModeSheetOpen(false)}
      />

      <SettingsSheet
        open={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onOpenReminders={() => setIsRemindersOpen(true)}
        onOpenGuide={handleOpenGuide}
        onOpenSchool={() => handleOpenSchoolTab('tips')}
        onOpenTimerMode={() => setIsTimerModeOpen(true)}
        onReplayOnboarding={() =>
          dispatch({
            type: 'UPDATE_PREFERENCES',
            patch: { hasCompletedOnboarding: false },
          })
        }
      />

      <RemindersSheet
        open={isRemindersOpen}
        onClose={() => setIsRemindersOpen(false)}
      />
    </>
  );
}

export default function App() {
  return (
    <AppStoreProvider>
      <AppContent />
    </AppStoreProvider>
  );
}
