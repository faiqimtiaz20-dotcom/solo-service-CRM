import type { Activity, CrmState } from './types';
import { createInitialCrmState } from './seed';

const STORAGE_KEY = 'solo_crm_v1';

let memoryState: CrmState | null = null;
const listeners = new Set<() => void>();

export function getCrmState(): CrmState {
  if (typeof window === 'undefined') {
    return memoryState ?? createInitialCrmState();
  }
  if (memoryState) return memoryState;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      memoryState = JSON.parse(raw) as CrmState;
      return memoryState;
    }
  } catch {
    /* ignore */
  }
  memoryState = createInitialCrmState();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryState));
  return memoryState;
}

export function setCrmState(state: CrmState) {
  memoryState = state;
  if (typeof window !== 'undefined') {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  listeners.forEach((l) => l());
}

export function updateCrmState(updater: (prev: CrmState) => CrmState) {
  setCrmState(updater(getCrmState()));
}

export function resetCrmState() {
  setCrmState(createInitialCrmState());
}

export function subscribeCrm(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function addActivity(
  state: CrmState,
  activity: Omit<Activity, 'id' | 'occurredAt'> & { occurredAt?: string }
): CrmState {
  const entry: Activity = {
    id: uid('a'),
    occurredAt: activity.occurredAt ?? new Date().toISOString(),
    description: activity.description,
    entityType: activity.entityType,
    entityId: activity.entityId,
  };
  return { ...state, activities: [entry, ...state.activities].slice(0, 200) };
}

export function calcLineTotals(
  items: { quantity: number; unitPrice: number }[],
  taxRate = 8,
  discountPercent = 0
) {
  const subtotal = items.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const discount = (subtotal * discountPercent) / 100;
  const taxable = subtotal - discount;
  const tax = (taxable * taxRate) / 100;
  return { subtotal, discount, taxable, tax, total: taxable + tax };
}
