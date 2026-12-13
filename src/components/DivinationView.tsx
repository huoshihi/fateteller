import { useState } from 'react';
import {
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Compass,
  KeyRound,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type {
  AiSettings,
  BaZiChart,
  CoinLineValue,
  DailyAlmanac,
  DivinationCastResult,
  HexagramInfo,
  JiaobeiOutcome,
  JiaobeiRecord,
  UserProfile,
} from '../types';
import {
  buildDivinationResult,
  formatLineLabel,
  LINE_POSITIONS,
  tossSingleCoinLine,
} from '../lib/iching';
import { FIVE_ELEMENT_META } from '../lib/traditional';
import {
  streamHexagramInterpretation,
  streamJiaobeiInterpretation,
} from '../lib/geminiService';
import { SimpleMarkdown } from './SimpleMarkdown';

interface DivinationViewProps {
  profile: UserProfile;
  chart: BaZiChart;
  almanac: DailyAlmanac;
  aiSettings: AiSettings;
  onBookmarkToJournal: (payload: {
    title: string;
    category: 'divination';
    content: string;
  }) => void;
  onOpenSettings: () => void;
}

function HexagramBars({
  bits,
  movingLines = [],
  rawLines,
}: {
  bits: ('1' | '0')[];
  movingLines?: number[];
  rawLines?: CoinLineValue[];
}) {
  // Render top (index 5 = 上爻) to bottom (index 0 = 初爻)
  const indices = [5, 4, 3, 2, 1, 0];
  return (
    <div className="mx-auto w-full max-w-[200px] space-y-2 py-2">
      {indices.map((idx) => {
        const bit = bits[idx];
        const isMoving = movingLines.includes(idx + 1);
        const raw = rawLines?.[idx];
        const barColor = isMoving ? '#B83B2A' : '#231F1D';

        return (
          <div key={idx} className="flex items-center gap-2">
            <span className="w-7 text-right text-[10px] text-[#8A8075]">
              {LINE_POSITIONS[idx]}
            </span>
            <div className="flex flex-1 items-center justify-between gap-2.5 h-3">
              {bit === '1' ? (
                <div
                  className="h-2.5 w-full rounded-[2px] transition-all"
                  style={{ backgroundColor: barColor }}
                />
              ) : (
                <>
                  <div
                    className="h-2.5 flex-1 rounded-[2px] transition-all"
                    style={{ backgroundColor: barColor }}
                  />
                  <div
                    className="h-2.5 flex-1 rounded-[2px] transition-all"
                    style={{ backgroundColor: barColor }}
                  />
                </>
              )}
            </div>
            <span className="w-4 text-center text-[11px] font-semibold text-[#B83B2A]">
              {isMoving ? (raw === 9 ? '○' : '✕') : ''}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function HexagramCard({
  tag,
  hex,
  bits,
  movingLines,
  rawLines,
}: {
  tag: string;
  hex: HexagramInfo;
  bits: ('1' | '0')[];
  movingLines?: number[];
  rawLines?: CoinLineValue[];
}) {
  return (
    <div className="rounded-2xl border border-[#DDD3C3] bg-[#FAF6EE] p-5 text-center">
      <div className="flex items-center justify-between text-xs text-[#7A7268]">
        <span className="rounded bg-[#EFE7DA] px-2 py-0.5 font-medium text-[#595047]">
          {tag}
        </span>
        <span>第 {hex.number} 卦</span>
      </div>

      <h3 className="font-serif-tc mt-3 text-xl font-bold text-[#231F1D]">
        {hex.fullName}
      </h3>

      <div className="mt-1.5 flex items-center justify-center gap-2 text-xs text-[#6E655B]">
        <span
          className="rounded px-1.5 py-0.5 font-medium"
          style={{
            backgroundColor: FIVE_ELEMENT_META[hex.upper.element].bg,
            color: FIVE_ELEMENT_META[hex.upper.element].color,
          }}
        >
          上{hex.upper.name}
          {hex.upper.symbol} {hex.upper.nature}・{hex.upper.element}
        </span>
        <span
          className="rounded px-1.5 py-0.5 font-medium"
          style={{
            backgroundColor: FIVE_ELEMENT_META[hex.lower.element].bg,
            color: FIVE_ELEMENT_META[hex.lower.element].color,
          }}
        >
          下{hex.lower.name}
          {hex.lower.symbol} {hex.lower.nature}・{hex.lower.element}
        </span>
      </div>

      <div className="my-4 rounded-xl border border-[#E4DBCD] bg-[#FFFDF9] px-3 py-3">
        <HexagramBars bits={bits} movingLines={movingLines} rawLines={rawLines} />
      </div>

      <div className="rounded-lg bg-[#FFFDF9] border border-[#E4DBCD]/80 px-3 py-2 text-left text-xs leading-relaxed text-[#4A423B]">
        <span className="font-serif-tc font-semibold text-[#9A6F43]">卦辭經文：</span>
        {hex.guaci}
      </div>
    </div>
  );
}

function MoonBlockCup({
  face,
  tilt,
  tossing,
}: {
  face: 'yang' | 'yin';
  tilt: number;
  tossing: boolean;
}) {
  // yang = flat inner wood side up (warm pale wood inside cinnabar rim)
  // yin = curved red outer back up (deep cinnabar lacquer)
  return (
    <div
      className="transition-transform duration-500"
      style={{
        transform: tossing
          ? `translateY(-14px) rotate(${tilt * 4}deg) scale(0.95)`
          : `rotate(${tilt}deg)`,
      }}
    >
      <svg
        width="104"
        height="64"
        viewBox="0 0 110 68"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label={face === 'yang' ? '陽面（平面朝上）' : '陰面（凸面朝上）'}
      >
        {/* Crescent moon block shape */}
        <path
          d="M12 46 C 24 10, 86 10, 98 46 C 82 58, 28 58, 12 46 Z"
          fill={face === 'yang' ? '#F3DFC8' : '#A93224'}
          stroke="#7E2218"
          strokeWidth="3"
        />
        {face === 'yang' ? (
          <>
            <path
              d="M22 44 C 32 20, 78 20, 88 44"
              stroke="#C9A882"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <text
              x="55"
              y="44"
              textAnchor="middle"
              fill="#7E2218"
              fontSize="12"
              fontFamily="Noto Serif TC, serif"
              fontWeight="600"
            >
              陽・平
            </text>
          </>
        ) : (
          <>
            <path
              d="M24 38 C 38 22, 72 22, 86 38"
              stroke="#D86C5C"
              strokeWidth="2"
              strokeLinecap="round"
              opacity="0.7"
            />
            <text
              x="55"
              y="44"
              textAnchor="middle"
              fill="#FAF7F2"
              fontSize="12"
              fontFamily="Noto Serif TC, serif"
              fontWeight="600"
            >
              陰・凸
            </text>
          </>
        )}
      </svg>
    </div>
  );
}

export function DivinationView({
  profile,
  chart,
  almanac,
  aiSettings,
  onBookmarkToJournal,
  onOpenSettings,
}: DivinationViewProps) {
  const [subTab, setSubTab] = useState<'bagua' | 'jiaobei'>('bagua');
  const hasApiKey = Boolean(aiSettings.apiKey.trim());

  // --- BaGua state ---
  const [baguaQuestion, setBaguaQuestion] = useState('');
  const [partialLines, setPartialLines] = useState<CoinLineValue[]>([]);
  const [castResult, setCastResult] = useState<DivinationCastResult | null>(null);
  const [castingAnim, setCastingAnim] = useState(false);
  const [hexAiText, setHexAiText] = useState('');
  const [hexAiLoading, setHexAiLoading] = useState(false);
  const [hexAiError, setHexAiError] = useState('');
  const [hexBookmarked, setHexBookmarked] = useState(false);

  // --- Jiaobei state ---
  const [jiaobeiMode, setJiaobeiMode] = useState<'single' | 'triple'>('single');
  const [jiaobeiQuestion, setJiaobeiQuestion] = useState('');
  const [jiaobeiRecords, setJiaobeiRecords] = useState<JiaobeiRecord[]>([]);
  const [tossing, setTossing] = useState(false);
  const [jiaobeiAiText, setJiaobeiAiText] = useState('');
  const [jiaobeiAiLoading, setJiaobeiAiLoading] = useState(false);
  const [jiaobeiAiError, setJiaobeiAiError] = useState('');
  const [jiaobeiBookmarked, setJiaobeiBookmarked] = useState(false);

  // BaGua handlers
  const handleManualLine = () => {
    if (castingAnim || castResult) return;
    const nextLine = tossSingleCoinLine();
    const updated = [...partialLines, nextLine];
    setPartialLines(updated);
    if (updated.length === 6) {
      setCastResult(buildDivinationResult(updated));
    }
  };

  const handleQuickCast = () => {
    if (castingAnim) return;
    setCastingAnim(true);
    setCastResult(null);
    setPartialLines([]);
    setHexAiText('');
    setHexAiError('');
    setHexBookmarked(false);

    const generated: CoinLineValue[] = Array.from({ length: 6 }, () =>
      tossSingleCoinLine(),
    );

    generated.forEach((_, i) => {
      window.setTimeout(() => {
        setPartialLines(generated.slice(0, i + 1));
        if (i === 5) {
          setCastResult(buildDivinationResult(generated));
          setCastingAnim(false);
        }
      }, 110 * (i + 1));
    });
  };

  const handleResetBagua = () => {
    setPartialLines([]);
    setCastResult(null);
    setHexAiText('');
    setHexAiError('');
    setHexBookmarked(false);
  };

  const handleInterpretHexagram = async () => {
    if (!castResult || !hasApiKey || hexAiLoading) return;
    setHexAiLoading(true);
    setHexAiError('');
    setHexAiText('');
    setHexBookmarked(false);
    try {
      await streamHexagramInterpretation({
        profile,
        chart,
        almanac,
        cast: castResult,
        question: baguaQuestion,
        settings: aiSettings,
        onDelta: (chunk) => setHexAiText((prev) => prev + chunk),
      });
    } catch (err) {
      setHexAiError(err instanceof Error ? err.message : String(err));
    } finally {
      setHexAiLoading(false);
    }
  };

  const handleBookmarkHexagram = () => {
    if (!castResult) return;
    const content = `**所問之事**：${baguaQuestion.trim() || '整體方向'}
**本卦**：第 ${castResult.primary.number} 卦・${castResult.primary.fullName}（上${castResult.primary.upper.name}${castResult.primary.upper.nature}・下${castResult.primary.lower.name}${castResult.primary.lower.nature}）
**卦辭**：${castResult.primary.guaci}
${
  castResult.changed
    ? `**動爻與變卦**：第 ${castResult.movingLineIndices.join('、')} 爻動 → 變為「${castResult.changed.fullName}」`
    : '**動爻**：六爻皆靜'
}${hexAiText ? `\n\n### AI 結合八字解卦\n${hexAiText}` : ''}`;

    onBookmarkToJournal({
      title: `八卦起卦・${castResult.primary.fullName}${
        castResult.changed ? ` 之 ${castResult.changed.shortName}` : ''
      }`,
      category: 'divination',
      content,
    });
    setHexBookmarked(true);
  };

  // Jiaobei handlers
  const handleTossJiaobei = () => {
    if (tossing) return;
    setTossing(true);
    setJiaobeiAiText('');
    setJiaobeiAiError('');
    setJiaobeiBookmarked(false);

    window.setTimeout(() => {
      const leftCup: 'yang' | 'yin' = Math.random() < 0.5 ? 'yang' : 'yin';
      const rightCup: 'yang' | 'yin' = Math.random() < 0.5 ? 'yang' : 'yin';
      let outcome: JiaobeiOutcome;
      let label: '聖筊' | '笑筊' | '陰筊';
      if (leftCup !== rightCup) {
        outcome = 'sheng';
        label = '聖筊';
      } else if (leftCup === 'yang') {
        outcome = 'xiao';
        label = '笑筊';
      } else {
        outcome = 'yin';
        label = '陰筊';
      }

      const nextRecord: JiaobeiRecord = {
        id: `jb-${Date.now()}`,
        round: jiaobeiMode === 'single' ? 1 : jiaobeiRecords.length + 1,
        outcome,
        label,
        leftCup,
        rightCup,
        question: jiaobeiQuestion.trim() || '心中默念請示',
        timestamp: new Date().toLocaleTimeString('zh-TW', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
      };

      setJiaobeiRecords((prev) =>
        jiaobeiMode === 'single' ? [nextRecord] : [...prev, nextRecord],
      );
      setTossing(false);
    }, 460);
  };

  const handleResetJiaobei = () => {
    setJiaobeiRecords([]);
    setJiaobeiAiText('');
    setJiaobeiAiError('');
    setJiaobeiBookmarked(false);
  };

  const handleInterpretJiaobei = async () => {
    if (jiaobeiRecords.length === 0 || !hasApiKey || jiaobeiAiLoading) return;
    setJiaobeiAiLoading(true);
    setJiaobeiAiError('');
    setJiaobeiAiText('');
    setJiaobeiBookmarked(false);
    try {
      await streamJiaobeiInterpretation({
        profile,
        chart,
        almanac,
        mode: jiaobeiMode,
        records: jiaobeiRecords,
        question: jiaobeiQuestion,
        settings: aiSettings,
        onDelta: (chunk) => setJiaobeiAiText((prev) => prev + chunk),
      });
    } catch (err) {
      setJiaobeiAiError(err instanceof Error ? err.message : String(err));
    } finally {
      setJiaobeiAiLoading(false);
    }
  };

  const handleBookmarkJiaobei = () => {
    if (jiaobeiRecords.length === 0) return;
    const latest = jiaobeiRecords[jiaobeiRecords.length - 1];
    const history = jiaobeiRecords
      .map((r) => `- 第 ${r.round} 擲：**${r.label}**（${r.timestamp}）`)
      .join('\n');
    const content = `**請示模式**：${jiaobeiMode === 'triple' ? '連三聖筊模式' : '單次請示'}
**所問之事**：${jiaobeiQuestion.trim() || '心中默念請示'}

### 擲筊紀錄
${history}${jiaobeiAiText ? `\n\n### AI 結合八字解筊\n${jiaobeiAiText}` : ''}`;

    onBookmarkToJournal({
      title: `誠心擲筊・${latest.label}（${(jiaobeiQuestion.trim() || '請示').slice(0, 14)}）`,
      category: 'divination',
      content,
    });
    setJiaobeiBookmarked(true);
  };

  const latestJiaobei = jiaobeiRecords[jiaobeiRecords.length - 1] ?? null;
  let consecutiveSheng = 0;
  for (let i = jiaobeiRecords.length - 1; i >= 0; i--) {
    if (jiaobeiRecords[i].outcome === 'sheng') consecutiveSheng += 1;
    else break;
  }
  const tripleDone = jiaobeiMode === 'triple' && consecutiveSheng >= 3;

  const primaryBits = castResult
    ? (castResult.lines.map((v) => (v === 7 || v === 9 ? '1' : '0')) as ('1' | '0')[])
    : [];
  const changedBits = castResult?.changed
    ? (castResult.lines.map((v) =>
        v === 9 ? '0' : v === 6 ? '1' : v === 7 ? '1' : '0',
      ) as ('1' | '0')[])
    : [];

  return (
    <div className="space-y-6">
      {/* Header & Sub-Mode Toggle */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Compass className="h-5 w-5 text-[#B83B2A]" />
              <h2 className="font-serif-tc text-2xl font-semibold text-[#231F1D]">
                八卦起卦・誠心擲筊
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#6E655B]">
              以周易六十四卦觀象、以傳統筊杯請示；未設定 Gemini API Key 時僅呈現原始卦象／筊果，不進行解讀
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] p-1 text-xs">
            <button
              type="button"
              onClick={() => setSubTab('bagua')}
              className={`rounded-lg px-4 py-1.5 font-medium transition-colors ${
                subTab === 'bagua'
                  ? 'bg-[#231F1D] text-[#FAF7F2]'
                  : 'text-[#6E655B] hover:text-[#231F1D]'
              }`}
            >
              八卦起卦（六十四卦）
            </button>
            <button
              type="button"
              onClick={() => setSubTab('jiaobei')}
              className={`rounded-lg px-4 py-1.5 font-medium transition-colors ${
                subTab === 'jiaobei'
                  ? 'bg-[#B83B2A] text-[#FAF7F2]'
                  : 'text-[#6E655B] hover:text-[#231F1D]'
              }`}
            >
              誠心擲筊
            </button>
          </div>
        </div>
      </section>

      {subTab === 'bagua' ? (
        <section className="paper-card rounded-2xl p-5 sm:p-6 space-y-6">
          {/* Question & Casting Controls */}
          <div className="space-y-3 border-b border-[#E4DBCD] pb-5">
            <label className="block text-xs font-medium text-[#595047]">
              起卦前請靜心默念一事（選填）
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={baguaQuestion}
                onChange={(e) => setBaguaQuestion(e.target.value)}
                placeholder="例如：這個合作案接下來發展如何？近期適不適合主動聯絡對方？"
                className="flex-1 rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={castingAnim}
                  onClick={handleQuickCast}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#B83B2A] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#9E3122] disabled:opacity-50"
                >
                  <Sparkles className={`h-4 w-4 ${castingAnim ? 'animate-spin' : ''}`} />
                  {castResult ? '重新一鍵起卦' : '一鍵六爻起卦'}
                </button>
                {!castResult && (
                  <button
                    type="button"
                    disabled={castingAnim}
                    onClick={handleManualLine}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm font-medium text-[#231F1D] hover:border-[#B83B2A]"
                  >
                    手搖第 {partialLines.length + 1} 爻
                  </button>
                )}
                {(partialLines.length > 0 || castResult) && (
                  <button
                    type="button"
                    onClick={handleResetBagua}
                    className="rounded-xl border border-[#DDD3C3] p-2.5 text-[#6E655B] hover:bg-[#F3EDE2]"
                    title="重置卦盤"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Progressive Manual Casting Preview */}
          {!castResult && partialLines.length > 0 && (
            <div className="mx-auto max-w-sm rounded-2xl border border-[#E4DBCD] bg-[#FAF7F2] p-5 text-center">
              <div className="font-serif-tc text-sm font-semibold text-[#231F1D]">
                正在起卦中（已得 {partialLines.length} / 6 爻）
              </div>
              <div className="mt-3 space-y-1.5 text-xs text-[#595047]">
                {[...partialLines].reverse().map((val, revIdx) => {
                  const origIdx = partialLines.length - revIdx;
                  return (
                    <div
                      key={origIdx}
                      className="flex items-center justify-between rounded-lg bg-[#FFFDF9] border border-[#E4DBCD] px-3 py-1.5"
                    >
                      <span>{formatLineLabel(val, origIdx)}</span>
                      <span className="font-mono text-[#B83B2A]">
                        {val === 9 || val === 7 ? '━━━' : '━ ━'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Empty State */}
          {!castResult && partialLines.length === 0 && (
            <div className="py-10 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#D8CBB8] bg-[#FAF6EE] font-serif-tc text-3xl text-[#231F1D]">
                ☰☷
              </div>
              <p className="font-serif-tc mt-4 text-lg font-medium text-[#231F1D]">
                三枚銅錢・六爻成卦
              </p>
              <p className="mt-1 text-xs text-[#7A7268]">
                點「一鍵六爻起卦」自動自初爻至上爻成卦，或點「手搖第 1 爻」親手逐爻起出六爻。
              </p>
            </div>
          )}

          {/* Completed Cast Display */}
          {castResult && (
            <div className="space-y-6">
              <div
                className={`grid grid-cols-1 gap-5 ${
                  castResult.changed ? 'md:grid-cols-11 items-center' : 'max-w-md mx-auto'
                }`}
              >
                <div className={castResult.changed ? 'md:col-span-5' : ''}>
                  <HexagramCard
                    tag="本卦（現況）"
                    hex={castResult.primary}
                    bits={primaryBits}
                    movingLines={castResult.movingLineIndices}
                    rawLines={castResult.lines}
                  />
                </div>

                {castResult.changed && (
                  <>
                    <div className="flex flex-col items-center justify-center gap-1 text-center md:col-span-1">
                      <ArrowRight className="h-5 w-5 text-[#B83B2A] rotate-90 md:rotate-0" />
                      <span className="text-[11px] font-medium text-[#B83B2A]">
                        動變
                      </span>
                    </div>
                    <div className="md:col-span-5">
                      <HexagramCard
                        tag="變卦（趨勢）"
                        hex={castResult.changed}
                        bits={changedBits}
                      />
                    </div>
                  </>
                )}
              </div>

              {/* Moving lines summary */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] px-4 py-3 text-xs text-[#595047]">
                <span>
                  <strong className="text-[#231F1D]">六爻狀態：</strong>
                  {castResult.movingLineIndices.length > 0
                    ? `第 ${castResult.movingLineIndices.join('、')} 爻為動爻（紅標），本卦「${castResult.primary.fullName}」變為「${castResult.changed?.fullName}」`
                    : `六爻皆靜（無動爻），純觀本卦「${castResult.primary.fullName}」`}
                </span>
                <span className="text-[#8A8075]">起卦時間 {castResult.castAt}</span>
              </div>

              {/* Strict API Key Gate: NO interpretation when API key is missing */}
              {hasApiKey ? (
                <div className="rounded-2xl border border-[#E4DBCD] bg-[#FAF7F2] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DBCD]/80 pb-3">
                    <div>
                      <div className="font-serif-tc text-base font-semibold text-[#231F1D]">
                        AI 結合八字解卦
                      </div>
                      <p className="text-xs text-[#7A7268]">
                        結合「{profile.name}」命盤與今日 {almanac.ganZhiDay} 流日解讀本卦、動爻與變卦
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={hexAiLoading}
                      onClick={() => void handleInterpretHexagram()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#231F1D] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#3A3330] disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {hexAiLoading
                        ? '觀象解卦中…'
                        : hexAiText
                        ? '重新解卦'
                        : '請 AI 結合八字解此卦'}
                    </button>
                  </div>

                  {hexAiError && (
                    <p className="text-xs text-[#B83B2A]">{hexAiError}</p>
                  )}

                  {hexAiText ? (
                    <>
                      <SimpleMarkdown content={hexAiText} />
                      {!hexAiLoading && (
                        <div className="flex justify-end border-t border-[#E4DBCD]/80 pt-3">
                          <button
                            type="button"
                            disabled={hexBookmarked}
                            onClick={handleBookmarkHexagram}
                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                              hexBookmarked
                                ? 'text-[#3F6B4E]'
                                : 'text-[#6E655B] hover:text-[#B83B2A]'
                            }`}
                          >
                            {hexBookmarked ? (
                              <>
                                <BookmarkCheck className="h-3.5 w-3.5" />
                                已收藏至手札
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="h-3.5 w-3.5" />
                                收藏卦象與解讀至手札
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-[#7A7268]">
                      點擊右上角按鈕即可由 Gemini 結合你的八字與今日流日展開白話解卦。
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#D2C6B4] bg-[#FAF7F2]/70 px-4 py-3 text-xs text-[#6E655B]">
                  <span>
                    尚未設定 Gemini API Key，目前僅顯示原始卦象與經文，<strong>不進行解卦</strong>。
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={hexBookmarked}
                      onClick={handleBookmarkHexagram}
                      className="text-xs font-medium text-[#595047] hover:text-[#B83B2A] disabled:text-[#3F6B4E]"
                    >
                      {hexBookmarked ? '已記入手札' : '僅記錄卦象至手札'}
                    </button>
                    <button
                      type="button"
                      onClick={onOpenSettings}
                      className="inline-flex items-center gap-1 font-medium text-[#B83B2A] hover:underline"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      設定 API Key 解卦
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      ) : (
        /* Jiaobei Section */
        <section className="paper-card rounded-2xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DBCD] pb-4">
            <div className="inline-flex rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] p-1 text-xs">
              <button
                type="button"
                onClick={() => {
                  setJiaobeiMode('single');
                  handleResetJiaobei();
                }}
                className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                  jiaobeiMode === 'single'
                    ? 'bg-[#231F1D] text-[#FAF7F2]'
                    : 'text-[#6E655B] hover:text-[#231F1D]'
                }`}
              >
                單次請示
              </button>
              <button
                type="button"
                onClick={() => {
                  setJiaobeiMode('triple');
                  handleResetJiaobei();
                }}
                className={`rounded-lg px-3 py-1.5 font-medium transition-colors ${
                  jiaobeiMode === 'triple'
                    ? 'bg-[#B83B2A] text-[#FAF7F2]'
                    : 'text-[#6E655B] hover:text-[#231F1D]'
                }`}
              >
                連三聖筊模式
              </button>
            </div>

            {jiaobeiMode === 'triple' && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-medium ${
                  tripleDone
                    ? 'bg-[#3F6B4E]/15 text-[#2F533C]'
                    : 'bg-[#F3EDE2] text-[#595047]'
                }`}
              >
                連續聖筊進度：{Math.min(consecutiveSheng, 3)} / 3
                {tripleDone ? '（三聖筊圓滿）' : ''}
              </span>
            )}
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-medium text-[#595047]">
              心中默念一個明確的是非問題（選填）
            </label>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <input
                type="text"
                value={jiaobeiQuestion}
                onChange={(e) => setJiaobeiQuestion(e.target.value)}
                placeholder="例如：這週主動提出這個合作方案是否合適？"
                className="flex-1 rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={tossing || tripleDone}
                  onClick={handleTossJiaobei}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#B83B2A] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#9E3122] disabled:opacity-50"
                >
                  {tossing
                    ? '擲筊中…'
                    : tripleDone
                    ? '已得三聖筊'
                    : jiaobeiRecords.length > 0 && jiaobeiMode === 'triple'
                    ? `續擲第 ${jiaobeiRecords.length + 1} 筊`
                    : '誠心擲筊'}
                </button>
                {jiaobeiRecords.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetJiaobei}
                    className="rounded-xl border border-[#DDD3C3] p-2.5 text-[#6E655B] hover:bg-[#F3EDE2]"
                    title="重新請示"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Moon Blocks Stage */}
          <div className="rounded-2xl border border-[#E4DBCD] bg-[#FAF6EE] px-6 py-8 text-center">
            <div className="flex items-center justify-center gap-6 sm:gap-10">
              <MoonBlockCup
                face={latestJiaobei?.leftCup ?? 'yang'}
                tilt={latestJiaobei ? -12 : -8}
                tossing={tossing}
              />
              <MoonBlockCup
                face={latestJiaobei?.rightCup ?? 'yin'}
                tilt={latestJiaobei ? 14 : 8}
                tossing={tossing}
              />
            </div>

            {latestJiaobei ? (
              <div className="mt-5 space-y-1.5">
                <div className="inline-flex items-center gap-2">
                  <span
                    className={`font-serif-tc rounded-xl px-4 py-1 text-2xl font-bold tracking-widest ${
                      latestJiaobei.outcome === 'sheng'
                        ? 'bg-[#3F6B4E]/12 text-[#2F533C] border border-[#3F6B4E]/30'
                        : latestJiaobei.outcome === 'xiao'
                        ? 'bg-[#9A6F43]/14 text-[#7D562E] border border-[#9A6F43]/30'
                        : 'bg-[#B83B2A]/10 text-[#8D2C1E] border border-[#B83B2A]/30'
                    }`}
                  >
                    {latestJiaobei.label}
                  </span>
                </div>
                <p className="text-xs text-[#6E655B]">
                  {latestJiaobei.outcome === 'sheng'
                    ? '一陽一陰（一平一凸）'
                    : latestJiaobei.outcome === 'xiao'
                    ? '雙陽面（兩平面朝上）'
                    : '雙陰面（兩凸面朝上）'}
                  {' · '}
                  {latestJiaobei.timestamp}
                </p>
              </div>
            ) : (
              <p className="mt-5 text-xs text-[#7A7268]">
                靜心默念所問之事後，點擊上方「誠心擲筊」
              </p>
            )}
          </div>

          {/* Toss History */}
          {jiaobeiRecords.length > 0 && (
            <div className="space-y-4">
              {jiaobeiRecords.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-[#7A7268]">本次紀錄：</span>
                  {jiaobeiRecords.map((r) => (
                    <span
                      key={r.id}
                      className={`rounded-lg px-2.5 py-1 font-medium ${
                        r.outcome === 'sheng'
                          ? 'bg-[#3F6B4E]/10 text-[#2F533C]'
                          : r.outcome === 'xiao'
                          ? 'bg-[#9A6F43]/12 text-[#7D562E]'
                          : 'bg-[#B83B2A]/10 text-[#8D2C1E]'
                      }`}
                    >
                      第{r.round}擲・{r.label}
                    </span>
                  ))}
                </div>
              )}

              {/* Strict API Key Gate: NO interpretation when API key is missing */}
              {hasApiKey ? (
                <div className="rounded-2xl border border-[#E4DBCD] bg-[#FAF7F2] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DBCD]/80 pb-3">
                    <div>
                      <div className="font-serif-tc text-base font-semibold text-[#231F1D]">
                        AI 結合八字解筊
                      </div>
                      <p className="text-xs text-[#7A7268]">
                        結合本次「{latestJiaobei?.label}」、所問之事與「{profile.name}」八字流日解析
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={jiaobeiAiLoading}
                      onClick={() => void handleInterpretJiaobei()}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#231F1D] px-4 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#3A3330] disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      {jiaobeiAiLoading
                        ? '解筊思索中…'
                        : jiaobeiAiText
                        ? '重新解筊'
                        : '請 AI 結合八字解此筊'}
                    </button>
                  </div>

                  {jiaobeiAiError && (
                    <p className="text-xs text-[#B83B2A]">{jiaobeiAiError}</p>
                  )}

                  {jiaobeiAiText ? (
                    <>
                      <SimpleMarkdown content={jiaobeiAiText} />
                      {!jiaobeiAiLoading && (
                        <div className="flex justify-end border-t border-[#E4DBCD]/80 pt-3">
                          <button
                            type="button"
                            disabled={jiaobeiBookmarked}
                            onClick={handleBookmarkJiaobei}
                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                              jiaobeiBookmarked
                                ? 'text-[#3F6B4E]'
                                : 'text-[#6E655B] hover:text-[#B83B2A]'
                            }`}
                          >
                            {jiaobeiBookmarked ? (
                              <>
                                <BookmarkCheck className="h-3.5 w-3.5" />
                                已收藏至手札
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="h-3.5 w-3.5" />
                                收藏擲筊與解讀至手札
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </>
                  ) : (
                    <p className="text-xs text-[#7A7268]">
                      點擊右上角按鈕，由 Gemini 結合你的八字與本次筊象給出務實解析。
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[#D2C6B4] bg-[#FAF7F2]/70 px-4 py-3 text-xs text-[#6E655B]">
                  <span>
                    尚未設定 Gemini API Key，目前僅呈現擲筊結果，<strong>不進行解筊</strong>。
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={jiaobeiBookmarked}
                      onClick={handleBookmarkJiaobei}
                      className="text-xs font-medium text-[#595047] hover:text-[#B83B2A] disabled:text-[#3F6B4E]"
                    >
                      {jiaobeiBookmarked ? '已記入手札' : '僅記錄結果至手札'}
                    </button>
                    <button
                      type="button"
                      onClick={onOpenSettings}
                      className="inline-flex items-center gap-1 font-medium text-[#B83B2A] hover:underline"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      設定 API Key 解筊
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
