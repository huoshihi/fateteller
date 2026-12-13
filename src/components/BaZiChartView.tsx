import { Info, Sparkles } from 'lucide-react';
import type { BaZiChart, FiveElement, UserProfile } from '../types';
import { FIVE_ELEMENT_META } from '../lib/traditional';

interface BaZiChartViewProps {
  profile: UserProfile;
  chart: BaZiChart;
  onEditProfile: () => void;
  onAskAboutChart: (prompt: string) => void;
}

const ELEMENTS_ORDER: FiveElement[] = ['木', '火', '土', '金', '水'];

export function BaZiChartView({
  profile,
  chart,
  onEditProfile,
  onAskAboutChart,
}: BaZiChartViewProps) {
  return (
    <div className="space-y-6">
      {/* Header Card */}
      <section className="paper-card rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="font-serif-tc text-2xl font-semibold text-[#231F1D]">
                {profile.name}・八字命盤
              </h2>
              <span className="seal-stamp rounded px-2 py-0.5 text-xs">
                {chart.isThreePillars ? '三柱論命' : '完整四柱'}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-[#6E655B]">
              {chart.solarBirthdayText} ｜ {chart.lunarBirthdayText} ｜{' '}
              {profile.gender === 'male' ? '乾造（男）' : '坤造（女）'} ｜ 屬{chart.zodiac}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onEditProfile}
              className="rounded-xl border border-[#DDD3C3] bg-[#FAF7F2] px-3.5 py-2 text-xs font-medium text-[#231F1D] hover:border-[#B83B2A]"
            >
              修改生辰
            </button>
            <button
              type="button"
              onClick={() =>
                onAskAboutChart(
                  '請幫我整體解讀這張命盤的個性優勢、盲點，以及今年在工作與生活上的核心建議。',
                )
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#231F1D] px-3.5 py-2 text-xs font-medium text-[#FAF7F2] hover:bg-[#3A3330]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              請 AI 解讀命盤
            </button>
          </div>
        </div>

        {chart.isThreePillars && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#9A6F43]/25 bg-[#F3EDE2]/75 px-4 py-3 text-xs leading-relaxed text-[#595047]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#9A6F43]" />
            <span>
              你目前未填寫出生時辰，系統已自動切換為<strong>三柱論命（年、月、日共六字）</strong>。下方五行統計僅計算已知六字，AI 問事也會明確避開臆測時柱與晚年／子女宮，專注在日主特質與流日流年互動。
            </span>
          </div>
        )}

        {/* Four / Three Pillars Grid */}
        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-4">
          {chart.pillars.map((pillar) => {
            const ganMeta = pillar.ganElement
              ? FIVE_ELEMENT_META[pillar.ganElement]
              : null;
            const zhiMeta = pillar.zhiElement
              ? FIVE_ELEMENT_META[pillar.zhiElement]
              : null;

            return (
              <div
                key={pillar.label}
                className={`rounded-2xl border p-4 text-center ${
                  pillar.isUnknown
                    ? 'border-dashed border-[#D2C6B4] bg-[#FAF7F2]/60'
                    : pillar.label === '日柱'
                    ? 'border-[#B83B2A]/40 bg-[#FAF4EB]'
                    : 'border-[#E4DBCD] bg-[#FFFDF9]'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[#7A7268]">
                  <span>{pillar.label}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${
                      pillar.label === '日柱'
                        ? 'bg-[#B83B2A] text-white'
                        : 'bg-[#F3EDE2] text-[#595047]'
                    }`}
                  >
                    {pillar.tenGod}
                  </span>
                </div>

                {/* Stem & Branch */}
                <div className="my-4 space-y-2.5">
                  <div className="flex items-center justify-center gap-2">
                    <span
                      className="font-serif-tc text-4xl font-bold"
                      style={{ color: ganMeta?.color ?? '#9B9185' }}
                    >
                      {pillar.gan}
                    </span>
                    {pillar.ganElement && (
                      <span
                        className="rounded-md px-1.5 py-0.5 text-xs font-medium"
                        style={{
                          backgroundColor: ganMeta?.bg,
                          color: ganMeta?.color,
                        }}
                      >
                        {pillar.ganElement}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-center gap-2">
                    <span
                      className="font-serif-tc text-4xl font-bold"
                      style={{ color: zhiMeta?.color ?? '#9B9185' }}
                    >
                      {pillar.zhi}
                    </span>
                    {pillar.zhiElement && (
                      <span
                        className="rounded-md px-1.5 py-0.5 text-xs font-medium"
                        style={{
                          backgroundColor: zhiMeta?.bg,
                          color: zhiMeta?.color,
                        }}
                      >
                        {pillar.zhiElement}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-1 border-t border-[#E4DBCD]/80 pt-3 text-xs">
                  <div className="text-[#595047]">
                    <span className="text-[#8A8075]">納音：</span>
                    {pillar.naYin}
                  </div>
                  <div className="text-[#595047]">
                    <span className="text-[#8A8075]">藏干：</span>
                    {pillar.isUnknown
                      ? '—'
                      : pillar.hideGan.length > 0
                      ? pillar.hideGan.join(' · ')
                      : '—'}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Five Elements & Day Master Traits */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="paper-card rounded-2xl p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E4DBCD] pb-3">
            <h3 className="font-serif-tc text-lg font-semibold text-[#231F1D]">
              五行能量分佈（共 {chart.totalElementUnits} 字）
            </h3>
            <span className="text-xs text-[#6E655B]">
              偏旺：{chart.strongestElement} ｜ 偏弱：{chart.weakestElements.join('、')}
            </span>
          </div>

          <div className="mt-5 space-y-3.5">
            {ELEMENTS_ORDER.map((el) => {
              const count = chart.elementCounts[el];
              const pct = Math.round((count / chart.totalElementUnits) * 100);
              const meta = FIVE_ELEMENT_META[el];
              return (
                <div key={el} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span
                        className="inline-flex h-6 w-6 items-center justify-center rounded-md font-serif-tc text-xs font-semibold"
                        style={{ backgroundColor: meta.bg, color: meta.color }}
                      >
                        {el}
                      </span>
                      <span className="text-[#595047]">{meta.traits}</span>
                    </div>
                    <span className="font-medium text-[#231F1D]">
                      {count} 個（{pct}%）
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EFE7DA]">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.max(pct, count > 0 ? 8 : 0)}%`,
                        backgroundColor: meta.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="paper-card flex flex-col justify-between rounded-2xl p-5 sm:p-6 lg:col-span-5">
          <div>
            <div className="border-b border-[#E4DBCD] pb-3">
              <h3 className="font-serif-tc text-lg font-semibold text-[#231F1D]">
                日主本質・{chart.dayMaster}（{chart.dayMasterElement}）
              </h3>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-[#3D3631]">
              {chart.dayMasterTrait}
            </p>
            <div className="mt-4 rounded-xl bg-[#FAF7F2] border border-[#E4DBCD] p-3.5 text-xs leading-relaxed text-[#595047]">
              <strong className="text-[#231F1D]">日常平衡參考：</strong>
              目前盤中以「{chart.strongestElement}」較顯，日常穿搭、環境或節奏調整可適度引入「
              {chart.balancingElements.join('、')}」元素（如對應色系與生活習慣）來調和心境。
            </div>
          </div>

          {chart.daYunList.length > 0 && (
            <div className="mt-5 border-t border-[#E4DBCD] pt-4">
              <div className="flex items-center justify-between mb-2.5">
                <span className="font-serif-tc text-sm font-semibold text-[#231F1D]">
                  大運節奏參考
                </span>
                {chart.isThreePillars && (
                  <span className="text-[11px] text-[#8A8075]">
                    （缺時柱時起運歲數僅供概略參考）
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {chart.daYunList.slice(0, 8).map((dy) => (
                  <div
                    key={`${dy.startYear}-${dy.ganZhi}`}
                    className="rounded-lg border border-[#E4DBCD] bg-[#FAF7F2] py-2 text-center"
                  >
                    <div className="font-serif-tc text-sm font-semibold text-[#231F1D]">
                      {dy.ganZhi}
                    </div>
                    <div className="text-[10px] text-[#7A7268]">
                      {dy.startAge}歲 · {dy.startYear}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
