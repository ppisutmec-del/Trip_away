import { describe, it, expect } from 'vitest';
import {
  createInitialTripState,
  getDefaultDayIndex,
  markItemDone,
  revertItemDone,
  skipItem,
  restoreItem,
  editItem,
  moveItem,
  addCustomItem,
  deleteCustomItem,
  insertNearbySpot,
  updateTicket,
  resetDay,
  resetAllDays,
  mergeTripState,
  togglePrepItem,
  addPrepItem,
  updatePrepItem,
  deletePrepItem,
  addBudgetItem,
  updateBudgetItem,
  deleteBudgetItem,
  parseStartMinutes,
  buildGoogleMapsUrl,
  buildGoogleMapsDirectionsUrl,
  buildDayGoogleMapsRouteUrl
} from './tripActions';
import type { NearbySpot } from '../types/trip';

describe('tripActions', () => {
  it('selects Day 1-4 during 9-12 Dec 2026 and defaults to 1 otherwise', () => {
    expect(getDefaultDayIndex(new Date('2026-12-09T10:00:00+07:00'))).toBe(1);
    expect(getDefaultDayIndex(new Date('2026-12-10T10:00:00+07:00'))).toBe(2);
    expect(getDefaultDayIndex(new Date('2026-12-11T10:00:00+07:00'))).toBe(3);
    expect(getDefaultDayIndex(new Date('2026-12-12T10:00:00+07:00'))).toBe(4);
    expect(getDefaultDayIndex(new Date('2026-11-28T10:00:00+07:00'))).toBe(1);
  });

  it('marks an item done and reverts it back to upcoming', () => {
    const s0 = createInitialTripState();
    const firstId = s0.days[1].items[0].id;
    const s1 = markItemDone(s0, 1, firstId);
    expect(s1.days[1].items[0].status).toBe('done');
    const s2 = revertItemDone(s1, 1, firstId);
    expect(s2.days[1].items[0].status).toBe('upcoming');
  });

  it('skips an item and restores it to upcoming', () => {
    const s0 = createInitialTripState();
    const targetId = s0.days[1].items[1].id;
    const s1 = skipItem(s0, 1, targetId);
    expect(s1.days[1].items.find((i) => i.id === targetId)?.status).toBe('skipped');
    const s2 = restoreItem(s1, 1, targetId);
    expect(s2.days[1].items.find((i) => i.id === targetId)?.status).toBe('upcoming');
  });

  it('edits item time, title, desc without affecting others', () => {
    const s0 = createInitialTripState();
    const targetId = s0.days[2].items[0].id;
    const s1 = editItem(s0, 2, targetId, { time: '08:30 - 09:15', title: 'มื้อเช้าใหม่' });
    const updated = s1.days[2].items.find((i) => i.id === targetId);
    expect(updated?.time).toBe('08:30 - 09:15');
    expect(updated?.title).toBe('มื้อเช้าใหม่');
  });

  it('moves items up/down by swapping order while preserving time string', () => {
    const s0 = createInitialTripState();
    const [a, b] = s0.days[1].items;
    const timeA = a.time;
    const s1 = moveItem(s0, 1, b.id, 'up');
    expect(s1.days[1].items[0].id).toBe(b.id);
    expect(s1.days[1].items[1].id).toBe(a.id);
    expect(s1.days[1].items[1].time).toBe(timeA);
  });

  it('adds and deletes custom items', () => {
    const s0 = createInitialTripState();
    const s1 = addCustomItem(s0, 3, {
      time: '14:00',
      title: 'แวะซื้อน้ำ',
      desc: 'ร้านสะดวกซื้อหน้าหาด'
    });
    const added = s1.days[3].items.find((i) => i.isCustom && i.title === 'แวะซื้อน้ำ');
    expect(added).toBeDefined();
    const s2 = deleteCustomItem(s1, 3, added!.id);
    expect(s2.days[3].items.find((i) => i.id === added!.id)).toBeUndefined();
  });

  it('inserts nearby spot after current upcoming item, or at end if none upcoming', () => {
    const spot: NearbySpot = {
      id: 'spot-test',
      day: 1,
      name: 'Bún Quậy Kiến Xây',
      dist: 'เดิน 4 นาที',
      category: 'ของกิน',
      why: 'ก๋วยเตี๋ยวปลาหมึกสด',
      mapQuery: 'Bun Quay Kien Xay Grand World Phu Quoc'
    };

    const s0 = createInitialTripState();
    const s1 = markItemDone(s0, 1, s0.days[1].items[0].id);
    const s2 = insertNearbySpot(s1, 1, spot);
    expect(s2.days[1].items[2].title).toContain('Bún Quậy Kiến Xây');
    expect(s2.days[1].items[2].time).toBe('แทรกเพิ่ม');
    expect(s2.days[1].items[2].sourceSpotId).toBe('spot-test');

    // When all items are done
    let sDone = createInitialTripState();
    for (const item of sDone.days[4].items) {
      sDone = markItemDone(sDone, 4, item.id);
    }
    const sAppended = insertNearbySpot(sDone, 4, { ...spot, day: 4, id: 'spot-end' });
    const last = sAppended.days[4].items[sAppended.days[4].items.length - 1];
    expect(last.sourceSpotId).toBe('spot-end');
    expect(last.status).toBe('upcoming');
  });

  it('updates ticket details including imageDataUrl and resets single day without wiping other days or tickets', () => {
    let s = createInitialTripState();
    s = updateTicket(s, s.tickets[3].id, {
      checked: true,
      bookingRef: 'VW-12345',
      imageDataUrl: 'data:image/jpeg;base64,abc'
    });
    expect(s.tickets[3].checked).toBe(true);
    expect(s.tickets[3].bookingRef).toBe('VW-12345');

    s = skipItem(s, 1, s.days[1].items[0].id);
    s = skipItem(s, 2, s.days[2].items[0].id);
    const sResetDay1 = resetDay(s, 1);
    expect(sResetDay1.days[1].items[0].status).toBe('upcoming');
    expect(sResetDay1.days[2].items[0].status).toBe('skipped');
    expect(sResetDay1.tickets[3].checked).toBe(true);

    const sResetAll = resetAllDays();
    expect(sResetAll.days[2].items[0].status).toBe('upcoming');
  });

  it('safely merges corrupted or partial stored state with seed defaults', () => {
    const merged = mergeTripState({ title: 'Custom' } as never);
    expect(merged.days[1].items.length).toBeGreaterThan(0);
    expect(merged.tickets.length).toBe(6);
    expect(merged.prepChecklist.length).toBe(6);
    expect(merged.budgetItems.length).toBe(7);
  });

  it('upgrades legacy v1 stored state to v2 while preserving custom items and statuses', () => {
    const merged = mergeTripState({
      version: 1,
      days: {
        1: {
          day: 1,
          dateLabel: '9 ธันวาคม 2569',
          shortDate: '9 ธ.ค.',
          zone: 'โซนเหนือ',
          accommodation: 'Riverside',
          items: [
            { id: 'd1-1', time: '13:15 - 14:35', title: 'Old', desc: '', status: 'done', order: 0 },
            { id: 'custom-1', time: '20:00', title: 'คาเฟ่เพิ่มเอง', desc: '', status: 'upcoming', isCustom: true, order: 1 }
          ]
        }
      },
      budgetItems: [{ id: 'bg-3', category: 'ที่พัก', amount: 3686.81, paid: true }]
    } as never);

    expect(merged.version).toBe(2);
    expect(merged.days[1].items.find((i) => i.id === 'd1-1')?.status).toBe('done');
    expect(merged.days[1].items.some((i) => i.id === 'custom-1')).toBe(true);
    expect(merged.budgetItems.reduce((sum, b) => sum + b.amount, 0)).toBeCloseTo(20443.99, 2);
  });

  it('manages pre-flight prep checklist items (toggle, add with note, update, delete)', () => {
    const s0 = createInitialTripState();
    expect(s0.prepChecklist.some((p) => p.title.includes('ลงทะเบียนเข้า') && p.note?.includes('วันที่ 6'))).toBe(true);

    const s1 = togglePrepItem(s0, s0.prepChecklist[0].id);
    expect(s1.prepChecklist[0].checked).toBe(!s0.prepChecklist[0].checked);

    const s2 = addPrepItem(s1, { title: 'พกพาวเวอร์แบงค์', note: 'ขึ้นเครื่องไม่เกิน 32,000 mAh' });
    const added = s2.prepChecklist.find((p) => p.title === 'พกพาวเวอร์แบงค์');
    expect(added).toBeDefined();
    expect(added?.note).toBe('ขึ้นเครื่องไม่เกิน 32,000 mAh');

    const s3 = updatePrepItem(s2, added!.id, { note: 'ใส่กระเป๋าถือขึ้นเครื่อง' });
    expect(s3.prepChecklist.find((p) => p.id === added!.id)?.note).toBe('ใส่กระเป๋าถือขึ้นเครื่อง');

    const s4 = deletePrepItem(s3, added!.id);
    expect(s4.prepChecklist.find((p) => p.id === added!.id)).toBeUndefined();
  });

  it('manages trip budget items and preserves seeded total 20443.99', () => {
    const s0 = createInitialTripState();
    const seededTotal = s0.budgetItems.reduce((sum, item) => sum + item.amount, 0);
    expect(seededTotal).toBeCloseTo(20443.99, 2);

    const s1 = addBudgetItem(s0, { category: 'ของฝาก', amount: 500, note: 'พริกไทย & น้ำปลา', paid: false });
    const added = s1.budgetItems.find((b) => b.category === 'ของฝาก');
    expect(added?.amount).toBe(500);

    const s2 = updateBudgetItem(s1, added!.id, { amount: 750, paid: true });
    expect(s2.budgetItems.find((b) => b.id === added!.id)?.amount).toBe(750);
    expect(s2.budgetItems.find((b) => b.id === added!.id)?.paid).toBe(true);

    const s3 = deleteBudgetItem(s2, added!.id);
    expect(s3.budgetItems.find((b) => b.id === added!.id)).toBeUndefined();
  });

  it('auto-sorts custom item by time (e.g. 9:45 on Day 3) and auto-assigns time when blank', () => {
    expect(parseStartMinutes('9:45')).toBe(9 * 60 + 45);
    expect(parseStartMinutes('13:15 - 14:35')).toBe(13 * 60 + 15);
    expect(parseStartMinutes('แทรกเพิ่ม')).toBeNull();

    const s0 = createInitialTripState();
    const s1 = addCustomItem(s0, 3, {
      time: '9:45',
      title: 'ถ่ายรูปชายหาด',
      desc: ''
    });
    const idx = s1.days[3].items.findIndex((i) => i.title === 'ถ่ายรูปชายหาด');
    expect(s1.days[3].items[idx].time).toBe('09:45');
    // Should be placed after 09:30 - 10:00 and before 10:00 - 10:30
    expect(s1.days[3].items[idx - 1].time).toBe('09:30 - 10:00');
    expect(s1.days[3].items[idx + 1].time).toBe('10:00 - 10:30');

    // Blank time auto-assigns a valid HH:MM - HH:MM slot
    const s2 = addCustomItem(s0, 3, {
      time: '',
      title: 'พักดื่มกาแฟ',
      desc: ''
    });
    const autoItem = s2.days[3].items.find((i) => i.title === 'พักดื่มกาแฟ');
    expect(autoItem?.time).toMatch(/^\d{2}:\d{2} - \d{2}:\d{2}$/);
  });

  it('builds Google Maps search URL from mapQuery or title fallback', () => {
    expect(
      buildGoogleMapsUrl({ title: 'Kiss Bridge', mapQuery: 'Kiss Bridge Sunset Town Phu Quoc' })
    ).toBe('https://www.google.com/maps/search/?api=1&query=Kiss%20Bridge%20Sunset%20Town%20Phu%20Quoc');
    expect(buildGoogleMapsUrl({ title: 'ร้านกาแฟริมทะเล' })).toContain('Phu%20Quoc');
  });

  it('builds per-item Directions URL and full-day multi-stop Google Maps route URL', () => {
    expect(
      buildGoogleMapsDirectionsUrl({ title: 'Kiss Bridge', mapQuery: 'Kiss Bridge Phu Quoc' })
    ).toBe('https://www.google.com/maps/dir/?api=1&destination=Kiss%20Bridge%20Phu%20Quoc');

    const s0 = createInitialTripState();
    const day3Route = buildDayGoogleMapsRouteUrl(s0.days[3]);
    expect(day3Route).toContain('https://www.google.com/maps/dir/?api=1&destination=');
    expect(day3Route).toContain('&waypoints=');

    // Returns null if all items are skipped
    let sSkipped = createInitialTripState();
    for (const item of sSkipped.days[4].items) {
      sSkipped = skipItem(sSkipped, 4, item.id);
    }
    expect(buildDayGoogleMapsRouteUrl(sSkipped.days[4])).toBeNull();
  });
});
