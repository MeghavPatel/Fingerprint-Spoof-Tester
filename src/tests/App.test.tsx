import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { App } from '@/App';

describe('Fingerprint-Spoof-Tester End-to-End UI Flows', () => {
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

  it('navigates to Privacy Analysis, Comparison, and Export pages', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Privacy Analysis' }));
    expect(
      screen.getByRole('heading', { name: 'Privacy Analysis & Protection Detection' })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Comparison' }));
    expect(
      screen.getByRole('heading', { name: 'Local Fingerprint Comparison' })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Export' }));
    expect(
      screen.getByRole('heading', { name: 'Export Diagnostic Results (JSON)' })
    ).toBeInTheDocument();
  });

  it('saves two local snapshots and compares them in ComparisonPage', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Comparison' }));

    const saveBtn = screen.getByRole('button', { name: /save current snapshot/i });
    fireEvent.click(saveBtn);
    fireEvent.click(saveBtn);

    expect(screen.getByText(/Combined Hash Identical/i)).toBeInTheDocument();
  });
});
