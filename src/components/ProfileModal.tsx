import React, { useEffect, useState } from 'react';
import { Plus, Trash2, UserCheck, X } from 'lucide-react';
import type { BirthHourCode, Gender, UserProfile } from '../types';
import { BIRTH_HOUR_OPTIONS } from '../lib/traditional';

interface ProfileModalProps {
  isOpen: boolean;
  profiles: UserProfile[];
  activeProfileId: string;
  initialMode?: 'list' | 'create' | 'edit';
  editingProfile?: UserProfile | null;
  onClose: () => void;
  onSelectProfile: (id: string) => void;
  onSaveProfile: (profile: UserProfile) => void;
  onDeleteProfile: (id: string) => void;
}

const RELATION_PRESETS = ['本人', '伴侶', '家人', '好友', '同事／夥伴'];

export function ProfileModal({
  isOpen,
  profiles,
  activeProfileId,
  initialMode = 'list',
  editingProfile = null,
  onClose,
  onSelectProfile,
  onSaveProfile,
  onDeleteProfile,
}: ProfileModalProps) {
  const [mode, setMode] = useState<'list' | 'form'>(
    initialMode === 'list' ? 'list' : 'form',
  );
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('本人');
  const [birthYear, setBirthYear] = useState(1995);
  const [birthMonth, setBirthMonth] = useState(8);
  const [birthDay, setBirthDay] = useState(15);
  const [birthHour, setBirthHour] = useState<BirthHourCode>('unknown');
  const [gender, setGender] = useState<Gender>('female');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (initialMode === 'edit' && editingProfile) {
      setMode('form');
      setEditId(editingProfile.id);
      setName(editingProfile.name);
      setRelation(editingProfile.relation || '本人');
      setBirthYear(editingProfile.birthYear);
      setBirthMonth(editingProfile.birthMonth);
      setBirthDay(editingProfile.birthDay);
      setBirthHour(editingProfile.birthHour);
      setGender(editingProfile.gender);
    } else if (initialMode === 'create') {
      setMode('form');
      setEditId(null);
      setName('');
      setRelation(profiles.length === 0 ? '本人' : '好友');
      setBirthYear(1995);
      setBirthMonth(6);
      setBirthDay(15);
      setBirthHour('unknown');
      setGender('female');
    } else {
      setMode('list');
    }
  }, [isOpen, initialMode, editingProfile, profiles.length]);

  if (!isOpen) return null;

  const startCreate = () => {
    setError('');
    setEditId(null);
    setName('');
    setRelation('好友');
    setBirthYear(1995);
    setBirthMonth(6);
    setBirthDay(15);
    setBirthHour('unknown');
    setGender('female');
    setMode('form');
  };

  const startEdit = (p: UserProfile) => {
    setError('');
    setEditId(p.id);
    setName(p.name);
    setRelation(p.relation || '本人');
    setBirthYear(p.birthYear);
    setBirthMonth(p.birthMonth);
    setBirthDay(p.birthDay);
    setBirthHour(p.birthHour);
    setGender(p.gender);
    setMode('form');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim() || '未命名命盤';
    if (birthYear < 1900 || birthYear > 2100) {
      setError('西元年份請介於 1900 至 2100 之間。');
      return;
    }
    const maxDay = new Date(birthYear, birthMonth, 0).getDate();
    if (birthDay < 1 || birthDay > maxDay) {
      setError(`${birthYear} 年 ${birthMonth} 月最多只有 ${maxDay} 日。`);
      return;
    }

    const saved: UserProfile = {
      id: editId ?? `profile-${Date.now()}`,
      name: trimmedName,
      relation,
      birthYear,
      birthMonth,
      birthDay,
      birthHour,
      gender,
      createdAt: editId
        ? profiles.find((p) => p.id === editId)?.createdAt ?? Date.now()
        : Date.now(),
    };
    onSaveProfile(saved);
    setMode('list');
  };

  const daysInMonth = new Date(birthYear || 2000, birthMonth, 0).getDate();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#231F1D]/45 p-4 backdrop-blur-[2px]">
      <div className="paper-card relative w-full max-w-lg rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#E4DBCD] pb-4">
          <div>
            <h2 className="font-serif-tc text-xl font-semibold text-[#231F1D]">
              {mode === 'list' ? '命盤書籤管理' : editId ? '編輯生辰資料' : '新增命盤書籤'}
            </h2>
            <p className="mt-0.5 text-xs text-[#6E655B]">
              資料僅儲存在你的瀏覽器本機，支援西元出生與三柱論命
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#6E655B] hover:bg-[#F3EDE2] hover:text-[#231F1D] transition-colors"
            aria-label="關閉視窗"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {mode === 'list' ? (
          <div className="mt-5 space-y-3">
            {profiles.map((p) => {
              const isActive = p.id === activeProfileId;
              const hourLabel =
                BIRTH_HOUR_OPTIONS.find((h) => h.code === p.birthHour)?.label ??
                '不知道時辰';
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between rounded-xl border p-3.5 transition-all ${
                    isActive
                      ? 'border-[#B83B2A]/50 bg-[#FAF4EB]'
                      : 'border-[#E4DBCD] bg-[#FFFDF9] hover:border-[#C9BDA8]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      onSelectProfile(p.id);
                      onClose();
                    }}
                    className="flex-1 text-left"
                  >
                    <div className="flex items-center gap-2">
                      <span className="font-serif-tc text-base font-semibold text-[#231F1D]">
                        {p.name}
                      </span>
                      {p.relation && (
                        <span className="rounded-full bg-[#EFE7DA] px-2 py-0.5 text-[11px] text-[#6E655B]">
                          {p.relation}
                        </span>
                      )}
                      {isActive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#B83B2A]/10 px-2 py-0.5 text-[11px] font-medium text-[#B83B2A]">
                          <UserCheck className="h-3 w-3" /> 使用中
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[#6E655B]">
                      西元 {p.birthYear}/{p.birthMonth}/{p.birthDay} ·{' '}
                      {p.birthHour === 'unknown' ? '時辰未定（三柱）' : hourLabel} ·{' '}
                      {p.gender === 'male' ? '男' : '女'}
                    </p>
                  </button>

                  <div className="ml-3 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="rounded-lg border border-[#E4DBCD] px-2.5 py-1 text-xs text-[#595047] hover:bg-[#F3EDE2]"
                    >
                      編輯
                    </button>
                    {profiles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => onDeleteProfile(p.id)}
                        className="rounded-lg p-1.5 text-[#9B9185] hover:bg-[#B83B2A]/10 hover:text-[#B83B2A]"
                        aria-label={`刪除 ${p.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            <button
              type="button"
              onClick={startCreate}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#C7B9A5] bg-[#FAF7F2] py-3 text-sm font-medium text-[#595047] hover:border-[#B83B2A] hover:text-[#B83B2A] transition-colors"
            >
              <Plus className="h-4 w-4" />
              新增另一組命盤（伴侶、家人、夥伴）
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-[#595047] mb-1">
                  稱呼／標籤
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="例如：我的命盤、小明"
                  className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#595047] mb-1">
                  關係分類
                </label>
                <select
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                >
                  {RELATION_PRESETS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#595047] mb-1">
                西元出生日期
              </label>
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <input
                    type="number"
                    min={1900}
                    max={2100}
                    value={birthYear}
                    onChange={(e) => setBirthYear(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                  />
                  <span className="mt-0.5 block text-[11px] text-[#8A8075]">西元年</span>
                </div>
                <div>
                  <select
                    value={birthMonth}
                    onChange={(e) => {
                      const nextM = Number(e.target.value);
                      setBirthMonth(nextM);
                      const maxD = new Date(birthYear || 2000, nextM, 0).getDate();
                      if (birthDay > maxD) setBirthDay(maxD);
                    }}
                    className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                      <option key={m} value={m}>
                        {m} 月
                      </option>
                    ))}
                  </select>
                  <span className="mt-0.5 block text-[11px] text-[#8A8075]">月份</span>
                </div>
                <div>
                  <select
                    value={birthDay}
                    onChange={(e) => setBirthDay(Number(e.target.value))}
                    className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
                  >
                    {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>
                        {d} 日
                      </option>
                    ))}
                  </select>
                  <span className="mt-0.5 block text-[11px] text-[#8A8075]">日期</span>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#595047] mb-1">
                出生時辰（不知道可不填）
              </label>
              <select
                value={birthHour}
                onChange={(e) => setBirthHour(e.target.value as BirthHourCode)}
                className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3 py-2.5 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
              >
                {BIRTH_HOUR_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}（{opt.range}）
                  </option>
                ))}
              </select>
              {birthHour === 'unknown' && (
                <p className="mt-1.5 rounded-lg bg-[#F3EDE2] px-3 py-2 text-xs text-[#6E655B]">
                  已啟用<strong className="text-[#231F1D]">三柱論命</strong>：僅排年、月、日三柱，五行與 AI 問事將明確略過時柱，不會硬猜晚年或子女宮。
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-[#595047] mb-1">
                性別（用於計算大運順逆）
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {(['female', 'male'] as Gender[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`rounded-xl border py-2 text-sm font-medium transition-colors ${
                      gender === g
                        ? 'border-[#B83B2A] bg-[#B83B2A]/8 text-[#B83B2A]'
                        : 'border-[#DDD3C3] bg-[#FAF7F2] text-[#595047] hover:bg-[#F3EDE2]'
                    }`}
                  >
                    {g === 'female' ? '女（坤造）' : '男（乾造）'}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-[#B83B2A]/10 px-3 py-2 text-xs text-[#B83B2A]">
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setMode('list')}
                className="rounded-xl border border-[#DDD3C3] px-4 py-2 text-sm text-[#595047] hover:bg-[#F3EDE2]"
              >
                返回列表
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#231F1D] px-5 py-2 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A3330] transition-colors"
              >
                儲存並排盤
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
