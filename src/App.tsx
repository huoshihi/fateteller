import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck2,
  KeyRound,
  MessageSquareText,
  Sun,
  UserRound,
  Users,
} from 'lucide-react';
import type { ActiveTab, AiDailyFortune, AiSettings, UserProfile } from './types';
import { calculateBaZiChart, calculateDailyAlmanac } from './lib/baziEngine';
import {
  loadActiveProfileId,
  loadAiSettings,
  loadCachedDailyFortune,
  loadProfiles,
  makeFortuneCacheKey,
  saveActiveProfileId,
  saveAiSettings,
  saveCachedDailyFortune,
  saveProfiles,
} from './lib/storage';
import { generateAiDailyFortune } from './lib/geminiService';
import { TodayOverview } from './components/TodayOverview';
import { BaZiChartView } from './components/BaZiChartView';
import { DatePickerHelper } from './components/DatePickerHelper';
import { ConsultRoom } from './components/ConsultRoom';
import { RelationshipView } from './components/RelationshipView';
import { ProfileModal } from './components/ProfileModal';
import { ApiSettingsModal } from './components/ApiSettingsModal';

const NAV_TABS: Array<{
  id: ActiveTab;
  label: string;
  icon: typeof Sun;
}> = [
  { id: 'today', label: '今日總覽', icon: Sun },
  { id: 'chart', label: '八字命盤', icon: BookOpen },
  { id: 'picker', label: '擇日小幫手', icon: CalendarCheck2 },
  { id: 'consult', label: '清談問事', icon: MessageSquareText },
  { id: 'relationship', label: '相處指南', icon: Users },
];

