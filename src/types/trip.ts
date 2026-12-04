export type ItemStatus = 'upcoming' | 'done' | 'skipped';
export type TagType = 'warn' | 'ticket' | 'added';
export type NearbyCategory = 'ของกิน' | 'ถ่ายรูป' | 'โชว์/ชิลล์';
export type SyncStatus = 'synced' | 'syncing' | 'local' | 'offline' | 'error';

export interface ItineraryItem {
  id: string;
  time: string;
  title: string;
  desc: string;
  status: ItemStatus;
  tagType?: TagType;
  tagText?: string;
  isCustom?: boolean;
  sourceSpotId?: string;
  mapQuery?: string;
  order: number;
}

export interface DayPlan {
  day: 1 | 2 | 3 | 4;
  dateLabel: string;
  shortDate: string;
  zone: string;
  accommodation: string;
  items: ItineraryItem[];
}

export interface NearbySpot {
  id: string;
  day: 1 | 2 | 3 | 4;
  name: string;
  dist: string;
  category: NearbyCategory;
  why: string;
  mapQuery: string;
}

export interface TicketItem {
  id: string;
  title: string;
  dayLabel: string;
  checked: boolean;
  bookingRef?: string;
  link?: string;
  note?: string;
  imageDataUrl?: string;
}

export interface PrepChecklistItem {
  id: string;
  title: string;
  note?: string;
  checked: boolean;
  isCustom?: boolean;
}

export interface BudgetItem {
  id: string;
  category: string;
  amount: number;
  note?: string;
  paid: boolean;
  isCustom?: boolean;
}

export interface TripState {
  version: number;
  title: string;
  dateRange: string;
  flightOut: string;
  flightBack: string;
  days: Record<1 | 2 | 3 | 4, DayPlan>;
  tickets: TicketItem[];
  prepChecklist: PrepChecklistItem[];
  budgetItems: BudgetItem[];
  updatedAt: number;
}
