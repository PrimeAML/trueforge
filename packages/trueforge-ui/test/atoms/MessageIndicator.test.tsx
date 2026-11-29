import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { MessageIndicator } from '@/atoms/MessageIndicator.js';

describe('MessageIndicator', () => {
  it('shows a spinner with Working... and preserves host styling', () => {
    render(<MessageIndicator className="host-indicator" />);

    const label = screen.getByText('Working...');
    const indicator = label.closest('[data-slot="aui_assistant-message-indicator"]');
    expect(indicator).not.toBeNull();
    expect(indicator).toHaveClass('host-indicator');
    expect(label).toHaveClass('aui-text-shimmer');
    expect(indicator?.querySelector('svg')).not.toBeNull();
  });
});
