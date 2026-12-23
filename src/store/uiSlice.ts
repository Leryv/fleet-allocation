import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type Locale = 'en' | 'id';
export type ThemeMode = 'light' | 'dark';

export const LOCALE_STORAGE_KEY = 'andika_locale';
export const THEME_STORAGE_KEY = 'andika_theme';

export interface UiState {
  locale: Locale;
  theme: ThemeMode;
}

export function readStoredLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'en';
  }
  try {
    const raw = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return raw === 'id' ? 'id' : 'en';
  } catch {
    return 'en';
  }
}

export function readStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') {
    return 'light';
  }
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function createInitialUiState(): UiState {
  return {
    locale: readStoredLocale(),
    theme: readStoredTheme(),
  };
}

export function syncDocumentUiState(state: UiState): void {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.setAttribute('lang', state.locale);
  if (state.theme === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

export function persistUiState(state: UiState): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, state.locale);
    window.localStorage.setItem(THEME_STORAGE_KEY, state.theme);
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

const uiSlice = createSlice({
  name: 'ui',
  initialState: createInitialUiState,
  reducers: {
    setLocale(state, action: PayloadAction<Locale>) {
      state.locale = action.payload;
    },
    toggleLocale(state) {
      state.locale = state.locale === 'en' ? 'id' : 'en';
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload;
    },
    toggleTheme(state) {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
    },
  },
});

export const { setLocale, toggleLocale, setTheme, toggleTheme } = uiSlice.actions;
export const uiReducer = uiSlice.reducer;
