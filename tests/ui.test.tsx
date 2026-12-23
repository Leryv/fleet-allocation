import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { App } from '../src/App';
import { createAppStore } from '../src/store';
import { LOCALE_STORAGE_KEY, setLocale, setTheme, THEME_STORAGE_KEY } from '../src/store/uiSlice';

function renderWithStore(initialEntries?: string[]) {
  const store = createAppStore();
  render(
    <Provider store={store}>
      <App initialEntries={initialEntries} />
    </Provider>,
  );
  return { store };
}

describe('Bilingual uiSlice, theme toggle, routes, and VSO Boundary Lab', () => {
  it('switches EN <-> ID locale and persists to localStorage and html[lang]', () => {
    const { store } = renderWithStore(['/']);

    expect(store.getState().ui.locale).toBe('en');
    expect(document.documentElement.getAttribute('lang')).toBe('en');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Logistics Fleet Allocation System',
    );

    fireEvent.click(screen.getByText('ID'));
    expect(store.getState().ui.locale).toBe('id');
    expect(document.documentElement.getAttribute('lang')).toBe('id');
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe('id');
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Sistem Alokasi Armada Logistik',
    );

    act(() => {
      store.dispatch(setLocale('en'));
    });
    expect(store.getState().ui.locale).toBe('en');
    expect(document.documentElement.getAttribute('lang')).toBe('en');
    expect(LOCALE_STORAGE_KEY).toBe('andika_locale');
  });

  it('toggles Light <-> Dark theme and syncs html.dark class', () => {
    const { store } = renderWithStore(['/']);

    expect(store.getState().ui.theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: /Toggle color theme/i }));
    expect(store.getState().ui.theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    act(() => {
      store.dispatch(setTheme('light'));
    });
    expect(store.getState().ui.theme).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(THEME_STORAGE_KEY).toBe('andika_theme');
  });

  it('renders VSO Boundary Lab and evaluates all exact threshold buttons', () => {
    renderWithStore(['/constraints']);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Vehicle Fleet & VSO Boundary Lab',
    );

    const cases: Array<{ btn: string; expectedClass: string; expectedValue: string }> = [
      { btn: '0.4999 (LOW)', expectedClass: 'LOW', expectedValue: '0.4999' },
      { btn: '0.5000 (MODERATE)', expectedClass: 'MODERATE', expectedValue: '0.5000' },
      { btn: '0.7999 (MODERATE)', expectedClass: 'MODERATE', expectedValue: '0.7999' },
      { btn: '0.8000 (OPTIMAL)', expectedClass: 'OPTIMAL', expectedValue: '0.8000' },
      { btn: '0.9999 (OPTIMAL)', expectedClass: 'OPTIMAL', expectedValue: '0.9999' },
      { btn: '1.0000 (PERFECT)', expectedClass: 'PERFECT', expectedValue: '1.0000' },
      { btn: '1.0500 (>1.0)', expectedClass: 'OVER_CAPACITY', expectedValue: '1.0500' },
    ];

    for (const c of cases) {
      fireEvent.click(screen.getByRole('button', { name: c.btn }));
      expect(screen.getByTestId('lab-vso-value')).toHaveTextContent(c.expectedValue);
      expect(
        within(screen.getByTestId('lab-vso-badge')).getByText(c.expectedClass),
      ).toBeInTheDocument();
    }
  });

  it('renders /case-study with tabs and existing SVG diagrams', () => {
    renderWithStore(['/case-study']);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(
      'Architecture & Case Study',
    );

    fireEvent.click(screen.getByRole('tab', { name: /Pipeline Diagrams/i }));
    expect(
      screen.getByRole('img', { name: /VSO-Aware BFD Allocation Pipeline/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /FIRST_FIT vs\. VSO-Aware BFD Flow/i }),
    ).toBeInTheDocument();
  });
});
