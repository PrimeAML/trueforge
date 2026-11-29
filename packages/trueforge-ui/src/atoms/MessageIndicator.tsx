import { cn } from './lib/cn.js';
import { Spinner } from './primitives/Spinner.js';

export type MessageIndicatorProps = {
  label?: string;
  className?: string;
};

export function MessageIndicator({ label = 'Working...', className }: MessageIndicatorProps) {
  return (
    <span
      data-slot="aui_assistant-message-indicator"
      role="status"
      className={cn('inline-flex items-center gap-1.5 font-sans text-sm text-text-secondary', className)}
    >
      <Spinner size={16} className="text-primary-button-bg" aria-hidden />
      <span className="aui-text-shimmer">{label}</span>
    </span>
  );
}

declare module '../theme/SlotsProvider.js' {
  interface AtomSlots {
    MessageIndicator: typeof MessageIndicator;
  }
}
