import { Solar } from 'lunar-javascript';
import type {
  AnnualFlowSummary,
  AuspiciousDateOption,
  BaZiChart,
  CalendarDayCell,
  DailyAlmanac,
  FiveElement,
  HourlyFortune,
  LifestyleGuide,
  MonthlyFlowItem,
  PillarInfo,
  UserProfile,
} from '../types';
import {
  BIRTH_HOUR_OPTIONS,
  DATE_PICKER_CATEGORIES,
  FIVE_ELEMENT_META,
  toTraditional,
  toTraditionalList,
} from './traditional';

const GAN_ELEMENT: Record<string, FiveElement> = {
  甲: '木',
  乙: '木',
  丙: '火',
  丁: '火',
  戊: '土',
  己: '土',
  庚: '金',
  辛: '金',
  壬: '水',
  癸: '水',
};

const ZHI_ELEMENT: Record<string, FiveElement> = {
  寅: '木',
  卯: '木',
  巳: '火',
  午: '火',
  辰: '土',
  戌: '土',
  丑: '土',
  未: '土',
  申: '金',
  酉: '金',
  亥: '水',
  子: '水',
};

const DAY_MASTER_TRAITS: Record<string, string> = {
  甲: '甲木如參天大樹，重原則、有擔當、具開創力，凡事喜歡看清大方向再行動。',
  乙: '乙木如藤蔓花草，身段柔軟、擅長協調與察言觀色，在彈性與人脈中展現韌性。',
  丙: '丙火如正午陽光，直爽熱情、樂於分享與照亮他人，情緒來得快也去得快。',
  丁: '丁火如燭火爐光，心思細膩、專注力強，擅長深耕專業與洞察細節。',
  戊: '戊土如高山厚土，沉穩可靠、重承諾，不喜急躁變動，是團隊中穩住陣腳的力量。',
  己: '己土如田園沃土，溫潤包容、務實細心，擅長整理資源與照顧身邊人的需求。',
  庚: '庚金如剛毅礦鐵，果斷俐落、重義氣與效率，面對問題傾向直接切入核心解決。',
  辛: '辛金如精雕珠玉，審美敏銳、重視質感與細節，內在要求高且頗有自尊心。',
  壬: '壬水如奔流江海，思維開闊、適應力極佳，喜歡自由探索與掌握大局節奏。',
  癸: '癸水如雨露甘泉，直覺敏銳、觀察入微，擅長靜水流深式的規劃與溫和滲透。',
};

const GENERATES: Record<FiveElement, FiveElement> = {
  木: '火',
  火: '土',
  土: '金',
  金: '水',
  水: '木',
};

const CONTROLS: Record<FiveElement, FiveElement> = {
  木: '土',
  土: '水',
  水: '火',
  火: '金',
  金: '木',
};

const BRANCH_CLASH: Record<string, string> = {
  子: '午',
  午: '子',
  丑: '未',
  未: '丑',
  寅: '申',
  申: '寅',
  卯: '酉',
  酉: '卯',
  辰: '戌',
  戌: '辰',
  巳: '亥',
  亥: '巳',
};

const BRANCH_HARMONY: Record<string, string> = {
  子: '丑',
  丑: '子',
  寅: '亥',
  亥: '寅',
  卯: '戌',
  戌: '卯',
  辰: '酉',
  酉: '辰',
  巳: '申',
  申: '巳',
  午: '未',
  未: '午',
};

const LUNAR_SOLAR_MONTH_NAMES = [
  '正月（寅月）',
  '二月（卯月）',
  '三月（辰月）',
  '四月（巳月）',
  '五月（午月）',
  '六月（未月）',
  '七月（申月）',
  '八月（酉月）',
  '九月（戌月）',
  '十月（亥月）',
  '冬月（子月）',
  '臘月（丑月）',
];

const WEEKDAYS = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];

