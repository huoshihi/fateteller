import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  ListTodo,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  DailyAlmanac,
  DailyTodoItem,
  HourlyFortune,
  TodoCategory,
} from '../types';

interface DailyTodoCardProps {
  almanac: DailyAlmanac;
  todos: DailyTodoItem[];
  onAddTodo: (item: DailyTodoItem) => void;
  onToggleTodo: (id: string) => void;
  onDeleteTodo: (id: string) => void;
  onAskAiPlan: (prompt: string) => void;
}

const TODO_CATEGORIES: Array<{
  id: TodoCategory;
  label: string;
  yiKeywords: string[];
  jiKeywords: string[];
}> = [
  {
    id: 'work',
    label: '工作・開會',
    yiKeywords: ['開市', '赴任', '立券', '交易', '訂盟', '掛匾'],
    jiKeywords: ['詞訟', '開市'],
  },
  {
    id: 'social',
    label: '溝通・約見',
    yiKeywords: ['會親友', '訂盟', '出行', '嫁娶', '祈福'],
    jiKeywords: ['詞訟'],
  },
  {
    id: 'finance',
    label: '理財・採購',
    yiKeywords: ['納財', '交易', '立券', '置產', '開市'],
    jiKeywords: ['開市', '交易', '破屋'],
  },
  {
    id: 'home',
    label: '居家・整理',
    yiKeywords: ['掃舍', '移徙', '入宅', '安床', '修造', '沐浴'],
    jiKeywords: ['動土', '移徙'],
  },
  {
    id: 'study',
    label: '學習・創作',
    yiKeywords: ['祈福', '沐浴', '裁衣', '開光', '會親友'],
    jiKeywords: [],
  },
  {
    id: 'self',
    label: '生活・休養',
    yiKeywords: ['沐浴', '理髮', '求醫', '治病', '出行', '解除'],
    jiKeywords: ['出行', '理髮'],
  },
];

function getCategoryMeta(id: TodoCategory) {
  return TODO_CATEGORIES.find((c) => c.id === id) ?? TODO_CATEGORIES[0];
}

function getBestAuspiciousSlot(
  timeline: HourlyFortune[],
  currentHour: number,
): HourlyFortune | undefined {
  // Prefer an upcoming daytime/evening 吉時 that doesn't clash with the user
  const upcoming = timeline.find(
    (s) =>
      s.luck === '吉' &&
      !s.clashesWithUser &&
      s.endHour >= currentHour &&
      s.startHour >= 7 &&
      s.startHour <= 21,
  );
  if (upcoming) return upcoming;
  return (
    timeline.find(
      (s) => s.luck === '吉' && !s.clashesWithUser && s.startHour >= 7 && s.startHour <= 21,
    ) ?? timeline.find((s) => s.luck === '吉' && !s.clashesWithUser)
  );
}

