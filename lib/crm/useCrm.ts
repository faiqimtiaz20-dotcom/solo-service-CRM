'use client';

import { useSyncExternalStore } from 'react';
import { getCrmState, subscribeCrm, updateCrmState, setCrmState } from './store';
import type { CrmState } from './types';

export function useCrm(): {
  data: CrmState;
  setData: typeof setCrmState;
  update: typeof updateCrmState;
} {
  const data = useSyncExternalStore(subscribeCrm, getCrmState, getCrmState);
  return { data, setData: setCrmState, update: updateCrmState };
}
