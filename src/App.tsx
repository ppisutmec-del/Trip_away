import { useMemo, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { NEARBY_SPOTS } from './data/seedTrip';
import { useTripSync } from './hooks/useTripSync';
import {
  addBudgetItem,
  addCustomItem,
  addPrepItem,
  deleteBudgetItem,
  deleteCustomItem,
  deletePrepItem,
  editItem,
  getDefaultDayIndex,
  insertNearbySpot,
  markItemDone,
  moveItem,
  resetAllDays,
  resetDay,
  restoreItem,
  revertItemDone,
  skipItem,
  togglePrepItem,
  updateBudgetItem,
  updatePrepItem,
  updateTicket
} from './utils/tripActions';
import { TopBar } from './components/TopBar';
import { UpNextCard } from './components/UpNextCard';
import { TimelineList } from './components/TimelineList';
import { NearbyPopup } from './components/NearbyPopup';
import { TicketsModal } from './components/TicketsModal';
import { PrepBudgetModal } from './components/PrepBudgetModal';
import { AiChatModal } from './components/AiChatModal';

export default function App() {
  const { state, syncStatus, roomId, setRoomId, updateState, canUndo, undo } = useTripSync();
  const [activeDay, setActiveDay] = useState<1 | 2 | 3 | 4>(() => getDefaultDayIndex());
  const [isNearbyOpen, setIsNearbyOpen] = useState(false);
  const [isTicketsOpen, setIsTicketsOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [prepBudgetModal, setPrepBudgetModal] = useState<{ open: boolean; tab: 'prep' | 'budget' }>({
    open: false,
    tab: 'prep'
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };

  const dayPlan = state.days[activeDay];
  const nextItem = dayPlan.items.find((i) => i.status === 'upcoming');
  const daySpots = useMemo(
    () => NEARBY_SPOTS.filter((s) => s.day === activeDay),
    [activeDay]
  );

  const insertedSpotIds = useMemo(() => {
    const ids = new Set<string>();
    dayPlan.items.forEach((item) => {
      if (item.sourceSpotId && item.status !== 'skipped') {
        ids.add(item.sourceSpotId);
      }
    });
    return ids;
  }, [dayPlan.items]);

  const checkedTickets = state.tickets.filter((t) => t.checked).length;
  const prepDone = state.prepChecklist.filter((p) => p.checked).length;
  const totalBudget = state.budgetItems.reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="min-h-dvh bg-slate-100 flex justify-center">
      <div className="w-full max-w-md min-h-dvh bg-slate-50 shadow-xl flex flex-col relative">
        {toast && (
          <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg whitespace-nowrap">
            {toast}
          </div>
        )}

        <TopBar
          title={state.title}
          dateRange={state.dateRange}
          activeDay={activeDay}
          days={state.days}
          onSelectDay={setActiveDay}
          checkedTickets={checkedTickets}
          totalTickets={state.tickets.length}
          onOpenTickets={() => setIsTicketsOpen(true)}
          prepDone={prepDone}
          prepTotal={state.prepChecklist.length}
          totalBudget={totalBudget}
          onOpenPrep={() => setPrepBudgetModal({ open: true, tab: 'prep' })}
          onOpenBudget={() => setPrepBudgetModal({ open: true, tab: 'budget' })}
          canUndo={canUndo}
          onUndo={() => {
            if (undo()) showToast('ย้อนกลับ 1 ขั้นตอนแล้ว');
          }}
          syncStatus={syncStatus}
          roomId={roomId}
          onChangeRoom={setRoomId}
        />

        <main className="flex-1 p-4 pb-[calc(6rem+env(safe-area-inset-bottom))] space-y-4">
          <UpNextCard
            day={activeDay}
            nextItem={nextItem}
            onMarkDone={(id) => updateState((prev) => markItemDone(prev, activeDay, id))}
            onOpenNearby={() => setIsNearbyOpen(true)}
            onGoNextDay={() => {
              if (activeDay < 4) setActiveDay((activeDay + 1) as 1 | 2 | 3 | 4);
            }}
          />

          <TimelineList
            dayPlan={dayPlan}
            nextItemId={nextItem?.id}
            onRevertDone={(id) => updateState((prev) => revertItemDone(prev, activeDay, id))}
            onSkip={(id) => updateState((prev) => skipItem(prev, activeDay, id))}
            onRestore={(id) => updateState((prev) => restoreItem(prev, activeDay, id))}
            onEdit={(id, patch) => updateState((prev) => editItem(prev, activeDay, id, patch))}
            onMove={(id, dir) => updateState((prev) => moveItem(prev, activeDay, id, dir))}
            onAddCustom={(input) => updateState((prev) => addCustomItem(prev, activeDay, input))}
            onDeleteCustom={(id) => updateState((prev) => deleteCustomItem(prev, activeDay, id))}
            onResetDay={() => {
              updateState((prev) => resetDay(prev, activeDay));
              showToast(`รีเซ็ตแผน Day ${activeDay} แล้ว`);
            }}
            onResetAll={() => {
              updateState(() => resetAllDays());
              showToast('รีเซ็ตแผนทั้งทริปแล้ว');
            }}
          />
        </main>

        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 bg-gradient-to-t from-slate-50 via-slate-50/95 to-transparent z-20 flex gap-2">
          <button
            type="button"
            onClick={() => setIsNearbyOpen(true)}
            className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm py-3.5 px-3 rounded-2xl shadow-lg flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.99] transition"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>แถวนี้ห้ามพลาด</span>
          </button>
          <button
            type="button"
            onClick={() => setIsAiOpen(true)}
            className="bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs sm:text-sm py-3.5 px-4 rounded-2xl shadow-lg flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.99] transition shrink-0"
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>ถาม AI</span>
          </button>
        </div>

        <NearbyPopup
          isOpen={isNearbyOpen}
          zoneName={dayPlan.zone}
          spots={daySpots}
          insertedSpotIds={insertedSpotIds}
          onClose={() => setIsNearbyOpen(false)}
          onInsertSpot={(spot) => {
            updateState((prev) => insertNearbySpot(prev, activeDay, spot));
            setIsNearbyOpen(false);
            showToast(`แทรก "${spot.name}" เข้าแพลนแล้ว`);
          }}
        />

        <TicketsModal
          isOpen={isTicketsOpen}
          tripState={state}
          onClose={() => setIsTicketsOpen(false)}
          onUpdateTicket={(id, patch) =>
            updateState((prev) => updateTicket(prev, id, patch))
          }
        />

        <PrepBudgetModal
          isOpen={prepBudgetModal.open}
          initialTab={prepBudgetModal.tab}
          tripState={state}
          onClose={() => setPrepBudgetModal((m) => ({ ...m, open: false }))}
          onTogglePrep={(id) => updateState((prev) => togglePrepItem(prev, id))}
          onAddPrep={(input) => updateState((prev) => addPrepItem(prev, input))}
          onUpdatePrep={(id, patch) => updateState((prev) => updatePrepItem(prev, id, patch))}
          onDeletePrep={(id) => updateState((prev) => deletePrepItem(prev, id))}
          onAddBudget={(input) => updateState((prev) => addBudgetItem(prev, input))}
          onUpdateBudget={(id, patch) => updateState((prev) => updateBudgetItem(prev, id, patch))}
          onDeleteBudget={(id) => updateState((prev) => deleteBudgetItem(prev, id))}
        />

        <AiChatModal
          isOpen={isAiOpen}
          dayPlan={dayPlan}
          onClose={() => setIsAiOpen(false)}
          onInsertPlace={(place) => {
            updateState((prev) =>
              addCustomItem(prev, activeDay, {
                time: place.time,
                title: place.name,
                desc: place.desc,
                mapQuery: place.mapQuery
              })
            );
            showToast(`แทรก "${place.name}" เข้าแพลนแล้ว`);
          }}
        />
      </div>
    </div>
  );
}
