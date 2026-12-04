import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createInitialTripState } from '../data/seedTrip';
import {
  clearGeminiApiKey,
  getGeminiApiKey,
  parseAiAgentResponse,
  saveGeminiApiKey,
  askTripAgent
} from './aiAgent';

describe('aiAgent', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('saves, reads, and clears Gemini API key in localStorage only', () => {
    expect(getGeminiApiKey()).toBe('');
    saveGeminiApiKey('  AIzaTestKey123  ');
    expect(getGeminiApiKey()).toBe('AIzaTestKey123');
    clearGeminiApiKey();
    expect(getGeminiApiKey()).toBe('');
  });

  it('parses structured JSON, fenced JSON, and plain text fallback safely', () => {
    const clean = parseAiAgentResponse(
      JSON.stringify({
        reply: 'แนะนำร้านนี้ครับ',
        suggestedPlaces: [
          {
            name: 'Chuon Chuon Bistro',
            time: '16:30',
            desc: 'คาเฟ่วิวภูเขาและทะเล',
            mapQuery: 'Chuon Chuon Bistro Phu Quoc'
          }
        ]
      })
    );
    expect(clean.reply).toBe('แนะนำร้านนี้ครับ');
    expect(clean.suggestedPlaces).toHaveLength(1);
    expect(clean.suggestedPlaces[0].name).toBe('Chuon Chuon Bistro');

    const fenced = parseAiAgentResponse('```json\n{"reply":"ได้เลย","suggestedPlaces":[]}\n```');
    expect(fenced.reply).toBe('ได้เลย');

    const fallback = parseAiAgentResponse('ขออภัย ตอบเป็นข้อความธรรมดา');
    expect(fallback.reply).toBe('ขออภัย ตอบเป็นข้อความธรรมดา');
    expect(fallback.suggestedPlaces).toEqual([]);
  });

  it('calls Gemini API with current day context and returns parsed suggestions', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        candidates: [
          {
            content: {
              parts: [
                {
                  text: JSON.stringify({
                    reply: 'แถว Sunset Town แนะนำร้านนี้ครับ',
                    suggestedPlaces: [
                      {
                        name: 'RuNam Sunset Town',
                        time: '14:00',
                        desc: 'คาเฟ่วิวหอนาฬิกา',
                        mapQuery: 'RuNam Sunset Town Phu Quoc'
                      }
                    ]
                  })
                }
              ]
            }
          }
        ]
      })
    });
    vi.stubGlobal('fetch', fetchMock);

    const trip = createInitialTripState();
    const res = await askTripAgent({
      apiKey: 'AIzaTestKey',
      userMessage: 'แนะนำคาเฟ่ช่วงบ่ายหน่อย',
      dayPlan: trip.days[3]
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toContain('gemini-3.5-flash-lite');
    expect(fetchMock.mock.calls[0][0]).toContain('key=AIzaTestKey');
    expect(res.reply).toContain('Sunset Town');
    expect(res.suggestedPlaces[0].name).toBe('RuNam Sunset Town');
  });
});