function formatYmd(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getElementRelation(dayMasterEl: FiveElement, targetEl: FiveElement): string {
  if (dayMasterEl === targetEl) {
    return `今日流日為「${targetEl}」，與日主同氣（比劫日），適合自我節奏推進、結伴協力，留意別因固執起爭執。`;
  }
  if (GENERATES[targetEl] === dayMasterEl) {
    return `今日「${targetEl}」生助你的日主「${dayMasterEl}」（印星日），適合學習沉澱、向貴人請益與休養生息。`;
  }
  if (GENERATES[dayMasterEl] === targetEl) {
    return `今日日主「${dayMasterEl}」生「${targetEl}」（食傷日），靈感與表達慾佳，適合創作、提案與社交分享。`;
  }
  if (CONTROLS[dayMasterEl] === targetEl) {
    return `今日日主「${dayMasterEl}」剋「${targetEl}」（財星日），務實執行力提升，適合處理財務、談條件與推進業績。`;
  }
  return `今日「${targetEl}」剋制日主「${dayMasterEl}」（官殺日），外在任務與考驗偏多，按部就班、守住底線反而能立功。`;
}

function getBalancingElements(
  counts: Record<FiveElement, number>,
  dayMasterEl: FiveElement,
): {
  strongest: FiveElement;
  weakest: FiveElement[];
  balancing: FiveElement[];
} {
  const elements: FiveElement[] = ['木', '火', '土', '金', '水'];
  const sorted = [...elements].sort((a, b) => counts[b] - counts[a]);
  const strongest = sorted[0];
  const minCount = counts[sorted[sorted.length - 1]];
  const weakest = elements.filter((el) => counts[el] === minCount);

  // Practical everyday balancing: pick the 1-2 lowest elements (or resource/output element if balanced)
  const balancing: FiveElement[] = [];
  for (const el of [...elements].sort((a, b) => counts[a] - counts[b])) {
    if (balancing.length < 2) {
      balancing.push(el);
    }
  }
  if (balancing.length === 0) {
    balancing.push(dayMasterEl);
  }

  return { strongest, weakest, balancing };
}

export function calculateBaZiChart(profile: UserProfile): BaZiChart {
  const isThreePillars = profile.birthHour === 'unknown';
  const hourOption = BIRTH_HOUR_OPTIONS.find((h) => h.code === profile.birthHour);
  // When hour is unknown, anchor at 12:00 solely to obtain accurate Year/Month/Day solar date pillars,
  // and explicitly omit the Hour pillar from all statistics and display.
  const anchorHour = hourOption?.hourValue ?? 12;

  const solar = Solar.fromYmdHms(
    profile.birthYear,
    profile.birthMonth,
    profile.birthDay,
    anchorHour,
    0,
    0,
  );
  const lunar = solar.getLunar();
  const ec = lunar.getEightChar();

  const yearGan = ec.getYearGan();
  const yearZhi = ec.getYearZhi();
  const monthGan = ec.getMonthGan();
  const monthZhi = ec.getMonthZhi();
  const dayGan = ec.getDayGan();
  const dayZhi = ec.getDayZhi();
  const timeGan = ec.getTimeGan();
  const timeZhi = ec.getTimeZhi();

  const pillars: PillarInfo[] = [
    {
      label: '年柱',
      gan: yearGan,
      zhi: yearZhi,
      ganElement: GAN_ELEMENT[yearGan],
      zhiElement: ZHI_ELEMENT[yearZhi],
      naYin: toTraditional(ec.getYearNaYin()),
      tenGod: toTraditional(ec.getYearShiShenGan()),
      hideGan: ec.getYearHideGan(),
    },
    {
      label: '月柱',
      gan: monthGan,
      zhi: monthZhi,
      ganElement: GAN_ELEMENT[monthGan],
      zhiElement: ZHI_ELEMENT[monthZhi],
      naYin: toTraditional(ec.getMonthNaYin()),
      tenGod: toTraditional(ec.getMonthShiShenGan()),
      hideGan: ec.getMonthHideGan(),
    },
    {
      label: '日柱',
      gan: dayGan,
      zhi: dayZhi,
      ganElement: GAN_ELEMENT[dayGan],
      zhiElement: ZHI_ELEMENT[dayZhi],
      naYin: toTraditional(ec.getDayNaYin()),
      tenGod: '日主',
      hideGan: ec.getDayHideGan(),
    },
    isThreePillars
      ? {
          label: '時柱',
          gan: '未',
          zhi: '定',
          naYin: '三柱論命（略過時柱）',
          tenGod: '未知',
          hideGan: [],
          isUnknown: true,
        }
      : {
          label: '時柱',
          gan: timeGan,
          zhi: timeZhi,
          ganElement: GAN_ELEMENT[timeGan],
          zhiElement: ZHI_ELEMENT[timeZhi],
          naYin: toTraditional(ec.getTimeNaYin()),
          tenGod: toTraditional(ec.getTimeShiShenGan()),
          hideGan: ec.getTimeHideGan(),
        },
  ];

  const elementCounts: Record<FiveElement, number> = {
    木: 0,
    火: 0,
    土: 0,
    金: 0,
    水: 0,
  };

  for (const p of pillars) {
    if (p.isUnknown) continue;
    if (p.ganElement) elementCounts[p.ganElement] += 1;
    if (p.zhiElement) elementCounts[p.zhiElement] += 1;
  }

  const totalElementUnits = isThreePillars ? 6 : 8;
  const dayMasterElement = GAN_ELEMENT[dayGan];
  const { strongest, weakest, balancing } = getBalancingElements(
    elementCounts,
    dayMasterElement,
  );

  // DaYun calculation (note: lunar-javascript uses 1 for male, 0 for female)
  const daYunList: Array<{ startAge: number; startYear: number; ganZhi: string }> = [];
  try {
    const yun = ec.getYun(profile.gender === 'male' ? 1 : 0);
    const list = yun.getDaYun();
    for (const dy of list) {
      const gz = dy.getGanZhi();
      if (gz) {
        daYunList.push({
          startAge: dy.getStartAge(),
          startYear: dy.getStartYear(),
          ganZhi: gz,
        });
      }
      if (daYunList.length >= 8) break;
    }
  } catch {
    // Graceful fallback if DaYun calculation fails on edge dates
  }

  const lunarMonth = toTraditional(lunar.getMonthInChinese());
  const lunarDay = toTraditional(lunar.getDayInChinese());
  const zodiac = toTraditional(lunar.getYearShengXiao());

  return {
    isThreePillars,
    pillars,
    dayMaster: dayGan,
    dayMasterElement,
    dayBranch: dayZhi,
    yearBranch: yearZhi,
    zodiac,
    lunarBirthdayText: `農曆 ${lunar.getYearInGanZhi()}年 ${lunarMonth}月${lunarDay}`,
    solarBirthdayText: `西元 ${profile.birthYear} 年 ${profile.birthMonth} 月 ${profile.birthDay} 日${
      isThreePillars ? '（時辰未定・三柱）' : ` ${hourOption?.label ?? ''}`
    }`,
    elementCounts,
    totalElementUnits,
    strongestElement: strongest,
    weakestElements: weakest,
    balancingElements: balancing,
    dayMasterTrait: DAY_MASTER_TRAITS[dayGan] ?? '',
    daYunList,
  };
}

function buildModernHourTip(
  luck: '吉' | '平' | '忌',
  clashesWithUser: boolean,
  yi: string[],
  startHour: number,
): string {
  if (clashesWithUser) {
    return '與你本命地支相沖，重要決定或敏感對話建議錯開此時段。';
  }
  if (startHour >= 23 || startHour < 5) {
    return luck === '吉'
      ? '夜深氣場平順，適合安眠養神或靜心靈感記錄。'
      : '深夜宜靜不宜勞神，早些休息最能蓄氣。';
  }
  if (luck === '吉') {
    if (yi.some((item) => ['交易', '開市', '訂盟', '會親友', '赴任'].includes(item))) {
      return '順勢吉時，適合開會協商、談合作、聯絡重要對象或做決定。';
    }
    return '今日吉時，行事阻力小，適合專注推進核心工作與重點溝通。';
  }
  if (luck === '忌') {
    return '氣場較易波動，宜處理例行文書、檢查細節，避免倉促拍板。';
  }
  return '節奏平穩，適合按表操課、整理進度或短暫休息。';
}

export function calculateDailyAlmanac(
  chart: BaZiChart,
  date: Date = new Date(),
): DailyAlmanac {
  const solar = Solar.fromYmd(date.getFullYear(), date.getMonth() + 1, date.getDate());
  const lunar = solar.getLunar();

  const ganZhiYear = lunar.getYearInGanZhi();
  const ganZhiMonth = lunar.getMonthInGanZhi();
  const ganZhiDay = lunar.getDayInGanZhi();
  const dayGan = lunar.getDayGan();
  const dayZhi = lunar.getDayZhi();
  const dayElement = GAN_ELEMENT[dayGan] ?? '土';

  const dayChong = lunar.getDayChong();
  const clashesWithYear = dayChong === chart.yearBranch;
  const clashesWithDay = dayChong === chart.dayBranch;
  const clashesWithUser = clashesWithYear || clashesWithDay;
  let clashReason: string | undefined;
  if (clashesWithYear && clashesWithDay) {
    clashReason = `今日地支沖「${dayChong}」，同時沖到你的生肖（年支）與日支，凡事放慢節奏最穩妥。`;
  } else if (clashesWithYear) {
    clashReason = `今日沖屬${chart.zodiac}（${chart.yearBranch}），外在行程容易臨時變動，預留緩衝時間更從容。`;
  } else if (clashesWithDay) {
    clashReason = `今日地支沖你的日支「${chart.dayBranch}」，溝通與情緒宜多留一分餘地。`;
  }

  const prevJieQi = lunar.getPrevJieQi(false);
  const nextJieQi = lunar.getNextJieQi(false);
  const currentJieQi = lunar.getJieQi();
  const jieQi = currentJieQi
    ? `今日節氣：${toTraditional(currentJieQi)}`
    : `${toTraditional(prevJieQi.getName())}後・近${toTraditional(nextJieQi.getName())}`;

  const yi = toTraditionalList(lunar.getDayYi());
  const ji = toTraditionalList(lunar.getDayJi());
  const chongSha = `沖${toTraditional(lunar.getDayChongDesc())}・煞${toTraditional(
    lunar.getDaySha(),
  )}`;
  const zhiShen = toTraditional(lunar.getDayTianShen());
  const tianShenType = toTraditional(lunar.getDayTianShenType());

  const rawTimes = lunar.getTimes();
  const hourlyTimeline: HourlyFortune[] = rawTimes.map((t, index) => {
    const minHm = t.getMinHm();
    const maxHm = t.getMaxHm();
    const startHour = Number(minHm.split(':')[0]);
    const endHour = Number(maxHm.split(':')[0]);
    const rawLuck = t.getTianShenLuck();
    const timeChong = t.getChong();
    const timeClashes = timeChong === chart.yearBranch || timeChong === chart.dayBranch;
    const luck: '吉' | '平' | '忌' = timeClashes
      ? '忌'
      : rawLuck === '吉'
      ? '吉'
      : '忌';
    const timeYi = toTraditionalList(t.getYi()).filter((x) => x !== '無');
    const timeJi = toTraditionalList(t.getJi()).filter((x) => x !== '無');
    const zhi = t.getZhi();
    const shichenLabel =
      index === 0 ? '早子時' : index === rawTimes.length - 1 ? '晚子時' : `${zhi}時`;

    return {
      index,
      shichen: shichenLabel,
      ganZhi: t.getGanZhi(),
      timeRange: `${minHm} – ${maxHm}`,
      startHour,
      endHour,
      luck,
      tianShen: toTraditional(t.getTianShen()),
      chongDesc: `沖${toTraditional(t.getChongDesc())}`,
      clashesWithUser: timeClashes,
      yi: timeYi.slice(0, 4),
      ji: timeJi.slice(0, 3),
      modernTip: buildModernHourTip(luck, timeClashes, timeYi, startHour),
    };
  });

  // Lifestyle guide: combine user's balancing elements + today's element
  const primaryBalanceEl = chart.balancingElements[0] ?? chart.dayMasterElement;
  const secondaryBalanceEl = chart.balancingElements[1] ?? GENERATES[chart.dayMasterElement];
  const luckyColors = [
    FIVE_ELEMENT_META[primaryBalanceEl].swatches[0],
    FIVE_ELEMENT_META[secondaryBalanceEl].swatches[0],
    FIVE_ELEMENT_META[primaryBalanceEl].swatches[1],
  ];

  const directions = {
    wealth: toTraditional(lunar.getDayPositionCaiDesc()),
    joy: toTraditional(lunar.getDayPositionXiDesc()),
    noble: toTraditional(lunar.getDayPositionYangGuiDesc()),
  };

  const dailyElementRelation = getElementRelation(chart.dayMasterElement, dayElement);
  const rhythmTip = clashesWithUser
    ? '今日與本命略有對沖，重要訊息多確認兩次，給自己留點安靜獨處的空檔。'
    : dayElement === '火'
    ? '今日火氣較顯，情緒與節奏偏快，少喝過量咖啡，決策前深呼吸十秒更有餘裕。'
    : dayElement === '水'
    ? '今日水氣流轉，適合整理思緒、閱讀與規劃，傍晚散步有助釋放腦內雜訊。'
    : dayElement === '木'
    ? '今日木氣生發，適合展開新步驟、約見朋友或接觸戶外綠意。'
    : dayElement === '金'
    ? '今日金氣清晰，適合斷捨離、收斂待辦清單與處理需要果斷定案的事。'
    : '今日土氣厚實，適合穩健收尾、整理環境與照顧日常作息飲食。';

  const lifestyle: LifestyleGuide = {
    luckyColors,
    directions,
    rhythmTip,
    dailyElementRelation,
  };

  const lunarMonth = toTraditional(lunar.getMonthInChinese());
  const lunarDay = toTraditional(lunar.getDayInChinese());

  return {
    dateStr: formatYmd(date),
    displayDate: `${date.getFullYear()} 年 ${date.getMonth() + 1} 月 ${date.getDate()} 日`,
    weekday: WEEKDAYS[date.getDay()],
    lunarDateText: `農曆 ${lunarMonth}月${lunarDay}`,
    ganZhiYear,
    ganZhiMonth,
    ganZhiDay,
    dayGan,
    dayZhi,
    dayElement,
    jieQi,
    yi,
    ji,
    chongSha,
    clashesWithUser,
    clashReason,
    zhiShen,
    tianShenType,
    hourlyTimeline,
    lifestyle,
  };
}

export function findAuspiciousDates(
  chart: BaZiChart,
  categoryId: string,
  daysAhead = 30,
  startDate: Date = new Date(),
): AuspiciousDateOption[] {
  const category =
    DATE_PICKER_CATEGORIES.find((c) => c.id === categoryId) ?? DATE_PICKER_CATEGORIES[0];
  const results: AuspiciousDateOption[] = [];

  for (let offset = 0; offset < daysAhead; offset++) {
    const d = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate() + offset,
    );
    const solar = Solar.fromYmd(d.getFullYear(), d.getMonth() + 1, d.getDate());
    const lunar = solar.getLunar();

    const yi = toTraditionalList(lunar.getDayYi());
    const ji = toTraditionalList(lunar.getDayJi());
    const dayChong = lunar.getDayChong();
    const clashesWithUser =
      dayChong === chart.yearBranch || dayChong === chart.dayBranch;
    const tianShenType = toTraditional(lunar.getDayTianShenType());
    const isYellowRoad = tianShenType === '黃道';

    const matchedYi = category.keywords.filter((kw) => yi.includes(kw));
    const hasConflictJi =
      ji.includes('諸事不宜') ||
      category.avoidKeywords.some((kw) => ji.includes(kw)) ||
      (categoryId === 'travel' && ji.includes('出行')) ||
      (categoryId === 'moving' && (ji.includes('移徙') || ji.includes('入宅'))) ||
      (categoryId === 'haircut' && ji.includes('理髮'));

    if (matchedYi.length === 0 || hasConflictJi || clashesWithUser) {
      continue;
    }

    let score = 70 + matchedYi.length * 7 + (isYellowRoad ? 12 : 0);
    if (lunar.getDayTianShenLuck() === '吉') score += 5;
    if (score > 99) score = 99;

    const lunarMonth = toTraditional(lunar.getMonthInChinese());
    const lunarDay = toTraditional(lunar.getDayInChinese());
    const reasonParts: string[] = [];
    if (isYellowRoad) reasonParts.push('黃道吉日');
    reasonParts.push(`宜${matchedYi.slice(0, 3).join('、')}`);
    reasonParts.push(`不沖屬${chart.zodiac}與日支`);

    results.push({
      dateStr: formatYmd(d),
      displayDate: `${d.getMonth() + 1}月${d.getDate()}日`,
      weekday: WEEKDAYS[d.getDay()],
      lunarDateText: `農曆${lunarMonth}月${lunarDay}`,
      ganZhiDay: lunar.getDayInGanZhi(),
      yi: yi.slice(0, 6),
      ji: ji.slice(0, 4),
      chongSha: `沖${toTraditional(lunar.getDayChongDesc())}`,
      zhiShen: toTraditional(lunar.getDayTianShen()),
      tianShenType,
      isYellowRoad,
      clashesWithUser,
      score,
      reason: reasonParts.join(' · '),
    });
  }

  return results.sort((a, b) => b.score - a.score || a.dateStr.localeCompare(b.dateStr));
}

