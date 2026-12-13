import { GoogleGenAI } from '@google/genai';
import type {
  AiDailyFortune,
  AiSettings,
  AnnualFlowSummary,
  BaZiChart,
  DailyAlmanac,
  DivinationCastResult,
  FortuneLot,
  JiaobeiRecord,
  MonthlyFlowItem,
  UserProfile,
} from '../types';
import { buildChartContextBlock } from './baziEngine';
import { formatLineLabel } from './iching';

function getToneInstruction(tone: AiSettings['tone']): string {
  if (tone === 'classical') {
    return '語氣風格：採用溫潤典雅的書卷古風批命口吻，適度運用命理術語並隨即用白話點明，有如茶室雅談，切忌危言聳聽或恐嚇。';
  }
  return '語氣風格：採用現代、溫和、清晰且具生活洞察力的解析口吻，將八字五行轉譯為現代職場、感情與日常決策建議，務實而不迷信。';
}

function getThreePillarRule(isThreePillars: boolean): string {
  if (!isThreePillars) {
    return '此為完整四柱命盤，可綜合年月日與時柱結構分析。';
  }
  return '【重要規則】使用者未知出生時辰，目前採「三柱論命」（僅有年、月、日六字，缺少時柱）。你絕對不可臆測或杜撰時柱干支，也不可斷言子女宮或晚年定數；請專注於日主特質、年月格局、現有五行平衡，以及今日流日干支的互動。';
}

const DAILY_FORTUNE_SCHEMA = {
  type: 'object',
  properties: {
    score: {
      type: 'integer',
      description: '今日個人綜合運勢指數，介於 55 至 98 之間。',
    },
    verdict: {
      type: 'string',
      description: '一句 8 到 18 字的今日總結判詞，簡練有韻味。',
    },
    overallAnalysis: {
      type: 'string',
      description: '80 到 140 字的今日整體運勢解析，需具體點出日主與今日流日干支的生剋關係。',
    },
    dimensions: {
      type: 'object',
      properties: {
        career: { type: 'string', description: '事業與工作建議（30-55字）' },
        wealth: { type: 'string', description: '財運與消費提醒（30-55字）' },
        relationship: { type: 'string', description: '人際與感情互動（30-55字）' },
        wellbeing: { type: 'string', description: '身心作息與節奏（30-55字）' },
      },
      required: ['career', 'wealth', 'relationship', 'wellbeing'],
    },
    personalYi: {
      type: 'array',
      items: { type: 'string' },
      description: '3 到 4 項結合個人八字的現代生活「今日專屬宜」，每項 4-10 字。',
    },
    personalJi: {
      type: 'array',
      items: { type: 'string' },
      description: '3 到 4 項結合個人八字的現代生活「今日專屬忌」，每項 4-10 字。',
    },
    dailyReminder: {
      type: 'string',
      description: '一句溫馨具體的今日行動小叮嚀（20-45字）。',
    },
  },
  required: [
    'score',
    'verdict',
    'overallAnalysis',
    'dimensions',
    'personalYi',
    'personalJi',
    'dailyReminder',
  ],
};

function normalizeGeminiError(error: unknown): string {
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes('API_KEY_INVALID') || msg.includes('401') || msg.includes('403')) {
    return 'API Key 似乎無效或尚未啟用，請檢查 Google AI Studio 的 Gemini API Key。';
  }
  if (msg.includes('429') || msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('rate')) {
    return '已達 Gemini API 速率或免費額度上限，請稍候再試，或切換至較輕量的 gemini-3.5-flash-lite。';
  }
  if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
    return '網路連線異常，無法連上 Google Gemini API，請檢查網路狀態。';
  }
  return `呼叫 Gemini API 失敗：${msg}`;
}

