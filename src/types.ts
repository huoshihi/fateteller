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
  | 'calendar'
  | 'chart'
  | 'picker'
  | 'lot'
  | 'divination'
  | 'consult'
  | 'relationship'
  | 'journal';

export type TodoCategory =
  | 'work'
  | 'social'
  | 'finance'
  | 'home'
  | 'study'
  | 'self';

export interface DailyTodoItem {
  id: string;
  dateStr: string;
  text: string;
  category: TodoCategory;
  pinnedSlotLabel?: string;
  done: boolean;
  createdAt: number;
}

export type LotLevel = '上上籤' | '上吉籤' | '中吉籤' | '中平籤' | '守正籤';

export interface FortuneLot {
  id: number;
  numberLabel: string;
  level: LotLevel;
  title: string;
  poem: [string, string, string, string];
  essence: string;
  modernAdvice: string;
  elementHint: FiveElement;
  keyword: string;
}

export interface DrawnLotRecord {
  dateStr: string;
  profileId: string;
  lotId: number;
  drawnAt: string;
  question?: string;
  aiReading?: string;
}

export type JournalCategory =
  | 'consult'
  | 'decision'
  | 'lot'
  | 'divination'
  | 'fortune'
  | 'monthly'
  | 'relationship'
  | 'note';

export type CoinLineValue = 6 | 7 | 8 | 9;

export interface TrigramInfo {
  key: string; // 3-bit bottom-to-top e.g. '111'
  name: string;
  symbol: string;
  nature: string;
  element: FiveElement;
}

export interface HexagramInfo {
  number: number;
  shortName: string;
  fullName: string;
  upperKey: string;
  lowerKey: string;
  upper: TrigramInfo;
  lower: TrigramInfo;
  guaci: string;
}

export interface DivinationCastResult {
  lines: CoinLineValue[]; // index 0 = 初爻 (bottom), index 5 = 上爻 (top)
  movingLineIndices: number[]; // 1-based line numbers (1..6)
  primary: HexagramInfo;
  changed: HexagramInfo | null;
  castAt: string;
}

export type JiaobeiOutcome = 'sheng' | 'xiao' | 'yin';

export interface JiaobeiRecord {
  id: string;
  round: number;
  outcome: JiaobeiOutcome;
  label: '聖筊' | '笑筊' | '陰筊';
  leftCup: 'yang' | 'yin'; // yang = flat face up, yin = curved back up
  rightCup: 'yang' | 'yin';
  question: string;
  timestamp: string;
}

export interface CalendarDayCell {
  dateStr: string;
  year: number;
  month: number;
  day: number;
  isCurrentMonth: boolean;
  isToday: boolean;
  lunarLabel: string;
  isSolarTerm: boolean;
  ganZhiDay: string;
  dayElement: FiveElement;
  isYellowRoad: boolean;
  clashesWithUser: boolean;
  harmonizesWithUser: boolean;
}

export interface MonthlyFlowItem {
  index: number;
  lunarMonthName: string;
  solarYear: number;
  solarMonth: number;
  ganZhi: string;
  gan: string;
  zhi: string;
  ganElement: FiveElement;
  zhiElement: FiveElement;
  startJie: string;
  startDateStr: string;
  endDateStr: string;
  relationTag: string;
  relationBrief: string;
  rhythmStatus: '順勢' | '平穩' | '宜守';
  rhythmNote: string;
  isCurrentMonth: boolean;
}

export interface AnnualFlowSummary {
  year: number;
  ganZhiYear: string;
  zodiac: string;
  yearElement: FiveElement;
  relationTag: string;
  yearOverview: string;
  taiSuiNote: string;
  months: MonthlyFlowItem[];
}

export type JournalReviewStatus = 'pending' | 'helpful' | 'verified' | 'archived';

export interface JournalEntry {
  id: string;
  title: string;
  category: JournalCategory;
  content: string;
  profileName: string;
  dateStr: string;
  createdAt: number;
  note: string;
  reviewStatus: JournalReviewStatus;
}

export interface SuJianBackupPayload {
  version: 1;
  exportedAt: string;
  profiles: UserProfile[];
  journal: JournalEntry[];
  todos: DailyTodoItem[];
  drawnLots: Record<string, DrawnLotRecord>;
}