export function buildChartContextBlock(
  profile: UserProfile,
  chart: BaZiChart,
  almanac: DailyAlmanac,
): string {
  const pillarLines = chart.pillars
    .map((p) =>
      p.isUnknown
        ? `- ${p.label}：未知（使用者未提供出生時辰，採三柱論命）`
        : `- ${p.label}：${p.gan}${p.zhi}（天干十神：${p.tenGod}｜五行：${p.ganElement}${p.zhiElement}｜納音：${p.naYin}｜藏干：${p.hideGan.join('、')}）`,
    )
    .join('\n');

  const elementSummary = (['木', '火', '土', '金', '水'] as FiveElement[])
    .map((el) => `${el}:${chart.elementCounts[el]}`)
    .join('、');

  return `【命主基本資料】
- 稱呼：${profile.name}（${profile.gender === 'male' ? '男' : '女'}｜生肖屬${chart.zodiac}）
- 出生：${chart.solarBirthdayText} / ${chart.lunarBirthdayText}
- 排盤模式：${chart.isThreePillars ? '三柱論命（缺乏時柱，共計六字）' : '完整四柱（共計八字）'}
- 日主：${chart.dayMaster}（五行屬${chart.dayMasterElement}）
- 五行統計（共${chart.totalElementUnits}字）：${elementSummary}（偏旺：${chart.strongestElement}｜偏弱：${chart.weakestElements.join('、')}）

【八字排盤】
${pillarLines}

【今日流日與黃曆（${almanac.displayDate} ${almanac.weekday}）】
- 農曆：${almanac.lunarDateText}（${almanac.jieQi}）
- 流年／流月／流日：${almanac.ganZhiYear}年 ${almanac.ganZhiMonth}月 ${almanac.ganZhiDay}日（日柱五行屬${almanac.dayElement}）
- 值神：${almanac.zhiShen}（${almanac.tianShenType}）｜${almanac.chongSha}${almanac.clashesWithUser ? `｜⚠ ${almanac.clashReason}` : '｜與本命無明顯對沖'}
- 今日傳統宜：${almanac.yi.join('、')}
- 今日傳統忌：${almanac.ji.join('、')}`;
}