export async function generateAiDailyFortune(
  profile: UserProfile,
  chart: BaZiChart,
  almanac: DailyAlmanac,
  settings: AiSettings,
): Promise<AiDailyFortune> {
  if (!settings.apiKey.trim()) {
    throw new Error('請先在右上角「AI 設定」中填入你的 Gemini API Key。');
  }

  const ai = new GoogleGenAI({ apiKey: settings.apiKey.trim() });
  const chartContext = buildChartContextBlock(profile, chart, almanac);

  const systemInstruction = `你是「素箋」的專業東方命理與生活顧問，精通八字子平法與現代心理溝通。
請一律使用繁體中文（台灣習慣用語）作答。
${getToneInstruction(settings.tone)}
${getThreePillarRule(chart.isThreePillars)}
請根據提供的精準排盤與今日流日資料，輸出結構化 JSON，內容需貼近現代日常生活，避免空泛套話。`;

  try {
    const interaction = await ai.interactions.create({
      model: settings.model,
      system_instruction: systemInstruction,
      input: `請為以下命盤產生「今日專屬個人運勢」：\n\n${chartContext}`,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: DAILY_FORTUNE_SCHEMA,
      },
    });

    const text = interaction.output_text;
    if (!text) {
      throw new Error('AI 未回傳有效內容，請重試。');
    }

    const parsed = JSON.parse(text) as Omit<AiDailyFortune, 'generatedAt' | 'modelUsed'>;
    return {
      ...parsed,
      score: Math.min(99, Math.max(50, Number(parsed.score) || 78)),
      generatedAt: new Date().toLocaleTimeString('zh-TW', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      modelUsed: settings.model,
    };
  } catch (err) {
    throw new Error(normalizeGeminiError(err));
  }
}

export async function streamConsultationReply(params: {
  profile: UserProfile;
  chart: BaZiChart;
  almanac: DailyAlmanac;
  settings: AiSettings;
  prompt: string;
  previousInteractionId?: string;
  onDelta: (chunk: string) => void;
}): Promise<{ interactionId?: string; fullText: string }> {
  const {
    profile,
    chart,
    almanac,
    settings,
    prompt,
    previousInteractionId,
    onDelta,
  } = params;

  if (!settings.apiKey.trim()) {
    throw new Error('請先在右上角「AI 設定」中填入你的 Gemini API Key。');
  }

  const ai = new GoogleGenAI({ apiKey: settings.apiKey.trim() });
  const chartContext = buildChartContextBlock(profile, chart, almanac);

  const systemInstruction = `你是「素箋」的專屬八字問事顧問，擅長結合子平八字與現代務實思考，為使用者解惑。
請一律使用繁體中文（台灣用語）回答。
${getToneInstruction(settings.tone)}
${getThreePillarRule(chart.isThreePillars)}

回答結構建議：
1. 先用簡短 1-2 句直指核心觀點（點出命盤特質或今日／近期氣場的關鍵）。
2. 結合命主八字（例如日主特質、五行平衡、十神傾向）與實際處境，條列 2-3 個具體可執行的建議或風險提醒。
3. 若為「抉擇二選一」問題，請客觀拆解兩個選項各自適合的面向、盲點與行動時機，幫助使用者做決定，不替對方做宿命論的死命令。
4. 語氣沉穩有溫度，篇幅精煉好讀（約 250–450 字）。

以下是命主經程式精準算出的排盤與今日曆法資料（請以此為唯一準據，切勿自行重新換算干支）：
${chartContext}`;

  let fullText = '';
  let interactionId: string | undefined = previousInteractionId;

  try {
    const stream = await ai.interactions.create({
      model: settings.model,
      system_instruction: systemInstruction,
      input: prompt,
      previous_interaction_id: previousInteractionId,
      stream: true,
    });

    for await (const event of stream) {
      if (event.event_type === 'interaction.created' && event.interaction?.id) {
        interactionId = event.interaction.id;
      } else if (event.event_type === 'step.delta' && event.delta?.type === 'text') {
        const piece = event.delta.text ?? '';
        if (piece) {
          fullText += piece;
          onDelta(piece);
        }
      } else if (event.event_type === 'interaction.completed' && event.interaction?.id) {
        interactionId = event.interaction.id;
      }
    }

    return { interactionId, fullText };
  } catch (err) {
    throw new Error(normalizeGeminiError(err));
  }
}

