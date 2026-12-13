import { useMemo, useState } from 'react';
import { CalendarCheck2, ShieldCheck, Sparkles } from 'lucide-react';
import type { BaZiChart, UserProfile } from '../types';
import { DATE_PICKER_CATEGORIES } from '../lib/traditional';
import { findAuspiciousDates } from '../lib/baziEngine';

interface DatePickerHelperProps {
  profile: UserProfile;
  chart: BaZiChart;
  onAskAboutDate: (prompt: string) => void;
}

export function DatePickerHelper({
  profile,
  chart,
  onAskAboutDate,
}: DatePickerHelperProps) {
  const [selectedCategory, setSelectedCategory] = useState(
    DATE_PICKER_CATEGORIES[0].id,
  );
  const [daysAhead, setDaysAhead] = useState<14 | 30>(30);

  const activeCategory =
    DATE_PICKER_CATEGORIES.find((c) => c.id === selectedCategory) ??
    DATE_PICKER_CATEGORIES[0];

  const recommendedDates = useMemo(
    () => findAuspiciousDates(chart, selectedCategory, daysAhead),
    [chart, selectedCategory, daysAhead],
  );

  return (
    <div className="space-y-6">
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4DBCD] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarCheck2 className="h-5 w-5 text-[#3F6B4E]" />
              <h2 className="font-serif-tc text-2xl font-semibold text-[#231F1D]">
                日常擇日小幫手
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#6E655B]">
              挑選你想安排的日常事項，系統會自動掃描未來好日子並過濾沖煞
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] p-1 text-xs">
            {([14, 30] as const).map((days) => (
              <button
                key={days}
                type="button"
                onClick={() => setDaysAhead(days)}
                className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                  daysAhead === days
                    ? 'bg-[#231F1D] text-[#FAF7F2]'
                    : 'text-[#6E655B] hover:text-[#231F1D]'
                }`}
              >
                未來 {days} 天
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#3F6B4E]/8 border border-[#3F6B4E]/20 px-3.5 py-2 text-xs text-[#2F533C]">
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>
            已針對「{profile.name}」自動避開<strong>沖屬{chart.zodiac}（{chart.yearBranch}）</strong>與<strong>沖日支（{chart.dayBranch}）</strong>的日子・純曆法演算免 API 額度
          </span>
        </div>

        {/* Category Chips */}
        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {DATE_PICKER_CATEGORIES.map((cat) => {
            const isSelected = cat.id === selectedCategory;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-xl border p-3 text-left transition-all ${
                  isSelected
                    ? 'border-[#B83B2A] bg-[#FAF4EB] shadow-xs'
                    : 'border-[#E4DBCD] bg-[#FFFDF9] hover:border-[#C7B9A5]'
                }`}
              >
                <div className="font-serif-tc text-sm font-semibold text-[#231F1D]">
                  {cat.label}
                </div>
                <div className="mt-0.5 text-[11px] text-[#7A7268] line-clamp-1">
                  {cat.subtitle}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Results List */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h3 className="font-serif-tc text-base font-semibold text-[#231F1D]">
            「{activeCategory.label}」推薦日期（找到 {recommendedDates.length} 天）
          </h3>
          <span className="text-xs text-[#7A7268]">依黃道吉日與適配度排序</span>
        </div>

        {recommendedDates.length === 0 ? (
          <div className="paper-card rounded-2xl p-8 text-center text-sm text-[#6E655B]">
            未來 {daysAhead} 天內沒有同時符合「{activeCategory.label}」且完全不沖你本命的標準吉日，建議改選「未來 30 天」或到「清談問事」讓 AI 協助挑出次佳時段。
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {recommendedDates.slice(0, 10).map((item, idx) => (
              <div
                key={item.dateStr}
                className="paper-card flex flex-col justify-between rounded-2xl p-4 sm:p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-serif-tc text-xl font-bold text-[#231F1D]">
                          {item.displayDate}
                        </span>
                        <span className="rounded bg-[#F3EDE2] px-2 py-0.5 text-xs text-[#595047]">
                          {item.weekday}
                        </span>
                        {idx < 2 && (
                          <span className="seal-stamp rounded px-1.5 py-0.5 text-[11px]">
                            首選
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-[#6E655B]">
                        {item.lunarDateText} · {item.ganZhiDay}日 · 值神「{item.zhiShen}」
                        {item.isYellowRoad && (
                          <span className="ml-1.5 font-medium text-[#3F6B4E]">
                            黃道吉日
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FAF7F2] border border-[#E4DBCD] px-2.5 py-1 text-center">
                      <div className="font-serif-tc text-sm font-bold text-[#3F6B4E]">
                        {item.score}
                      </div>
                      <div className="text-[10px] text-[#7A7268]">推薦度</div>
                    </div>
                  </div>

                  <p className="mt-2.5 text-xs font-medium text-[#3F6B4E]">
                    {item.reason}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.yi.map((y) => (
                      <span
                        key={y}
                        className="rounded-md bg-[#3F6B4E]/8 px-2 py-0.5 text-[11px] text-[#2F533C]"
                      >
                        宜・{y}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E4DBCD]/80 pt-3 text-xs text-[#7A7268]">
                  <span>
                    {item.chongSha} · 忌：{item.ji.slice(0, 3).join('、') || '無明顯禁忌'}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onAskAboutDate(
                        `我打算在 ${item.dateStr}（${item.ganZhiDay}日，${item.lunarDateText}）安排「${activeCategory.label}」，結合我的命盤，這天有什麼需要注意的細節或建議時段嗎？`,
                      )
                    }
                    className="inline-flex shrink-0 items-center gap-1 font-medium text-[#B83B2A] hover:underline"
                  >
                    <Sparkles className="h-3 w-3" />
                    問 AI 細節
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
