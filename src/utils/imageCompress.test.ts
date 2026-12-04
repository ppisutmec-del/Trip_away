import { describe, it, expect } from 'vitest';
import { createInitialTripState } from '../data/seedTrip';
import { canSafelyStoreImage, estimateStateBytes } from './imageCompress';

describe('imageCompress', () => {
  it('estimates UTF-8 byte size of TripState', () => {
    const s = createInitialTripState();
    const bytes = estimateStateBytes(s);
    expect(bytes).toBeGreaterThan(2000);
    expect(bytes).toBeLessThan(100_000);
  });

  it('allows small compressed QR images and rejects payloads pushing state over 850 KB', () => {
    const s = createInitialTripState();
    const smallDataUrl = 'data:image/jpeg;base64,' + 'A'.repeat(20_000);
    expect(canSafelyStoreImage(s, s.tickets[0].id, smallDataUrl)).toBe(true);

    const hugeDataUrl = 'data:image/jpeg;base64,' + 'A'.repeat(900_000);
    expect(canSafelyStoreImage(s, s.tickets[0].id, hugeDataUrl)).toBe(false);
  });
});
