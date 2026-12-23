import {
  CompassOutlined,
  ExperimentOutlined,
  FileTextOutlined,
  MenuOutlined,
  MoonOutlined,
  ReloadOutlined,
  SunOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { Button, Drawer, Layout, Menu, Segmented, Tooltip } from 'antd';
import type { MenuProps } from 'antd';
import { useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { profile } from '../../data/profile';
import { translations } from '../../i18n/translations';
import { getVisibleChannels } from '../../lib/visibility';
import { resetAndClearMockData, useAppDispatch, useAppSelector } from '../../store';
import { setLocale, toggleTheme, type Locale } from '../../store/uiSlice';

const { Sider, Header, Content, Footer } = Layout;

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const dispatch = useAppDispatch();
  const locale = useAppSelector((s) => s.ui.locale);
  const themeMode = useAppSelector((s) => s.ui.theme);
  const t = translations[locale];
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const selectedKey = ['/', '/deliveries', '/constraints', '/case-study'].includes(
    location.pathname,
  )
    ? location.pathname
    : '/';

  const routeLabelMap: Record<string, string> = {
    '/': t.nav.planner,
    '/deliveries': t.nav.deliveries,
    '/constraints': t.nav.constraints,
    '/case-study': t.nav.caseStudy,
  };

  const menuItems: MenuProps['items'] = [
    {
      key: '/',
      icon: <CompassOutlined />,
      label: t.nav.planner,
    },
    {
      key: '/deliveries',
      icon: <UnorderedListOutlined />,
      label: t.nav.deliveries,
    },
    {
      key: '/constraints',
      icon: <ExperimentOutlined />,
      label: t.nav.constraints,
    },
    {
      key: '/case-study',
      icon: <FileTextOutlined />,
      label: t.nav.caseStudy,
    },
  ];

  const handleNavigate: MenuProps['onClick'] = (info) => {
    navigate(info.key);
    setMobileMenuOpen(false);
  };

  const visibleChannels = getVisibleChannels(profile);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-12 items-center gap-2.5 border-b border-white/10 px-4">
        <div
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border border-white/15 bg-white/5 text-sky-300"
          aria-hidden="true"
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M8 1.75L13.5 4.9V11.1L8 14.25L2.5 11.1V4.9L8 1.75Z"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />
            <path
              d="M2.5 4.9L8 8.05L13.5 4.9M8 8.05V14.25"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinejoin="round"
              opacity="0.7"
            />
            <circle cx="8" cy="8.05" r="1.15" fill="currentColor" />
          </svg>
        </div>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[13px] font-semibold tracking-tight text-white">
            {t.brand.title}
          </div>
          <div className="truncate font-mono text-[10px] text-slate-400">
            {t.brand.subtitle}
          </div>
        </div>
      </div>

      <div className="flex-1 py-2.5">
        <div className="px-4 pb-1.5 font-mono text-[9.5px] font-medium uppercase tracking-widest text-slate-500">
          Workbench
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={handleNavigate}
        />
      </div>

      <div className="border-t border-white/10 px-4 py-3 text-[11px] text-slate-400">
        <div className="inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-sky-200">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-400" aria-hidden="true" />
          {t.brand.caseStudyTag}
        </div>
        <div className="mt-2 truncate text-[12px] font-medium text-slate-100">
          {t.brand.author}
        </div>
        <div className="mt-0.5 font-mono text-[10px] text-slate-400">
          VSO-BFD · Redux Toolkit
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg text-text">
      <a href="#main-content" className="skip-link">
        {t.nav.skipToContent}
      </a>

      <Layout className="min-h-screen bg-bg">
        <Sider
          width={216}
          className="fleet-sider hidden lg:block"
          style={{
            background: themeMode === 'dark' ? '#071324' : '#142B45',
            position: 'sticky',
            top: 0,
            height: '100vh',
            overflow: 'auto',
            borderRight: '1px solid rgba(255,255,255,0.08)',
          }}
        >
          {sidebarContent}
        </Sider>

        <Drawer
          placement="left"
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          width={232}
          styles={{
            body: { padding: 0, background: themeMode === 'dark' ? '#071324' : '#142B45' },
            header: { display: 'none' },
          }}
          aria-label="Mobile navigation"
        >
          {sidebarContent}
        </Drawer>

        <Layout className="min-w-0 bg-bg">
          <Header
            className="sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-border bg-surface px-4 sm:px-5"
            style={{ height: 48, lineHeight: 'normal', paddingBlock: 0 }}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <Button
                type="text"
                size="small"
                icon={<MenuOutlined />}
                aria-label={t.nav.openMenu}
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(true)}
              />
              <div className="flex min-w-0 items-center gap-2 text-xs">
                <span className="hidden font-mono text-[10.5px] font-medium uppercase tracking-wider text-text-muted sm:inline">
                  {t.brand.caseStudyTag}
                </span>
                <span className="hidden text-border sm:inline" aria-hidden="true">
                  /
                </span>
                <span className="truncate font-medium text-text">
                  {routeLabelMap[selectedKey]}
                </span>
                <span className="wb-badge wb-badge-info ml-1 hidden font-mono text-[10px] md:inline-flex">
                  <span className="wb-badge-dot" aria-hidden="true" />
                  {t.header.dataBadge}
                </span>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <Segmented<Locale>
                size="small"
                aria-label={t.header.languageAria}
                value={locale}
                onChange={(val) => dispatch(setLocale(val))}
                options={[
                  { label: 'EN', value: 'en' },
                  { label: 'ID', value: 'id' },
                ]}
              />

              <Tooltip title={themeMode === 'dark' ? t.header.themeLight : t.header.themeDark}>
                <Button
                  size="small"
                  icon={themeMode === 'dark' ? <SunOutlined /> : <MoonOutlined />}
                  aria-label={t.header.toggleThemeAria}
                  onClick={() => dispatch(toggleTheme())}
                >
                  <span className="hidden sm:inline text-xs">
                    {themeMode === 'dark' ? t.header.themeLight : t.header.themeDark}
                  </span>
                </Button>
              </Tooltip>

              <Button
                size="small"
                icon={<ReloadOutlined />}
                aria-label={t.header.resetDemo}
                onClick={() => resetAndClearMockData(dispatch)}
              >
                <span className="hidden md:inline text-xs">{t.header.resetDemo}</span>
              </Button>
            </div>
          </Header>

          <Content
            id="main-content"
            className="mx-auto w-full max-w-page flex-1 px-4 py-4 sm:px-6 sm:py-5"
          >
            {children}
          </Content>

          <Footer className="border-t border-border bg-surface px-4 py-4 text-xs text-text-muted sm:px-6">
            <div className="mx-auto flex max-w-page flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
                <span className="font-semibold text-text">{profile.name}</span>
                <span className="hidden text-border sm:inline" aria-hidden="true">
                  ·
                </span>
                <span>
                  {t.footer.educationLabel}: {profile.education}
                </span>
                <span className="hidden text-border md:inline" aria-hidden="true">
                  ·
                </span>
                <span className="text-[11px]">{t.footer.note}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {visibleChannels.map((ch) => (
                  <a
                    key={ch.id}
                    href={ch.href}
                    target={ch.external ? '_blank' : undefined}
                    rel={ch.external ? 'noopener noreferrer' : undefined}
                    className="text-xs font-medium text-text-muted transition-colors hover:text-accent"
                  >
                    {ch.label}
                  </a>
                ))}
              </div>
            </div>
          </Footer>
        </Layout>
      </Layout>
    </div>
  );
}
