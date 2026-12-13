import { useMemo, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  KeyRound,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import type {
  AiSettings,
  DailyAlmanac,
  FiveElement,
  UserProfile,
} from '../types';
import { calculateBaZiChart } from '../lib/baziEngine';
import { FIVE_ELEMENT_META } from '../lib/traditional';
import { streamRelationshipGuide } from '../lib/geminiService';
import { SimpleMarkdown } from './SimpleMarkdown';

interface RelationshipViewProps {
  profiles: UserProfile[];
  activeProfileId: string;
  almanac: DailyAlmanac;
  aiSettings: AiSettings;
  onAddProfile: () => void;
  onBookmarkToJournal: (payload: {
    title: string;
    category: 'relationship';
    content: string;
  }) => void;
  onOpenSettings: () => void;
}

const RELATION_ROLES = ['伴侶／曖昧對象', '摯友', '職場同事／夥伴', '主管／上下屬', '家人'];
const ELEMENTS_ORDER: FiveElement[] = ['木', '火', '土', '金', '水'];

export function RelationshipView({
  profiles,
  activeProfileId,
  almanac,
  aiSettings,
  onAddProfile,
  onBookmarkToJournal,
  onOpenSettings,
}: RelationshipViewProps) {
  const [profileAId, setProfileAId] = useState(activeProfileId);
  const [profileBId, setProfileBId] = useState(
    profiles.find((p) => p.id !== activeProfileId)?.id ?? '',
  );
  const [relationType, setRelationType] = useState(RELATION_ROLES[0]);
  const [focusTopic, setFocusTopic] = useState('');
  const [guideText, setGuideText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [bookmarked, setBookmarked] = useState(false);

  const profileA = profiles.find((p) => p.id === profileAId) ?? profiles[0];
  const profileB =
    profiles.find((p) => p.id === profileBId && p.id !== profileA?.id) ??
    profiles.find((p) => p.id !== profileA?.id) ??
    null;

  const chartA = useMemo(
    () => (profileA ? calculateBaZiChart(profileA) : null),
    [profileA],
  );
  const chartB = useMemo(
    () => (profileB ? calculateBaZiChart(profileB) : null),
    [profileB],
  );

  const handleGenerate = async () => {
    if (!profileA || !profileB || !chartA || !chartB || loading) return;
    if (!aiSettings.apiKey.trim()) {
      onOpenSettings();
      return;
    }

    setError('');
    setGuideText('');
    setBookmarked(false);
    setLoading(true);
    try {
      await streamRelationshipGuide({
        profileA,
        chartA,
        profileB,
        chartB,
        relationType,
        focusTopic,
        almanac,
        settings: aiSettings,
        onDelta: (chunk) => setGuideText((prev) => prev + chunk),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4DBCD] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#3A5E75]" />
              <h2 className="font-serif-tc text-2xl font-semibold text-[#231F1D]">
                多人命盤對照・相處溝通指南
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#6E655B]">
              從五行性格互補切入，了解彼此的溝通節奏與合作方式，而不是宿命論的配對打分
            </p>
          </div>
          <button
            type="button"
            onClick={onAddProfile}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#231F1D] hover:border-[#B83B2A]"
          >
            <Plus className="h-3.5 w-3.5" />
            新增對象命盤
          </button>
        </div>

        {profiles.length < 2 ? (
          <div className="py-12 text-center">
            <p className="font-serif-tc text-lg font-medium text-[#231F1D]">
              目前只有 1 組命盤書籤
            </p>
            <p className="mt-1.5 text-sm text-[#6E655B]">
              新增伴侶、家人、好友或工作夥伴的生辰（同樣支援不知道時辰的三柱論命），就能對照雙方五行並產生專屬相處指南。
            </p>
            <button
              type="button"
              onClick={onAddProfile}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#231F1D] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A3330]"
            >
              <Plus className="h-4 w-4" />
              新增第二組命盤
            </button>
          </div>
        ) : (
          <div className="mt-5 space-y-5">
            {/* Selectors */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-[#595047] mb-1">
                  甲方命盤
                </label>
                <select
                  value={profileA?.id ?? ''}
                  onChange={(e) => setProfileAId(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                >
                  {profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}（{p.relation || '書籤'}）
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#595047] mb-1">
                  乙方命盤
                </label>
                <select
                  value={profileB?.id ?? ''}
                  onChange={(e) => setProfileBId(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                >
                  {profiles
                    .filter((p) => p.id !== profileA?.id)
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}（{p.relation || '書籤'}）
                      </option>
                    ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#595047] mb-1">
                  彼此關係
                </label>
                <select
                  value={relationType}
                  onChange={(e) => setRelationType(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                >
                  {RELATION_ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Instant Side-by-Side Comparison (Zero AI) */}
            {profileA && profileB && chartA && chartB && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  { p: profileA, c: chartA, tag: '甲方' },
                  { p: profileB, c: chartB, tag: '乙方' },
                ].map(({ p, c, tag }) => (
                  <div
                    key={p.id}
                    className="rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-[11px] text-[#7A7268]">{tag}</span>
                        <h3 className="font-serif-tc text-base font-semibold text-[#231F1D]">
                          {p.name} · 日主「{c.dayMaster}」{c.dayMasterElement}
                        </h3>
                      </div>
                      <span className="rounded-full bg-[#EFE7DA] px-2.5 py-0.5 text-[11px] text-[#595047]">
                        屬{c.zodiac} · {c.isThreePillars ? '三柱' : '四柱'}
                      </span>
                    </div>

                    <div className="mt-3 flex gap-1.5">
                      {c.pillars.map((pl) => (
                        <div
                          key={pl.label}
                          className={`flex-1 rounded-lg border py-1.5 text-center text-xs ${
                            pl.isUnknown
                              ? 'border-dashed border-[#D2C6B4] text-[#9B9185]'
                              : 'border-[#E4DBCD] bg-[#FFFDF9] text-[#231F1D]'
                          }`}
                        >
                          <div className="text-[10px] text-[#8A8075]">{pl.label}</div>
                          <div className="font-serif-tc font-semibold">
                            {pl.gan}
                            {pl.zhi}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-[11px]">
                      {ELEMENTS_ORDER.map((el) => (
                        <span
                          key={el}
                          className="rounded px-1.5 py-0.5 font-medium"
                          style={{
                            backgroundColor: FIVE_ELEMENT_META[el].bg,
                            color: FIVE_ELEMENT_META[el].color,
                          }}
                        >
                          {el} {c.elementCounts[el]}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* AI Prompt Trigger */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <input
                type="text"
                value={focusTopic}
                onChange={(e) => setFocusTopic(e.target.value)}
                placeholder="（選填）有特別想了解的互動主題嗎？例如：意見不合時怎麼溝通、合作分工怎麼搭配"
                className="flex-1 rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
              />
              {aiSettings.apiKey ? (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleGenerate()}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#231F1D] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A3330] disabled:opacity-50"
                >
                  <Sparkles className="h-4 w-4" />
                  {loading ? '推演中…' : '生成雙人相處指南'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#B83B2A] px-4 py-2.5 text-sm font-medium text-[#FAF7F2]"
                >
                  <KeyRound className="h-4 w-4" />
                  填 API Key 生成指南
                </button>
              )}
            </div>

            {error && (
              <div className="rounded-xl border border-[#B83B2A]/25 bg-[#B83B2A]/6 px-4 py-3 text-xs text-[#8D2C1E]">
                {error}
              </div>
            )}

            {guideText && (
              <div className="rounded-2xl border border-[#E4DBCD] bg-[#FAF7F2] p-5">
                <SimpleMarkdown content={guideText} />
                {!loading && profileA && profileB && (
                  <div className="mt-4 flex justify-end border-t border-[#E4DBCD]/80 pt-3">
                    <button
                      type="button"
                      disabled={bookmarked}
                      onClick={() => {
                        onBookmarkToJournal({
                          title: `相處指南・${profileA.name} × ${profileB.name}（${relationType}）`,
                          category: 'relationship',
                          content: guideText,
                        });
                        setBookmarked(true);
                      }}
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        bookmarked
                          ? 'text-[#3F6B4E]'
                          : 'text-[#6E655B] hover:text-[#B83B2A]'
                      }`}
                    >
                      {bookmarked ? (
                        <>
                          <BookmarkCheck className="h-3.5 w-3.5" />
                          已收藏至手札
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="h-3.5 w-3.5" />
                          收藏此指南至手札
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
