export type Gender = 'male' | 'female';

export type BirthHourCode =
  | 'unknown'
  | '0'
  | '2'
  | '4'
  | '6'
  | '8'
  | '10'
  | '12'
  | '14'
  | '16'
  | '18'
  | '20'
  | '22';

export interface UserProfile {
  id: string;
  name: string;
  birthYear: number;
  birthMonth: number;
  birthDay: number;
  birthHour: BirthHourCode;
  gender: Gender;
  relation?: string;
  createdAt: number;
}

export type FiveElement = '木' | '火' | '土' | '金' | '水';

export interface PillarInfo {
  label: '年柱' | '月柱' | '日柱' | '時柱';
  gan: string;
  zhi: string;
  ganElement?: FiveElement;
  zhiElement?: FiveElement;
  naYin: string;
  tenGod: string;
  hideGan: string[];
  isUnknown?: boolean;
}

export interface BaZiChart {
  isThreePillars: boolean;
  pillars: PillarInfo[];
  dayMaster: string;
  dayMasterElement: FiveElement;
  dayBranch: string;
  yearBranch: string;
  zodiac: string;
  lunarBirthdayText: string;
  solarBirthdayText: string;
  elementCounts: Record<FiveElement, number>;
  totalElementUnits: number;
  strongestElement: FiveElement;
  weakestElements: FiveElement[];
  balancingElements: FiveElement[];
  dayMasterTrait: string;
  daYunList: Array<{
    startAge: number;
    startYear: number;
    ganZhi: string;
  }>;
}

export interface HourlyFortune {
  index: number;
  shichen: string;
  ganZhi: string;
  timeRange: string;
  startHour: number;
  endHour: number;
  luck: '吉' | '平' | '忌';
  tianShen: string;
  chongDesc: string;
  clashesWithUser: boolean;
  yi: string[];
  ji: string[];
  modernTip: string;
}

export interface ColorSwatch {
  name: string;
  hex: string;
  element: FiveElement;
  note: string;
}

export interface LifestyleGuide {
  luckyColors: ColorSwatch[];
  directions: {
    wealth: string;
    joy: string;
    noble: string;
  };
  rhythmTip: string;
  dailyElementRelation: string;
}

export interface DailyAlmanac {
  dateStr: string;
  displayDate: string;
  weekday: string;
  lunarDateText: string;
  ganZhiYear: string;
  ganZhiMonth: string;
  ganZhiDay: string;
  dayGan: string;
  dayZhi: string;
  dayElement: FiveElement;
  jieQi: string;
  yi: string[];
  ji: string[];
  chongSha: string;
  clashesWithUser: boolean;
  clashReason?: string;
  zhiShen: string;
  tianShenType: string;
  hourlyTimeline: HourlyFortune[];
  lifestyle: LifestyleGuide;
}

export interface AuspiciousDateOption {
  dateStr: string;
  displayDate: string;
  weekday: string;
  lunarDateText: string;
  ganZhiDay: string;
  yi: string[];
  ji: string[];
  chongSha: string;
  zhiShen: string;
  tianShenType: string;
  isYellowRoad: boolean;
  clashesWithUser: boolean;
  score: number;
  reason: string;
}

export type AiModelId =
  | 'gemini-4-hydrogen'
  | 'gemini-3.5-flash-lite'
  | 'gemini-4-neon';

export type AiTone = 'modern' | 'classical';

export interface AiSettings {
  apiKey: string;
  model: AiModelId;
  tone: AiTone;
}

export interface AiDailyFortune {
  score: number;
  verdict: string;
  overallAnalysis: string;
  dimensions: {
    career: string;
    wealth: string;
    relationship: string;
    wellbeing: string;
  };
  personalYi: string[];
  personalJi: string[];
  dailyReminder: string;
  generatedAt: string;
  modelUsed: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
  isDecision?: boolean;
}

export type ActiveTab =
  | 'today'
  | 'chart'
  | 'picker'
  | 'consult'
  | 'relationship';