function getTenGodTheme(
  dayMasterEl: FiveElement,
  targetEl: FiveElement,
): { tag: string; brief: string } {
  if (dayMasterEl === targetEl) {
    return {
      tag: '比劫節奏',
      brief: '自主性與同儕互動增強，適合結伴推進、立定原則，留意別因固執或面子耗神。',
    };
  }
  if (GENERATES[targetEl] === dayMasterEl) {
    return {
      tag: '印星滋養',
      brief: '貴人運與學習吸收力佳，適合充電進修、整理計畫、休養調整步調。',
    };
  }
  if (GENERATES[dayMasterEl] === targetEl) {
    return {
      tag: '食傷生發',
      brief: '靈感、表達與輸出能量旺，適合提案、創作、拓展人脈與展現作品。',
    };
  }
  if (CONTROLS[dayMasterEl] === targetEl) {
    return {
      tag: '財星務實',
      brief: '執行與資源掌握力提升，適合談合作、理財配置、爭取實質回報。',
    };
  }
  return {
    tag: '官殺磨練',
    brief: '外在責任與挑戰較顯，按部就班承擔任務，反而容易累積聲望與突破。',
  };
}

export function calculateMonthCalendarGrid(
  chart: BaZiChart,
  year: number,
  month: number, // 1-12
): CalendarDayCell[] {
  const todayStr = formatYmd(new Date());
  const firstDay = new Date(year, month - 1, 1);
  const startWeekday = firstDay.getDay(); // 0 (Sun) - 6 (Sat)
  const daysInMonth = new Date(year, month, 0).getDate();
  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

  const cells: CalendarDayCell[] = [];
  for (let i = 0; i < totalCells; i++) {
    const d = new Date(year, month - 1, 1 - startWeekday + i);
    const cellY = d.getFullYear();
    const cellM = d.getMonth() + 1;
    const cellD = d.getDate();
    const dateStr = formatYmd(d);

    const solar = Solar.fromYmd(cellY, cellM, cellD);
    const lunar = solar.getLunar();
    const jieQi = lunar.getJieQi();
    const lunarDay = toTraditional(lunar.getDayInChinese());
    const lunarMonth = toTraditional(lunar.getMonthInChinese());
    const lunarLabel = jieQi
      ? toTraditional(jieQi)
      : lunarDay === '初一'
      ? `${lunarMonth}月`
      : lunarDay;

    const dayGan = lunar.getDayGan();
    const dayZhi = lunar.getDayZhi();
    const dayElement = GAN_ELEMENT[dayGan] ?? '土';
    const dayChong = lunar.getDayChong();
    const clashesWithUser =
      dayChong === chart.yearBranch || dayChong === chart.dayBranch;
    const harmonizesWithUser =
      BRANCH_HARMONY[dayZhi] === chart.dayBranch ||
      BRANCH_HARMONY[dayZhi] === chart.yearBranch;

    cells.push({
      dateStr,
      year: cellY,
      month: cellM,
      day: cellD,
      isCurrentMonth: cellM === month,
      isToday: dateStr === todayStr,
      lunarLabel,
      isSolarTerm: Boolean(jieQi),
      ganZhiDay: lunar.getDayInGanZhi(),
      dayElement,
      isYellowRoad: toTraditional(lunar.getDayTianShenType()) === '黃道',
      clashesWithUser,
      harmonizesWithUser,
    });
  }

  return cells;
}

