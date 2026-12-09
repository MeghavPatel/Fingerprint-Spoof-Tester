import { useState, type ReactNode } from 'react';
import type { SectionId } from '@/types/diagnostics';
import type { Theme } from '@/types/theme';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

interface DashboardLayoutProps {
  activeSection: SectionId;
  sectionTitle: string;
  onSelectSection: (id: SectionId) => void;
  theme: Theme;
  onToggleTheme: () => void;
  onRunAll: () => void;
  isRunningAll: boolean;
  children: ReactNode;
}

export function DashboardLayout({
  activeSection,
  sectionTitle,
  onSelectSection,
  theme,
  onToggleTheme,
  onRunAll,
  isRunningAll,
  children,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-sky-600 focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>
      <Sidebar
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          title={sectionTitle}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onOpenMenu={() => setSidebarOpen(true)}
          onRunAll={onRunAll}
          isRunningAll={isRunningAll}
        />
        <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