export async function streamRelationshipGuide(params: {
  profileA: UserProfile;
  chartA: BaZiChart;
  profileB: UserProfile;
  chartB: BaZiChart;
  relationType: string;
  focusTopic: string;
  almanac: DailyAlmanac;
  settings: AiSettings;
  onDelta: (chunk: string) => void;
}): Promise<string> {
  const {
    profileA,
    chartA,
    profileB,
    chartB,
    relationType,
    focusTopic,
    almanac,
    settings,
    onDelta,
  } = params;

  if (!settings.apiKey.trim()) {
    throw new Error('請先在右上角「AI 設定」中填入你的 Gemini API Key。');
  }

  const ai = new GoogleGenAI({ apiKey: settings.apiKey.trim() });

  const summarize = (p: UserProfile, c: BaZiChart) => {
    const pillars = c.pillars
      .map((pl) => (pl.isUnknown ? `${pl.label}:未知` : `${pl.label}:${pl.gan}${pl.zhi}(${pl.tenGod})`))
      .join('、');
    const els = (['木', '火', '土', '金', '水'] as const)
      .map((el) => `${el}${c.elementCounts[el]}`)
      .join(' ');
    return `${p.name}（${p.gender === 'male' ? '男' : '女'}，屬${c.zodiac}，${
      c.isThreePillars ? '三柱論命' : '完整四柱'
    }）
- 日主：${c.dayMaster}（${c.dayMasterElement}）
- 命盤：${pillars}
- 五行分佈：${els}（偏旺：${c.strongestElement}｜偏弱：${c.weakestElements.join('、')}）`;
  };

  const systemInstruction = `你是「素箋」的八字人際與關係顧問。
請使用繁體中文（台灣用語），以平等、現代、建設性的角度撰寫「雙人日常相處與溝通指南」，絕不以宿命論斷言「合或不合 / 剋誰」。
${getToneInstruction(settings.tone)}
若任一方為三柱論命（缺乏時柱），請切勿猜測其時柱或子女／晚年運勢，僅以已知年月日三柱與日主五行互動來剖析性格與溝通模式。

請用以下清晰分節回覆：
### 一、兩人氣場與五行互補
### 二、日常相處最合拍的地方
### 三、容易踩雷的溝通盲點
### 四、實用相處心法（3 條具體做法）`;

  const userInput = `請分析以下兩位的「${relationType}」日常相處與溝通指南（參考日期：${almanac.displayDate}）：

【甲方】
${summarize(profileA, chartA)}

【乙方】
${summarize(profileB, chartB)}

${focusTopic.trim() ? `【特別想了解的互動主題】\n${focusTopic.trim()}` : ''}`;

  let fullText = '';
  try {
    const stream = await ai.interactions.create({
      model: settings.model,
      system_instruction: systemInstruction,
      input: userInput,
      store: false,
      stream: true,
    });

    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta?.type === 'text') {
        const piece = event.delta.text ?? '';
        if (piece) {
          fullText += piece;
          onDelta(piece);
        }
      }
    }

    return fullText;
  } catch (err) {
    throw new Error(normalizeGeminiError(err));
  }
}

export async function streamLotInterpretation(params: {
  profile: UserProfile;
  chart: BaZiChart;
  almanac: DailyAlmanac;
  lot: FortuneLot;
  question?: string;
  settings: AiSettings;
  onDelta: (chunk: string) => void;
}): Promise<string> {
  const { profile, chart, almanac, lot, question, settings, onDelta } = params;

  if (!settings.apiKey.trim()) {
    throw new Error('請先在右上角「設定 AI Key」中填入你的 Gemini API Key。');
  }

  const ai = new GoogleGenAI({ apiKey: settings.apiKey.trim() });
  const chartContext = buildChartContextBlock(profile, chart, almanac);

  const systemInstruction = `你是「素箋」的解籤與八字生活顧問。
請使用繁體中文（台灣習慣用語）為使用者解讀今日抽到的素箋靈籤，並結合其精準八字命盤與今日流日，給出溫潤、務實且貼近日常生活的指引。
${getToneInstruction(settings.tone)}
${getThreePillarRule(chart.isThreePillars)}

請用以下精煉結構回覆（約 250–380 字）：
### 一、籤詩與命盤的呼應
（將籤意與命主日主／五行平衡、今日流日干支連結起來）
### 二、今日具體行動指引
（條列 2–3 點今天就能做到的具體做法或心態調整）
### 三、今日提醒
（一句簡短有溫度的叮嚀）`;

  const userInput = `【今日抽得素箋】
- 籤號：${lot.numberLabel}（${lot.level}）— ${lot.title}
- 籤詩：${lot.poem.join('，')}
- 核心意象：${lot.essence}
- 五行提示：${lot.elementHint}（關鍵字：${lot.keyword}）
${question?.trim() ? `- 抽籤時心中默念的問題：${question.trim()}` : '- 抽籤主題：今日整體指引'}

${chartContext}`;

  let fullText = '';
  try {
    const stream = await ai.interactions.create({
      model: settings.model,
      system_instruction: systemInstruction,
      input: userInput,
      store: false,
      stream: true,
    });

    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta?.type === 'text') {
        const piece = event.delta.text ?? '';
        if (piece) {
          fullText += piece;
          onDelta(piece);
        }
      }
    }

    return fullText;
  } catch (err) {
    throw new Error(normalizeGeminiError(err));
  }
}

