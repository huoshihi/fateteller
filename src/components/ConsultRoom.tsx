import React, { useEffect, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  KeyRound,
  MessageSquareText,
  RotateCcw,
  Scale,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  AiSettings,
  BaZiChart,
  ChatMessage,
  DailyAlmanac,
  JournalCategory,
  UserProfile,
} from '../types';
import { streamConsultationReply } from '../lib/geminiService';
import { SimpleMarkdown } from './SimpleMarkdown';

interface ConsultRoomProps {
  profile: UserProfile;
  chart: BaZiChart;
  almanac: DailyAlmanac;
  aiSettings: AiSettings;
  prefillPrompt?: string;
  onConsumePrefill?: () => void;
  onBookmarkToJournal: (payload: {
    title: string;
    category: JournalCategory;
    content: string;
  }) => void;
  onOpenSettings: () => void;
}

const QUICK_PROMPTS = [
  '近期在工作或職涯上，適合主動求變還是穩紮穩打？',
  '這段時間在人際與感情互動上，我最容易忽略哪個盲點？',
  '最近有一筆想花的開銷／投資，從命盤來看我該保守還是進攻？',
  '今天如果要做一個重要決定，什麼心態與節奏最有利於我？',
];

export function ConsultRoom({
  profile,
  chart,
  almanac,
  aiSettings,
  prefillPrompt,
  onConsumePrefill,
  onBookmarkToJournal,
  onOpenSettings,
}: ConsultRoomProps) {
  const [subMode, setSubMode] = useState<'chat' | 'decision'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [savedMsgIds, setSavedMsgIds] = useState<Record<string, boolean>>({});
  const [interactionId, setInteractionId] = useState<string | undefined>(undefined);
  const [inputText, setInputText] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState('');

  // Decision helper form fields
  const [decisionTopic, setDecisionTopic] = useState('');
  const [optionA, setOptionA] = useState('');
  const [optionB, setOptionB] = useState('');
  const [decisionConcern, setDecisionConcern] = useState('');

  const bottomRef = useRef<HTMLDivElement>(null);

  // Reset conversation thread when switching profile
  useEffect(() => {
    setMessages([]);
    setInteractionId(undefined);
    setError('');
  }, [profile.id]);

  useEffect(() => {
    if (prefillPrompt) {
      setSubMode('chat');
      setInputText(prefillPrompt);
      onConsumePrefill?.();
    }
  }, [prefillPrompt, onConsumePrefill]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  const sendMessage = async (prompt: string, isDecision = false) => {
    const trimmed = prompt.trim();
    if (!trimmed || streaming) return;
    if (!aiSettings.apiKey.trim()) {
      onOpenSettings();
      return;
    }

    setError('');
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
      isDecision,
    };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg, assistantPlaceholder]);
    setInputText('');
    setStreaming(true);

    try {
      const { interactionId: nextId } = await streamConsultationReply({
        profile,
        chart,
        almanac,
        settings: aiSettings,
        prompt: trimmed,
        previousInteractionId: interactionId,
        onDelta: (chunk) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + chunk } : m,
            ),
          );
        },
      });
      if (nextId) setInteractionId(nextId);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : String(err);
      setError(errMsg);
      setMessages((prev) => prev.filter((m) => m.id !== assistantId || m.content));
    } finally {
      setStreaming(false);
    }
  };

  const handleDecisionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!decisionTopic.trim() || !optionA.trim()) return;

    const structuredPrompt = optionB.trim()
      ? `【抉擇小幫手・二選一】
情境：${decisionTopic.trim()}
選項 A：${optionA.trim()}
選項 B：${optionB.trim()}
${decisionConcern.trim() ? `我最在意的考量：${decisionConcern.trim()}` : ''}

請結合我的八字性格特質與今日／近期流日氣場，客觀分析選項 A 與選項 B 的利弊、我可能忽略的盲點，以及建議的行動節奏。`
      : `【抉擇小幫手・行動時機評估】
情境：${decisionTopic.trim()}
打算採取的行動：${optionA.trim()}
${decisionConcern.trim() ? `我最在意的考量：${decisionConcern.trim()}` : ''}

請結合我的八字性格特質與今日／近期流日氣場，評估這個行動的利弊、適合推進的時機，以及該注意哪些細節。`;

    setSubMode('chat');
    setDecisionTopic('');
    setOptionA('');
    setOptionB('');
    setDecisionConcern('');
    void sendMessage(structuredPrompt, true);
  };

  const handleReset = () => {
    setMessages([]);
    setInteractionId(undefined);
    setError('');
  };

  return (
    <div className="space-y-5">
      {/* Header & Mode Switch */}
      <section className="paper-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <MessageSquareText className="h-5 w-5 text-[#B83B2A]" />
              <h2 className="font-serif-tc text-2xl font-semibold text-[#231F1D]">
                素箋清談・問事解惑
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#6E655B]">
              自動帶入「{profile.name}」{chart.isThreePillars ? '三柱命盤（不臆測時柱）' : '四柱命盤'}與今日 {almanac.ganZhiDay} 流日 · 模型：{aiSettings.model}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] p-1 text-xs">
              <button
                type="button"
                onClick={() => setSubMode('chat')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors ${
                  subMode === 'chat'
                    ? 'bg-[#231F1D] text-[#FAF7F2]'
                    : 'text-[#6E655B] hover:text-[#231F1D]'
                }`}
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                自由問事
              </button>
              <button
                type="button"
                onClick={() => setSubMode('decision')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors ${
                  subMode === 'decision'
                    ? 'bg-[#B83B2A] text-[#FAF7F2]'
                    : 'text-[#6E655B] hover:text-[#231F1D]'
                }`}
              >
                <Scale className="h-3.5 w-3.5" />
                抉擇小幫手
              </button>
            </div>

            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-xl border border-[#DDD3C3] px-3 py-2 text-xs text-[#6E655B] hover:bg-[#F3EDE2]"
                title="開啟新話題"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                新話題
              </button>
            )}
          </div>
        </div>

        {!aiSettings.apiKey && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#B83B2A]/25 bg-[#FAF4EB] px-4 py-3 text-xs text-[#595047]">
            <span>
              使用 AI 問事與抉擇小幫手前，請先填入你自己的 Gemini API Key（僅存於瀏覽器本機）。
            </span>
            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#231F1D] px-3 py-1.5 text-xs font-medium text-[#FAF7F2]"
            >
              <KeyRound className="h-3.5 w-3.5" />
              設定 API Key
            </button>
          </div>
        )}
      </section>

      {/* Decision Helper Mode */}
      {subMode === 'decision' && (
        <section className="paper-card rounded-2xl p-5 sm:p-6">
          <div className="border-b border-[#E4DBCD] pb-3">
            <h3 className="font-serif-tc text-lg font-semibold text-[#231F1D]">
              抉擇小幫手（二選一 ／ 行動時機評估）
            </h3>
            <p className="mt-0.5 text-xs text-[#6E655B]">
              把正在猶豫的選項寫下來，AI 會從你的日主性格盲點與近期流日氣場，幫你冷靜拆解利弊
            </p>
          </div>

          <form onSubmit={handleDecisionSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#595047] mb-1">
                目前面臨的決定或情境 *
              </label>
              <input
                type="text"
                required
                value={decisionTopic}
                onChange={(e) => setDecisionTopic(e.target.value)}
                placeholder="例如：收到新公司錄取通知，猶豫要不要年後轉職／這週想跟主管談加薪"
                className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-[#595047] mb-1">
                  選項 A（或打算做的行動）*
                </label>
                <input
                  type="text"
                  required
                  value={optionA}
                  onChange={(e) => setOptionA(e.target.value)}
                  placeholder="例如：接受新工作，薪資漲 15% 但通勤較遠"
                  className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#595047] mb-1">
                  選項 B（選填，留空則評估單一行動）
                </label>
                <input
                  type="text"
                  value={optionB}
                  onChange={(e) => setOptionB(e.target.value)}
                  placeholder="例如：留在原公司，穩定但成長空間有限"
                  className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#595047] mb-1">
                你最在意或擔心的點（選填）
              </label>
              <input
                type="text"
                value={decisionConcern}
                onChange={(e) => setDecisionConcern(e.target.value)}
                placeholder="例如：擔心適應期壓力太大、希望能兼顧生活品質"
                className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={streaming || !decisionTopic.trim() || !optionA.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#B83B2A] px-5 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#9E3122] disabled:opacity-50"
              >
                <Sparkles className="h-4 w-4" />
                開始結合命盤分析
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Conversation Feed */}
      <section className="paper-card flex min-h-[420px] flex-col rounded-2xl p-5">
        <div className="flex-1 space-y-4 overflow-y-auto pr-1">
          {messages.length === 0 ? (
            <div className="py-8 text-center">
              <p className="font-serif-tc text-lg font-medium text-[#231F1D]">
                有什麼想釐清的事嗎？
              </p>
              <p className="mt-1 text-xs text-[#7A7268]">
                你可以直接輸入問題，或點選下方日常情境開始對談（支援多輪追問）
              </p>
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 max-w-2xl mx-auto">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendMessage(q)}
                    className="rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-3.5 text-left text-xs leading-relaxed text-[#4A423B] hover:border-[#B83B2A]/60 hover:bg-[#FAF4EB] transition-colors"
                  >
                    「{q}」
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, msgIdx) => {
              const prevUserMsg =
                msg.role === 'assistant' && msgIdx > 0 ? messages[msgIdx - 1] : null;
              const isSaved = Boolean(savedMsgIds[msg.id]);

              return (
                <div
                  key={msg.id}
                  className={`flex ${
                    msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3.5 ${
                      msg.role === 'user'
                        ? 'bg-[#231F1D] text-[#FAF7F2]'
                        : 'border border-[#E4DBCD] bg-[#FAF7F2] text-[#231F1D]'
                    }`}
                  >
                    {msg.role === 'user' ? (
                      <div className="whitespace-pre-wrap text-sm leading-relaxed">
                        {msg.isDecision && (
                          <span className="mb-1.5 inline-block rounded bg-[#B83B2A] px-2 py-0.5 text-[10px] font-medium text-white">
                            抉擇小幫手
                          </span>
                        )}
                        <div>{msg.content}</div>
                      </div>
                    ) : msg.content ? (
                      <div>
                        <SimpleMarkdown content={msg.content} />
                        {!streaming && (
                          <div className="mt-3 flex justify-end border-t border-[#E4DBCD]/70 pt-2">
                            <button
                              type="button"
                              disabled={isSaved}
                              onClick={() => {
                                const isDecisionReply = Boolean(prevUserMsg?.isDecision);
                                const rawQ = prevUserMsg?.content.split('\n')[0] ?? '問事紀錄';
                                const shortTitle =
                                  rawQ.length > 24 ? `${rawQ.slice(0, 24)}…` : rawQ;
                                const combined = prevUserMsg
                                  ? `**提問**：\n${prevUserMsg.content}\n\n### AI 解析\n${msg.content}`
                                  : msg.content;
                                onBookmarkToJournal({
                                  title: isDecisionReply
                                    ? `抉擇分析・${shortTitle.replace(/^【.*?】/, '') || '選項評估'}`
                                    : `問事・${shortTitle}`,
                                  category: isDecisionReply ? 'decision' : 'consult',
                                  content: combined,
                                });
                                setSavedMsgIds((prev) => ({ ...prev, [msg.id]: true }));
                              }}
                              className={`inline-flex items-center gap-1 text-[11px] font-medium transition-colors ${
                                isSaved
                                  ? 'text-[#3F6B4E]'
                                  : 'text-[#7A7268] hover:text-[#B83B2A]'
                              }`}
                            >
                              {isSaved ? (
                                <>
                                  <BookmarkCheck className="h-3.5 w-3.5" />
                                  已收藏至手札
                                </>
                              ) : (
                                <>
                                  <BookmarkPlus className="h-3.5 w-3.5" />
                                  收藏至手札
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-[#7A7268]">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-[#B83B2A]" />
                        正在觀盤思索中…
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {error && (
          <div className="mt-3 rounded-xl border border-[#B83B2A]/25 bg-[#B83B2A]/6 px-3.5 py-2.5 text-xs text-[#8D2C1E]">
            {error}
          </div>
        )}

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(inputText);
          }}
          className="mt-4 flex items-end gap-2.5 border-t border-[#E4DBCD] pt-4"
        >
          <textarea
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void sendMessage(inputText);
              }
            }}
            placeholder="輸入你想問的事（例如：最近工作好累，該休息還是再撐一下？）Enter 送出，Shift+Enter 換行"
            className="flex-1 resize-none rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
          />
          <button
            type="submit"
            disabled={streaming || !inputText.trim()}
            className="inline-flex h-11 items-center gap-1.5 rounded-xl bg-[#231F1D] px-4 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A3330] disabled:opacity-45 transition-colors"
          >
            <Send className="h-4 w-4" />
            送出
          </button>
        </form>
      </section>
    </div>
  );
}
