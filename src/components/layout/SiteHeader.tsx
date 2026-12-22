import { ThemeToggle } from './ThemeToggle';

interface SiteHeaderProps {
  authorName: string;
  caseStudyLabel: string;
}

const NAV_LINKS = [
  { href: '#overview', label: 'Overview' },
  { href: '#interactive-demo', label: 'Comparison Demo' },
  { href: '#constraints', label: 'Constraints' },
  { href: '#diagrams', label: 'Diagrams' },
];

export function SiteHeader({ authorName, caseStudyLabel }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-bg/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-page items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          <a
            href="#main-content"
            className="truncate text-sm font-semibold tracking-tight text-text hover:text-accent sm:text-base"
          >
            {authorName}
          </a>
          <span className="hidden rounded-full border border-border bg-surface-muted px-2.5 py-0.5 font-mono text-xs text-text-muted sm:inline-block">
            {caseStudyLabel}
          </span>
        </div>

        <nav aria-label="Case study navigation" className="hidden items-center gap-5 md:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-text-muted transition-colors hover:text-text"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <ThemeToggle />
      </div>
    </header>
  );
}
