import React, { useMemo, useRef, useState } from 'react';
import {
  BookMarked,
  Download,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  JournalCategory,
  JournalEntry,
  JournalReviewStatus,
} from '../types';
import { SimpleMarkdown } from './SimpleMarkdown';

interface JournalViewProps {
  entries: JournalEntry[];
  activeProfileName: string;
  todayDateStr: string;
  onAddEntry: (entry: JournalEntry) => void;
  onUpdateEntry: (id: string, patch: Partial<JournalEntry>) => void;
  onDeleteEntry: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => { ok: boolean; message: string };
}

const CATEGORY_LABELS: Record<JournalCategory, string> = {
  consult: '清談問事',
  decision: '抉擇分析',
  lot: '每日一籤',
  divination: '八卦擲筊',
  fortune: '今日運勢',
  monthly: '流月運勢',
  relationship: '相處指南',
  note: '隨手筆記',
};

const STATUS_META: Record<
  JournalReviewStatus,
  { label: string; className: string }
> = {
  pending: {
    label: '尚未覆盤',
    className: 'bg-[#F3EDE2] text-[#6E655B]',
  },
  helpful: {
    label: '很有啟發',
    className: 'bg-[#3A5E75]/12 text-[#2E4D61]',
  },
  verified: {
    label: '事後應驗',
    className: 'bg-[#3F6B4E]/12 text-[#2F533C]',
  },
  archived: {
    label: '封存參考',
    className: 'bg-[#E8E0D4] text-[#7A7268]',
  },
};

