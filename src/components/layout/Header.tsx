import { Menu, Play } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import type { Theme } from '@/types/theme';

interface HeaderProps {
  title: string;
  theme: Theme;
  onToggleTheme: () => void;
  onOpenMenu: () => void;
  onRunAll: () => void;
  isRunningAll: boolean;
}

export function Header({
  title,
  theme,
  onToggleTheme,
  onOpenMenu,
  onRunAll,
  isRunningAll,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/90 lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMenu}
          aria-label="Open navigation menu"
          className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <h1 className="text-sm font-semibold text-slate-900 dark:text-slate-100 sm:text-base">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2.5">
        <Button
          size="sm"
          onClick={onRunAll}
          disabled={isRunningAll}
          aria-label="Run all local diagnostic tests"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isRunningAll ? 'Running...' : 'Run All Tests'}</span>
        </Button>
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}
