import { ConfigProvider, theme as antdTheme, type ThemeConfig } from 'antd';
import enUS from 'antd/locale/en_US';
import idID from 'antd/locale/id_ID';
import { useEffect, useMemo } from 'react';
import { BrowserRouter, MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { ConstraintsLabPage } from './pages/ConstraintsLabPage';
import { DeliveriesPage } from './pages/DeliveriesPage';
import { TripPlannerPage } from './pages/TripPlannerPage';
import { useAppSelector } from './store';
import { persistUiState, syncDocumentUiState } from './store/uiSlice';

export interface AppProps {
  initialEntries?: string[];
}

function AppRoutes() {
  return (
    <AppShell>
      <Routes>
        <Route path="/" element={<TripPlannerPage />} />
        <Route path="/deliveries" element={<DeliveriesPage />} />
        <Route path="/constraints" element={<ConstraintsLabPage />} />
        <Route path="/case-study" element={<CaseStudyPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AppShell>
  );
}

export function App({ initialEntries }: AppProps) {
  const locale = useAppSelector((s) => s.ui.locale);
  const themeMode = useAppSelector((s) => s.ui.theme);
  const isDark = themeMode === 'dark';

  useEffect(() => {
    syncDocumentUiState({ locale, theme: themeMode });
    persistUiState({ locale, theme: themeMode });
  }, [locale, themeMode]);

  const antdThemeConfig = useMemo<ThemeConfig>(
    () => ({
      algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
      token: {
        colorPrimary: isDark ? '#38BDF8' : '#038FDE',
        colorInfo: isDark ? '#38BDF8' : '#038FDE',
        colorWarning: isDark ? '#FBBF24' : '#F59E0B',
        colorBgLayout: isDark ? '#060D18' : '#F5F7FA',
        colorBgContainer: isDark ? '#0F1B2D' : '#FFFFFF',
        colorBgElevated: isDark ? '#17263C' : '#FFFFFF',
        colorText: isDark ? '#F1F5F9' : '#1E293B',
        colorTextSecondary: isDark ? '#94A3B8' : '#64748B',
        colorBorder: isDark ? '#223654' : '#DCE3EC',
        colorBorderSecondary: isDark ? '#1E314D' : '#E6ECF3',
        borderRadius: 8,
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
      },
      components: {
        Layout: {
          siderBg: isDark ? '#071324' : '#142B45',
          headerBg: isDark ? '#0F1B2D' : '#FFFFFF',
          bodyBg: isDark ? '#060D18' : '#F5F7FA',
        },
        Menu: {
          darkItemBg: 'transparent',
          darkItemSelectedBg: 'rgba(3, 143, 222, 0.24)',
          darkItemColor: 'rgba(241, 245, 249, 0.82)',
          darkItemSelectedColor: '#FFFFFF',
        },
        Button: {
          primaryShadow: 'none',
        },
        Card: {
          headerBg: 'transparent',
        },
      },
    }),
    [isDark],
  );

  const routerContent = initialEntries ? (
    <MemoryRouter
      initialEntries={initialEntries}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AppRoutes />
    </MemoryRouter>
  ) : (
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <AppRoutes />
    </BrowserRouter>
  );

  return (
    <ConfigProvider
      locale={locale === 'id' ? idID : enUS}
      theme={antdThemeConfig}
    >
      {routerContent}
    </ConfigProvider>
  );
}