export function JournalView({
  entries,
  activeProfileName,
  todayDateStr,
  onAddEntry,
  onUpdateEntry,
  onDeleteEntry,
  onExportBackup,
  onImportBackup,
}: JournalViewProps) {
  const [filterCat, setFilterCat] = useState<'all' | JournalCategory>('all');
  const [query, setQuery] = useState('');
  const [showNewNote, setShowNewNote] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [backupNotice, setBackupNotice] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries
      .filter((e) => (filterCat === 'all' ? true : e.category === filterCat))
      .filter((e) => {
        if (!q) return true;
        return (
          e.title.toLowerCase().includes(q) ||
          e.content.toLowerCase().includes(q) ||
          e.note.toLowerCase().includes(q) ||
          e.profileName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [entries, filterCat, query]);

  const handleCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() && !newContent.trim()) return;
    onAddEntry({
      id: `journal-${Date.now()}`,
      title: newTitle.trim() || `${todayDateStr} 日常隨筆`,
      category: 'note',
      content: newContent.trim(),
      profileName: activeProfileName,
      dateStr: todayDateStr,
      createdAt: Date.now(),
      note: '',
      reviewStatus: 'pending',
    });
    setNewTitle('');
    setNewContent('');
    setShowNewNote(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const res = onImportBackup(text);
      setBackupNotice(res);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header + Backup Bar */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E4DBCD] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <BookMarked className="h-5 w-5 text-[#9A6F43]" />
              <h2 className="font-serif-tc text-2xl font-semibold text-[#231F1D]">
                素箋手札・問事收藏與覆盤
              </h2>
            </div>
            <p className="mt-1 text-sm text-[#6E655B]">
              收藏重要的 AI 問事、抉擇分析、今日運勢與靈籤，幾週後回來記錄結果，累積自己的決策手記
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNewNote((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#231F1D] px-3.5 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#3A3330]"
            >
              <Plus className="h-3.5 w-3.5" />
              新增手札筆記
            </button>
            <button
              type="button"
              onClick={() => {
                onExportBackup();
                setBackupNotice({
                  ok: true,
                  message: '已匯出 JSON 備份檔（包含命盤、手札、待辦與靈籤紀錄，不含 API Key）。',
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#231F1D] hover:border-[#B83B2A]"
            >
              <Download className="h-3.5 w-3.5" />
              匯出備份
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2 text-xs font-medium text-[#231F1D] hover:border-[#B83B2A]"
            >
              <Upload className="h-3.5 w-3.5" />
              匯入還原
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        <div className="mt-3.5 flex items-center gap-2 text-xs text-[#6E655B]">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#3F6B4E]" />
          <span>
            JSON 備份涵蓋所有命盤書籤、手札覆盤、每日待辦與抽籤紀錄，方便跨裝置移轉；為確保安全，備份檔<strong className="text-[#231F1D]">絕不包含</strong>你的 Gemini API Key。
          </span>
        </div>

        {backupNotice && (
          <div
            className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs ${
              backupNotice.ok
                ? 'border border-[#3F6B4E]/25 bg-[#3F6B4E]/8 text-[#2F533C]'
                : 'border border-[#B83B2A]/25 bg-[#B83B2A]/8 text-[#8D2C1E]'
            }`}
          >
            {backupNotice.message}
          </div>
        )}

        {/* Quick Manual Note Form */}
        {showNewNote && (
          <form
            onSubmit={handleCreateNote}
            className="mt-4 space-y-3 rounded-xl border border-[#E4DBCD] bg-[#FAF7F2] p-4"
          >
            <div className="font-serif-tc text-sm font-semibold text-[#231F1D]">
              寫一則日常決策或心情手札
            </div>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="標題（例如：關於今年轉職的想法整理）"
              className="w-full rounded-xl border border-[#DDD3C3] bg-[#FFFDF9] px-3 py-2 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
            />
            <textarea
              rows={3}
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="記下當下的想法、決定或想之後回顧的重點…"
              className="w-full resize-none rounded-xl border border-[#DDD3C3] bg-[#FFFDF9] px-3 py-2 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewNote(false)}
                className="rounded-lg border border-[#DDD3C3] px-3 py-1.5 text-xs text-[#6E655B]"
              >
                取消
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#231F1D] px-4 py-1.5 text-xs font-medium text-[#FAF7F2]"
              >
                儲存手札
              </button>
            </div>
          </form>
        )}

        {/* Filters & Search */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                'all',
                'consult',
                'decision',
                'lot',
                'divination',
                'fortune',
                'monthly',
                'relationship',
                'note',
              ] as const
            ).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    filterCat === cat
                      ? 'bg-[#231F1D] text-[#FAF7F2]'
                      : 'border border-[#E4DBCD] bg-[#FAF7F2] text-[#6E655B] hover:text-[#231F1D]'
                  }`}
                >
                  {cat === 'all' ? `全部 (${entries.length})` : CATEGORY_LABELS[cat]}
                </button>
              ),
            )}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8A8075]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜尋手札或覆盤心得…"
              className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] py-1.5 pl-8 pr-3 text-xs text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Entries List */}
      {filtered.length === 0 ? (
        <section className="paper-card rounded-2xl p-10 text-center">
          <p className="font-serif-tc text-lg font-medium text-[#231F1D]">
            {entries.length === 0 ? '手札還是空白的' : '找不到符合條件的手札'}
          </p>
          <p className="mt-1.5 text-xs text-[#7A7268]">
            在「清談問事」、「每日一籤」、「今日運勢」或「相處指南」點擊「收藏至手札」，或點上方「新增手札筆記」開始累積。
          </p>
        </section>
      ) : (
        <div className="space-y-4">
          {filtered.map((entry) => {
            const statusMeta = STATUS_META[entry.reviewStatus];
            return (
              <article
                key={entry.id}
                className="paper-card rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E4DBCD]/80 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#F3EDE2] px-2 py-0.5 text-[11px] font-medium text-[#595047]">
                        {CATEGORY_LABELS[entry.category]}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${statusMeta.className}`}
                      >
                        {statusMeta.label}
                      </span>
                      <span className="text-xs text-[#8A8075]">
                        {entry.dateStr} · {entry.profileName}
                      </span>
                    </div>
                    <h3 className="font-serif-tc mt-2 text-lg font-semibold text-[#231F1D]">
                      {entry.title}
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteEntry(entry.id)}
                    className="rounded-lg p-1.5 text-[#9B9185] hover:bg-[#B83B2A]/10 hover:text-[#B83B2A]"
                    aria-label="刪除手札"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="max-h-72 overflow-y-auto rounded-xl border border-[#E4DBCD]/70 bg-[#FAF7F2] p-4">
                  <SimpleMarkdown content={entry.content} />
                </div>

                {/* Review / Reflection Box */}
                <div className="rounded-xl border border-[#E4DBCD] bg-[#FFFDF9] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-serif-tc text-xs font-semibold text-[#9A6F43]">
                      事後覆盤與備註
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(STATUS_META) as JournalReviewStatus[]).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              onUpdateEntry(entry.id, { reviewStatus: st })
                            }
                            className={`rounded-md px-2 py-0.5 text-[11px] transition-colors ${
                              entry.reviewStatus === st
                                ? 'bg-[#231F1D] text-[#FAF7F2]'
                                : 'bg-[#FAF7F2] text-[#6E655B] hover:bg-[#EFE7DA]'
                            }`}
                          >
                            {STATUS_META[st].label}
                          </button>
                        ),
                      )}
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={entry.note}
                    onChange={(e) =>
                      onUpdateEntry(entry.id, { note: e.target.value })
                    }
                    placeholder="記下實際結果或幾天後的回顧心得（自動儲存在本機）…"
                    className="w-full resize-none rounded-lg border border-[#E4DBCD] bg-[#FAF7F2] px-3 py-2 text-xs text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
