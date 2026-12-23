import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, type TypedUseSelectorHook } from 'react-redux';
import {
  allocationReducer,
  createInitialAllocationState,
  resetMockData,
  type AllocationState,
} from './allocationSlice';
import {
  createInitialUiState,
  persistUiState,
  syncDocumentUiState,
  uiReducer,
  type UiState,
} from './uiSlice';

export const STORAGE_KEY = 'andika_p03_redux_state_v1';

function loadPersistedAllocationState(): AllocationState | undefined {
  if (typeof window === 'undefined') {
    return undefined;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return undefined;
    }
    const parsed = JSON.parse(raw) as Partial<AllocationState>;
    if (!Array.isArray(parsed.orders) || !Array.isArray(parsed.vehicles)) {
      return undefined;
    }
    const base = createInitialAllocationState();
    const validOrderIds = new Set(parsed.orders.map((o) => o.id));
    const selectedOrderIds = Array.isArray(parsed.selectedOrderIds)
      ? parsed.selectedOrderIds.filter((id) => validOrderIds.has(id))
      : parsed.orders.map((o) => o.id);
    return {
      ...base,
      ...parsed,
      selectedOrderIds,
      focusedVehicleId: parsed.focusedVehicleId ?? parsed.vehicles[0]?.id ?? null,
      validationError: null,
      actionNotice: null,
    };
  } catch {
    return undefined;
  }
}

export function createAppStore(
  preloadedAllocationState?: AllocationState,
  preloadedUiState?: UiState,
) {
  return configureStore({
    reducer: {
      allocation: allocationReducer,
      ui: uiReducer,
    },
    preloadedState:
      preloadedAllocationState || preloadedUiState
        ? {
            allocation: preloadedAllocationState ?? createInitialAllocationState(),
            ui: preloadedUiState ?? createInitialUiState(),
          }
        : undefined,
  });
}

export type AppStore = ReturnType<typeof createAppStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];

export const store = createAppStore(
  loadPersistedAllocationState(),
  createInitialUiState(),
);

if (typeof window !== 'undefined') {
  syncDocumentUiState(store.getState().ui);
  let lastSavedAllocation = '';
  let lastSavedUi = '';
  store.subscribe(() => {
    const state = store.getState();
    try {
      const serializedAlloc = JSON.stringify(state.allocation);
      if (serializedAlloc !== lastSavedAllocation) {
        lastSavedAllocation = serializedAlloc;
        window.localStorage.setItem(STORAGE_KEY, serializedAlloc);
      }
    } catch {
      // Ignore storage errors in restricted environments.
    }
    const serializedUi = JSON.stringify(state.ui);
    if (serializedUi !== lastSavedUi) {
      lastSavedUi = serializedUi;
      syncDocumentUiState(state.ui);
      persistUiState(state.ui);
    }
  });
}

export function clearPersistedDemoState(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage removal errors.
  }
}

export function resetAndClearMockData(dispatch: AppDispatch): void {
  clearPersistedDemoState();
  dispatch(resetMockData());
}

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