export function DailyTodoCard({
  almanac,
  todos,
  onAddTodo,
  onToggleTodo,
  onDeleteTodo,
  onAskAiPlan,
}: DailyTodoCardProps) {
  const [text, setText] = useState('');
  const [category, setCategory] = useState<TodoCategory>('work');
  const [selectedSlot, setSelectedSlot] = useState<string>('auto');

  const currentHour = useMemo(() => new Date().getHours(), []);
  const todayTodos = useMemo(
    () => todos.filter((t) => t.dateStr === almanac.dateStr),
    [todos, almanac.dateStr],
  );
  const completedCount = todayTodos.filter((t) => t.done).length;

  const auspiciousSlots = useMemo(
    () =>
      almanac.hourlyTimeline.filter(
        (s) => s.luck === '吉' && !s.clashesWithUser && s.startHour >= 5 && s.startHour <= 22,
      ),
    [almanac.hourlyTimeline],
  );

  const bestSlot = useMemo(
    () => getBestAuspiciousSlot(almanac.hourlyTimeline, currentHour),
    [almanac.hourlyTimeline, currentHour],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    const slotLabel =
      selectedSlot === 'auto'
        ? bestSlot
          ? `${bestSlot.shichen} ${bestSlot.timeRange}`
          : undefined
        : selectedSlot === 'none'
        ? undefined
        : selectedSlot;

    onAddTodo({
      id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateStr: almanac.dateStr,
      text: trimmed,
      category,
      pinnedSlotLabel: slotLabel,
      done: false,
      createdAt: Date.now(),
    });
    setText('');
  };

  const getAlmanacAlignment = (catId: TodoCategory) => {
    const meta = getCategoryMeta(catId);
    const hitYi = meta.yiKeywords.find((kw) => almanac.yi.includes(kw));
    if (hitYi) {
      return {
        type: 'yi' as const,
        label: `契合今日宜「${hitYi}」`,
      };
    }
    const hitJi = meta.jiKeywords.find((kw) => almanac.ji.includes(kw));
    if (hitJi) {
      return {
        type: 'ji' as const,
        label: `今日忌「${hitJi}」・宜細心確認`,
      };
    }
    return null;
  };

  const handleAskAiPace = () => {
    const pending = todayTodos.filter((t) => !t.done);
    const listText =
      pending.length > 0
        ? pending
            .map(
              (t, idx) =>
                `${idx + 1}. [${getCategoryMeta(t.category).label}] ${t.text}${
                  t.pinnedSlotLabel ? `（預計時段：${t.pinnedSlotLabel}）` : ''
                }`,
            )
            .join('\n')
        : '目前尚未列出具體待辦，請依今日流日與吉時給我上午／下午／晚上的行動節奏建議。';

    const goodSlotsText = auspiciousSlots
      .map((s) => `${s.shichen}（${s.timeRange}）`)
      .join('、');

    onAskAiPlan(
      `這是我今天（${almanac.displayDate} ${almanac.ganZhiDay}日）預計要做的事：\n${listText}\n\n今日對我而言不沖本命的吉時有：${
        goodSlotsText || '請依平順時段安排'
      }。\n請結合我的八字與今日氣場，幫我排一個務實的上午／下午／晚上執行順序，並提醒哪件事最需要多留神。`,
    );
  };

  return (
    <section className="paper-card rounded-2xl p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4DBCD] pb-3.5">
        <div className="flex items-center gap-2">
          <ListTodo className="h-4.5 w-4.5 text-[#B83B2A]" />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-serif-tc text-lg font-semibold text-[#231F1D]">
                今日待辦・順時而行
              </h3>
              {todayTodos.length > 0 && (
                <span className="rounded-full bg-[#F3EDE2] px-2 py-0.5 text-[11px] font-medium text-[#595047]">
                  已完成 {completedCount} / {todayTodos.length}
                </span>
              )}
            </div>
            <p className="text-xs text-[#7A7268]">
              記錄今天要做的事，自動對應不沖本命的現代吉時與老黃曆宜忌提醒
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAskAiPace}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-1.5 text-xs font-medium text-[#231F1D] hover:border-[#B83B2A] hover:text-[#B83B2A] transition-colors"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#B83B2A]" />
          請 AI 排今日節奏
        </button>
      </div>

      {/* Add Task Form */}
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="輸入今天要做的事（例如：寄出專案提案、整理房間、約談合作細節）"
            className="flex-1 rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#231F1D] px-4 py-2.5 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A3330] disabled:opacity-45 transition-colors"
          >
            <Plus className="h-4 w-4" />
            加入今日清單
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {TODO_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`rounded-lg px-2.5 py-1 text-xs transition-colors ${
                  category === cat.id
                    ? 'bg-[#B83B2A]/12 font-medium text-[#B83B2A] border border-[#B83B2A]/30'
                    : 'bg-[#FAF7F2] text-[#6E655B] border border-[#E4DBCD] hover:text-[#231F1D]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs text-[#6E655B]">
            <Clock className="h-3.5 w-3.5 text-[#3F6B4E]" />
            <select
              value={selectedSlot}
              onChange={(e) => setSelectedSlot(e.target.value)}
              className="rounded-lg border border-[#DDD3C3] bg-[#FAF7F2] px-2.5 py-1 text-xs text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
            >
              <option value="auto">
                自動建議吉時{bestSlot ? `（${bestSlot.shichen} ${bestSlot.timeRange}）` : ''}
              </option>
              {auspiciousSlots.map((s) => (
                <option key={s.index} value={`${s.shichen} ${s.timeRange}`}>
                  吉時・{s.shichen}（{s.timeRange}）
                </option>
              ))}
              <option value="none">不指定時段</option>
            </select>
          </div>
        </div>
      </form>

      {/* Task List */}
      <div className="mt-4 space-y-2">
        {todayTodos.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#DDD3C3] bg-[#FAF7F2]/60 px-4 py-5 text-center">
            <p className="text-xs text-[#7A7268]">
              今天還沒記下待辦事項。可以快速加入一兩件重點正事：
            </p>
            <div className="mt-2.5 flex flex-wrap justify-center gap-2">
              {[
                { label: '推進今日最核心的一項工作', cat: 'work' as TodoCategory },
                { label: '主動聯絡一位重要朋友或夥伴', cat: 'social' as TodoCategory },
                { label: '整理桌面與待辦帳目', cat: 'home' as TodoCategory },
              ].map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    onAddTodo({
                      id: `todo-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                      dateStr: almanac.dateStr,
                      text: preset.label,
                      category: preset.cat,
                      pinnedSlotLabel: bestSlot
                        ? `${bestSlot.shichen} ${bestSlot.timeRange}`
                        : undefined,
                      done: false,
                      createdAt: Date.now(),
                    })
                  }
                  className="rounded-lg border border-[#E4DBCD] bg-[#FFFDF9] px-2.5 py-1 text-xs text-[#595047] hover:border-[#B83B2A] hover:text-[#B83B2A]"
                >
                  + {preset.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          todayTodos.map((item) => {
            const catMeta = getCategoryMeta(item.category);
            const align = getAlmanacAlignment(item.category);
            return (
              <div
                key={item.id}
                className={`flex items-start justify-between gap-3 rounded-xl border px-3.5 py-3 transition-all ${
                  item.done
                    ? 'border-[#E4DBCD]/70 bg-[#FAF7F2]/60 opacity-70'
                    : 'border-[#E4DBCD] bg-[#FFFDF9]'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => onToggleTodo(item.id)}
                    className="mt-0.5 shrink-0 text-[#6E655B] hover:text-[#3F6B4E]"
                    aria-label={item.done ? '標記為未完成' : '標記為已完成'}
                  >
                    {item.done ? (
                      <CheckCircle2 className="h-4.5 w-4.5 text-[#3F6B4E]" />
                    ) : (
                      <Circle className="h-4.5 w-4.5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm ${
                        item.done ? 'line-through text-[#8A8075]' : 'text-[#231F1D]'
                      }`}
                    >
                      {item.text}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="rounded bg-[#F3EDE2] px-1.5 py-0.5 text-[#595047]">
                        {catMeta.label}
                      </span>
                      {item.pinnedSlotLabel && (
                        <span className="inline-flex items-center gap-1 rounded bg-[#3F6B4E]/10 px-1.5 py-0.5 text-[#2F533C]">
                          <Clock className="h-3 w-3" />
                          建議 {item.pinnedSlotLabel}
                        </span>
                      )}
                      {align && (
                        <span
                          className={`rounded px-1.5 py-0.5 ${
                            align.type === 'yi'
                              ? 'bg-[#3F6B4E]/8 text-[#2F533C]'
                              : 'bg-[#B83B2A]/8 text-[#8D2C1E]'
                          }`}
                        >
                          {align.label}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteTodo(item.id)}
                  className="shrink-0 rounded-lg p-1 text-[#9B9185] hover:bg-[#B83B2A]/10 hover:text-[#B83B2A]"
                  aria-label="刪除待辦"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
