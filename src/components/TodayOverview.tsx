import { useMemo } from 'react';
import {
  AlertTriangle,
  BookmarkPlus,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  KeyRound,
  Palette,
  RefreshCw,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import type {
  AiDailyFortune,
  AiSettings,
  BaZiChart,
  DailyAlmanac,
  DailyTodoItem,
  UserProfile,
} from '../types';
import { FIVE_ELEMENT_META } from '../lib/traditional';
import { DailyTodoCard } from './DailyTodoCard';

interface TodayOverviewProps {
  profile: UserProfile;
  chart: BaZiChart;
  almanac: DailyAlmanac;
  isToday: boolean;
  aiSettings: AiSettings;
  aiFortune: AiDailyFortune | null;
  aiLoading: boolean;
  aiError: string;
  todos: DailyTodoItem[];
  onShiftDate: (deltaDays: number) => void;
  onResetToToday: () => void;
  onOpenCalendar: () => void;
  onAddTodo: (item: DailyTodoItem) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onGenerateFortune: (forceRefresh?: boolean) => void;
  onBookmarkFortune: () => void;
  onOpenSettings: () => void;
  onGoConsult: (prefill?: string) => void;
  onGoLot: () => void;
  onEditProfile: () => void;
}

export function TodayOverview({
  profile,
  chart,
  almanac,
  isToday,
  aiSettings,
  aiFortune,
  aiLoading,
  aiError,
  todos,
  onShiftDate,
  onResetToToday,
  onOpenCalendar,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onGenerateFortune,
  onBookmarkFortune,
  onOpenSettings,
  onGoConsult,
  onGoLot,
  onEditProfile,
}: TodayOverviewProps) {
  const currentHour = useMemo(() => new Date().getHours(), []);

  return (
    <div className="space-y-6">
      {/* Hero Paper Strip: Date Switcher + Calendar + User Pillar Summary */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DBCD]/80 pb-3">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={() => onShiftDate(-1)}
              className="inline-flex items-center gap-0.5 rounded-lg border border-[#DDD3C3] bg-[#FAF7F2] px-2 py-1 text-[#595047] hover:border-[#B83B2A] hover:text-[#B83B2A]"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              前一天
            </button>
            <button
              type="button"
              onClick={() => onShiftDate(1)}
              className="inline-flex items-center gap-0.5 rounded-lg border border-[#DDD3C3] bg-[#FAF7F2] px-2 py-1 text-[#595047] hover:border-[#B83B2A] hover:text-[#B83B2A]"
            >
              後一天
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            {!isToday && (
              <>
                <span className="rounded-full bg-[#B83B2A]/10 px-2.5 py-1 font-medium text-[#B83B2A]">
                  檢視指定日期
                </span>
                <button
                  type="button"
                  onClick={onResetToToday}
                  className="rounded-lg bg-[#231F1D] px-2.5 py-1 font-medium text-[#FAF7F2] hover:bg-[#3A3330]"
                >
                  回到今天
                </button>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onOpenCalendar}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#595047] hover:text-[#B83B2A]"
          >
            <Calendar className="h-3.5 w-3.5" />
            打開運勢月曆 / 流年十二月 →
          </button>
        </div>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E655B]">
              <span className="rounded-full bg-[#F3EDE2] px-2.5 py-0.5 font-medium text-[#4A423B]">
                {almanac.displayDate} {almanac.weekday}
              </span>
              <span>{almanac.lunarDateText}</span>
              <span>·</span>
              <span>{almanac.jieQi}</span>
            </div>
            <div className="mt-2.5 flex flex-wrap items-baseline gap-3">
              <h2 className="font-serif-tc text-2xl sm:text-3xl font-semibold tracking-wide text-[#231F1D]">
                {almanac.ganZhiDay}日
              </h2>
              <span className="text-sm text-[#6E655B]">
                {almanac.ganZhiYear}年 · {almanac.ganZhiMonth}月 · 值神「{almanac.zhiShen}」
                <span
                  className={`ml-1.5 rounded px-1.5 py-0.5 text-xs font-medium ${
                    almanac.tianShenType === '黃道'
                      ? 'bg-[#3F6B4E]/12 text-[#3F6B4E]'
                      : 'bg-[#8A8075]/15 text-[#6E655B]'
                  }`}
                >
                  {almanac.tianShenType}日
                </span>
              </span>
            </div>
            <p className="mt-2 text-sm text-[#595047]">
              {almanac.lifestyle.dailyElementRelation}
            </p>
          </div>

          {/* Compact User BaZi Pill */}
          <div className="flex items-center gap-3 rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] px-4 py-3">
            <div className="flex items-center gap-2">
              {chart.pillars.map((p) => (
                <div
                  key={p.label}
                  className={`flex flex-col items-center rounded-lg px-2.5 py-1.5 text-center ${
                    p.isUnknown
                      ? 'border border-dashed border-[#D1C6B5] text-[#9B9185]'
                      : p.label === '日柱'
                      ? 'bg-[#B83B2A]/8 border border-[#B83B2A]/25'
                      : 'bg-[#FFFDF9] border border-[#E4DBCD]'
                  }`}
                >
                  <span className="text-[10px] text-[#8A8075]">{p.label}</span>
                  <span className="font-serif-tc text-base font-semibold text-[#231F1D] leading-tight mt-0.5">
                    {p.gan}
                  </span>
                  <span className="font-serif-tc text-base font-semibold text-[#231F1D] leading-tight">
                    {p.zhi}
                  </span>
                </div>
              ))}
            </div>
            <div className="border-l border-[#E4DBCD] pl-3 text-xs">
              <div className="font-medium text-[#231F1D]">{profile.name}</div>
              <div className="mt-0.5 text-[#6E655B]">
                日主「{chart.dayMaster}」{chart.dayMasterElement} · 屬{chart.zodiac}
              </div>
              <button
                type="button"
                onClick={onEditProfile}
                className="mt-1 text-[11px] text-[#B83B2A] hover:underline"
              >
                修改生辰 / 切換命盤
              </button>
            </div>
          </div>
        </div>

        {almanac.clashesWithUser && almanac.clashReason && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#B83B2A]/25 bg-[#B83B2A]/6 px-3.5 py-2.5 text-xs text-[#8D2C1E]">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{almanac.clashReason}</span>
          </div>
        )}
      </section>

      {/* Daily To-Do Card (順時待辦) */}
      <DailyTodoCard
        almanac={almanac}
        todos={todos}
        onAddTodo={onAddTodo}
        onToggleTodo={onToggleTodo}
        onDeleteTodo={onDeleteTodo}
        onAskAiPlan={onGoConsult}
      />

      {/* Main Two-Column Grid: Traditional Almanac + Lifestyle vs AI Personalized Fortune */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column (5 cols): Traditional Yi/Ji + Lifestyle Swatches & Directions */}
        <div className="space-y-6 lg:col-span-5">
          {/* Traditional Almanac Yi & Ji */}
          <section className="paper-card rounded-2xl p-5">
            <div className="flex items-center justify-between border-b border-[#E4DBCD] pb-3">
              <div>
                <h3 className="font-serif-tc text-lg font-semibold text-[#231F1D]">
                  今日老黃曆・宜忌
                </h3>
                <p className="text-xs text-[#7A7268]">{almanac.chongSha}</p>
              </div>
              <span className="seal-stamp rounded px-2 py-0.5 text-xs">曆法直算</span>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#3F6B4E] font-serif-tc text-xs font-semibold text-[#FAF7F2]">
                    宜
                  </span>
                  <span className="text-xs text-[#6E655B]">順勢行事</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {almanac.yi.slice(0, 12).map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-[#3F6B4E]/22 bg-[#3F6B4E]/7 px-2.5 py-1 text-xs font-medium text-[#2F533C]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-[#B83B2A] font-serif-tc text-xs font-semibold text-[#FAF7F2]">
                    忌
                  </span>
                  <span className="text-xs text-[#6E655B]">宜緩宜避</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {almanac.ji.slice(0, 10).map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-[#B83B2A]/20 bg-[#B83B2A]/6 px-2.5 py-1 text-xs font-medium text-[#8D2C1E]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Daily Outfit Color Swatches & Noble Directions */}
          <section className="paper-card rounded-2xl p-5">
            <div className="flex items-center justify-between border-b border-[#E4DBCD] pb-3">
              <div className="flex items-center gap-2">
                <Palette className="h-4.5 w-4.5 text-[#9A6F43]" />
                <h3 className="font-serif-tc text-lg font-semibold text-[#231F1D]">
                  今日穿搭色票 & 貴人方位
                </h3>
              </div>
              <span className="text-[11px] text-[#7A7268]">
                補足五行：{chart.balancingElements.join('、')}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="grid grid-cols-3 gap-2.5">
                {almanac.lifestyle.luckyColors.map((swatch) => (
                  <div
                    key={swatch.name}
                    className="rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-2.5"
                  >
                    <div
                      className="h-10 w-full rounded-lg border border-black/8 shadow-inner"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#231F1D]">
                        {swatch.name}
                      </span>
                      <span
                        className="text-[10px] font-medium"
                        style={{ color: FIVE_ELEMENT_META[swatch.element].color }}
                      >
                        {swatch.element}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-[#6E655B]">
                      {swatch.note}
                    </p>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-3 text-center">
                <div>
                  <div className="inline-flex items-center gap-1 text-[11px] text-[#7A7268]">
                    <Compass className="h-3 w-3" /> 財神方位
                  </div>
                  <div className="font-serif-tc mt-0.5 text-sm font-semibold text-[#231F1D]">
                    {almanac.lifestyle.directions.wealth}
                  </div>
                </div>
                <div className="border-x border-[#E4DBCD]">
                  <div className="text-[11px] text-[#7A7268]">喜神方位</div>
                  <div className="font-serif-tc mt-0.5 text-sm font-semibold text-[#231F1D]">
                    {almanac.lifestyle.directions.joy}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-[#7A7268]">貴人方位</div>
                  <div className="font-serif-tc mt-0.5 text-sm font-semibold text-[#231F1D]">
                    {almanac.lifestyle.directions.noble}
                  </div>
                </div>
              </div>

              <p className="rounded-xl bg-[#F3EDE2]/75 px-3.5 py-2.5 text-xs leading-relaxed text-[#595047]">
                <strong className="text-[#231F1D]">生活節奏小叮嚀：</strong>
                {almanac.lifestyle.rhythmTip}
              </p>
            </div>
          </section>
        </div>

        {/* Right Column (7 cols): AI Personalized Daily Fortune */}
        <section className="paper-card flex flex-col rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DBCD] pb-3.5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4.5 w-4.5 text-[#B83B2A]" />
              <div>
                <h3 className="font-serif-tc text-lg font-semibold text-[#231F1D]">
                  AI 個人化今日運勢
                </h3>
                <p className="text-xs text-[#7A7268]">
                  結合「{profile.name}」{chart.isThreePillars ? '三柱命盤' : '四柱命盤'}與今日 {almanac.ganZhiDay} 流日推演
                </p>
              </div>
            </div>

            {aiSettings.apiKey ? (
              <button
                type="button"
                disabled={aiLoading}
                onClick={() => onGenerateFortune(Boolean(aiFortune))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#231F1D] hover:border-[#B83B2A] hover:text-[#B83B2A] disabled:opacity-50 transition-colors"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
                {aiFortune ? '重新推演' : '生成今日運勢'}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenSettings}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#231F1D] px-3.5 py-1.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#3A3330]"
              >
                <KeyRound className="h-3.5 w-3.5" />
                填入 Gemini Key 啟用
              </button>
            )}
          </div>

          {!aiSettings.apiKey ? (
            <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3EDE2] text-[#B83B2A]">
                <KeyRound className="h-5 w-5" />
              </div>
              <h4 className="font-serif-tc mt-4 text-lg font-semibold text-[#231F1D]">
                尚未設定 Gemini API Key
              </h4>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[#6E655B]">
                八字排盤、老黃曆、穿搭色票、現代吉時與擇日小幫手皆可免 Key 免費使用。填入你的 Gemini API Key 後，即可解鎖「個人化今日運勢」、「清談問事」、「抉擇幫手」與「雙人相處指南」。
              </p>
              <button
                type="button"
                onClick={onOpenSettings}
                className="mt-5 rounded-xl bg-[#231F1D] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A3330]"
              >
                立即設定 API Key
              </button>
            </div>
          ) : aiLoading ? (
            <div className="flex flex-1 flex-col items-center justify-center py-14 text-center">
              <div className="h-9 w-9 animate-spin rounded-full border-2 border-[#E4DBCD] border-t-[#B83B2A]" />
              <p className="font-serif-tc mt-4 text-base text-[#231F1D]">
                正在結合命盤與 {almanac.ganZhiDay} 流日推演今日運勢…
              </p>
              <p className="mt-1 text-xs text-[#7A7268]">
                使用模型：{aiSettings.model}（結果將自動快取於本機）
              </p>
            </div>
          ) : aiError ? (
            <div className="my-6 rounded-xl border border-[#B83B2A]/25 bg-[#B83B2A]/6 p-4 text-sm text-[#8D2C1E]">
              <p className="font-medium">無法取得 AI 運勢</p>
              <p className="mt-1 text-xs">{aiError}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => onGenerateFortune(true)}
                  className="rounded-lg bg-[#B83B2A] px-3 py-1.5 text-xs text-white hover:bg-[#9C3022]"
                >
                  重試
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="rounded-lg border border-[#B83B2A]/30 px-3 py-1.5 text-xs text-[#8D2C1E]"
                >
                  檢查 API 設定
                </button>
              </div>
            </div>
          ) : !aiFortune ? (
            <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">
              <p className="font-serif-tc text-base text-[#231F1D]">
                已連接 Gemini API（{aiSettings.model}）
              </p>
              <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#6E655B]">
                點擊下方按鈕，依你的{chart.isThreePillars ? '三柱' : '四柱'}八字與今日流日生成專屬今日運勢、四維度評析與個人化宜忌（同一天僅生成一次，自動快取省額度）。
              </p>
              <button
                type="button"
                onClick={() => onGenerateFortune(false)}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#B83B2A] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#9E3122] transition-colors"
              >
                <Sparkles className="h-4 w-4" />
                生成今日專屬運勢
              </button>
            </div>
          ) : (
            <div className="mt-4 flex flex-1 flex-col justify-between space-y-5">
              {/* Verdict & Score */}
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-4">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl border border-[#B83B2A]/30 bg-[#FFFDF9]">
                  <span className="font-serif-tc text-2xl font-bold text-[#B83B2A]">
                    {aiFortune.score}
                  </span>
                  <span className="text-[10px] text-[#7A7268]">今日指數</span>
                </div>
                <div>
                  <div className="font-serif-tc text-lg font-semibold text-[#231F1D]">
                    「{aiFortune.verdict}」
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-[#4A423B]">
                    {aiFortune.overallAnalysis}
                  </p>
                </div>
              </div>

              {/* 4 Dimensions */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {[
                  { title: '事業・工作', text: aiFortune.dimensions.career },
                  { title: '財運・理財', text: aiFortune.dimensions.wealth },
                  { title: '感情・人際', text: aiFortune.dimensions.relationship },
                  { title: '身心・作息', text: aiFortune.dimensions.wellbeing },
                ].map((d) => (
                  <div
                    key={d.title}
                    className="rounded-xl border border-[#E4DBCD]/80 bg-[#FFFDF9] p-3.5"
                  >
                    <div className="font-serif-tc text-xs font-semibold text-[#9A6F43]">
                      {d.title}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#3D3631]">
                      {d.text}
                    </p>
                  </div>
                ))}
              </div>

              {/* Personal Yi / Ji */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#3F6B4E]/7 border border-[#3F6B4E]/18 p-3.5">
                  <div className="text-xs font-semibold text-[#2F533C]">
                    今日專屬・宜
                  </div>
                  <ul className="mt-2 space-y-1">
                    {aiFortune.personalYi.map((item) => (
                      <li key={item} className="text-xs text-[#2F533C]">
                        • {item}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-xl bg-[#B83B2A]/6 border border-[#B83B2A]/18 p-3.5">
                  <div className="text-xs font-semibold text-[#8D2C1E]">
                    今日專屬・忌
                  </div>
                  <ul className="mt-2 space-y-1">
                    {aiFortune.personalJi.map((item) => (
                      <li key={item} className="text-xs text-[#8D2C1E]">
                        • {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E4DBCD] pt-3 text-xs text-[#6E655B]">
                <span>
                  <strong className="text-[#231F1D]">今日叮嚀：</strong>
                  {aiFortune.dailyReminder}
                </span>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={onBookmarkFortune}
                    className="inline-flex items-center gap-1 font-medium text-[#595047] hover:text-[#B83B2A]"
                  >
                    <BookmarkPlus className="h-3.5 w-3.5" />
                    收藏至手札
                  </button>
                  <button
                    type="button"
                    onClick={onGoLot}
                    className="inline-flex items-center gap-1 font-medium text-[#595047] hover:text-[#B83B2A]"
                  >
                    <ScrollText className="h-3.5 w-3.5" />
                    抽今日一籤
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onGoConsult(`結合我今天的運勢「${aiFortune.verdict}」，我今天最該優先處理或注意哪件事？`)
                    }
                    className="font-medium text-[#B83B2A] hover:underline"
                  >
                    延伸去問事 →
                  </button>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Modern 24-Hour Shichen Timeline */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4DBCD] pb-3.5">
          <div className="flex items-center gap-2">
            <Clock className="h-4.5 w-4.5 text-[#3A5E75]" />
            <div>
              <h3 className="font-serif-tc text-lg font-semibold text-[#231F1D]">
                今日現代時辰吉凶時間軸
              </h3>
              <p className="text-xs text-[#7A7268]">
                24 小時對照傳統時辰，自動標出吉時與沖本命地支（{chart.yearBranch}／{chart.dayBranch}）的避坑時段
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#6E655B]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#3F6B4E]" /> 吉時
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#9B9185]" /> 忌時
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#B83B2A]" /> 沖本人
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {almanac.hourlyTimeline.map((slot) => {
            const isNow =
              isToday && currentHour >= slot.startHour && currentHour <= slot.endHour;
            return (
              <div
                key={`${slot.index}-${slot.shichen}`}
                className={`relative rounded-xl border p-3.5 transition-all ${
                  isNow
                    ? 'border-[#B83B2A] bg-[#FAF4EB] ring-1 ring-[#B83B2A]/20'
                    : slot.clashesWithUser
                    ? 'border-[#B83B2A]/25 bg-[#B83B2A]/4'
                    : slot.luck === '吉'
                    ? 'border-[#3F6B4E]/22 bg-[#FFFDF9]'
                    : 'border-[#E4DBCD] bg-[#FAF7F2]/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="font-serif-tc text-sm font-semibold text-[#231F1D]">
                      {slot.shichen}
                    </span>
                    <span className="text-xs text-[#7A7268]">{slot.ganZhi}</span>
                    {isNow && (
                      <span className="rounded bg-[#B83B2A] px-1.5 py-0.5 text-[10px] font-medium text-white">
                        此刻
                      </span>
                    )}
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      slot.clashesWithUser
                        ? 'bg-[#B83B2A]/12 text-[#B83B2A]'
                        : slot.luck === '吉'
                        ? 'bg-[#3F6B4E]/12 text-[#2F533C]'
                        : 'bg-[#E8E0D4] text-[#6E655B]'
                    }`}
                  >
                    {slot.clashesWithUser ? '沖本人' : slot.luck === '吉' ? '吉時' : '宜靜'}
                  </span>
                </div>

                <div className="mt-1 flex items-center justify-between text-xs text-[#6E655B]">
                  <span className="font-mono text-[11px]">{slot.timeRange}</span>
                  <span className="text-[11px]">
                    {slot.tianShen} · {slot.chongDesc}
                  </span>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#4A423B]">
                  {slot.modernTip}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
