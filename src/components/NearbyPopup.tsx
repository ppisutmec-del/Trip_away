import { useState } from 'react';
import { ExternalLink, MapPin, Plus, Search, X, Check } from 'lucide-react';
import type { NearbyCategory, NearbySpot } from '../types/trip';

interface NearbyPopupProps {
  isOpen: boolean;
  zoneName: string;
  spots: NearbySpot[];
  insertedSpotIds: Set<string>;
  onClose: () => void;
  onInsertSpot: (spot: NearbySpot) => void;
}

const CATEGORIES: Array<'all' | NearbyCategory> = ['all', 'ของกิน', 'ถ่ายรูป', 'โชว์/ชิลล์'];

export function NearbyPopup({
  isOpen,
  zoneName,
  spots,
  insertedSpotIds,
  onClose,
  onInsertSpot
}: NearbyPopupProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | NearbyCategory>('all');

  if (!isOpen) return null;

  const q = query.trim().toLowerCase();
  const filtered = spots.filter((s) => {
    const matchCat = category === 'all' || s.category === category;
    const matchQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.why.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q);
    return matchCat && matchQuery;
  });

  return (
    <div
      className="fixed inset-0 z-40 bg-slate-900/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="แถวนี้มีอะไรห้ามพลาด"
    >
      <div className="w-full max-w-md max-h-[85dvh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-start justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-teal-600" />
              <span>ห้ามพลาดแถว {zoneName}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              กดแทรกเข้าแพลนต่อจากคิวปัจจุบัน หรือกดปิดได้ทุกเมื่อ
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดกล่องแนะนำ"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหา เช่น คาเฟ่, ซีฟู้ด, มุมถ่ายรูป..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:border-teal-500"
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1 rounded-full text-[11.5px] font-medium border whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat === 'all' ? 'ทั้งหมด' : cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 overflow-y-auto space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-500">
              ไม่พบสถานที่ที่ตรงกับคำค้นหา
            </div>
          ) : (
            filtered.map((spot) => {
              const isAdded = insertedSpotIds.has(spot.id);
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                spot.mapQuery
              )}`;
              return (
                <div
                  key={spot.id}
                  className="border border-slate-200 rounded-2xl p-3 bg-white shadow-2xs"
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="text-sm font-bold text-slate-900">{spot.name}</h4>
                    <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full whitespace-nowrap">
                      {spot.dist}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed mb-2.5">{spot.why}</p>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold text-slate-500">
                        #{spot.category}
                      </span>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-0.5 text-[11px] font-medium text-sky-600 hover:underline"
                      >
                        <span>แผนที่</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <button
                      type="button"
                      disabled={isAdded}
                      onClick={() => onInsertSpot(spot)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                        isAdded
                          ? 'bg-slate-200 text-slate-500 cursor-default'
                          : 'bg-teal-600 hover:bg-teal-700 text-white cursor-pointer'
                      }`}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>เพิ่มในแพลนแล้ว</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>แทรกเข้าแพลน</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