export function calculateAnnualFlow(
  chart: BaZiChart,
  baziYear: number,
  today: Date = new Date(),
): AnnualFlowSummary {
  // Anchor mid-year (July 1) to read the exact lunar/BaZi year pillar & zodiac
  const midSolar = Solar.fromYmd(baziYear, 7, 1);
  const midLunar = midSolar.getLunar();
  const ganZhiYear = midLunar.getYearInGanZhi();
  const yearGan = midLunar.getYearGan();
  const yearZhi = midLunar.getYearZhi();
  const yearElement = GAN_ELEMENT[yearGan] ?? '火';
  const zodiac = toTraditional(midLunar.getYearShengXiao());

  const yearTheme = getTenGodTheme(chart.dayMasterElement, yearElement);
  let taiSuiNote = `流年地支「${yearZhi}」與你的生肖（${chart.zodiac}）平順無沖，適合按自身節奏穩步推進。`;
  if (yearZhi === chart.yearBranch) {
    taiSuiNote = `今年為本命生肖年（值太歲），轉折與曝光機會多，保持穩健心態、少急躁即能化動為進。`;
  } else if (BRANCH_CLASH[yearZhi] === chart.yearBranch) {
    taiSuiNote = `今年流年地支「${yearZhi}」沖你的生肖（${chart.zodiac}・沖太歲），外在環境較多變動，適合主動調整佈局、重大決定預留備案。`;
  } else if (BRANCH_HARMONY[yearZhi] === chart.yearBranch) {
    taiSuiNote = `今年流年地支「${yearZhi}」與你的生肖「${chart.yearBranch}」六合，人緣與合作阻力小，適合把握貴人與結盟機會。`;
  }

  const todayStr = formatYmd(today);
  const months: MonthlyFlowItem[] = [];

  for (let i = 0; i < 12; i++) {
    const solarYear = i < 11 ? baziYear : baziYear + 1;
    const solarMonth = i < 11 ? i + 2 : 1;
    const sampleLunar = Solar.fromYmd(solarYear, solarMonth, 15).getLunar();
    const prevJie = sampleLunar.getPrevJie(false);
    const nextJie = sampleLunar.getNextJie(false);
    const startDateStr = prevJie.getSolar().toYmd();
    const endDateStr = nextJie.getSolar().toYmd();

    const gan = sampleLunar.getMonthGan();
    const zhi = sampleLunar.getMonthZhi();
    const ganElement = GAN_ELEMENT[gan] ?? '土';
    const zhiElement = ZHI_ELEMENT[zhi] ?? '土';
    const theme = getTenGodTheme(chart.dayMasterElement, ganElement);

    const clashes =
      BRANCH_CLASH[zhi] === chart.dayBranch || BRANCH_CLASH[zhi] === chart.yearBranch;
    const harmonizes =
      BRANCH_HARMONY[zhi] === chart.dayBranch ||
      BRANCH_HARMONY[zhi] === chart.yearBranch;

    let rhythmStatus: '順勢' | '平穩' | '宜守' = '平穩';
    let rhythmNote = '節奏平順，適合依序推進既定目標。';
    if (clashes) {
      rhythmStatus = '宜守';
      rhythmNote =
        BRANCH_CLASH[zhi] === chart.dayBranch
          ? `月支「${zhi}」沖日支「${chart.dayBranch}」，溝通與行程變化較多，宜留緩衝、重細節。`
          : `月支「${zhi}」沖年支「${chart.yearBranch}」，外在節奏易有臨時調整，穩住核心最關鍵。`;
    } else if (harmonizes || chart.balancingElements.includes(ganElement)) {
      rhythmStatus = '順勢';
      rhythmNote = harmonizes
        ? `月支「${zhi}」與本命六合，人際與事務推進較順手，適合把握關鍵進度。`
        : `流月天干屬「${ganElement}」補益命盤平衡，心態與行動力皆較從容。`;
    }

    const isCurrentMonth = todayStr >= startDateStr && todayStr < endDateStr;

    months.push({
      index: i + 1,
      lunarMonthName: LUNAR_SOLAR_MONTH_NAMES[i],
      solarYear,
      solarMonth,
      ganZhi: sampleLunar.getMonthInGanZhi(),
      gan,
      zhi,
      ganElement,
      zhiElement,
      startJie: toTraditional(prevJie.getName()),
      startDateStr,
      endDateStr,
      relationTag: theme.tag,
      relationBrief: theme.brief,
      rhythmStatus,
      rhythmNote,
      isCurrentMonth,
    });
  }

  return {
    year: baziYear,
    ganZhiYear,
    zodiac,
    yearElement,
    relationTag: yearTheme.tag,
    yearOverview: `${baziYear}（${ganZhiYear}）流年天干屬「${yearElement}」，對日主「${chart.dayMaster}（${chart.dayMasterElement}）」呈現「${yearTheme.tag}」主題：${yearTheme.brief}`,
    taiSuiNote,
    months,
  };
}