export function App() {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() =>
    loadActiveProfileId(loadProfiles()),
  );
  const [aiSettings, setAiSettings] = useState<AiSettings>(() => loadAiSettings());
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');

  // Modals
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileModalMode, setProfileModalMode] = useState<'list' | 'create' | 'edit'>(
    'list',
  );
  const [editingProfile, setEditingProfile] = useState<UserProfile | null>(null);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);

  // Consult prefill handoff
  const [consultPrefill, setConsultPrefill] = useState<string>('');

  // AI Daily Fortune state
  const [aiFortune, setAiFortune] = useState<AiDailyFortune | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0],
    [profiles, activeProfileId],
  );

  const chart = useMemo(() => calculateBaZiChart(activeProfile), [activeProfile]);
  const almanac = useMemo(() => calculateDailyAlmanac(chart), [chart]);

  const fortuneCacheKey = useMemo(
    () => makeFortuneCacheKey(activeProfile, almanac.dateStr, aiSettings),
    [activeProfile, almanac.dateStr, aiSettings],
  );

  // Load cached AI fortune whenever profile / date / model / tone changes
  useEffect(() => {
    setAiError('');
    const cached = loadCachedDailyFortune(fortuneCacheKey);
    setAiFortune(cached);
  }, [fortuneCacheKey]);

  const handleSelectProfile = (id: string) => {
    setActiveProfileId(id);
    saveActiveProfileId(id);
  };

  const handleSaveProfile = (saved: UserProfile) => {
    setProfiles((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      const next = exists
        ? prev.map((p) => (p.id === saved.id ? saved : p))
        : [...prev, saved];
      saveProfiles(next);
      return next;
    });
    setActiveProfileId(saved.id);
    saveActiveProfileId(saved.id);
  };

  const handleDeleteProfile = (id: string) => {
    setProfiles((prev) => {
      if (prev.length <= 1) return prev;
      const next = prev.filter((p) => p.id !== id);
      saveProfiles(next);
      if (activeProfileId === id && next[0]) {
        setActiveProfileId(next[0].id);
        saveActiveProfileId(next[0].id);
      }
      return next;
    });
  };

  const handleSaveAiSettings = (next: AiSettings) => {
    setAiSettings(next);
    saveAiSettings(next);
  };

  const handleGenerateFortune = useCallback(
    async (forceRefresh = false) => {
      if (!aiSettings.apiKey.trim()) {
        setSettingsModalOpen(true);
        return;
      }
      if (!forceRefresh) {
        const cached = loadCachedDailyFortune(fortuneCacheKey);
        if (cached) {
          setAiFortune(cached);
          return;
        }
      }
      setAiLoading(true);
      setAiError('');
      try {
        const result = await generateAiDailyFortune(
          activeProfile,
          chart,
          almanac,
          aiSettings,
        );
        setAiFortune(result);
        saveCachedDailyFortune(fortuneCacheKey, result);
      } catch (err) {
        setAiError(err instanceof Error ? err.message : String(err));
      } finally {
        setAiLoading(false);
      }
    },
    [aiSettings, fortuneCacheKey, activeProfile, chart, almanac],
  );

  const openConsultWithPrompt = useCallback((prompt?: string) => {
    if (prompt) setConsultPrefill(prompt);
    setActiveTab('consult');
  }, []);

  const openEditActiveProfile = () => {
    setEditingProfile(activeProfile);
    setProfileModalMode('edit');
    setProfileModalOpen(true);
  };

  const openProfileList = () => {
    setEditingProfile(null);
    setProfileModalMode('list');
    setProfileModalOpen(true);
  };

  const openCreateProfile = () => {
    setEditingProfile(null);
    setProfileModalMode('create');
    setProfileModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Scholarly Header */}
      <header className="sticky top-0 z-30 border-b border-[#E4DBCD] bg-[#FAF7F2]/92 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand Seal */}
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="flex items-center gap-3 text-left"
          >
            <div className="seal-stamp flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold leading-none">
              素箋
            </div>
            <div>
              <div className="font-serif-tc text-lg font-semibold tracking-wide text-[#231F1D] leading-tight">
                素箋・命理日曆
              </div>
              <div className="text-[11px] text-[#7A7268] hidden sm:block">
                日常八字排盤・黃曆擇日・AI 清談問事
              </div>
            </div>
          </button>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openProfileList}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD3C3] bg-[#FFFDF9] px-3 py-1.5 text-xs font-medium text-[#231F1D] hover:border-[#B83B2A] transition-colors"
            >
              <UserRound className="h-3.5 w-3.5 text-[#9A6F43]" />
              <span className="max-w-[100px] truncate">{activeProfile.name}</span>
              <span className="hidden sm:inline text-[#8A8075]">
                ({chart.isThreePillars ? '三柱' : '四柱'})
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSettingsModalOpen(true)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                aiSettings.apiKey
                  ? 'border-[#3F6B4E]/30 bg-[#3F6B4E]/8 text-[#2F533C] hover:bg-[#3F6B4E]/15'
                  : 'border-[#B83B2A]/40 bg-[#B83B2A]/8 text-[#B83B2A] hover:bg-[#B83B2A]/15'
              }`}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>{aiSettings.apiKey ? 'AI 已連線' : '設定 AI Key'}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <nav
            className="flex items-center gap-1 overflow-x-auto pb-0 -mb-px"
            aria-label="主導覽"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-[#B83B2A] text-[#231F1D]'
                      : 'border-transparent text-[#7A7268] hover:text-[#231F1D]'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      isActive ? 'text-[#B83B2A]' : 'text-[#9B9185]'
                    }`}
                  />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {activeTab === 'today' && (
          <TodayOverview
            profile={activeProfile}
            chart={chart}
            almanac={almanac}
            aiSettings={aiSettings}
            aiFortune={aiFortune}
            aiLoading={aiLoading}
            aiError={aiError}
            onGenerateFortune={handleGenerateFortune}
            onOpenSettings={() => setSettingsModalOpen(true)}
            onGoConsult={openConsultWithPrompt}
            onEditProfile={openEditActiveProfile}
          />
        )}

        {activeTab === 'chart' && (
          <BaZiChartView
            profile={activeProfile}
            chart={chart}
            onEditProfile={openEditActiveProfile}
            onAskAboutChart={openConsultWithPrompt}
          />
        )}

        {activeTab === 'picker' && (
          <DatePickerHelper
            profile={activeProfile}
            chart={chart}
            onAskAboutDate={openConsultWithPrompt}
          />
        )}

        {activeTab === 'consult' && (
          <ConsultRoom
            profile={activeProfile}
            chart={chart}
            almanac={almanac}
            aiSettings={aiSettings}
            prefillPrompt={consultPrefill}
            onConsumePrefill={() => setConsultPrefill('')}
            onOpenSettings={() => setSettingsModalOpen(true)}
          />
        )}

        {activeTab === 'relationship' && (
          <RelationshipView
            profiles={profiles}
            activeProfileId={activeProfile.id}
            almanac={almanac}
            aiSettings={aiSettings}
            onAddProfile={openCreateProfile}
            onOpenSettings={() => setSettingsModalOpen(true)}
          />
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[#E4DBCD] bg-[#F5EFE5]/60 py-5 text-center text-xs text-[#7A7268]">
        <div className="mx-auto max-w-6xl px-4">
          素箋・日常八字與命理日曆 ｜ 曆法排盤於本機即時演算，AI 採用 BYOK 直連 Google Gemini Interactions API，內容僅供生活思辨與節奏參考。
        </div>
      </footer>

      {/* Modals */}
      <ProfileModal
        isOpen={profileModalOpen}
        profiles={profiles}
        activeProfileId={activeProfile.id}
        initialMode={profileModalMode}
        editingProfile={editingProfile}
        onClose={() => setProfileModalOpen(false)}
        onSelectProfile={handleSelectProfile}
        onSaveProfile={handleSaveProfile}
        onDeleteProfile={handleDeleteProfile}
      />

      <ApiSettingsModal
        isOpen={settingsModalOpen}
        settings={aiSettings}
        onClose={() => setSettingsModalOpen(false)}
        onSave={handleSaveAiSettings}
      />
    </div>
  );
}

export default App;
