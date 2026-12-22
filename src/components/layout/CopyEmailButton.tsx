import { Check, Copy } from 'lucide-react';
import { useState } from 'react';

interface CopyEmailButtonProps {
  email: string;
}

export function CopyEmailButton({ email }: CopyEmailButtonProps) {
  const [status, setStatus] = useState<'idle' | 'copied' | 'error'>('idle');

  async function handleCopy() {
    if (!navigator.clipboard?.writeText) {
      setStatus('error');
      return;
    }
    try {
      await navigator.clipboard.writeText(email);
      setStatus('copied');
      window.setTimeout(() => setStatus('idle'), 2500);
    } catch {
      setStatus('error');
    }
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={() => {
          void handleCopy();
        }}
        className="inline-flex items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-text transition-colors hover:bg-surface-muted"
      >
        {status === 'copied' ? (
          <Check className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
        )}
        {status === 'copied' ? 'Copied' : 'Copy email'}
      </button>
      <span className="sr-only" aria-live="polite">
        {status === 'copied'
          ? 'Email address copied to clipboard.'
          : status === 'error'
            ? 'Clipboard unavailable. Use the email link directly.'
            : ''}
      </span>
    </span>
  );
}
