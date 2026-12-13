import React, { useEffect, useState } from 'react';
import { ExternalLink, Eye, EyeOff, KeyRound, ShieldCheck, X } from 'lucide-react';
import type { AiModelId, AiSettings, AiTone } from '../types';

interface ApiSettingsModalProps {
  isOpen: boolean;
  settings: AiSettings;
  onClose: () => void;
  onSave: (next: AiSettings) => void;
}

const MODEL_OPTIONS: Array<{
  id: AiModelId;
  label: string;
  badge: string;
  desc: string;
}> = [
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen',
    badge: '推薦預設',
    desc: '速度與命理推演深度最均衡，繁體中文自然細膩。',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite',
    badge: '極速省額度',
    desc: '回應最快、耗費最低，適合高頻問事與日常快查。',
  },
  {
    id: 'gemini-4-neon',
    label: 'Gemini 4 Neon',
    badge: '深度解析',
    desc: '更深入的多層次推理，適合複雜抉擇與關係剖析。',
  },
];

export function ApiSettingsModal({
  isOpen,
  settings,
  onClose,
  onSave,
}: ApiSettingsModalProps) {
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState<AiModelId>(settings.model);
  const [tone, setTone] = useState<AiTone>(settings.tone);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setApiKey(settings.apiKey);
      setModel(settings.model);
      setTone(settings.tone);
      setShowKey(false);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      apiKey: apiKey.trim(),
      model,
      tone,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#231F1D]/45 p-4 backdrop-blur-[2px]">
      <div className="paper-card relative w-full max-w-lg rounded-2xl p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between border-b border-[#E4DBCD] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B83B2A]/10 text-[#B83B2A]">
              <KeyRound className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="font-serif-tc text-xl font-semibold text-[#231F1D]">
                Gemini AI 接口設定（BYOK）
              </h2>
              <p className="text-xs text-[#6E655B]">
                自帶 API Key 直連 Google Gemini Interactions API
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#6E655B] hover:bg-[#F3EDE2]"
            aria-label="關閉"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium text-[#595047]">
                Gemini API Key
              </label>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs text-[#B83B2A] hover:underline"
              >
                前往 Google AI Studio 取得免費 Key
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="貼上你的 AIza... 金鑰"
                className="w-full rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] py-2.5 pl-3.5 pr-10 text-sm text-[#231F1D] focus:border-[#B83B2A] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#7A7268] hover:text-[#231F1D]"
                aria-label={showKey ? '隱藏金鑰' : '顯示金鑰'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="mt-2 flex items-start gap-2 rounded-xl bg-[#F3EDE2]/80 p-2.5 text-xs text-[#6E655B]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3F6B4E]" />
              <span>
                你的金鑰只保存在此瀏覽器的 <code className="text-[#231F1D]">localStorage</code>，僅直接傳送至 Google 官方 API，不經任何第三方中繼伺服器。未填 Key 仍可免費使用排盤、黃曆、吉時與擇日。
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#595047] mb-2">
              選擇 Gemini 模型
            </label>
            <div className="space-y-2">
              {MODEL_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setModel(opt.id)}
                  className={`w-full rounded-xl border p-3 text-left transition-all ${
                    model === opt.id
                      ? 'border-[#B83B2A] bg-[#FAF4EB]'
                      : 'border-[#E4DBCD] bg-[#FFFDF9] hover:border-[#C9BDA8]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#231F1D]">
                      {opt.label}
                    </span>
                    <span className="rounded-full bg-[#EFE7DA] px-2 py-0.5 text-[11px] text-[#6E655B]">
                      {opt.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#6E655B]">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#595047] mb-2">
              命理解讀語氣
            </label>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setTone('modern')}
                className={`rounded-xl border p-3 text-left transition-all ${
                  tone === 'modern'
                    ? 'border-[#B83B2A] bg-[#FAF4EB]'
                    : 'border-[#E4DBCD] bg-[#FFFDF9]'
                }`}
              >
                <div className="text-sm font-medium text-[#231F1D]">現代溫和解析</div>
                <p className="mt-0.5 text-[11px] text-[#6E655B]">
                  白話清晰，聚焦職場與日常決策
                </p>
              </button>
              <button
                type="button"
                onClick={() => setTone('classical')}
                className={`rounded-xl border p-3 text-left transition-all ${
                  tone === 'classical'
                    ? 'border-[#B83B2A] bg-[#FAF4EB]'
                    : 'border-[#E4DBCD] bg-[#FFFDF9]'
                }`}
              >
                <div className="text-sm font-medium text-[#231F1D]">傳統古風批命</div>
                <p className="mt-0.5 text-[11px] text-[#6E655B]">
                  書卷雅談韻味，兼顧命理術語與白話
                </p>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#E4DBCD]">
            {apiKey ? (
              <button
                type="button"
                onClick={() => setApiKey('')}
                className="text-xs text-[#9B9185] hover:text-[#B83B2A]"
              >
                清除金鑰
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-[#DDD3C3] px-4 py-2 text-sm text-[#595047] hover:bg-[#F3EDE2]"
              >
                取消
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[#231F1D] px-5 py-2 text-sm font-medium text-[#FAF7F2] hover:bg-[#3A3330]"
              >
                儲存設定
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
