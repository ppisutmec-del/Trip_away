import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Edit3,
  Map,
  Navigation,
  Plus,
  RotateCcw,
  SkipForward,
  Trash2,
  Undo2
} from 'lucide-react';
import type { DayPlan, ItineraryItem } from '../types/trip';
import { buildDayGoogleMapsRouteUrl, buildGoogleMapsDirectionsUrl } from '../utils/tripActions';

interface TimelineListProps {
  dayPlan: DayPlan;
  nextItemId: string | undefined;
  onRevertDone: (itemId: string) => void;
  onSkip: (itemId: string) => void;
  onRestore: (itemId: string) => void;
  onEdit: (itemId: string, patch: { time: string; title: string; desc: string; mapQuery?: string }) => void;
  onMove: (itemId: string, dir: 'up' | 'down') => void;
  onAddCustom: (input: { time: string; title: string; desc: string; mapQuery?: string }) => void;
  onDeleteCustom: (itemId: string) => void;
  onResetDay: () => void;
  onResetAll: () => void;
}

export function TimelineList({
  dayPlan,
  nextItemId,
  onRevertDone,
  onSkip,
  onRestore,
  onEdit,
  onMove,
  onAddCustom,
  onDeleteCustom,
  onResetDay,
  onResetAll
}: TimelineListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ time: '', title: '', desc: '', mapQuery: '' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({ time: '', title: '', desc: '', mapQuery: '' });
  const [showSkipped, setShowSkipped] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  const activeItems = dayPlan.items.filter((i) => i.status !== 'skipped');
  const skippedItems = dayPlan.items.filter((i) => i.status === 'skipped');
  const dayRouteUrl = buildDayGoogleMapsRouteUrl(dayPlan);

  const startEdit = (item: ItineraryItem) => {
    setEditingId(item.id);
    setEditForm({
      time: item.time,
      title: item.title,
      desc: item.desc,
      mapQuery: item.mapQuery ?? ''
    });
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-800">{dayPlan.zone}</h2>
          <p className="text-[11.5px] text-slate-500">ที่พัก: {dayPlan.accommodation}</p>
        </div>
        <div className="flex items-center gap-1.5">
          {dayRouteUrl && (
            <a
              href={dayRouteUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`นำทางทั้ง Day ${dayPlan.day}`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 text-xs font-semibold hover:bg-sky-100"
            >
              <Map className="w-3.5 h-3.5" />
              <span>ทั้ง Day</span>
            </a>
          )}
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-teal-50 text-teal-700 border border-teal-200 text-xs font-semibold cursor-pointer hover:bg-teal-100"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>เพิ่มรายการ</span>
          </button>
          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            title="รีเซ็ตแผน"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white text-slate-600 border border-slate-200 text-xs font-semibold cursor-pointer hover:bg-slate-50"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>รีเซ็ต</span>
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!addForm.title.trim()) return;
            onAddCustom(addForm);
            setAddForm({ time: '', title: '', desc: '', mapQuery: '' });
            setShowAddForm(false);
          }}
          className="bg-white border border-teal-200 rounded-2xl p-3 space-y-2 shadow-xs"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-teal-800">เพิ่มกิจกรรมใหม่ใน Day {dayPlan.day}</span>
            <span className="text-[10.5px] text-slate-500">จัดลำดับเวลาให้อัตโนมัติ</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input
              type="text"
              value={addForm.time}
              onChange={(e) => setAddForm((f) => ({ ...f, time: e.target.value }))}
              placeholder="เวลา (เว้นว่าง=อัตโนมัติ)"
              className="col-span-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200"
            />
            <input
              type="text"
              required
              value={addForm.title}
              onChange={(e) => setAddForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="ชื่อสถานที่ / กิจกรรม"
              className="col-span-2 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200"
            />
          </div>
          <input
            type="text"
            value={addForm.desc}
            onChange={(e) => setAddForm((f) => ({ ...f, desc: e.target.value }))}
            placeholder="รายละเอียดเพิ่มเติม (ถ้ามี)"
            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200"
          />
          <input
            type="text"
            value={addForm.mapQuery}
            onChange={(e) => setAddForm((f) => ({ ...f, mapQuery: e.target.value }))}
            placeholder="คำค้น Google Maps (ถ้าเว้นว่างจะใช้ชื่อสถานที่)"
            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1.5 text-xs rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              className="px-3 py-1.5 text-xs rounded-lg bg-teal-600 text-white font-semibold cursor-pointer"
            >
              บันทึก
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {activeItems.map((item, idx) => {
          const isCurrent = item.id === nextItemId;
          const isDone = item.status === 'done';
          const isEditing = editingId === item.id;

          return (
            <div
              key={item.id}
              className={`rounded-2xl border p-3 transition ${
                isCurrent
                  ? 'bg-white border-teal-500 ring-2 ring-teal-500/15'
                  : isDone
                  ? 'bg-slate-50 border-slate-200 opacity-65'
                  : item.isCustom
                  ? 'bg-amber-50/40 border-amber-200'
                  : 'bg-white border-slate-200'
              }`}
            >
              {isEditing ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!editForm.title.trim()) return;
                    onEdit(item.id, editForm);
                    setEditingId(null);
                  }}
                  className="space-y-2"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={editForm.time}
                      onChange={(e) => setEditForm((f) => ({ ...f, time: e.target.value }))}
                      className="col-span-1 px-2 py-1 text-xs rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={(e) => setEditForm((f) => ({ ...f, title: e.target.value }))}
                      className="col-span-2 px-2 py-1 text-xs rounded-lg border border-slate-300 bg-white font-semibold"
                    />
                  </div>
                  <input
                    type="text"
                    value={editForm.desc}
                    onChange={(e) => setEditForm((f) => ({ ...f, desc: e.target.value }))}
                    className="w-full px-2 py-1 text-xs rounded-lg border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={editForm.mapQuery}
                    onChange={(e) => setEditForm((f) => ({ ...f, mapQuery: e.target.value }))}
                    placeholder="คำค้น Google Maps"
                    className="w-full px-2 py-1 text-xs rounded-lg border border-slate-300 bg-white"
                  />
                  <div className="flex justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="px-2.5 py-1 text-xs rounded-lg bg-teal-600 text-white font-semibold cursor-pointer"
                    >
                      บันทึก
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex items-start gap-2.5">
                  <div className="w-[74px] shrink-0 pt-0.5">
                    <div className="text-[11.5px] font-bold text-teal-700 leading-tight">
                      {item.time}
                    </div>
                    {isDone && (
                      <button
                        type="button"
                        onClick={() => onRevertDone(item.id)}
                        className="mt-1 text-[10.5px] text-slate-500 hover:text-teal-700 underline cursor-pointer"
                      >
                        ทำซ้ำ/ย้อน
                      </button>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div
                      className={`text-xs font-bold text-slate-900 leading-snug ${
                        isDone ? 'line-through' : ''
                      }`}
                    >
                      {item.title}
                    </div>
                    {item.desc && (
                      <p className="text-[11.5px] text-slate-600 mt-0.5 leading-relaxed">
                        {item.desc}
                      </p>
                    )}
                    {item.tagText && (
                      <span
                        className={`inline-block mt-1.5 text-[10.5px] font-semibold px-2 py-0.5 rounded-md ${
                          item.tagType === 'warn'
                            ? 'bg-amber-100 text-amber-800'
                            : item.tagType === 'ticket'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {item.tagText}
                      </span>
                    )}
                    <div className="mt-1.5">
                      <a
                        href={buildGoogleMapsDirectionsUrl(item)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 hover:underline"
                      >
                        <Navigation className="w-3 h-3" />
                        <span>นำทาง (Maps)</span>
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => onMove(item.id, 'up')}
                        aria-label={`เลื่อน ${item.title} ขึ้น`}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === activeItems.length - 1}
                        onClick={() => onMove(item.id, 'down')}
                        aria-label={`เลื่อน ${item.title} ลง`}
                        className="p-1 text-slate-400 hover:text-slate-700 disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label={`แก้ไข ${item.title}`}
                        className="p-1 text-slate-400 hover:text-teal-700 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      {item.isCustom ? (
                        <button
                          type="button"
                          onClick={() => onDeleteCustom(item.id)}
                          aria-label={`ลบ ${item.title}`}
                          className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onSkip(item.id)}
                          aria-label={`ข้าม ${item.title}`}
                          title="ข้ามรายการนี้"
                          className="p-1 text-slate-400 hover:text-amber-600 cursor-pointer"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {skippedItems.length > 0 && (
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setShowSkipped((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-200/70 text-slate-700 text-xs font-semibold cursor-pointer"
          >
            <span>รายการที่ข้ามไว้ ({skippedItems.length})</span>
            {showSkipped ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {showSkipped && (
            <div className="mt-2 space-y-2">
              {skippedItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-500 mr-1.5">{item.time}</span>
                    <span className="text-slate-700">{item.title}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRestore(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 font-semibold shrink-0 cursor-pointer"
                  >
                    <Undo2 className="w-3 h-3" />
                    <span>กู้คืน</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {showResetModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowResetModal(false);
          }}
        >
          <div className="w-full max-w-xs bg-white rounded-2xl p-4 space-y-3 shadow-xl">
            <h3 className="text-sm font-bold text-slate-900">รีเซ็ตกลับเป็นแผนตั้งต้น?</h3>
            <p className="text-xs text-slate-600">
              เลือกได้ว่าจะรีเซ็ตเฉพาะ Day {dayPlan.day} หรือรีเซ็ตใหม่ทั้งหมด (รวมตั๋วที่ติ๊กไว้)
            </p>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetDay();
                  setShowResetModal(false);
                }}
                className="w-full py-2 rounded-xl bg-amber-500 text-white text-xs font-bold cursor-pointer"
              >
                รีเซ็ตเฉพาะ Day {dayPlan.day}
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setShowResetModal(false);
                }}
                className="w-full py-2 rounded-xl bg-rose-600 text-white text-xs font-bold cursor-pointer"
              >
                รีเซ็ตทั้งทริป
              </button>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="w-full py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
              >
                ยกเลิก
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
