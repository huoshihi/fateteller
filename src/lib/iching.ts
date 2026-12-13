import type {
  CoinLineValue,
  DivinationCastResult,
  HexagramInfo,
  TrigramInfo,
} from '../types';

/**
 * Eight Trigrams keyed by 3-bit string from BOTTOM line to TOP line
 * ('1' = Yang solid line —, '0' = Yin broken line - -)
 */
export const TRIGRAMS: Record<string, TrigramInfo> = {
  '111': { key: '111', name: '乾', symbol: '☰', nature: '天', element: '金' },
  '110': { key: '110', name: '兌', symbol: '☱', nature: '澤', element: '金' },
  '101': { key: '101', name: '離', symbol: '☲', nature: '火', element: '火' },
  '100': { key: '100', name: '震', symbol: '☳', nature: '雷', element: '木' },
  '011': { key: '011', name: '巽', symbol: '☴', nature: '風', element: '木' },
  '010': { key: '010', name: '坎', symbol: '☵', nature: '水', element: '水' },
  '001': { key: '001', name: '艮', symbol: '☶', nature: '山', element: '土' },
  '000': { key: '000', name: '坤', symbol: '☷', nature: '地', element: '土' },
};

/**
 * Complete 64 Hexagrams (周易六十四卦), keyed by `${upperKey}-${lowerKey}`.
 * Each tuple: [kingWenNumber, shortName, fullName, classicalGuaci]
 */
const HEXAGRAM_RAW: Record<string, [number, string, string, string]> = {
  '111-111': [1, '乾', '乾為天', '元亨利貞。'],
  '000-000': [2, '坤', '坤為地', '元亨，利牝馬之貞。君子有攸往，先迷後得主，利。'],
  '010-100': [3, '屯', '水雷屯', '元亨利貞。勿用有攸往，利建侯。'],
  '001-010': [4, '蒙', '山水蒙', '亨。匪我求童蒙，童蒙求我。初筮告，再三瀆，瀆則不告。利貞。'],
  '010-111': [5, '需', '水天需', '有孚，光亨，貞吉。利涉大川。'],
  '111-010': [6, '訟', '天水訟', '有孚窒惕，中吉，終凶。利見大人，不利涉大川。'],
  '000-010': [7, '師', '地水師', '貞，丈人吉，無咎。'],
  '010-000': [8, '比', '水地比', '吉。原筮，元永貞，無咎。不寧方來，後夫凶。'],
  '011-111': [9, '小畜', '風天小畜', '亨。密雲不雨，自我西郊。'],
  '111-110': [10, '履', '天澤履', '履虎尾，不咥人，亨。'],
  '000-111': [11, '泰', '地天泰', '小往大來，吉亨。'],
  '111-000': [12, '否', '天地否', '否之匪人，不利君子貞，大往小來。'],
  '111-101': [13, '同人', '天火同人', '同人于野，亨。利涉大川，利君子貞。'],
  '101-111': [14, '大有', '火天大有', '元亨。'],
  '000-001': [15, '謙', '地山謙', '亨，君子有終。'],
  '100-000': [16, '豫', '雷地豫', '利建侯行師。'],
  '110-100': [17, '隨', '澤雷隨', '元亨利貞，無咎。'],
  '001-011': [18, '蠱', '山風蠱', '元亨，利涉大川。先甲三日，後甲三日。'],
  '000-110': [19, '臨', '地澤臨', '元亨利貞。至于八月有凶。'],
  '011-000': [20, '觀', '風地觀', '盥而不薦，有孚顒若。'],
  '101-100': [21, '噬嗑', '火雷噬嗑', '亨。利用獄。'],
  '001-101': [22, '賁', '山火賁', '亨。小利有攸往。'],
  '001-000': [23, '剝', '山地剝', '不利有攸往。'],
  '000-100': [24, '復', '地雷復', '亨。出入無疾，朋來無咎。反復其道，七日來復，利有攸往。'],
  '111-100': [25, '無妄', '天雷無妄', '元亨利貞。其匪正有眚，不利有攸往。'],
  '001-111': [26, '大畜', '山天大畜', '利貞。不家食吉，利涉大川。'],
  '001-100': [27, '頤', '山雷頤', '貞吉。觀頤，自求口實。'],
  '110-011': [28, '大過', '澤風大過', '棟橈，利有攸往，亨。'],
  '010-010': [29, '坎', '坎為水', '習坎，有孚，維心亨，行有尚。'],
  '101-101': [30, '離', '離為火', '利貞，亨。畜牝牛，吉。'],
  '110-001': [31, '咸', '澤山咸', '亨，利貞，取女吉。'],
  '100-011': [32, '恆', '雷風恆', '亨，無咎，利貞，利有攸往。'],
  '111-001': [33, '遯', '天山遯', '亨，小利貞。'],
  '100-111': [34, '大壯', '雷天大壯', '利貞。'],
  '101-000': [35, '晉', '火地晉', '康侯用錫馬蕃庶，晝日三接。'],
  '000-101': [36, '明夷', '地火明夷', '利艱貞。'],
  '011-101': [37, '家人', '風火家人', '利女貞。'],
  '101-110': [38, '睽', '火澤睽', '小事吉。'],
  '010-001': [39, '蹇', '水山蹇', '利西南，不利東北；利見大人，貞吉。'],
  '100-010': [40, '解', '雷水解', '利西南，無所往，其來復吉。有攸往，夙吉。'],
  '001-110': [41, '損', '山澤損', '有孚，元吉，無咎，可貞，利有攸往。'],
  '011-100': [42, '益', '風雷益', '利有攸往，利涉大川。'],
  '110-111': [43, '夬', '澤天夬', '揚于王庭，孚號，有厲，告自邑，不利即戎，利有攸往。'],
  '111-011': [44, '姤', '天風姤', '女壯，勿用取女。'],
  '110-000': [45, '萃', '澤地萃', '亨。王假有廟，利見大人，亨，利貞。用大牲吉，利有攸往。'],
  '000-011': [46, '升', '地風升', '元亨，用見大人，勿恤，南征吉。'],
  '110-010': [47, '困', '澤水困', '亨，貞，大人吉，無咎，有言不信。'],
  '010-011': [48, '井', '水風井', '改邑不改井，無喪無得，往來井井。'],
  '110-101': [49, '革', '澤火革', '己日乃孚，元亨利貞，悔亡。'],
  '101-011': [50, '鼎', '火風鼎', '元吉，亨。'],
  '100-100': [51, '震', '震為雷', '亨。震來虩虩，笑言啞啞。震驚百里，不喪匕鬯。'],
  '001-001': [52, '艮', '艮為山', '艮其背，不獲其身，行其庭，不見其人，無咎。'],
  '011-001': [53, '漸', '風山漸', '女歸吉，利貞。'],
  '100-110': [54, '歸妹', '雷澤歸妹', '征凶，無攸利。'],
  '100-101': [55, '豐', '雷火豐', '亨，王假之，勿憂，宜日中。'],
  '101-001': [56, '旅', '火山旅', '小亨，旅貞吉。'],
  '011-011': [57, '巽', '巽為風', '小亨，利有攸往，利見大人。'],
  '110-110': [58, '兌', '兌為澤', '亨，利貞。'],
  '011-010': [59, '渙', '風水渙', '亨。王假有廟，利涉大川，利貞。'],
  '010-110': [60, '節', '水澤節', '亨。苦節不可貞。'],
  '011-110': [61, '中孚', '風澤中孚', '豚魚吉，利涉大川，利貞。'],
  '100-001': [62, '小過', '雷山小過', '亨，利貞，可小事，不可大事。'],
  '010-101': [63, '既濟', '水火既濟', '亨小，利貞，初吉終亂。'],
  '101-010': [64, '未濟', '火水未濟', '亨，小狐汔濟，濡其尾，無攸利。'],
};

