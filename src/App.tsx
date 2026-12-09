import { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { DIAGNOSTIC_SECTIONS } from '@/fingerprinting/registry';
import { useDiagnostics } from '@/hooks/useDiagnostics';
import { useTheme } from '@/hooks/useTheme';
import { ComparisonPage } from '@/pages/ComparisonPage';
import { DiagnosticSectionPage } from '@/pages/DiagnosticSectionPage';
import { ExportPage } from '@/pages/ExportPage';
import { HomePage } from '@/pages/HomePage';
import { PrivacyAnalysisPage } from '@/pages/PrivacyAnalysisPage';
import type { SectionId } from '@/types/diagnostics';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const {
    sections,
    snapshots,
    isRunningAll,
    runSection,
    runAll,
    saveCurrentSnapshot,
    importSnapshot,
    clearSnapshotHistory,
  } = useDiagnostics();
  const [activeSection, setActiveSection] = useState<SectionId>('overview');

  const currentMeta =
    DIAGNOSTIC_SECTIONS.find((s) => s.id === activeSection) ?? DIAGNOSTIC_SECTIONS[0];

  const renderPage = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <HomePage
            sections={sections}
            isRunningAll={isRunningAll}
            onRunAll={runAll}
            onSelectSection={setActiveSection}
          />
        );
      case 'privacy-analysis':
        return (
          <PrivacyAnalysisPage
            sections={sections}
            onRunAll={runAll}
            isRunningAll={isRunningAll}
          />
        );
      case 'comparison':
        return (
          <ComparisonPage
            snapshots={snapshots}
            onSaveCurrentSnapshot={() => saveCurrentSnapshot()}
            onImportSnapshot={importSnapshot}
            onClearHistory={clearSnapshotHistory}
          />
        );
      case 'export':
        return <ExportPage sections={sections} />;
      default:
        return (
          <DiagnosticSectionPage
            meta={currentMeta}
            state={sections[activeSection]}
            onRun={() => runSection(activeSection)}
          />
        );
    }
  };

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
      {renderPage()}
    </DashboardLayout>
  );
}

export default App;
