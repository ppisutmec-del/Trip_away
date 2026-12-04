import { useState } from 'react';
import { Check, Edit3, Plus, Trash2, Wallet, ClipboardCheck, X } from 'lucide-react';
import type { BudgetItem, PrepChecklistItem, TripState } from '../types/trip';

interface PrepBudgetModalProps {
  isOpen: boolean;
  initialTab: 'prep' | 'budget';
  tripState: TripState;
  onClose: () => void;
  onTogglePrep: (prepId: string) => void;
  onAddPrep: (input: { title: string; note?: string }) => void;
  onUpdatePrep: (prepId: string, patch: Partial<Pick<PrepChecklistItem, 'title' | 'note' | 'checked'>>) => void;
  onDeletePrep: (prepId: string) => void;
  onAddBudget: (input: { category: string; amount: number; note?: string; paid?: boolean }) => void;
  onUpdateBudget: (budgetId: string, patch: Partial<Pick<BudgetItem, 'category' | 'amount' | 'note' | 'paid'>>) => void;
  onDeleteBudget: (budgetId: string) => void;
}

function formatTHB(val: number): string {
  return val.toLocaleString('th-TH', {
    minimumFractionDigits: val % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2
  });
}

export function PrepBudgetModal({
  isOpen,
  initialTab,
  tripState,
  onClose,
  onTogglePrep,
  onAddPrep,
  onUpdatePrep,
  onDeletePrep,
  onAddBudget,
  onUpdateBudget,
  onDeleteBudget
}: PrepBudgetModalProps) {
  const [tab, setTab] = useState<'prep' | 'budget'>(initialTab);
  const [prevInitialTab, setPrevInitialTab] = useState(initialTab);
  if (initialTab !== prevInitialTab) {
    setPrevInitialTab(initialTab);
    setTab(initialTab);
  }

  // Prep form & editing state
  const [showAddPrep, setShowAddPrep] = useState(false);
  const [prepForm, setPrepForm] = useState({ title: '', note: '' });
  const [editingPrepId, setEditingPrepId] = useState<string | null>(null);
  const [editPrepForm, setEditPrepForm] = useState({ title: '', note: '' });

  // Budget form & editing state
  const [showAddBudget, setShowAddBudget] = useState(false);
  const [budgetForm, setBudgetForm] = useState({ category: '', amount: '', note: '', paid: false });
  const [editingBudgetId, setEditingBudgetId] = useState<string | null>(null);
  const [editBudgetForm, setEditBudgetForm] = useState({ category: '', amount: '', note: '' });

  if (!isOpen) return null;

  const prepDoneCount = tripState.prepChecklist.filter((p) => p.checked).length;
  const totalBudget = tripState.budgetItems.reduce((sum, b) => sum + b.amount, 0);
  const paidBudget = tripState.budgetItems.filter((b) => b.paid).reduce((sum, b) => sum + b.amount, 0);
  const remainingBudget = totalBudget - paidBudget;

  return (
    <div
      className="fixed inset-0 z-40 bg-slate-900/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="เตรียมตัวก่อนบินและวางแผนงบประมาณ"
    >
      <div className="w-full max-w-md max-h-[88dvh] bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        <div className="px-4 pt-3.5 pb-2.5 border-b border-slate-200">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {tab === 'prep' ? '🧳 เตรียมตัวก่อนบิน' : '💰 วางแผนค่าใช้จ่ายทริป'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {tab === 'prep'
                  ? `เช็กแล้ว ${prepDoneCount}/${tripState.prepChecklist.length} รายการ · เพิ่มและจดโน้ตได้`
                  : 'สรุปค่าใช้จ่าย 4 วัน 3 คืน · แก้ไขหรือเพิ่มรายการได้'}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดหน้าต่างเตรียมตัวและงบประมาณ"
              className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700 cursor-pointer shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('prep')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                tab === 'prep' ? 'bg-white text-teal-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>เตรียมตัวก่อนบิน</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('budget')}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                tab === 'budget' ? 'bg-white text-teal-700 shadow-2xs' : 'text-slate-600'
              }`}
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>งบประมาณทริป</span>
            </button>
          </div>
        </div>

        <div className="p-4 overflow-y-auto space-y-3">
          {tab === 'prep' ? (
            <>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddPrep((v) => !v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold cursor-pointer hover:bg-teal-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>เพิ่มรายการเตรียมตัว</span>
                </button>
              </div>

              {showAddPrep && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!prepForm.title.trim()) return;
                    onAddPrep(prepForm);
                    setPrepForm({ title: '', note: '' });
                    setShowAddPrep(false);
                  }}
                  className="border border-teal-200 bg-teal-50/40 rounded-2xl p-3 space-y-2"
                >
                  <input
                    type="text"
                    required
                    value={prepForm.title}
                    onChange={(e) => setPrepForm((f) => ({ ...f, title: e.target.value }))}
                    placeholder="สิ่งที่ต้องเตรียม (เช่น พาวเวอร์แบงค์, ยาประจำตัว)"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                  <input
                    type="text"
                    value={prepForm.note}
                    onChange={(e) => setPrepForm((f) => ({ ...f, note: e.target.value }))}
                    placeholder="โน้ตเพิ่มเติม (ถ้ามี)"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddPrep(false)}
                      className="px-3 py-1 text-xs rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="px-3 py-1 text-xs rounded-lg bg-teal-600 text-white font-semibold cursor-pointer"
                    >
                      บันทึก
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {tripState.prepChecklist.map((item) => {
                  const isEditing = editingPrepId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`border rounded-2xl p-3 transition ${
                        item.checked ? 'border-slate-200 bg-slate-50/70' : 'border-slate-200 bg-white'
                      }`}
                    >
                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!editPrepForm.title.trim()) return;
                            onUpdatePrep(item.id, {
                              title: editPrepForm.title.trim(),
                              note: editPrepForm.note.trim() || undefined
                            });
                            setEditingPrepId(null);
                          }}
                          className="space-y-2"
                        >
                          <input
                            type="text"
                            required
                            value={editPrepForm.title}
                            onChange={(e) => setEditPrepForm((f) => ({ ...f, title: e.target.value }))}
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white font-semibold"
                          />
                          <input
                            type="text"
                            value={editPrepForm.note}
                            onChange={(e) => setEditPrepForm((f) => ({ ...f, note: e.target.value }))}
                            placeholder="เพิ่มโน้ต..."
                            className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingPrepId(null)}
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
                          <input
                            type="checkbox"
                            checked={item.checked}
                            onChange={() => onTogglePrep(item.id)}
                            aria-label={`เตรียมตัว ${item.title}`}
                            className="mt-0.5 w-4 h-4 accent-teal-600 cursor-pointer"
                          />
                          <div className="flex-1 min-w-0">
                            <div
                              className={`text-xs font-bold leading-snug ${
                                item.checked ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {item.title}
                            </div>
                            {item.note && (
                              <p className="text-[11.5px] text-slate-600 mt-0.5 leading-relaxed">
                                📝 {item.note}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPrepId(item.id);
                                setEditPrepForm({ title: item.title, note: item.note ?? '' });
                              }}
                              aria-label={`แก้ไขโน้ต ${item.title}`}
                              className="p-1 text-slate-400 hover:text-teal-700 cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeletePrep(item.id)}
                              aria-label={`ลบ ${item.title}`}
                              className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">รวมงบประมาณทริป 4 วัน 3 คืน</span>
                  <span className="text-lg font-bold text-teal-300">฿{formatTHB(totalBudget)}</span>
                </div>
                <div className="flex items-center justify-between text-[11.5px] text-slate-300">
                  <span>หาร 2 คน (คนละ)</span>
                  <span className="font-semibold text-teal-200">฿{formatTHB(totalBudget / 2)}</span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10 text-[11.5px]">
                  <div>
                    <span className="text-slate-400 block">จ่ายแล้ว</span>
                    <span className="font-bold text-emerald-300">฿{formatTHB(paidBudget)}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block">เตรียมสด / รอจ่าย</span>
                    <span className="font-bold text-amber-300">฿{formatTHB(remainingBudget)}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowAddBudget((v) => !v)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold cursor-pointer hover:bg-teal-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>เพิ่มค่าใช้จ่าย</span>
                </button>
              </div>

              {showAddBudget && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!budgetForm.category.trim()) return;
                    onAddBudget({
                      category: budgetForm.category,
                      amount: parseFloat(budgetForm.amount) || 0,
                      note: budgetForm.note,
                      paid: budgetForm.paid
                    });
                    setBudgetForm({ category: '', amount: '', note: '', paid: false });
                    setShowAddBudget(false);
                  }}
                  className="border border-teal-200 bg-teal-50/40 rounded-2xl p-3 space-y-2"
                >
                  <div className="grid grid-cols-3 gap-2">
                    <input
                      type="text"
                      required
                      value={budgetForm.category}
                      onChange={(e) => setBudgetForm((f) => ({ ...f, category: e.target.value }))}
                      placeholder="รายการ เช่น ของฝาก"
                      className="col-span-2 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={budgetForm.amount}
                      onChange={(e) => setBudgetForm((f) => ({ ...f, amount: e.target.value }))}
                      placeholder="บาท"
                      className="col-span-1 px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                    />
                  </div>
                  <input
                    type="text"
                    value={budgetForm.note}
                    onChange={(e) => setBudgetForm((f) => ({ ...f, note: e.target.value }))}
                    placeholder="โน้ต / รายละเอียด"
                    className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 bg-white"
                  />
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={budgetForm.paid}
                        onChange={(e) => setBudgetForm((f) => ({ ...f, paid: e.target.checked }))}
                        className="accent-teal-600"
                      />
                      <span>จ่ายแล้ว</span>
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setShowAddBudget(false)}
                        className="px-3 py-1 text-xs rounded-lg bg-slate-100 text-slate-700 cursor-pointer"
                      >
                        ยกเลิก
                      </button>
                      <button
                        type="submit"
                        className="px-3 py-1 text-xs rounded-lg bg-teal-600 text-white font-semibold cursor-pointer"
                      >
                        บันทึก
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className="space-y-2">
                {tripState.budgetItems.map((item) => {
                  const isEditing = editingBudgetId === item.id;
                  return (
                    <div key={item.id} className="border border-slate-200 rounded-2xl p-3 bg-white">
                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!editBudgetForm.category.trim()) return;
                            onUpdateBudget(item.id, {
                              category: editBudgetForm.category.trim(),
                              amount: parseFloat(editBudgetForm.amount) || 0,
                              note: editBudgetForm.note.trim() || undefined
                            });
                            setEditingBudgetId(null);
                          }}
                          className="space-y-2"
                        >
                          <div className="grid grid-cols-3 gap-2">
                            <input
                              type="text"
                              required
                              value={editBudgetForm.category}
                              onChange={(e) =>
                                setEditBudgetForm((f) => ({ ...f, category: e.target.value }))
                              }
                              className="col-span-2 px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white font-semibold"
                            />
                            <input
                              type="number"
                              step="0.01"
                              required
                              value={editBudgetForm.amount}
                              onChange={(e) =>
                                setEditBudgetForm((f) => ({ ...f, amount: e.target.value }))
                              }
                              className="col-span-1 px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white"
                            />
                          </div>
                          <input
                            type="text"
                            value={editBudgetForm.note}
                            onChange={(e) =>
                              setEditBudgetForm((f) => ({ ...f, note: e.target.value }))
                            }
                            placeholder="รายละเอียดเพิ่มเติม..."
                            className="w-full px-2.5 py-1 text-xs rounded-lg border border-slate-300 bg-white"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingBudgetId(null)}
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
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-900">{item.category}</span>
                              <button
                                type="button"
                                onClick={() => onUpdateBudget(item.id, { paid: !item.paid })}
                                className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold cursor-pointer ${
                                  item.paid
                                    ? 'bg-emerald-50 text-emerald-700'
                                    : 'bg-amber-50 text-amber-700'
                                }`}
                              >
                                {item.paid && <Check className="w-2.5 h-2.5" />}
                                {item.paid ? 'จ่ายแล้ว' : 'รอจ่าย/เงินสด'}
                              </button>
                            </div>
                            {item.note && (
                              <p className="text-[11.5px] text-slate-500 mt-0.5 leading-relaxed">
                                {item.note}
                              </p>
                            )}
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-xs font-bold text-slate-900">
                              ฿{formatTHB(item.amount)}
                            </div>
                            <div className="flex items-center justify-end gap-0.5 mt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingBudgetId(item.id);
                                  setEditBudgetForm({
                                    category: item.category,
                                    amount: String(item.amount),
                                    note: item.note ?? ''
                                  });
                                }}
                                aria-label={`แก้ไขงบ ${item.category}`}
                                className="p-1 text-slate-400 hover:text-teal-700 cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteBudget(item.id)}
                                aria-label={`ลบงบ ${item.category}`}
                                className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
