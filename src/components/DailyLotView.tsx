import { useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  KeyRound,
  RotateCcw,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import type {
  AiSettings,
  BaZiChart,
  DailyAlmanac,
  DrawnLotRecord,
  UserProfile,
} from '../types';
import { getLotById, pickDailyLot } from '../lib/fortuneLots';
import { FIVE_ELEMENT_META } from '../lib/traditional';
import { streamLotInterpretation } from '../lib/geminiService';
import { SimpleMarkdown } from './SimpleMarkdown';

interface DailyLotViewProps {
  profile: UserProfile;
  chart: BaZiChart;
  almanac: DailyAlmanac;
  aiSettings: AiSettings;
  drawnRecord: DrawnLotRecord | null;
  onSaveDrawnRecord: (record: DrawnLotRecord | null) => void;
  onBookmarkToJournal: (payload: {
    title: string;
    category: 'lot';
    content: string;
  }) => void;
  onOpenSettings: () => void;
}

export function DailyLotView({
  profile,
  chart,
  almanac,
  aiSettings,
  drawnRecord,
  onSaveDrawnRecord,
  onBookmarkToJournal,
  onOpenSettings,
}: DailyLotViewProps) {
  const [question, setQuestion] = useState(drawnRecord?.question ?? '');
  const [drawing, setDrawing] = useState(false);
  const [aiStreaming, setAiStreaming] = useState(false);
  const [aiError, setAiError] = useState('');
  const [bookmarked, setBookmarked] = useState(false);
  const [drawSalt, setDrawSalt] = useState(0);

  const lot = drawnRecord ? getLotById(drawnRecord.lotId) : null;

  const handleDraw = () => {
    if (drawing) return;
    setDrawing(true);
    setAiError('');
    setBookmarked(false);

    window.setTimeout(() => {
      const nextSalt = drawSalt;
      const picked = pickDailyLot(almanac.dateStr, profile.id, nextSalt);
      const record: DrawnLotRecord = {
        dateStr: almanac.dateStr,
        profileId: profile.id,
        lotId: picked.id,
        drawnAt: new Date().toLocaleTimeString('zh-TW', {
          hour: '2-digit',
          minute: '2-digit',
        }),
        question: question.trim() || undefined,
      };
      onSaveDrawnRecord(record);
      setDrawing(false);
    }, 520);
  };

  const handleRedraw = () => {
    setDrawSalt((s) => s + 1 + Math.floor(Math.random() * 17));
    onSaveDrawnRecord(null);
    setBookmarked(false);
    setAiError('');
  };

  const handleAiInterpret = async () => {
    if (!drawnRecord || !lot || aiStreaming) return;
    if (!aiSettings.apiKey.trim()) {
      onOpenSettings();
      return;
    }

    setAiStreaming(true);
    setAiError('');
    let accumulated = '';
    try {
      await streamLotInterpretation({
        profile,
        chart,
        almanac,
        lot,
        question: drawnRecord.question,
        settings: aiSettings,
        onDelta: (chunk) => {
          accumulated += chunk;
          onSaveDrawnRecord({
            ...drawnRecord,
            aiReading: accumulated,
          });
        },
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : String(err));
    } finally {
      setAiStreaming(false);
    }
  };

  const handleSaveJournal = () => {
    if (!lot || !drawnRecord) return;
    const content = `【${lot.numberLabel}・${lot.level}】${lot.title}
${lot.poem.join('，')}

**核心籤意**：${lot.essence}
**日常指引**：${lot.modernAdvice}
${drawnRecord.question ? `**默念問題**：${drawnRecord.question}\n` : ''}${
      drawnRecord.aiReading ? `\n### AI 結合八字解籤\n${drawnRecord.aiReading}` : ''
    }`;

    onBookmarkToJournal({
      title: `每日一籤・${lot.title}`,
      category: 'lot',
      content,
    });
    setBookmarked(true);
  };

  return (
    <div className="space-y-6">
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4DBCD] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <ScrollText className="h-5 w-5 text-[#B83B2A]" />
              <h2 className="font-serif-tc text-2xl font-semibold text-[#231F1D]">
                每日一籤・素箋靈感籤筒
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#6E655B]">
              靜心默念今日心事或留白，抽一張專屬於「{profile.name}」的今日素箋籤詩（免 API Key 即可抽籤）
            </p>
          </div>
          <span className="rounded-full bg-[#F3EDE2] px-3 py-1 text-xs text-[#595047]">
            {almanac.displayDate} · {almanac.ganZhiDay}日
          </span>
        </div>

        {!lot || !drawnRecord ? (
          <div className="mx-auto max-w-lg py-10 text-center">
            <div
              className={`mx-auto flex h-24 w-24 flex-col items-center justify-center rounded-3xl border-2 border-[#B83B2A]/35 bg-[#FAF4EB] shadow-sm transition-transform duration-300 ${
                drawing ? 'scale-95 rotate-6' : 'hover:-translate-y-0.5'
              }`}
            >
              <span className="font-serif-tc text-2xl font-bold tracking-widest text-[#B83B2A]">
                素籤
              </span>
              <span className="mt-0.5 text-[10px] text-[#7A7268]">廿四節律</span>
            </div>

            <h3 className="font-serif-tc mt-5 text-xl font-semibold text-[#231F1D]">
              靜息片刻，抽取今日素箋
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#6E655B]">
              可先在下方寫下今天心裡掛念的一件事（也可留空直接看今日整體指引）
            </p>

            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="（選填）默念想問的事，例如：今天談合作順利嗎？最近心情有點浮躁…"
              className="mt-5 w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-4 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
            />

            <button
              type="button"
              disabled={drawing}
              onClick={handleDraw}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#B83B2A] px-7 py-3 text-sm font-medium text-[#FAF7F2] shadow-sm hover:bg-[#9E3122] disabled:opacity-60 transition-colors"
            >
              <Sparkles className={`h-4 w-4 ${drawing ? 'animate-spin' : ''}`} />
              {drawing ? '搖筒取籤中…' : '抽出今日一籤'}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Xuan Paper Slip Card */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl border border-[#D8CBB8] bg-[#FAF6EE] p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="font-serif-tc text-xs tracking-widest text-[#7A7268]">
                    {lot.numberLabel}
                  </span>
                  <span className="seal-stamp rounded px-2.5 py-0.5 text-xs font-semibold">
                    {lot.level}
                  </span>
                </div>

                <h3 className="font-serif-tc mt-4 text-center text-xl font-bold tracking-wide text-[#231F1D]">
                  {lot.title}
                </h3>

                {/* 4-Line Poetic Verse */}
                <div className="my-6 rounded-xl border border-[#E4DBCD] bg-[#FFFDF9] px-5 py-6 text-center">
                  <div className="space-y-2.5 font-serif-tc text-lg tracking-[0.2em] text-[#231F1D]">
                    {lot.poem.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span
                    className="rounded-md px-2 py-0.5 font-medium"
                    style={{
                      backgroundColor: FIVE_ELEMENT_META[lot.elementHint].bg,
                      color: FIVE_ELEMENT_META[lot.elementHint].color,
                    }}
                  >
                    五行意象：{lot.elementHint}
                  </span>
                  <span className="rounded-md bg-[#EFE7DA] px-2.5 py-0.5 font-serif-tc font-medium text-[#4A423B]">
                    關鍵字・{lot.keyword}
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#E4DBCD] pt-3 text-[11px] text-[#8A8075]">
                  <span>抽取時間 {drawnRecord.drawnAt}</span>
                  <button
                    type="button"
                    onClick={handleRedraw}
                    className="inline-flex items-center gap-1 text-[#6E655B] hover:text-[#B83B2A]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    為另一件事重抽
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Interpretation & Optional Gemini BaZi Reading */}
            <div className="flex flex-col justify-between space-y-5 lg:col-span-7">
              <div className="space-y-4">
                {drawnRecord.question && (
                  <div className="rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] px-4 py-2.5 text-xs text-[#595047]">
                    <span className="text-[#8A8075]">所問之事：</span>
                    <strong className="text-[#231F1D]">{drawnRecord.question}</strong>
                  </div>
                )}

                <div className="rounded-xl border border-[#E4DBCD] bg-[#FFFDF9] p-4">
                  <div className="font-serif-tc text-xs font-semibold text-[#9A6F43]">
                    籤意白話
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#231F1D]">
                    {lot.essence}
                  </p>
                  <div className="mt-3 border-t border-[#E4DBCD]/70 pt-3">
                    <div className="font-serif-tc text-xs font-semibold text-[#3F6B4E]">
                      今日日常指引
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#3D3631]">
                      {lot.modernAdvice}
                    </p>
                  </div>
                </div>

                {/* AI Personalized Reading Area */}
                <div className="rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-[#E4DBCD]/80">
                    <div>
                      <div className="font-serif-tc text-sm font-semibold text-[#231F1D]">
                        AI 結合你的八字解此籤
                      </div>
                      <p className="text-[11px] text-[#7A7268]">
                        對應日主「{chart.dayMaster}」{chart.dayMasterElement} 與今日 {almanac.ganZhiDay} 流日解讀
                      </p>
                    </div>

                    {aiSettings.apiKey ? (
                      <button
                        type="button"
                        disabled={aiStreaming}
                        onClick={() => void handleAiInterpret()}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#231F1D] px-3.5 py-1.5 text-xs font-medium text-[#FAF7F2] hover:bg-[#3A3330] disabled:opacity-50"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {aiStreaming
                          ? '解籤推演中…'
                          : drawnRecord.aiReading
                          ? '重新解籤'
                          : '請 AI 結合八字解籤'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={onOpenSettings}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#B83B2A]/40 bg-[#FFFDF9] px-3 py-1.5 text-xs font-medium text-[#B83B2A]"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        填 API Key 啟用
                      </button>
                    )}
                  </div>

                  {aiError && (
                    <p className="mt-3 text-xs text-[#B83B2A]">{aiError}</p>
                  )}

                  {drawnRecord.aiReading ? (
                    <div className="mt-3">
                      <SimpleMarkdown content={drawnRecord.aiReading} />
                    </div>
                  ) : (
                    <p className="mt-3 text-xs leading-relaxed text-[#7A7268]">
                      點右上角按鈕，即可讓 Gemini 結合你的{chart.isThreePillars ? '三柱' : '四柱'}五行與今日流日，進一步把這首籤詩轉成專屬的今日行動建議。
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={handleSaveJournal}
                  disabled={bookmarked}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-medium transition-colors ${
                    bookmarked
                      ? 'border-[#3F6B4E]/30 bg-[#3F6B4E]/10 text-[#2F533C]'
                      : 'border-[#DDD3C3] bg-[#FFFDF9] text-[#231F1D] hover:border-[#B83B2A] hover:text-[#B83B2A]'
                  }`}
                >
                  {bookmarked ? (
                    <>
                      <BookmarkCheck className="h-3.5 w-3.5" />
                      已收錄至問事手札
                    </>
                  ) : (
                    <>
                      <BookmarkPlus className="h-3.5 w-3.5" />
                      收藏此籤至手札
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
