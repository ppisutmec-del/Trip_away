import { useState } from 'react';
import { ImagePlus, Trash2, X, ExternalLink, Maximize2 } from 'lucide-react';
import type { TicketItem, TripState } from '../types/trip';
import { canSafelyStoreImage, compressTicketImage } from '../utils/imageCompress';

interface TicketsModalProps {
  isOpen: boolean;
  tripState: TripState;
  onClose: () => void;
  onUpdateTicket: (
    ticketId: string,
    patch: Partial<Pick<TicketItem, 'checked' | 'bookingRef' | 'link' | 'note' | 'imageDataUrl'>>
  ) => void;
}

export function TicketsModal({
  isOpen,
  tripState,
  onClose,
  onUpdateTicket
}: TicketsModalProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleImageUpload = async (ticketId: string, file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    try {
      const dataUrl = await compressTicketImage(file);
      if (!canSafelyStoreImage(tripState, ticketId, dataUrl)) {
        setUploadError('รูปภาพรวมของทริปใกล้เต็มขีดจำกัดซิงก์ (1 MB) กรุณาลบรูปเก่าบางใบก่อน');
        return;
      }
      onUpdateTicket(ticketId, { imageDataUrl: dataUrl });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'อัปโหลดรูปไม่สำเร็จ');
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
      aria-label="ตั๋วและการจอง"
    >
      <div className="w-full max-w-md max-h-[88dvh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-4 py-3.5 border-b border-slate-200 flex items-start justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">🎫 ตั๋ว &amp; ข้อมูลการจอง</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              เก็บเลข Booking, ลิงก์ และรูป QR Code ไว้เปิดดูแบบออฟไลน์ได้
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="ปิดหน้าต่างตั๋ว"
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {uploadError && (
          <div className="mx-4 mt-3 px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {uploadError}
          </div>
        )}

        <div className="p-4 overflow-y-auto space-y-2.5">
          {tripState.tickets.map((tk) => {
            const isExpanded = expandedId === tk.id;
            return (
              <div
                key={tk.id}
                className={`border rounded-2xl p-3 transition ${
                  tk.checked ? 'border-slate-200 bg-white' : 'border-amber-300 bg-amber-50/50'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <input
                    type="checkbox"
                    checked={tk.checked}
                    onChange={(e) => onUpdateTicket(tk.id, { checked: e.target.checked })}
                    aria-label={`สถานะ ${tk.title}`}
                    className="mt-1 w-4 h-4 accent-teal-600 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-teal-700">{tk.dayLabel}</span>
                      <button
                        type="button"
                        onClick={() => setExpandedId(isExpanded ? null : tk.id)}
                        className="text-[11px] font-semibold text-sky-700 hover:underline cursor-pointer"
                      >
                        {isExpanded ? 'ซ่อนรายละเอียด' : 'ใส่รหัส/รูป QR'}
                      </button>
                    </div>
                    <div className="text-xs font-bold text-slate-900 mt-0.5">{tk.title}</div>

                    {!isExpanded && (tk.bookingRef || tk.imageDataUrl || tk.link) && (
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-600">
                        {tk.bookingRef && (
                          <span className="bg-slate-100 px-2 py-0.5 rounded-md font-mono">
                            Ref: {tk.bookingRef}
                          </span>
                        )}
                        {tk.imageDataUrl && (
                          <button
                            type="button"
                            onClick={() => setPreviewImage(tk.imageDataUrl!)}
                            className="inline-flex items-center gap-1 text-teal-700 font-semibold cursor-pointer hover:underline"
                          >
                            <Maximize2 className="w-3 h-3" />
                            <span>ดูรูป QR</span>
                          </button>
                        )}
                        {tk.link && (
                          <a
                            href={tk.link}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-sky-600 hover:underline"
                          >
                            <span>เปิดลิงก์</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="mt-3 pt-3 border-t border-slate-200/80 space-y-2 text-xs">
                    <input
                      type="text"
                      value={tk.bookingRef ?? ''}
                      onChange={(e) => onUpdateTicket(tk.id, { bookingRef: e.target.value })}
                      placeholder="เลข Booking / PNR (เช่น ABC123)"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                    <input
                      type="url"
                      value={tk.link ?? ''}
                      onChange={(e) => onUpdateTicket(tk.id, { link: e.target.value })}
                      placeholder="ลิงก์ E-Ticket / Google Drive (ถ้ามี)"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />
                    <input
                      type="text"
                      value={tk.note ?? ''}
                      onChange={(e) => onUpdateTicket(tk.id, { note: e.target.value })}
                      placeholder="โน้ตเพิ่มเติม (เช่น จุดแลกตั๋ว / เงื่อนไข)"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white"
                    />

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 text-white font-semibold cursor-pointer hover:bg-slate-700">
                        <ImagePlus className="w-3.5 h-3.5" />
                        <span>{tk.imageDataUrl ? 'เปลี่ยนรูป QR/ตั๋ว' : 'แนบรูป QR/ตั๋ว'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => void handleImageUpload(tk.id, e.target.files?.[0])}
                        />
                      </label>

                      {tk.imageDataUrl && (
                        <button
                          type="button"
                          onClick={() => onUpdateTicket(tk.id, { imageDataUrl: undefined })}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 text-rose-700 font-semibold cursor-pointer hover:bg-rose-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>ลบรูป</span>
                        </button>
                      )}
                    </div>

                    {tk.imageDataUrl && (
                      <button
                        type="button"
                        onClick={() => setPreviewImage(tk.imageDataUrl!)}
                        className="block w-full mt-1 rounded-xl overflow-hidden border border-slate-200 cursor-pointer"
                      >
                        <img
                          src={tk.imageDataUrl}
                          alt={`QR ${tk.title}`}
                          className="w-full max-h-40 object-contain bg-slate-50"
                        />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="Ticket QR Fullscreen"
            className="max-w-full max-h-full rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
