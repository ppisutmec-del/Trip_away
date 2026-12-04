import { useState } from 'react';
import { Check, KeyRound, Navigation, Plus, Send, Settings2, Sparkles, Trash2, X } from 'lucide-react';
import {
  askTripAgent,
  clearGeminiApiKey,
  getGeminiApiKey,
  saveGeminiApiKey,
  type AiSuggestedPlace
} from '../services/aiAgent';
import type { DayPlan } from '../types/trip';
import { buildGoogleMapsDirectionsUrl } from '../utils/tripActions';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  places?: AiSuggestedPlace[];
}

interface AiChatModalProps {
  isOpen: boolean;
  dayPlan: DayPlan;
  onClose: () => void;
  onInsertPlace: (place: AiSuggestedPlace) => void;
}

const QUICK_PROMPTS = [
  'แถวนี้มีร้านอาหารอะไรแนะนำ?',
  'ช่วยเพิ่มกิจกรรมช่วงว่างวันนี้หน่อย',
  'ถ้าฝนตกแถวนี้ไปไหนดี?'
];

export function AiChatModal({ isOpen, dayPlan, onClose, onInsertPlace }: AiChatModalProps) {
  const [apiKey, setApiKey] = useState<string>(() => getGeminiApiKey());
  const [keyInput, setKeyInput] = useState<string>(() => getGeminiApiKey());
  const [showKeySettings, setShowKeySettings] = useState<boolean>(() => !getGeminiApiKey());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addedNames, setAddedNames] = useState<Set<string>>(new Set());

  if (!isOpen) return null;

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) return;
    saveGeminiApiKey(trimmed);
    setApiKey(trimmed);
    setShowKeySettings(false);
    setError(null);
  };

  const handleClearKey = () => {
    clearGeminiApiKey();
    setApiKey('');
    setKeyInput('');
    setShowKeySettings(true);
  };

  const sendPrompt = async (promptText: string) => {
    const text = promptText.trim();
    if (!text || loading) return;
    if (!apiKey) {
      setShowKeySettings(true);
      setError('กรุณากรอก Gemini API Key ก่อนเริ่มคุยกับ AI');
      return;
    }

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setError(null);

    try {
      const res = await askTripAgent({ apiKey, userMessage: text, dayPlan });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          places: res.suggestedPlaces
        }
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อ AI');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 bg-slate-900/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="ผู้ช่วย AI วางแผนเที่ยว"
    >
      <div className="w-full max-w-md h-[88dvh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-violet-600" />
              <span>ผู้ช่วย AI · Day {dayPlan.day}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">{dayPlan.zone}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowKeySettings((v) => !v)}
              aria-label="ตั้งค่า API Key"
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
              title="ตั้งค่า Gemini API Key"
            >
              <Settings2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่าง AI"
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showKeySettings && (
          <form
            onSubmit={handleSaveKey}
            className="px-4 py-3 bg-violet-50/70 border-b border-violet-200 space-y-2 text-xs"
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-violet-900 flex items-center gap-1">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Gemini API Key (เก็บเฉพาะในเครื่องนี้)</span>
              </span>
              <a
                href="https://aistudio.google.com/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-violet-700 underline font-semibold"
              >
                ขอ Key ฟรี
              </a>
            </div>
            <p className="text-[11px] text-slate-600">
              คีย์จะถูกเก็บไว้ในเบราว์เซอร์เครื่องนี้เท่านั้น ไม่ถูกส่งขึ้น GitHub หรือ Cloud Sync
            </p>
            <div className="flex gap-1.5">
              <input
                type="password"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="วาง Gemini API Key (AIza...)"
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-violet-200 bg-white text-xs"
              />
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-violet-600 text-white font-semibold cursor-pointer"
              >
                บันทึก Key
              </button>
              {apiKey && (
                <button
                  type="button"
                  onClick={handleClearKey}
                  aria-label="ลบ API Key"
                  className="px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>
        )}

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/70">
          {messages.length === 0 && (
            <div className="space-y-3 py-4">
              <p className="text-xs text-slate-600 text-center">
                ถามหาของกิน จุดถ่ายรูป หรือให้ AI ช่วยจัดกิจกรรมเพิ่มใน Day {dayPlan.day} ได้เลยครับ
              </p>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {QUICK_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendPrompt(q)}
                    className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs text-slate-700 hover:border-violet-400 hover:text-violet-700 cursor-pointer"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-violet-600 text-white rounded-br-sm'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-2xs'
                }`}
              >
                {m.text}
              </div>

              {m.places && m.places.length > 0 && (
                <div className="w-full max-w-[92%] mt-2 space-y-2">
                  {m.places.map((place, idx) => {
                    const isAdded = addedNames.has(place.name);
                    return (
                      <div
                        key={`${place.name}-${idx}`}
                        className="bg-white border border-violet-200 rounded-2xl p-3 shadow-2xs space-y-1.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold text-slate-900">{place.name}</span>
                          {place.time && (
                            <span className="text-[10.5px] font-semibold bg-violet-50 text-violet-700 px-2 py-0.5 rounded-full shrink-0">
                              {place.time}
                            </span>
                          )}
                        </div>
                        {place.desc && (
                          <p className="text-[11.5px] text-slate-600 leading-relaxed">
                            {place.desc}
                          </p>
                        )}
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <a
                            href={buildGoogleMapsDirectionsUrl({
                              title: place.name,
                              mapQuery: place.mapQuery
                            })}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline"
                          >
                            <Navigation className="w-3 h-3" />
                            <span>นำทาง (Maps)</span>
                          </a>
                          <button
                            type="button"
                            disabled={isAdded}
                            onClick={() => {
                              onInsertPlace(place);
                              setAddedNames((prev) => new Set(prev).add(place.name));
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11.5px] font-semibold cursor-pointer ${
                              isAdded
                                ? 'bg-slate-200 text-slate-500 cursor-default'
                                : 'bg-teal-600 hover:bg-teal-700 text-white'
                            }`}
                          >
                            {isAdded ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>เพิ่มแล้ว</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3 h-3" />
                                <span>แทรกเข้าแพลน</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="text-xs text-violet-700 bg-violet-50 border border-violet-200 rounded-xl px-3 py-2 inline-block">
              ✨ AI กำลังคิดและค้นหาสถานที่ให้...
            </div>
          )}

          {error && (
            <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendPrompt(input);
          }}
          className="px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:pb-3 border-t border-slate-200 bg-white flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="ถาม AI เช่น แถวนี้มีคาเฟ่วิวทะเลไหม..."
            className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-violet-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="ส่งข้อความถึง AI"
            className="px-3.5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:opacity-40 text-white font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>ส่ง</span>
          </button>
        </form>
      </div>
    </div>
  );
}
