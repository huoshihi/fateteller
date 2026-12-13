import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  BookOpen,
  Calendar,
  CalendarCheck2,
  Compass,
  KeyRound,
  MessageSquareText,
  ScrollText,
  Sun,
  UserRound,
  Users,
} from 'lucide-react';
import type {
  ActiveTab,
  AiDailyFortune,
  AiSettings,
  DailyTodoItem,
  DrawnLotRecord,
  JournalCategory,
  JournalEntry,
  UserProfile,
} from './types';
import { calculateBaZiChart, calculateDailyAlmanac } from './lib/baziEngine';
import {
  buildBackupPayload,
  loadActiveProfileId,
  loadAiSettings,
  loadCachedDailyFortune,
  loadDrawnLots,
  loadJournalEntries,
  loadProfiles,
  loadTodos,
  makeFortuneCacheKey,
  parseBackupPayload,
  saveActiveProfileId,
  saveAiSettings,
  saveCachedDailyFortune,
  saveDrawnLots,
  saveJournalEntries,
  saveProfiles,
  saveTodos,
} from './lib/storage';
import { generateAiDailyFortune } from './lib/geminiService';
import { TodayOverview } from './components/TodayOverview';
import { CalendarFlowView } from './components/CalendarFlowView';
import { BaZiChartView } from './components/BaZiChartView';
import { DatePickerHelper } from './components/DatePickerHelper';
import { DailyLotView } from './components/DailyLotView';
import { DivinationView } from './components/DivinationView';
import { ConsultRoom } from './components/ConsultRoom';
import { RelationshipView } from './components/RelationshipView';
import { JournalView } from './components/JournalView';
import { ProfileModal } from './components/ProfileModal';
import { ApiSettingsModal } from './components/ApiSettingsModal';

const NAV_TABS: Array<{
  id: ActiveTab;
  label: string;
  icon: typeof Sun;
}> = [
  { id: 'today', label: '今日總覽', icon: Sun },
  { id: 'calendar', label: '運勢日曆', icon: Calendar },
  { id: 'chart', label: '八字命盤', icon: BookOpen },
  { id: 'picker', label: '擇日小幫手', icon: CalendarCheck2 },
  { id: 'lot', label: '每日一籤', icon: ScrollText },
  { id: 'divination', label: '八卦擲筊', icon: Compass },
  { id: 'consult', label: '清談問事', icon: MessageSquareText },
  { id: 'relationship', label: '相處指南', icon: Users },
  { id: 'journal', label: '問事手札', icon: BookMarked },
];

