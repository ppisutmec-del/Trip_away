import { createInitialTripState } from '../data/seedTrip';
import type {
  BudgetItem,
  DayPlan,
  ItineraryItem,
  NearbySpot,
  PrepChecklistItem,
  TicketItem,
  TripState
} from '../types/trip';

export { createInitialTripState };

type DayNum = 1 | 2 | 3 | 4;

export function getDefaultDayIndex(now: Date = new Date()): DayNum {
  const bkkDate = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bangkok',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).format(now);

  if (bkkDate === '2026-12-09') return 1;
  if (bkkDate === '2026-12-10') return 2;
  if (bkkDate === '2026-12-11') return 3;
  if (bkkDate === '2026-12-12') return 4;
  return 1;
}

function withReindexedOrder(items: ItineraryItem[]): ItineraryItem[] {
  return items.map((item, idx) => ({ ...item, order: idx }));
}

function updateDayItems(
  state: TripState,
  day: DayNum,
  updater: (items: ItineraryItem[]) => ItineraryItem[]
): TripState {
  const currentDay = state.days[day];
  const nextItems = withReindexedOrder(updater(currentDay.items));
  return {
    ...state,
    updatedAt: Date.now(),
    days: {
      ...state.days,
      [day]: {
        ...currentDay,
        items: nextItems
      }
    }
  };
}

export function markItemDone(state: TripState, day: DayNum, itemId: string): TripState {
  return updateDayItems(state, day, (items) =>
    items.map((item) => (item.id === itemId ? { ...item, status: 'done' } : item))
  );
}

export function revertItemDone(state: TripState, day: DayNum, itemId: string): TripState {
  return updateDayItems(state, day, (items) =>
    items.map((item) => (item.id === itemId ? { ...item, status: 'upcoming' } : item))
  );
}

export function skipItem(state: TripState, day: DayNum, itemId: string): TripState {
  return updateDayItems(state, day, (items) =>
    items.map((item) => (item.id === itemId ? { ...item, status: 'skipped' } : item))
  );
}

export function restoreItem(state: TripState, day: DayNum, itemId: string): TripState {
  return updateDayItems(state, day, (items) =>
    items.map((item) => (item.id === itemId ? { ...item, status: 'upcoming' } : item))
  );
}

export function parseStartMinutes(timeStr: string): number | null {
  const match = timeStr.match(/(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return null;
  return h * 60 + m;
}

function parseEndMinutes(timeStr: string): number | null {
  const matches = [...timeStr.matchAll(/(\d{1,2}):(\d{2})/g)];
  if (matches.length === 0) return null;
  const last = matches[matches.length - 1];
  const h = Number(last[1]);
  const m = Number(last[2]);
  if (h > 23 || m > 59) return null;
  const mins = h * 60 + m;
  return matches.length === 1 ? mins + 30 : mins;
}

function formatMinutes(totalMins: number): string {
  const clamped = Math.min(23 * 60 + 59, Math.max(0, totalMins));
  const h = Math.floor(clamped / 60);
  const m = clamped % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function normalizeTimeInput(timeStr: string): string {
  return timeStr.trim().replace(/^(\d):(\d{2})/, '0$1:$2');
}

function suggestNextTimeSlot(items: ItineraryItem[]): string {
  const timed = items
    .filter((i) => i.status !== 'skipped')
    .map((i) => ({ start: parseStartMinutes(i.time), end: parseEndMinutes(i.time) }))
    .filter((t): t is { start: number; end: number } => t.start !== null && t.end !== null)
    .sort((a, b) => a.start - b.start);

  for (let idx = 0; idx < timed.length - 1; idx++) {
    const gap = timed[idx + 1].start - timed[idx].end;
    if (gap >= 30) {
      return `${formatMinutes(timed[idx].end)} - ${formatMinutes(timed[idx].end + 30)}`;
    }
  }

  if (timed.length > 0) {
    const lastEnd = timed[timed.length - 1].end;
    return `${formatMinutes(lastEnd)} - ${formatMinutes(lastEnd + 30)}`;
  }
  return '09:00 - 09:30';
}

function sortItemsChronologically(items: ItineraryItem[]): ItineraryItem[] {
  const timed = items
    .map((item, idx) => ({ item, idx, start: parseStartMinutes(item.time) }))
    .filter((x) => x.start !== null)
    .sort((a, b) => a.start! - b.start! || a.idx - b.idx);

  let timedCursor = 0;
  return items.map((item) => {
    if (parseStartMinutes(item.time) === null) return item;
    return timed[timedCursor++].item;
  });
}

function resolveMapDestination(item: { title: string; mapQuery?: string }): string {
  return item.mapQuery?.trim() || `${item.title.replace(/^📍\s*/, '')} Phu Quoc`;
}

export function buildGoogleMapsUrl(item: { title: string; mapQuery?: string }): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    resolveMapDestination(item)
  )}`;
}

export function buildGoogleMapsDirectionsUrl(item: { title: string; mapQuery?: string }): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    resolveMapDestination(item)
  )}`;
}

