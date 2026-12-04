import { CheckCircle2, MapPin, ArrowRight, Navigation } from 'lucide-react';
import type { ItineraryItem } from '../types/trip';
import { buildGoogleMapsDirectionsUrl } from '../utils/tripActions';

interface UpNextCardProps {
  day: 1 | 2 | 3 | 4;
  nextItem: ItineraryItem | undefined;
  onMarkDone: (itemId: string) => void;
  onOpenNearby: () => void;
  onGoNextDay: () => void;
}

export function UpNextCard({
  day,
  nextItem,
  onMarkDone,
  onOpenNearby,
  onGoNextDay
}: UpNextCardProps) {
  if (!nextItem) {
    return (
      <section className="rounded-2xl bg-gradient-to-br from-teal-700 via-teal-600 to-emerald-500 text-white p-4 shadow-md">
        <div className="text-xs font-semibold uppercase tracking-wide text-teal-100 mb-1">
          🎉 Day {day} เสร็จครบแล้ว
        </div>
        <h2 className="text-lg font-bold mb-1.5">ครบทุกกิจกรรมของวันนี้แล้ว!</h2>
        <p className="text-xs text-teal-50 mb-3">
          คุณสามารถค้นหาจุดห้ามพลาดแถวนี้เพิ่ม หรือข้ามไปดูแผนวันถัดไปได้เลย
        </p>
        <div className="flex gap-2">
          {day < 4 && (
            <button
              type="button"
              onClick={onGoNextDay}
              className="flex-1 inline-flex items-center justify-center gap-1.5 bg-white text-teal-800 font-bold text-xs py-2.5 px-3 rounded-xl cursor-pointer hover:bg-teal-50"
            >
              <span>ไป Day {day + 1}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenNearby}
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-slate-900/30 border border-white/30 text-white font-semibold text-xs py-2.5 px-3 rounded-xl cursor-pointer hover:bg-slate-900/40"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>แถวนี้มีอะไร</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="ต่อไปต้องไปไหน"
      className="rounded-2xl bg-gradient-to-br from-teal-700 via-teal-600 to-teal-500 text-white p-4 shadow-md"
    >
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wide text-teal-100 mb-1.5">
        <span>⏭️ ต่อไปต้องไปไหน</span>
        <span className="bg-white/20 px-2 py-0.5 rounded-full text-white">{nextItem.time}</span>
      </div>

      <h2 className="text-lg font-bold leading-snug mb-1.5">{nextItem.title}</h2>

      <div className="text-xs text-teal-50 bg-white/15 rounded-xl px-3 py-2 mb-3 leading-relaxed">
        {nextItem.desc}
        {nextItem.tagText && (
          <div className="mt-1.5 inline-block bg-amber-300/95 text-slate-900 font-bold px-2 py-0.5 rounded-md text-[11px]">
            ⚠️ {nextItem.tagText}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => onMarkDone(nextItem.id)}
          className="flex-1 min-w-[130px] inline-flex items-center justify-center gap-1.5 bg-white text-teal-800 font-bold text-xs py-2.5 px-3 rounded-xl cursor-pointer hover:bg-teal-50 active:scale-[0.99] transition"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>เสร็จแล้ว ไปต่อ</span>
        </button>
        <a
          href={buildGoogleMapsDirectionsUrl(nextItem)}
          target="_blank"
          rel="noreferrer"
          aria-label={`นำทางไป ${nextItem.title}`}
          className="inline-flex items-center justify-center gap-1.5 bg-slate-900/35 border border-white/30 text-white font-semibold text-xs py-2.5 px-3 rounded-xl hover:bg-slate-900/50"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>นำทาง (Maps)</span>
        </a>
        <button
          type="button"
          onClick={onOpenNearby}
          className="inline-flex items-center justify-center gap-1.5 bg-slate-900/25 border border-white/30 text-white font-semibold text-xs py-2.5 px-3 rounded-xl cursor-pointer hover:bg-slate-900/40"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>แถวนี้</span>
        </button>
      </div>
    </section>
  );
}