export const LINE_POSITIONS = ['初爻', '二爻', '三爻', '四爻', '五爻', '上爻'];

export function tossSingleCoinLine(): CoinLineValue {
  // Traditional 3-coin toss: each coin yields 2 (tail/yin) or 3 (head/yang)
  // Sum: 6 (老陰動), 7 (少陽靜), 8 (少陰靜), 9 (老陽動)
  const c1 = Math.random() < 0.5 ? 2 : 3;
  const c2 = Math.random() < 0.5 ? 2 : 3;
  const c3 = Math.random() < 0.5 ? 2 : 3;
  return (c1 + c2 + c3) as CoinLineValue;
}

export function lookupHexagram(upperKey: string, lowerKey: string): HexagramInfo {
  const raw = HEXAGRAM_RAW[`${upperKey}-${lowerKey}`] ?? HEXAGRAM_RAW['111-111'];
  return {
    number: raw[0],
    shortName: raw[1],
    fullName: raw[2],
    upperKey,
    lowerKey,
    upper: TRIGRAMS[upperKey],
    lower: TRIGRAMS[lowerKey],
    guaci: raw[3],
  };
}

export function buildDivinationResult(lines: CoinLineValue[]): DivinationCastResult {
  const primaryBits = lines.map((v) => (v === 7 || v === 9 ? '1' : '0'));
  const lowerKey = primaryBits.slice(0, 3).join('');
  const upperKey = primaryBits.slice(3, 6).join('');
  const primary = lookupHexagram(upperKey, lowerKey);

  const movingLineIndices: number[] = [];
  const changedBits = lines.map((v, idx) => {
    if (v === 9) {
      movingLineIndices.push(idx + 1);
      return '0'; // 老陽變陰
    }
    if (v === 6) {
      movingLineIndices.push(idx + 1);
      return '1'; // 老陰變陽
    }
    return v === 7 ? '1' : '0';
  });

  const changed =
    movingLineIndices.length > 0
      ? lookupHexagram(changedBits.slice(3, 6).join(''), changedBits.slice(0, 3).join(''))
      : null;

  return {
    lines,
    movingLineIndices,
    primary,
    changed,
    castAt: new Date().toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  };
}

export function formatLineLabel(value: CoinLineValue, oneBasedIndex: number): string {
  const pos = LINE_POSITIONS[oneBasedIndex - 1] ?? `第${oneBasedIndex}爻`;
  if (value === 9) return `${pos}・老陽（動）`;
  if (value === 6) return `${pos}・老陰（動）`;
  if (value === 7) return `${pos}・少陽`;
  return `${pos}・少陰`;
}