export async function streamMonthlyFlowFortune(params: {
  profile: UserProfile;
  chart: BaZiChart;
  almanac: DailyAlmanac;
  annual: AnnualFlowSummary;
  month: MonthlyFlowItem;
  settings: AiSettings;
  onDelta: (chunk: string) => void;
}): Promise<string> {
  const { profile, chart, almanac, annual, month, settings, onDelta } = params;

  if (!settings.apiKey.trim()) {
    throw new Error('請先在右上角「設定 AI Key」中填入你的 Gemini API Key。');
  }

  const ai = new GoogleGenAI({ apiKey: settings.apiKey.trim() });
  const chartContext = buildChartContextBlock(profile, chart, almanac);

  const systemInstruction = `你是「素箋」的八字流年流月顧問。
請使用繁體中文（台灣用語），結合命主的精準八字、流年干支與指定流月干支，撰寫一份務實好執行的「本月重點運勢與節奏規劃」。
${getToneInstruction(settings.tone)}
${getThreePillarRule(chart.isThreePillars)}

請用以下清晰分節回覆（約 300–450 字）：
### 一、本月整體氣場與核心關鍵字
### 二、事業與財務節奏建議
### 三、人際、感情與身心照顧
### 四、本月三個具體行動重點（條列式）`;

  const userInput = `請為命主解析以下流月運勢：

【流年與指定流月】
- 流年：${annual.year} 年（${annual.ganZhiYear}年・屬${annual.zodiac}｜${annual.relationTag}）
- 流年太歲互動：${annual.taiSuiNote}
- 指定流月：${month.lunarMonthName}「${month.ganZhi}月」（節氣區間：${month.startDateStr} ${month.startJie}起 ～ ${month.endDateStr}）
- 流月五行與節奏：天干${month.ganElement}・地支${month.zhiElement}｜${month.relationTag}｜狀態「${month.rhythmStatus}」（${month.rhythmNote}）

${chartContext}`;

  let fullText = '';
  try {
    const stream = await ai.interactions.create({
      model: settings.model,
      system_instruction: systemInstruction,
      input: userInput,
      store: false,
      stream: true,
    });

    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta?.type === 'text') {
        const piece = event.delta.text ?? '';
        if (piece) {
          fullText += piece;
          onDelta(piece);
        }
      }
    }

    return fullText;
  } catch (err) {
    throw new Error(normalizeGeminiError(err));
  }
}

