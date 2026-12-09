import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';

describe('Fingerprint-Spoof-Tester Stage 1 Foundation', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('renders the homepage with local-only guarantee and Run All Tests CTA', () => {
    render(<App />);
    expect(
      screen.getByRole('heading', { name: 'Fingerprint-Spoof-Tester' })
    ).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /run all/i }).length).toBeGreaterThan(0);
  });

  it('toggles theme and persists preference in localStorage', () => {
    render(<App />);
    const toggle = screen.getByRole('button', { name: /switch to dark theme/i });
    fireEvent.click(toggle);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem('fst_theme')).toBe('dark');
  });

  it('navigates to a diagnostic section and runs its check', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Browser Info' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Browser Information' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /run check/i }));
    expect(await screen.findByText(/Browser & Engine/i)).toBeInTheDocument();
  });
});
