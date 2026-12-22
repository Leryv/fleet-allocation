interface TableOfContentsProps {
  items: Array<{ id: string; label: string }>;
}

export function TableOfContents({ items }: TableOfContentsProps) {
  return (
    <nav aria-label="On this page" className="rounded-lg border border-border bg-surface p-5">
      <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
        On this page
      </p>
      <ol className="mt-3 space-y-1.5 text-sm">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className="block rounded px-1.5 py-1 text-text-muted transition-colors hover:bg-surface-muted hover:text-text"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