export async function streamHexagramInterpretation(params: {
  profile: UserProfile;
  chart: BaZiChart;
  almanac: DailyAlmanac;
  cast: DivinationCastResult;
  question: string;
  settings: AiSettings;
  onDelta: (chunk: string) => void;
}): Promise<string> {
  const { profile, chart, almanac, cast, question, settings, onDelta } = params;

  if (!settings.apiKey.trim()) {
    throw new Error('尚未設定 Gemini API Key，無法進行 AI 解卦。');
  }

  const ai = new GoogleGenAI({ apiKey: settings.apiKey.trim() });
  const chartContext = buildChartContextBlock(profile, chart, almanac);

  const linesDetail = cast.lines
    .map((v, idx) => formatLineLabel(v, idx + 1))
    .join('、');
  const movingSummary =
    cast.movingLineIndices.length > 0
      ? `第 ${cast.movingLineIndices.join('、')} 爻發動，變卦為「第${cast.changed?.number}卦 ${cast.changed?.fullName}（上${cast.changed?.upper.name}${cast.changed?.upper.nature}・下${cast.changed?.lower.name}${cast.changed?.lower.nature}）」，變卦卦辭：「${cast.changed?.guaci}」`
      : '六爻皆靜（無動爻），以本卦卦辭與上下卦體用互動為主。';

  const systemInstruction = `你是「素箋」精通《周易》六十四卦與子平八字的現代解卦顧問。
請使用繁體中文（台灣用語），以理性、溫潤、切中核心的方式解讀使用者占得的卦象，並適度呼應其八字日主特質與今日流日氣場，切忌恐嚇或迷信話術。
${getToneInstruction(settings.tone)}
${getThreePillarRule(chart.isThreePillars)}

請用以下清晰結構回覆（約 320–480 字）：
### 一、本卦象意與核心格局
（解析本卦上下八卦五行生剋、卦辭白話意涵）
### 二、動爻與變卦趨勢
（說明事情演變方向；若無動爻則說明守成與關鍵點）
### 三、結合命盤的務實建議
（針對所問之事提出 2–3 點具體行動步驟與避坑提醒）`;

  const userInput = `【起卦結果】
- 所問之事：${question.trim() || '近期整體運勢與方向指引'}
- 本卦：第 ${cast.primary.number} 卦「${cast.primary.fullName}」（上${cast.primary.upper.name}${cast.primary.upper.nature}[${cast.primary.upper.element}]・下${cast.primary.lower.name}${cast.primary.lower.nature}[${cast.primary.lower.element}]）
- 本卦卦辭：${cast.primary.guaci}
- 六爻明細（自初爻至上爻）：${linesDetail}
- 動變情形：${movingSummary}

${chartContext}`;

  let fullText = '';
  try {
    const stream = await ai.interactions.create({
      model: settings.model,
      system_instruction: systemInstruction,
      input: userInput,
      store: false,
      stream: true,
    });

    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta?.type === 'text') {
        const piece = event.delta.text ?? '';
        if (piece) {
          fullText += piece;
          onDelta(piece);
        }
      }
    }

    return fullText;
  } catch (err) {
    throw new Error(normalizeGeminiError(err));
  }
}

export async function streamJiaobeiInterpretation(params: {
  profile: UserProfile;
  chart: BaZiChart;
  almanac: DailyAlmanac;
  mode: 'single' | 'triple';
  records: JiaobeiRecord[];
  question: string;
  settings: AiSettings;
  onDelta: (chunk: string) => void;
}): Promise<string> {
  const { profile, chart, almanac, mode, records, question, settings, onDelta } = params;

  if (!settings.apiKey.trim()) {
    throw new Error('尚未設定 Gemini API Key，無法進行 AI 解筊。');
  }

  const ai = new GoogleGenAI({ apiKey: settings.apiKey.trim() });
  const chartContext = buildChartContextBlock(profile, chart, almanac);

  const historyLines = records
    .map(
      (r) =>
        `第 ${r.round} 擲：${r.label}（${r.leftCup === 'yang' ? '陽面' : '陰面'}＋${
          r.rightCup === 'yang' ? '陽面' : '陰面'
        }）`,
    )
    .join('\n');
  const latest = records[records.length - 1];

  const systemInstruction = `你是「素箋」的東方民俗與現代生活決策顧問，熟悉傳統擲筊意涵（聖筊＝允准順遂、笑筊＝條件未明或心中早有定見宜再釐清、陰筊＝不宜或尚有阻礙宜緩行）與八字命理。
請使用繁體中文（台灣用語），以尊重傳統又務實清醒的態度，結合本次擲筊結果、所問之事與命主八字特質給出溫和具體的解讀，不恐嚇、不神棍。
${getToneInstruction(settings.tone)}
${getThreePillarRule(chart.isThreePillars)}

請用以下精煉結構回覆（約 240–360 字）：
### 一、本次筊象意涵
### 二、結合命盤與現況的思考角度
### 三、建議的下一步做法（2–3 條）`;

  const userInput = `【誠心擲筊紀錄】
- 模式：${mode === 'triple' ? '連三聖筊模式（重大請示）' : '單次請示'}
- 所問之事：${question.trim() || '針對心中所想之事請示方向'}
- 最新結果：${latest?.label ?? ''}
- 完整過程：
${historyLines}

${chartContext}`;

  let fullText = '';
  try {
    const stream = await ai.interactions.create({
      model: settings.model,
      system_instruction: systemInstruction,
      input: userInput,
      store: false,
      stream: true,
    });

    for await (const event of stream) {
      if (event.event_type === 'step.delta' && event.delta?.type === 'text') {
        const piece = event.delta.text ?? '';
        if (piece) {
          fullText += piece;
          onDelta(piece);
        }
      }
    }

    return fullText;
  } catch (err) {
    throw new Error(normalizeGeminiError(err));
  }
}
