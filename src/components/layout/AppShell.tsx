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
import { Button, Drawer, Layout, Menu, Segmented, Tag, Tooltip } from 'antd';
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
      <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg font-mono text-sm font-bold text-white"
          style={{ background: 'linear-gradient(135deg, #038fde 0%, #0277bd 100%)' }}
          aria-hidden="true"
        >
          FA
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-white">{t.brand.title}</div>
          <div className="truncate text-[11px] text-slate-300">{t.brand.subtitle}</div>
        </div>
      </div>

      <div className="flex-1 py-3">
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={handleNavigate}
        />
      </div>

      <div className="border-t border-white/10 p-4 text-[11px] text-slate-300">
        <div className="inline-flex items-center gap-1.5 rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-sky-200">
          {t.brand.caseStudyTag}
        </div>
        <div className="mt-2 font-medium text-white">{t.brand.author}</div>
        <div className="mt-0.5 text-slate-400">VSO-BFD · Redux Toolkit</div>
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
          width={240}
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
          width={256}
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
            className="sticky top-0 z-30 flex h-auto min-h-[60px] flex-wrap items-center justify-between gap-2 border-b border-border bg-surface px-4 py-2 sm:px-6"
            style={{ lineHeight: 'normal' }}
          >
            <div className="flex items-center gap-3">
              <Button
                type="text"
                icon={<MenuOutlined />}
                aria-label={t.nav.openMenu}
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(true)}
              />
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-accent">
                  {t.brand.caseStudyTag}
                </span>
                <Tag
                  color={themeMode === 'dark' ? 'blue' : 'gold'}
                  className="m-0 hidden rounded-full border-0 text-[11px] font-medium sm:inline-flex"
                >
                  {t.header.dataBadge}
                </Tag>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
                  <span className="hidden sm:inline">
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
                <span className="hidden sm:inline">{t.header.resetDemo}</span>
              </Button>
            </div>
          </Header>

          <Content
            id="main-content"
            className="mx-auto w-full max-w-page flex-1 px-4 py-5 sm:px-6 sm:py-6"
          >
            {children}
          </Content>

          <Footer className="border-t border-border bg-surface px-4 py-5 text-xs text-text-muted sm:px-6">
            <div className="mx-auto flex max-w-page flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-semibold text-text">{profile.name}</div>
                <div className="mt-0.5">
                  {t.footer.educationLabel}: {profile.education}
                </div>
                <div className="mt-0.5 text-[11px]">{t.footer.note}</div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {visibleChannels.map((ch) => (
                  <a
                    key={ch.id}
                    href={ch.href}
                    target={ch.external ? '_blank' : undefined}
                    rel={ch.external ? 'noopener noreferrer' : undefined}
                    className="text-xs font-medium text-accent hover:underline"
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
