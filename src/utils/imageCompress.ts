import type { TripState } from '../types/trip';

export const MAX_SAFE_STATE_BYTES = 850_000;

export function estimateStateBytes(state: TripState): number {
  return new TextEncoder().encode(JSON.stringify(state)).length;
}

export function canSafelyStoreImage(
  state: TripState,
  ticketId: string,
  imageDataUrl: string
): boolean {
  const simulated: TripState = {
    ...state,
    tickets: state.tickets.map((tk) =>
      tk.id === ticketId ? { ...tk, imageDataUrl } : tk
    )
  };
  return estimateStateBytes(simulated) <= MAX_SAFE_STATE_BYTES;
}

export function compressTicketImage(
  file: File,
  maxDim = 960,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('ไฟล์นี้ไม่ใช่รูปภาพที่รองรับ'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('เบราว์เซอร์ไม่รองรับการย่อรูปภาพ'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
