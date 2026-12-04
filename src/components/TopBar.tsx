import { useState } from 'react';
import {
  Check,
  ClipboardCheck,
  Copy,
  Link2,
  Ticket,
  Undo2,
  Wallet,
  Wifi,
  WifiOff,
  Cloud,
  HardDrive
} from 'lucide-react';
import type { DayPlan, SyncStatus } from '../types/trip';

interface TopBarProps {
  title: string;
  dateRange: string;
  activeDay: 1 | 2 | 3 | 4;
  days: Record<1 | 2 | 3 | 4, DayPlan>;
  onSelectDay: (day: 1 | 2 | 3 | 4) => void;
  checkedTickets: number;
  totalTickets: number;
  onOpenTickets: () => void;
  prepDone: number;
  prepTotal: number;
  totalBudget: number;
  onOpenPrep: () => void;
  onOpenBudget: () => void;
  canUndo: boolean;
  onUndo: () => void;
  syncStatus: SyncStatus;
  roomId: string;
  onChangeRoom: (nextRoom: string) => void;
}

const SYNC_META: Record<SyncStatus, { label: string; cls: string }> = {
  synced: { label: 'Synced', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  syncing: { label: 'กำลังซิงก์...', cls: 'bg-sky-50 text-sky-700 border-sky-200' },
  local: { label: 'Local Only', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
  offline: { label: 'Offline', cls: 'bg-amber-50 text-amber-700 border-amber-200' },
  error: { label: 'ซิงก์ขัดข้อง', cls: 'bg-rose-50 text-rose-700 border-rose-200' }
};

export function TopBar({
  title,
  dateRange,
  activeDay,
  days,
  onSelectDay,
  checkedTickets,
  totalTickets,
  onOpenTickets,
  prepDone,
  prepTotal,
  totalBudget,
  onOpenPrep,
  onOpenBudget,
  canUndo,
  onUndo,
  syncStatus,
  roomId,
  onChangeRoom
}: TopBarProps) {
  const [showRoomMenu, setShowRoomMenu] = useState(false);
  const [roomInput, setRoomInput] = useState(roomId);
  const [copied, setCopied] = useState(false);

  const meta = SYNC_META[syncStatus];

  const handleCopyLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('room', roomId);
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored in non-clipboard contexts
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-white border-b border-slate-200 px-4 pt-[calc(0.875rem+env(safe-area-inset-top))] pb-3 shadow-xs">
      <div className="flex items-start justify-between gap-2 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-slate-900">🏝️ {title}</h1>
            <button
              type="button"
              onClick={() => {
                setRoomInput(roomId);
                setShowRoomMenu((v) => !v);
              }}
              className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border cursor-pointer ${meta.cls}`}
              title="จัดการห้องซิงก์"
            >
              {syncStatus === 'offline' ? (
                <WifiOff className="w-3 h-3" />
              ) : syncStatus === 'local' ? (
                <HardDrive className="w-3 h-3" />
              ) : syncStatus === 'synced' ? (
                <Cloud className="w-3 h-3" />
              ) : (
                <Wifi className="w-3 h-3" />
              )}
              <span>{meta.label}</span>
            </button>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">{dateRange} · ห้อง: {roomId}</p>
        </div>

        <button
          type="button"
          onClick={onOpenTickets}
          className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-full px-3 py-1.5 text-xs font-semibold text-slate-800 cursor-pointer shrink-0"
        >
          <Ticket className="w-3.5 h-3.5 text-teal-600" />
          <span>ตั๋ว &amp; จอง</span>
          <span className="bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded-full text-[11px]">
            {checkedTickets}/{totalTickets}
          </span>
        </button>
      </div>

      {showRoomMenu && (
        <div className="mb-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-700 flex items-center gap-1">
              <Link2 className="w-3.5 h-3.5 text-teal-600" />
              แชร์ลิงก์ห้องให้เพื่อนร่วมทริปซิงก์ตรงกัน
            </span>
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-600 text-white font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              {copied ? 'คัดลอกแล้ว' : 'คัดลอกลิงก์'}
            </button>
          </div>
          <form
            className="flex gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              onChangeRoom(roomInput);
              setShowRoomMenu(false);
            }}
          >
            <input
              type="text"
              value={roomInput}
              onChange={(e) => setRoomInput(e.target.value)}
              placeholder="ชื่อห้อง เช่น phuquoc-dec26"
              className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-white font-semibold cursor-pointer"
            >
              สลับห้อง
            </button>
          </form>
        </div>
      )}

      <div className="flex items-center gap-1.5 mb-2.5">
        <button
          type="button"
          onClick={onOpenPrep}
          aria-label="เตรียมตัวก่อนบิน"
          className="flex-1 inline-flex items-center justify-center gap-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl py-1.5 px-2 text-xs font-semibold text-slate-800 cursor-pointer"
        >
          <ClipboardCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
          <span className="truncate">เตรียมตัว</span>
          <span className="bg-teal-50 text-teal-700 px-1.5 py-0.5 rounded-full text-[10.5px]">
            {prepDone}/{prepTotal}
          </span>
        </button>
        <button
          type="button"
          onClick={onOpenBudget}
          className="flex-1 inline-flex items-center justify-center gap-1 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl py-1.5 px-2 text-xs font-semibold text-slate-800 cursor-pointer"
        >
          <Wallet className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span className="truncate">งบ ฿{Math.round(totalBudget).toLocaleString('th-TH')}</span>
        </button>
        <button
          type="button"
          disabled={!canUndo}
          onClick={onUndo}
          aria-label="ย้อนกลับ 1 ขั้นตอน"
          title="ย้อนกลับ 1 ขั้นตอน"
          className={`inline-flex items-center justify-center gap-1 rounded-xl py-1.5 px-2.5 text-xs font-semibold border transition shrink-0 ${
            canUndo
              ? 'bg-amber-50 hover:bg-amber-100 border-amber-300 text-amber-900 cursor-pointer'
              : 'bg-slate-50 border-slate-200 text-slate-400 cursor-not-allowed opacity-60'
          }`}
        >
          <Undo2 className="w-3.5 h-3.5" />
          <span>ย้อนกลับ</span>
        </button>
      </div>

      <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="เลือกวันเดินทาง">
        {([1, 2, 3, 4] as const).map((d) => {
          const active = d === activeDay;
          return (
            <button
              key={d}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onSelectDay(d)}
              className={`rounded-xl py-1.5 px-1 text-center border transition cursor-pointer ${
                active
                  ? 'bg-teal-600 border-teal-600 text-white shadow-xs'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <span className="block text-xs font-bold">Day {d}</span>
              <span className={`block text-[10.5px] ${active ? 'text-teal-100' : 'text-slate-500'}`}>
                {days[d].shortDate}
              </span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
