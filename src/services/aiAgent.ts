import type { DayPlan } from '../types/trip';

const API_KEY_STORAGE = 'phuquoc_gemini_api_key';

export interface AiSuggestedPlace {
  name: string;
  time: string;
  desc: string;
  mapQuery: string;
}

export interface AiAgentResponse {
  reply: string;
  suggestedPlaces: AiSuggestedPlace[];
}

export function getGeminiApiKey(): string {
  if (typeof window === 'undefined') return '';
  try {
    return (window.localStorage.getItem(API_KEY_STORAGE) ?? '').trim();
  } catch {
    return '';
  }
}

export function saveGeminiApiKey(key: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(API_KEY_STORAGE, key.trim());
  } catch {
    // Ignore storage quota errors
  }
}

export function clearGeminiApiKey(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(API_KEY_STORAGE);
  } catch {
    // Ignore storage errors
  }
}

export function parseAiAgentResponse(rawText: string): AiAgentResponse {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    const parsed = JSON.parse(cleaned) as Partial<AiAgentResponse>;
    if (typeof parsed.reply === 'string') {
      const places = Array.isArray(parsed.suggestedPlaces)
        ? parsed.suggestedPlaces
            .filter((p) => p && typeof p.name === 'string' && p.name.trim().length > 0)
            .map((p) => ({
              name: String(p.name).trim(),
              time: typeof p.time === 'string' ? p.time.trim() : '',
              desc: typeof p.desc === 'string' ? p.desc.trim() : '',
              mapQuery:
                typeof p.mapQuery === 'string' && p.mapQuery.trim()
                  ? p.mapQuery.trim()
                  : `${String(p.name).trim()} Phu Quoc`
            }))
        : [];
      return { reply: parsed.reply, suggestedPlaces: places };
    }
  } catch {
    // Fallback to plain text
  }

  return {
    reply: rawText.trim() || 'ขออภัย ไม่สามารถอ่านคำตอบจาก AI ได้',
    suggestedPlaces: []
  };
}

export async function askTripAgent(params: {
  apiKey: string;
  userMessage: string;
  dayPlan: DayPlan;
}): Promise<AiAgentResponse> {
  const key = params.apiKey.trim();
  if (!key) {
    throw new Error('กรุณากรอก Gemini API Key ก่อนใช้งาน');
  }

  const scheduleSummary = params.dayPlan.items
    .filter((i) => i.status !== 'skipped')
    .map((i) => `- [${i.status}] ${i.time}: ${i.title}`)
    .join('\n');

  const systemInstruction = `คุณคือผู้ช่วยวางแผนเที่ยวเกาะฟู้โกว๊ก (Phu Quoc) ประเทศเวียดนาม ตอบเป็นภาษาไทยกระชับ เข้าใจง่าย
บริบทวันนี้: Day ${params.dayPlan.day} (${params.dayPlan.dateLabel}), โซน: ${params.dayPlan.zone}, ที่พัก: ${params.dayPlan.accommodation}
กำหนดการปัจจุบัน:
${scheduleSummary}

ตอบกลับเป็น JSON เท่านั้นตามรูปแบบนี้:
{
  "reply": "คำตอบภาษาไทยที่เป็นมิตรและตรงคำถาม",
  "suggestedPlaces": [
    {
      "name": "ชื่อสถานที่หรือร้าน",
      "time": "เวลาที่แนะนำ เช่น 14:00 (หรือเว้นว่างถ้าให้ระบบจัดเวลาว่างให้)",
      "desc": "เหตุผลสั้นๆ หรือไฮไลต์",
      "mapQuery": "ชื่อค้นหาบน Google Maps เช่น RuNam Sunset Town Phu Quoc"
    }
  ]
}
หากคำถามไม่เกี่ยวกับการแนะนำสถานที่ ให้ใส่ suggestedPlaces เป็น []`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(
    key
  )}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          role: 'user',
          parts: [{ text: `${systemInstruction}\n\nคำถามผู้ใช้: ${params.userMessage}` }]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errJson = (await res.json()) as { error?: { message?: string } };
      if (errJson.error?.message) detail = errJson.error.message;
    } catch {
      // ignore
    }
    throw new Error(`เรียก Gemini API ไม่สำเร็จ (${detail})`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  return parseAiAgentResponse(text);
}
