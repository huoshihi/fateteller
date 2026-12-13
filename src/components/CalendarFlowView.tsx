import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Compass,
  KeyRound,
  Layers,
  Sparkles,
} from 'lucide-react';
import type {
  AiSettings,
  BaZiChart,
  DailyAlmanac,
  DailyTodoItem,
  MonthlyFlowItem,
  UserProfile,
} from '../types';
import {
  calculateAnnualFlow,
  calculateDailyAlmanac,
  calculateMonthCalendarGrid,
} from '../lib/baziEngine';
import { FIVE_ELEMENT_META } from '../lib/traditional';
import { streamMonthlyFlowFortune } from '../lib/geminiService';
import { SimpleMarkdown } from './SimpleMarkdown';

interface CalendarFlowViewProps {
  profile: UserProfile;
  chart: BaZiChart;
  selectedDate: Date;
  almanac: DailyAlmanac;
  todos: DailyTodoItem[];
  aiSettings: AiSettings;
  onSelectDate: (date: Date) => void;
  onOpenSelectedDayInOverview: (date: Date) => void;
  onBookmarkToJournal: (payload: {
    title: string;
    category: 'monthly';
    content: string;
  }) => void;
  onOpenSettings: () => void;
}

const WEEKDAY_HEADERS = ['日', '一', '二', '三', '四', '五', '六'];

