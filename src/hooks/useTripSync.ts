import { useCallback, useEffect, useRef, useState } from 'react';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { createInitialTripState } from '../data/seedTrip';
import { getFirestoreDb } from '../services/firebase';
import type { SyncStatus, TripState } from '../types/trip';
import { mergeTripState } from '../utils/tripActions';

export const DEFAULT_ROOM_ID = 'phuquoc-dec26';

function getInitialRoomId(): string {
  if (typeof window === 'undefined') return DEFAULT_ROOM_ID;
  const params = new URLSearchParams(window.location.search);
  const room = params.get('room')?.trim();
  return room || DEFAULT_ROOM_ID;
}

function getStorageKey(roomId: string): string {
  return `phuquoc_trip_${roomId}`;
}

function loadLocalState(roomId: string): TripState {
  if (typeof window === 'undefined') return createInitialTripState();
  try {
    const raw = window.localStorage.getItem(getStorageKey(roomId));
    if (!raw) return createInitialTripState();
    return mergeTripState(JSON.parse(raw) as Partial<TripState>);
  } catch {
    return createInitialTripState();
  }
}

function saveLocalState(roomId: string, state: TripState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(roomId), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function useTripSync() {
  const [roomId, setRoomIdState] = useState<string>(getInitialRoomId);
  const [state, setState] = useState<TripState>(() => loadLocalState(getInitialRoomId()));
  const stateRef = useRef<TripState>(state);
  stateRef.current = state;
  const [pastStates, setPastStates] = useState<TripState[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const db = getFirestoreDb();
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(db ? 'syncing' : 'local');

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const setRoomId = useCallback((nextRoom: string) => {
    const cleaned = nextRoom.trim() || DEFAULT_ROOM_ID;
    setRoomIdState(cleaned);
    const loaded = loadLocalState(cleaned);
    stateRef.current = loaded;
    setState(loaded);
    setPastStates([]);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('room', cleaned);
      window.history.replaceState({}, '', url.toString());
    }
  }, []);

  useEffect(() => {
    if (!db) {
      setSyncStatus(isOnline ? 'local' : 'offline');
      return;
    }
    if (!isOnline) {
      setSyncStatus('offline');
    } else {
      setSyncStatus('syncing');
    }

    const docRef = doc(db, 'trips', roomId);
    const unsub = onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const merged = mergeTripState(snap.data() as Partial<TripState>);
          setState(merged);
          saveLocalState(roomId, merged);
        } else {
          const initial = loadLocalState(roomId);
          void setDoc(docRef, initial);
        }
        setSyncStatus(isOnline ? 'synced' : 'offline');
      },
      () => {
        setSyncStatus(isOnline ? 'error' : 'offline');
      }
    );
    return () => unsub();
  }, [db, roomId, isOnline]);

  const persistAndSync = useCallback(
    (next: TripState) => {
      stateRef.current = next;
      setState(next);
      saveLocalState(roomId, next);
      if (db) {
        setSyncStatus(isOnline ? 'syncing' : 'offline');
        void setDoc(doc(db, 'trips', roomId), next)
          .then(() => setSyncStatus(isOnline ? 'synced' : 'offline'))
          .catch(() => setSyncStatus(isOnline ? 'error' : 'offline'));
      }
    },
    [db, roomId, isOnline]
  );

  const updateState = useCallback(
    (updater: (prev: TripState) => TripState) => {
      const prev = stateRef.current;
      const next = updater(prev);
      if (next === prev) return;
      setPastStates((h) => [...h.slice(-19), prev]);
      persistAndSync(next);
    },
    [persistAndSync]
  );

  const undo = useCallback(() => {
    if (pastStates.length === 0) return false;
    const previous = pastStates[pastStates.length - 1];
    setPastStates((h) => h.slice(0, -1));
    persistAndSync({ ...previous, updatedAt: Date.now() });
    return true;
  }, [pastStates, persistAndSync]);

  return {
    state,
    syncStatus,
    roomId,
    setRoomId,
    updateState,
    canUndo: pastStates.length > 0,
    undo
  };
}
