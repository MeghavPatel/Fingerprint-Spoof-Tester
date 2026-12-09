import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import { useDiagnostics } from '@/hooks/useDiagnostics';
import { useTheme } from '@/hooks/useTheme';
import { DiagnosticSectionPage } from '@/pages/DiagnosticSectionPage';
import { HomePage } from '@/pages/HomePage';
import type { SectionId } from '@/types/diagnostics';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const { sections, isRunningAll, runSection, runAll } = useDiagnostics();
  const [activeSection, setActiveSection] = useState<SectionId>('overview');

  const currentMeta =
    DIAGNOSTIC_SECTIONS.find((s) => s.id === activeSection) ?? DIAGNOSTIC_SECTIONS[0];

  return (
    <DashboardLayout
      activeSection={activeSection}
      sectionTitle={currentMeta.title}
      onSelectSection={setActiveSection}
      theme={theme}
      onToggleTheme={toggleTheme}
      onRunAll={runAll}
      isRunningAll={isRunningAll}
    >
      {activeSection === 'overview' ? (
        <HomePage
          sections={sections}
          isRunningAll={isRunningAll}
          onRunAll={runAll}
          onSelectSection={setActiveSection}
        />
      ) : (
        <DiagnosticSectionPage
          meta={currentMeta}
          state={sections[activeSection]}
          onRun={() => runSection(activeSection)}
        />
      )}
    </DashboardLayout>
  );
}

export default App;