export function buildDayGoogleMapsRouteUrl(dayPlan: DayPlan): string | null {
  const nonSkipped = dayPlan.items.filter((i) => i.status !== 'skipped');
  if (nonSkipped.length === 0) return null;

  const upcoming = nonSkipped.filter((i) => i.status === 'upcoming');
  const source = upcoming.length > 0 ? upcoming : nonSkipped;

  const uniqueStops: string[] = [];
  for (const item of source) {
    const dest = resolveMapDestination(item);
    if (!uniqueStops.includes(dest)) {
      uniqueStops.push(dest);
    }
  }

  if (uniqueStops.length === 0) return null;
  if (uniqueStops.length === 1) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(uniqueStops[0])}`;
  }

  const destination = uniqueStops[uniqueStops.length - 1];
  const waypoints = uniqueStops.slice(0, Math.min(uniqueStops.length - 1, 9));
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    destination
  )}&waypoints=${encodeURIComponent(waypoints.join('|'))}`;
}

export function editItem(
  state: TripState,
  day: DayNum,
  itemId: string,
  patch: Partial<Pick<ItineraryItem, 'time' | 'title' | 'desc' | 'mapQuery'>>
): TripState {
  return updateDayItems(state, day, (items) => {
    const updated = items.map((item) => {
      if (item.id !== itemId) return item;
      const nextTime = patch.time !== undefined ? normalizeTimeInput(patch.time) : item.time;
      return { ...item, ...patch, time: nextTime };
    });
    return patch.time !== undefined ? sortItemsChronologically(updated) : updated;
  });
}

export function moveItem(
  state: TripState,
  day: DayNum,
  itemId: string,
  direction: 'up' | 'down'
): TripState {
  return updateDayItems(state, day, (items) => {
    const idx = items.findIndex((i) => i.id === itemId);
    if (idx === -1) return items;
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (swapIdx < 0 || swapIdx >= items.length) return items;
    const copy = [...items];
    const tmp = copy[idx];
    copy[idx] = copy[swapIdx];
    copy[swapIdx] = tmp;
    return copy;
  });
}

export function addCustomItem(
  state: TripState,
  day: DayNum,
  input: { time: string; title: string; desc: string; mapQuery?: string }
): TripState {
  return updateDayItems(state, day, (items) => {
    const normalized = input.time.trim()
      ? normalizeTimeInput(input.time)
      : suggestNextTimeSlot(items);
    const newItem: ItineraryItem = {
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: normalized,
      title: input.title.trim(),
      desc: input.desc.trim(),
      mapQuery: input.mapQuery?.trim() || undefined,
      status: 'upcoming',
      tagType: 'added',
      tagText: 'เพิ่มเอง',
      isCustom: true,
      order: 0
    };
    return sortItemsChronologically([...items, newItem]);
  });
}

export function deleteCustomItem(state: TripState, day: DayNum, itemId: string): TripState {
  return updateDayItems(state, day, (items) =>
    items.filter((item) => !(item.id === itemId && item.isCustom))
  );
}

export function insertNearbySpot(state: TripState, day: DayNum, spot: NearbySpot): TripState {
  return updateDayItems(state, day, (items) => {
    if (items.some((i) => i.sourceSpotId === spot.id && i.status !== 'skipped')) {
      return items;
    }
    const newItem: ItineraryItem = {
      id: `spot-${spot.id}-${Date.now()}`,
      time: 'แทรกเพิ่ม',
      title: `📍 ${spot.name}`,
      desc: `${spot.dist} · ${spot.why}`,
      mapQuery: spot.mapQuery,
      status: 'upcoming',
      tagType: 'added',
      tagText: 'เพิ่มจากแถวนี้ห้ามพลาด',
      isCustom: true,
      sourceSpotId: spot.id,
      order: 0
    };
    const nextUpcomingIdx = items.findIndex((i) => i.status === 'upcoming');
    if (nextUpcomingIdx === -1) {
      return [...items, newItem];
    }
    const copy = [...items];
    copy.splice(nextUpcomingIdx + 1, 0, newItem);
    return copy;
  });
}

export function updateTicket(
  state: TripState,
  ticketId: string,
  patch: Partial<Pick<TicketItem, 'checked' | 'bookingRef' | 'link' | 'note' | 'imageDataUrl'>>
): TripState {
  return {
    ...state,
    updatedAt: Date.now(),
    tickets: state.tickets.map((tk) => (tk.id === ticketId ? { ...tk, ...patch } : tk))
  };
}

export function resetDay(state: TripState, day: DayNum): TripState {
  const fresh = createInitialTripState();
  return {
    ...state,
    updatedAt: Date.now(),
    days: {
      ...state.days,
      [day]: fresh.days[day]
    }
  };
}

export function resetAllDays(): TripState {
  return createInitialTripState();
}