export function App() {
  const [profiles, setProfiles] = useState<UserProfile[]>(() => loadProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() =>
    loadActiveProfileId(loadProfiles()),
  );
  const [aiSettings, setAiSettings] = useState<AiSettings>(() => loadAiSettings());
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());

  // New stateful local data
  const [todos, setTodos] = useState<DailyTodoItem[]>(() => loadTodos());
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>(() =>
    loadJournalEntries(),
  );
  const [drawnLots, setDrawnLots] = useState<Record<string, DrawnLotRecord>>(() =>
    loadDrawnLots(),
  );
  const [toast, setToast] = useState<string>('');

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

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 2600);
  }, []);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0],
    [profiles, activeProfileId],
  );

  const chart = useMemo(() => calculateBaZiChart(activeProfile), [activeProfile]);
  const almanac = useMemo(
    () => calculateDailyAlmanac(chart, selectedDate),
    [chart, selectedDate],
  );
  const isSelectedToday = useMemo(() => {
    const now = new Date();
    return (
      selectedDate.getFullYear() === now.getFullYear() &&
      selectedDate.getMonth() === now.getMonth() &&
      selectedDate.getDate() === now.getDate()
    );
  }, [selectedDate]);

  const handleShiftDate = (deltaDays: number) => {
    setSelectedDate(
      (prev) =>
        new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + deltaDays),
    );
  };

  const fortuneCacheKey = useMemo(
    () => makeFortuneCacheKey(activeProfile, almanac.dateStr, aiSettings),
    [activeProfile, almanac.dateStr, aiSettings],
  );

  const drawnLotKey = `${almanac.dateStr}|${activeProfile.id}`;
  const currentDrawnLot = drawnLots[drawnLotKey] ?? null;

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

  // Daily Todos handlers
  const handleAddTodo = (item: DailyTodoItem) => {
    setTodos((prev) => {
      const next = [item, ...prev];
      saveTodos(next);
      return next;
    });
  };

  const handleToggleTodo = (id: string) => {
    setTodos((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t));
      saveTodos(next);
      return next;
    });
  };

  const handleDeleteTodo = (id: string) => {
    setTodos((prev) => {
      const next = prev.filter((t) => t.id !== id);
      saveTodos(next);
      return next;
    });
  };

  // Drawn Lot handler
  const handleSaveDrawnLot = (record: DrawnLotRecord | null) => {
    setDrawnLots((prev) => {
      const next = { ...prev };
      if (record) {
        next[drawnLotKey] = record;
      } else {
        delete next[drawnLotKey];
      }
      saveDrawnLots(next);
      return next;
    });
  };

  // Journal handlers
  const handleAddJournalEntry = useCallback(
    (entry: JournalEntry) => {
      setJournalEntries((prev) => {
        const next = [entry, ...prev];
        saveJournalEntries(next);
        return next;
      });
      showToast('已收錄至「問事手札」');
    },
    [showToast],
  );

  const handleBookmarkToJournal = useCallback(
    (payload: { title: string; category: JournalCategory; content: string }) => {
      handleAddJournalEntry({
        id: `journal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: payload.title,
        category: payload.category,
        content: payload.content,
        profileName: activeProfile.name,
        dateStr: almanac.dateStr,
        createdAt: Date.now(),
        note: '',
        reviewStatus: 'pending',
      });
    },
    [activeProfile.name, almanac.dateStr, handleAddJournalEntry],
  );

  const handleUpdateJournalEntry = (id: string, patch: Partial<JournalEntry>) => {
    setJournalEntries((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...patch } : e));
      saveJournalEntries(next);
      return next;
    });
  };

  const handleDeleteJournalEntry = (id: string) => {
    setJournalEntries((prev) => {
      const next = prev.filter((e) => e.id !== id);
      saveJournalEntries(next);
      return next;
    });
  };

  const handleBookmarkFortune = () => {
    if (!aiFortune) return;
    const content = `**今日判詞**：「${aiFortune.verdict}」（今日指數 ${aiFortune.score}）
${aiFortune.overallAnalysis}

### 四維度運勢
- **事業・工作**：${aiFortune.dimensions.career}
- **財運・理財**：${aiFortune.dimensions.wealth}
- **感情・人際**：${aiFortune.dimensions.relationship}
- **身心・作息**：${aiFortune.dimensions.wellbeing}

### 專屬宜忌與叮嚀
- **今日宜**：${aiFortune.personalYi.join('、')}
- **今日忌**：${aiFortune.personalJi.join('、')}
- **叮嚀**：${aiFortune.dailyReminder}`;

    handleBookmarkToJournal({
      title: `今日運勢・${almanac.ganZhiDay}日「${aiFortune.verdict}」`,
      category: 'fortune',
      content,
    });
  };

  // Backup Export / Import
  const handleExportBackup = () => {
    const payload = buildBackupPayload({
      profiles,
      journal: journalEntries,
      todos,
      drawnLots,
    });
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sujian-backup-${almanac.dateStr}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (jsonText: string): { ok: boolean; message: string } => {
    try {
      const payload = parseBackupPayload(jsonText);
      setProfiles(payload.profiles);
      saveProfiles(payload.profiles);
      const nextActive = payload.profiles[0].id;
      setActiveProfileId(nextActive);
      saveActiveProfileId(nextActive);

      setJournalEntries(payload.journal);
      saveJournalEntries(payload.journal);

      setTodos(payload.todos);
      saveTodos(payload.todos);

      setDrawnLots(payload.drawnLots);
      saveDrawnLots(payload.drawnLots);

      return {
        ok: true,
        message: `還原成功！已載入 ${payload.profiles.length} 組命盤、${payload.journal.length} 筆手札與 ${payload.todos.length} 筆待辦。`,
      };
    } catch (err) {
      return {
        ok: false,
        message: err instanceof Error ? err.message : '匯入失敗，請確認檔案格式正確。',
      };
    }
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
            className="flex items-center gap-0.5 overflow-x-auto pb-0 -mb-px"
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
                  className={`inline-flex shrink-0 items-center gap-1 border-b-2 px-2.5 py-2.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'border-[#B83B2A] text-[#231F1D]'
                      : 'border-transparent text-[#7A7268] hover:text-[#231F1D]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      isActive ? 'text-[#B83B2A]' : 'text-[#9B9185]'
                    }`}
                  />
                  {tab.label}
                  {tab.id === 'journal' && journalEntries.length > 0 && (
                    <span className="rounded-full bg-[#EFE7DA] px-1.5 py-0.2 text-[10px] text-[#595047]">
                      {journalEntries.length}
                    </span>
                  )}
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
            isToday={isSelectedToday}
            aiSettings={aiSettings}
            aiFortune={aiFortune}
            aiLoading={aiLoading}
            aiError={aiError}
            todos={todos}
            onShiftDate={handleShiftDate}
            onResetToToday={() => setSelectedDate(new Date())}
            onOpenCalendar={() => setActiveTab('calendar')}
            onAddTodo={handleAddTodo}
            onToggleTodo={handleToggleTodo}
            onDeleteTodo={handleDeleteTodo}
            onGenerateFortune={handleGenerateFortune}
            onBookmarkFortune={handleBookmarkFortune}
            onOpenSettings={() => setSettingsModalOpen(true)}
            onGoConsult={openConsultWithPrompt}
            onGoLot={() => setActiveTab('lot')}
            onEditProfile={openEditActiveProfile}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarFlowView
            profile={activeProfile}
            chart={chart}
            selectedDate={selectedDate}
            almanac={almanac}
            todos={todos}
            aiSettings={aiSettings}
            onSelectDate={setSelectedDate}
            onOpenSelectedDayInOverview={(d) => {
              setSelectedDate(d);
              setActiveTab('today');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onBookmarkToJournal={handleBookmarkToJournal}
            onOpenSettings={() => setSettingsModalOpen(true)}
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

        {activeTab === 'lot' && (
          <DailyLotView
            profile={activeProfile}
            chart={chart}
            almanac={almanac}
            aiSettings={aiSettings}
            drawnRecord={currentDrawnLot}
            onSaveDrawnRecord={handleSaveDrawnLot}
            onBookmarkToJournal={handleBookmarkToJournal}
            onOpenSettings={() => setSettingsModalOpen(true)}
          />
        )}

        {activeTab === 'divination' && (
          <DivinationView
            profile={activeProfile}
            chart={chart}
            almanac={almanac}
            aiSettings={aiSettings}
            onBookmarkToJournal={handleBookmarkToJournal}
            onOpenSettings={() => setSettingsModalOpen(true)}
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
            onBookmarkToJournal={handleBookmarkToJournal}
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
            onBookmarkToJournal={handleBookmarkToJournal}
            onOpenSettings={() => setSettingsModalOpen(true)}
          />
        )}

        {activeTab === 'journal' && (
          <JournalView
            entries={journalEntries}
            activeProfileName={activeProfile.name}
            todayDateStr={almanac.dateStr}
            onAddEntry={handleAddJournalEntry}
            onUpdateEntry={handleUpdateJournalEntry}
            onDeleteEntry={handleDeleteJournalEntry}
            onExportBackup={handleExportBackup}
            onImportBackup={handleImportBackup}
          />
        )}
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[#E4DBCD] bg-[#F5EFE5]/60 py-5 text-center text-xs text-[#7A7268]">
        <div className="mx-auto max-w-6xl px-4">
          素箋・日常八字與命理日曆 ｜ 曆法排盤於本機即時演算，AI 採用 BYOK 直連 Google Gemini Interactions API，內容僅供生活思辨與節奏參考。
        </div>
      </footer>

      {/* Subtle Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-[#3F6B4E]/30 bg-[#231F1D] px-4 py-2.5 text-xs font-medium text-[#FAF7F2] shadow-lg">
          {toast}
        </div>
      )}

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