export function CalendarFlowView({
  profile,
  chart,
  selectedDate,
  almanac,
  todos,
  aiSettings,
  onSelectDate,
  onOpenSelectedDayInOverview,
  onBookmarkToJournal,
  onOpenSettings,
}: CalendarFlowViewProps) {
  const today = useMemo(() => new Date(), []);
  const [subTab, setSubTab] = useState<'month' | 'annual'>('month');

  // Monthly calendar state
  const [viewYear, setViewYear] = useState(selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(selectedDate.getMonth() + 1);

  // Annual flow state
  const [flowYear, setFlowYear] = useState(today.getFullYear());
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number | null>(null);
  const [monthlyAiText, setMonthlyAiText] = useState('');
  const [monthlyAiLoading, setMonthlyAiLoading] = useState(false);
  const [monthlyAiError, setMonthlyAiError] = useState('');
  const [monthlyBookmarked, setMonthlyBookmarked] = useState(false);

  const cells = useMemo(
    () => calculateMonthCalendarGrid(chart, viewYear, viewMonth),
    [chart, viewYear, viewMonth],
  );

  const selectedDayAlmanac = useMemo(
    () => calculateDailyAlmanac(chart, selectedDate),
    [chart, selectedDate],
  );

  const todoCountByDate = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of todos) {
      map[t.dateStr] = (map[t.dateStr] ?? 0) + 1;
    }
    return map;
  }, [todos]);

  const annual = useMemo(
    () => calculateAnnualFlow(chart, flowYear, today),
    [chart, flowYear, today],
  );

  const focusedMonth: MonthlyFlowItem = useMemo(() => {
    if (selectedMonthIdx !== null) {
      return annual.months.find((m) => m.index === selectedMonthIdx) ?? annual.months[0];
    }
    return annual.months.find((m) => m.isCurrentMonth) ?? annual.months[0];
  }, [annual, selectedMonthIdx]);

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth - 1 + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth() + 1);
  };

  const jumpToToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth() + 1);
    onSelectDate(now);
  };

  const handleGenerateMonthlyAi = async () => {
    if (monthlyAiLoading) return;
    if (!aiSettings.apiKey.trim()) {
      onOpenSettings();
      return;
    }
    setMonthlyAiLoading(true);
    setMonthlyAiError('');
    setMonthlyAiText('');
    setMonthlyBookmarked(false);
    try {
      await streamMonthlyFlowFortune({
        profile,
        chart,
        almanac,
        annual,
        month: focusedMonth,
        settings: aiSettings,
        onDelta: (chunk) => setMonthlyAiText((prev) => prev + chunk),
      });
    } catch (err) {
      setMonthlyAiError(err instanceof Error ? err.message : String(err));
    } finally {
      setMonthlyAiLoading(false);
    }
  };

  const selectedDateStr = selectedDayAlmanac.dateStr;
  const goodHoursCount = selectedDayAlmanac.hourlyTimeline.filter(
    (s) => s.luck === '吉' && !s.clashesWithUser && s.startHour >= 7 && s.startHour <= 21,
  ).length;

  return (
    <div className="space-y-6">
      {/* Header & Sub-Mode Toggle */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#B83B2A]" />
              <h2 className="font-serif-tc text-2xl font-semibold text-[#231F1D]">
                運勢日曆・流年十二月
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#6E655B]">
              點選任意日期預先查黃曆、吉時與排待辦，或一覽全年十二流月順逆節奏
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] p-1 text-xs">
            <button
              type="button"
              onClick={() => setSubTab('month')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-medium transition-colors ${
                subTab === 'month'
                  ? 'bg-[#231F1D] text-[#FAF7F2]'
                  : 'text-[#6E655B] hover:text-[#231F1D]'
              }`}
            >
              <Calendar className="h-3.5 w-3.5" />
              每月運勢月曆
            </button>
            <button
              type="button"
              onClick={() => setSubTab('annual')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-medium transition-colors ${
                subTab === 'annual'
                  ? 'bg-[#B83B2A] text-[#FAF7F2]'
                  : 'text-[#6E655B] hover:text-[#231F1D]'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              流年 × 十二流月
            </button>
          </div>
        </div>
      </section>

      {subTab === 'month' ? (
        <div className="space-y-6">
          {/* Monthly Calendar Grid */}
          <section className="paper-card rounded-2xl p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E4DBCD]">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  className="rounded-lg border border-[#DDD3C3] bg-[#FAF7F2] p-1.5 text-[#595047] hover:border-[#B83B2A] hover:text-[#B83B2A]"
                  aria-label="上個月"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <h3 className="font-serif-tc min-w-[132px] text-center text-lg font-semibold text-[#231F1D]">
                  {viewYear} 年 {viewMonth} 月
                </h3>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  className="rounded-lg border border-[#DDD3C3] bg-[#FAF7F2] p-1.5 text-[#595047] hover:border-[#B83B2A] hover:text-[#B83B2A]"
                  aria-label="下個月"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={jumpToToday}
                  className="ml-1 rounded-lg border border-[#DDD3C3] bg-[#FAF7F2] px-2.5 py-1 text-xs text-[#595047] hover:border-[#B83B2A] hover:text-[#B83B2A]"
                >
                  回到今天
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#6E655B]">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-[#3F6B4E]" /> 黃道吉日
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="rounded bg-[#B83B2A]/12 px-1 text-[10px] font-medium text-[#B83B2A]">
                    沖
                  </span>
                  沖本命（{chart.yearBranch}／{chart.dayBranch}）
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="rounded bg-[#3A5E75]/12 px-1 text-[10px] font-medium text-[#3A5E75]">
                    合
                  </span>
                  六合順日
                </span>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="mt-4 grid grid-cols-7 gap-1.5 text-center text-xs font-medium text-[#7A7268]">
              {WEEKDAY_HEADERS.map((w) => (
                <div key={w} className="py-1">
                  {w}
                </div>
              ))}
            </div>

            {/* Day Cells */}
            <div className="mt-1 grid grid-cols-7 gap-1.5 sm:gap-2">
              {cells.map((cell) => {
                const isSelected = cell.dateStr === selectedDateStr;
                const elMeta = FIVE_ELEMENT_META[cell.dayElement];
                const todoCount = todoCountByDate[cell.dateStr] ?? 0;

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => {
                      const nextDate = new Date(cell.year, cell.month - 1, cell.day);
                      onSelectDate(nextDate);
                      if (!cell.isCurrentMonth) {
                        setViewYear(cell.year);
                        setViewMonth(cell.month);
                      }
                    }}
                    className={`group relative flex min-h-[76px] sm:min-h-[88px] flex-col justify-between rounded-xl border p-1.5 sm:p-2 text-left transition-all ${
                      isSelected
                        ? 'border-[#B83B2A] bg-[#FAF4EB] ring-1 ring-[#B83B2A]/25'
                        : cell.isToday
                        ? 'border-[#9A6F43]/60 bg-[#FFFDF9]'
                        : cell.isCurrentMonth
                        ? 'border-[#E4DBCD] bg-[#FFFDF9] hover:border-[#C7B9A5]'
                        : 'border-[#EFE7DA] bg-[#FAF7F2]/50 opacity-55 hover:opacity-85'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <span
                        className={`text-sm font-semibold leading-none ${
                          cell.isToday
                            ? 'text-[#B83B2A]'
                            : cell.isCurrentMonth
                            ? 'text-[#231F1D]'
                            : 'text-[#8A8075]'
                        }`}
                      >
                        {cell.day}
                      </span>

                      <div className="flex items-center gap-0.5">
                        {cell.clashesWithUser && (
                          <span className="rounded bg-[#B83B2A]/12 px-1 text-[9px] font-semibold text-[#B83B2A]">
                            沖
                          </span>
                        )}
                        {!cell.clashesWithUser && cell.harmonizesWithUser && (
                          <span className="rounded bg-[#3A5E75]/12 px-1 text-[9px] font-semibold text-[#3A5E75]">
                            合
                          </span>
                        )}
                        {cell.isYellowRoad && (
                          <span
                            className="h-1.5 w-1.5 rounded-full bg-[#3F6B4E]"
                            title="黃道吉日"
                          />
                        )}
                      </div>
                    </div>

                    <div className="mt-auto space-y-0.5">
                      <div
                        className={`truncate text-[10px] ${
                          cell.isSolarTerm
                            ? 'font-semibold text-[#B83B2A]'
                            : 'text-[#7A7268]'
                        }`}
                      >
                        {cell.lunarLabel}
                      </div>
                      <div className="flex items-center justify-between">
                        <span
                          className="font-serif-tc text-[10px] font-medium"
                          style={{ color: elMeta.color }}
                        >
                          {cell.ganZhiDay}
                        </span>
                        {todoCount > 0 && (
                          <span className="rounded-full bg-[#231F1D] px-1 text-[9px] text-[#FAF7F2]">
                            {todoCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Selected Day Preview Strip */}
          <section className="paper-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E655B]">
                  <span className="rounded-full bg-[#F3EDE2] px-2.5 py-0.5 font-medium text-[#231F1D]">
                    已選日期：{selectedDayAlmanac.displayDate} {selectedDayAlmanac.weekday}
                  </span>
                  <span>{selectedDayAlmanac.lunarDateText}</span>
                  <span>·</span>
                  <span>
                    {selectedDayAlmanac.ganZhiDay}日（{selectedDayAlmanac.zhiShen}・
                    {selectedDayAlmanac.tianShenType}日）
                  </span>
                </div>
                <p className="text-sm text-[#3D3631]">
                  {selectedDayAlmanac.lifestyle.dailyElementRelation}
                </p>
                {selectedDayAlmanac.clashesWithUser && selectedDayAlmanac.clashReason && (
                  <p className="inline-flex items-center gap-1.5 text-xs text-[#B83B2A]">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                    {selectedDayAlmanac.clashReason}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onOpenSelectedDayInOverview(selectedDate)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#231F1D] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A3330] transition-colors"
              >
                切換「總覽」看此日吉時與待辦
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#E4DBCD] pt-4 sm:grid-cols-3 text-xs">
              <div>
                <span className="font-semibold text-[#2F533C]">當日宜：</span>
                <span className="text-[#4A423B]">
                  {selectedDayAlmanac.yi.slice(0, 6).join('、')}
                </span>
              </div>
              <div>
                <span className="font-semibold text-[#8D2C1E]">當日忌：</span>
                <span className="text-[#4A423B]">
                  {selectedDayAlmanac.ji.slice(0, 5).join('、')}
                </span>
              </div>
              <div className="text-[#595047]">
                <span className="font-semibold text-[#231F1D]">日間不沖吉時：</span>
                共 {goodHoursCount} 個時段 · 財神{selectedDayAlmanac.lifestyle.directions.wealth}
              </div>
            </div>
          </section>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Annual Overview Banner */}
          <section className="paper-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E4DBCD] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-serif-tc text-2xl font-bold text-[#231F1D]">
                    {annual.year} {annual.ganZhiYear}年（屬{annual.zodiac}）
                  </h3>
                  <span
                    className="rounded-md px-2 py-0.5 text-xs font-medium"
                    style={{
                      backgroundColor: FIVE_ELEMENT_META[annual.yearElement].bg,
                      color: FIVE_ELEMENT_META[annual.yearElement].color,
                    }}
                  >
                    流年五行・{annual.yearElement}
                  </span>
                  <span className="seal-stamp rounded px-2 py-0.5 text-xs">
                    {annual.relationTag}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#3D3631]">
                  {annual.yearOverview}
                </p>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#6E655B]">
                  <Compass className="h-3.5 w-3.5 shrink-0 text-[#9A6F43]" />
                  {annual.taiSuiNote}
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] p-1 text-xs">
                {[today.getFullYear() - 1, today.getFullYear(), today.getFullYear() + 1].map(
                  (yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => {
                        setFlowYear(yr);
                        setSelectedMonthIdx(null);
                        setMonthlyAiText('');
                        setMonthlyAiError('');
                        setMonthlyBookmarked(false);
                      }}
                      className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                        flowYear === yr
                          ? 'bg-[#231F1D] text-[#FAF7F2]'
                          : 'text-[#6E655B] hover:text-[#231F1D]'
                      }`}
                    >
                      {yr} 年
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* 12 Solar-Term Months Grid */}
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {annual.months.map((m) => {
                const isFocused = m.index === focusedMonth.index;
                const elMeta = FIVE_ELEMENT_META[m.ganElement];
                return (
                  <button
                    key={m.index}
                    type="button"
                    onClick={() => {
                      setSelectedMonthIdx(m.index);
                      setMonthlyAiText('');
                      setMonthlyAiError('');
                      setMonthlyBookmarked(false);
                    }}
                    className={`rounded-xl border p-3.5 text-left transition-all ${
                      isFocused
                        ? 'border-[#B83B2A] bg-[#FAF4EB] ring-1 ring-[#B83B2A]/20'
                        : 'border-[#E4DBCD] bg-[#FFFDF9] hover:border-[#C7B9A5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-serif-tc text-base font-bold text-[#231F1D]">
                          {m.ganZhi}月
                        </span>
                        <span
                          className="rounded px-1.5 py-0.5 text-[10px] font-medium"
                          style={{
                            backgroundColor: elMeta.bg,
                            color: elMeta.color,
                          }}
                        >
                          {m.ganElement}
                        </span>
                        {m.isCurrentMonth && (
                          <span className="rounded bg-[#B83B2A] px-1.5 py-0.5 text-[10px] font-medium text-white">
                            本月
                          </span>
                        )}
                      </div>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          m.rhythmStatus === '順勢'
                            ? 'bg-[#3F6B4E]/12 text-[#2F533C]'
                            : m.rhythmStatus === '宜守'
                            ? 'bg-[#B83B2A]/10 text-[#B83B2A]'
                            : 'bg-[#EFE7DA] text-[#595047]'
                        }`}
                      >
                        {m.rhythmStatus}
                      </span>
                    </div>

                    <div className="mt-1 text-[11px] text-[#7A7268]">
                      {m.lunarMonthName} · {m.startJie}起（{m.startDateStr.slice(5)} ～{' '}
                      {m.endDateStr.slice(5)}）
                    </div>
                    <div className="mt-2 text-xs font-medium text-[#231F1D]">
                      {m.relationTag}
                    </div>
                    <p className="mt-0.5 text-[11px] leading-snug text-[#595047]">
                      {m.rhythmNote}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Focused Month Deep AI Panel */}
          <section className="paper-card rounded-2xl p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4DBCD] pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4.5 w-4.5 text-[#B83B2A]" />
                  <h3 className="font-serif-tc text-lg font-semibold text-[#231F1D]">
                    {annual.ganZhiYear}年・{focusedMonth.lunarMonthName}「{focusedMonth.ganZhi}
                    月」重點運勢
                  </h3>
                </div>
                <p className="mt-1 text-xs text-[#6E655B]">
                  節氣區間：{focusedMonth.startDateStr}（{focusedMonth.startJie}）～{' '}
                  {focusedMonth.endDateStr} ｜ {focusedMonth.relationTag}・{focusedMonth.relationBrief}
                </p>
              </div>

              {aiSettings.apiKey ? (
                <button
                  type="button"
                  disabled={monthlyAiLoading}
                  onClick={() => void handleGenerateMonthlyAi()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#231F1D] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#3A3330] disabled:opacity-50"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {monthlyAiLoading
                    ? '推演本月運勢中…'
                    : monthlyAiText
                    ? '重新解析本月'
                    : `請 AI 解析「${focusedMonth.ganZhi}月」重點運勢`}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#B83B2A]/40 bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#B83B2A]"
                >
                  <KeyRound className="h-3.5 w-3.5" />
                  填 API Key 解析流月
                </button>
              )}
            </div>

            {monthlyAiError && (
              <div className="mt-4 rounded-xl border border-[#B83B2A]/25 bg-[#B83B2A]/6 px-4 py-3 text-xs text-[#8D2C1E]">
                {monthlyAiError}
              </div>
            )}

            {monthlyAiText ? (
              <div className="mt-4 rounded-2xl border border-[#E4DBCD] bg-[#FAF7F2] p-5">
                <SimpleMarkdown content={monthlyAiText} />
                {!monthlyAiLoading && (
                  <div className="mt-4 flex justify-end border-t border-[#E4DBCD]/80 pt-3">
                    <button
                      type="button"
                      disabled={monthlyBookmarked}
                      onClick={() => {
                        onBookmarkToJournal({
                          title: `${annual.year} 流月運勢・${focusedMonth.lunarMonthName}（${focusedMonth.ganZhi}月）`,
                          category: 'monthly',
                          content: monthlyAiText,
                        });
                        setMonthlyBookmarked(true);
                      }}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        monthlyBookmarked
                          ? 'text-[#3F6B4E]'
                          : 'text-[#6E655B] hover:text-[#B83B2A]'
                      }`}
                    >
                      {monthlyBookmarked ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          已收藏至手札
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" />
                          收藏本月運勢至手札
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 rounded-xl bg-[#FAF7F2] border border-[#E4DBCD] p-4 text-xs leading-relaxed text-[#595047]">
                <strong className="text-[#231F1D]">本機流月快評：</strong>
                {focusedMonth.rhythmNote} {focusedMonth.relationBrief}
                （點選上方任一月份皆可切換檢視，或點擊右上角請 Gemini 展開整月事業、財務、人際與行動重點規劃。）
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