export function mergeTripState(raw: Partial<TripState> | null | undefined): TripState {
  const base = createInitialTripState();
  if (!raw || typeof raw !== 'object') return base;

  const isLegacyVersion = (raw.version ?? 1) < base.version;

  const days = { ...base.days };
  ([1, 2, 3, 4] as DayNum[]).forEach((d) => {
    const incoming = raw.days?.[d];
    if (!incoming || !Array.isArray(incoming.items) || incoming.items.length === 0) return;

    if (isLegacyVersion) {
      const statusById = new Map(incoming.items.map((item) => [item.id, item.status]));
      const mergedBase = base.days[d].items.map((item) => ({
        ...item,
        status: statusById.get(item.id) ?? item.status
      }));
      const customItems = incoming.items.filter((item) => item.isCustom);
      days[d] = {
        ...base.days[d],
        items: withReindexedOrder([...mergedBase, ...customItems])
      };
    } else {
      days[d] = {
        ...base.days[d],
        ...incoming,
        items: withReindexedOrder(incoming.items)
      };
    }
  });

  const tickets =
    Array.isArray(raw.tickets) && raw.tickets.length > 0
      ? base.tickets.map((baseTk) => {
          const match = raw.tickets?.find((t) => t.id === baseTk.id);
          if (!match) return baseTk;
          return isLegacyVersion
            ? {
                ...baseTk,
                bookingRef: match.bookingRef ?? baseTk.bookingRef,
                link: match.link ?? baseTk.link,
                imageDataUrl: match.imageDataUrl ?? baseTk.imageDataUrl,
                checked: baseTk.checked || match.checked
              }
            : { ...baseTk, ...match };
        })
      : base.tickets;

  const prepChecklist =
    Array.isArray(raw.prepChecklist) && raw.prepChecklist.length > 0
      ? isLegacyVersion
        ? [
            ...base.prepChecklist.map((baseItem) => {
              const match = raw.prepChecklist?.find((p) => p.id === baseItem.id);
              return match ? { ...baseItem, checked: match.checked } : baseItem;
            }),
            ...raw.prepChecklist.filter((p) => p.isCustom)
          ]
        : raw.prepChecklist
      : base.prepChecklist;

  const budgetItems =
    Array.isArray(raw.budgetItems) && raw.budgetItems.length > 0
      ? isLegacyVersion
        ? [...base.budgetItems, ...raw.budgetItems.filter((b) => b.isCustom)]
        : raw.budgetItems
      : base.budgetItems;

  return {
    ...base,
    ...raw,
    version: base.version,
    days,
    tickets,
    prepChecklist,
    budgetItems
  };
}

export function togglePrepItem(state: TripState, prepId: string): TripState {
  return {
    ...state,
    updatedAt: Date.now(),
    prepChecklist: state.prepChecklist.map((item) =>
      item.id === prepId ? { ...item, checked: !item.checked } : item
    )
  };
}

export function addPrepItem(
  state: TripState,
  input: { title: string; note?: string }
): TripState {
  const newItem: PrepChecklistItem = {
    id: `prep-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: input.title.trim(),
    note: input.note?.trim() || undefined,
    checked: false,
    isCustom: true
  };
  return {
    ...state,
    updatedAt: Date.now(),
    prepChecklist: [...state.prepChecklist, newItem]
  };
}

export function updatePrepItem(
  state: TripState,
  prepId: string,
  patch: Partial<Pick<PrepChecklistItem, 'title' | 'note' | 'checked'>>
): TripState {
  return {
    ...state,
    updatedAt: Date.now(),
    prepChecklist: state.prepChecklist.map((item) =>
      item.id === prepId ? { ...item, ...patch } : item
    )
  };
}

export function deletePrepItem(state: TripState, prepId: string): TripState {
  return {
    ...state,
    updatedAt: Date.now(),
    prepChecklist: state.prepChecklist.filter((item) => item.id !== prepId)
  };
}

export function addBudgetItem(
  state: TripState,
  input: { category: string; amount: number; note?: string; paid?: boolean }
): TripState {
  const newItem: BudgetItem = {
    id: `bg-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category: input.category.trim(),
    amount: Number.isFinite(input.amount) ? input.amount : 0,
    note: input.note?.trim() || undefined,
    paid: Boolean(input.paid),
    isCustom: true
  };
  return {
    ...state,
    updatedAt: Date.now(),
    budgetItems: [...state.budgetItems, newItem]
  };
}

export function updateBudgetItem(
  state: TripState,
  budgetId: string,
  patch: Partial<Pick<BudgetItem, 'category' | 'amount' | 'note' | 'paid'>>
): TripState {
  return {
    ...state,
    updatedAt: Date.now(),
    budgetItems: state.budgetItems.map((item) =>
      item.id === budgetId ? { ...item, ...patch } : item
    )
  };
}

export function deleteBudgetItem(state: TripState, budgetId: string): TripState {
  return {
    ...state,
    updatedAt: Date.now(),
    budgetItems: state.budgetItems.filter((item) => item.id !== budgetId)
  };
}
